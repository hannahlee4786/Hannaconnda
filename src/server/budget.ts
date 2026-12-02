import {
  reserveShared,
  completeShared,
  type RedisConfig,
  type Visitor,
} from "./redis.ts";
import { mkdir, readFile, writeFile, rename, rm } from "node:fs/promises";
import { resolve, isAbsolute } from "node:path";
import { createHash } from "node:crypto";
import { z } from "zod";
import {
  TransactionResultSchema as ResultSchema,
  type TransactionResult as DirectorResult,
  retryDelay,
} from "./transaction-result.ts";
export type DirectorConfig = {
  store?: RedisConfig;
  provider: "openai" | "groq";
  billingMode: "free" | "paid";
  maxDailyRequests: number | null;
  key: string;
  model: string;
  stateDir: string;
  maxUSD: number;
  reservationUSD: number;
  maxTransactions: number;
};
export function directorConfig(
  env: Readonly<Record<string, string | undefined>> = process.env,
): DirectorConfig | null {
  const number = (key: string) => Number(env[key]);
  const provider = env.DIRECTOR_PROVIDER ?? "openai";
  const maxTransactions = number("DIRECTOR_MAX_TRANSACTIONS");
  let store: RedisConfig | undefined;
  if (env.DIRECTOR_STORE === "upstash") {
    try {
      const url = new URL(env.UPSTASH_REDIS_REST_URL ?? "");
      if (
        url.protocol !== "https:" ||
        !/^[a-z0-9-]+\.upstash\.io$/.test(url.hostname) ||
        url.port ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        url.pathname !== "/" ||
        !env.UPSTASH_REDIS_REST_TOKEN ||
        !/^[a-z0-9-]{1,60}$/.test(env.DIRECTOR_QUOTA_NAMESPACE ?? "")
      )
        return null;
      store = {
        url: url.origin,
        token: env.UPSTASH_REDIS_REST_TOKEN,
        namespace: env.DIRECTOR_QUOTA_NAMESPACE!,
      };
    } catch {
      return null;
    }
  } else if (env.DIRECTOR_STORE && env.DIRECTOR_STORE !== "local") return null;
  if (store && provider !== "groq") return null;
  if (
    (env.VERCEL === "1" || env.DIRECTOR_PUBLIC_ORIGIN) &&
    (!store || provider !== "groq")
  )
    return null;
  if (
    env.DIRECTOR_ENABLED !== "true" ||
    (!store &&
      (!env.DIRECTOR_STATE_DIR || !isAbsolute(env.DIRECTOR_STATE_DIR))) ||
    !env.DIRECTOR_MODEL ||
    !Number.isInteger(maxTransactions) ||
    maxTransactions < 1 ||
    maxTransactions > 10000
  )
    return null;
  if (provider === "groq") {
    const maxDailyRequests = number("DIRECTOR_MAX_DAILY_REQUESTS");
    if (
      env.DIRECTOR_BILLING_MODE !== "free" ||
      env.DIRECTOR_GROQ_FREE_PLAN_CONFIRMED !== "true" ||
      !env.GROQ_API_KEY?.trim() ||
      env.DIRECTOR_MODEL !== "openai/gpt-oss-120b" ||
      number("DIRECTOR_MAX_USD") !== 0 ||
      !Number.isInteger(maxDailyRequests) ||
      maxDailyRequests < 4 ||
      maxDailyRequests > 1000
    )
      return null;
    return {
      store,
      provider,
      billingMode: "free",
      key: env.GROQ_API_KEY.trim(),
      model: env.DIRECTOR_MODEL,
      stateDir: env.DIRECTOR_STATE_DIR ?? "",
      maxUSD: 0,
      reservationUSD: 0,
      maxTransactions,
      maxDailyRequests,
    };
  }
  if (
    provider !== "openai" ||
    (env.DIRECTOR_BILLING_MODE && env.DIRECTOR_BILLING_MODE !== "paid") ||
    env.DIRECTOR_SPEND_AUTHORIZED !== "true" ||
    !env.OPENAI_API_KEY?.trim()
  )
    return null;
  const maxUSD = number("DIRECTOR_MAX_USD"),
    input = number("DIRECTOR_INPUT_USD_PER_MILLION"),
    output = number("DIRECTOR_OUTPUT_USD_PER_MILLION");
  if (![maxUSD, input, output].every((n) => Number.isFinite(n) && n > 0))
    return null;
  return {
    provider,
    billingMode: "paid",
    key: env.OPENAI_API_KEY.trim(),
    model: env.DIRECTOR_MODEL,
    stateDir: env.DIRECTOR_STATE_DIR ?? "",
    maxUSD,
    reservationUSD: (4 * (24000 * input + 1500 * output)) / 1e6,
    maxTransactions,
    maxDailyRequests: null,
  };
}

const Entry = z.strictObject({
  hash: z.string(),
  reservedAt: z.number().int().nonnegative().default(0),
  // Keep historical payloads opaque so a different application version cannot
  // invalidate or erase the reservation ledger. Validate only on cache reuse.
  result: z.record(z.string(), z.unknown()).nullable(),
});
const Ledger = z.strictObject({
  reservedUSD: z.number().finite().nonnegative(),
  blockedUntil: z.number().int().nonnegative().default(0),
  entries: z.record(z.string().uuid(), Entry),
});
export function requestHash(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
// One durable directory on one Node host. Lock contention fails closed; never reset a corrupt ledger.
async function locked<T>(
  config: DirectorConfig,
  fn: (ledger: z.infer<typeof Ledger>) => T,
): Promise<T> {
  await mkdir(config.stateDir, { recursive: true, mode: 0o700 });
  const lock = resolve(config.stateDir, "reservation.lock"),
    file = resolve(config.stateDir, "ledger.json");
  await mkdir(lock);
  try {
    let ledger: z.infer<typeof Ledger>;
    try {
      ledger = Ledger.parse(JSON.parse(await readFile(file, "utf8")));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      ledger = { reservedUSD: 0, blockedUntil: 0, entries: {} };
    }
    const result = fn(ledger);
    const tmp = resolve(config.stateDir, "ledger.next.json");
    await writeFile(tmp, JSON.stringify(ledger), { mode: 0o600 });
    await rename(tmp, file);
    return result;
  } finally {
    await rm(lock, { recursive: true });
  }
}
export async function reserve(
  config: DirectorConfig,
  id: string,
  hash: string,
  now = Date.now(),
  visitor?: Visitor,
): Promise<
  | { kind: "reserved" }
  | { kind: "cached"; result: DirectorResult }
  | { kind: "denied" }
> {
  if (config.store) {
    if (!visitor) throw Error("missing_visitor");
    return reserveShared(config.store, id, hash, visitor, {
      total: config.maxTransactions,
      dailyCalls: config.maxDailyRequests ?? 0,
      session: 250,
      ip: 250,
    });
  }
  return locked(config, (l) => {
    const entry = l.entries[id];
    if (entry) {
      const cached =
        entry.hash === hash && entry.result
          ? ResultSchema.safeParse(entry.result)
          : null;
      return cached?.success
        ? { kind: "cached", result: cached.data }
        : { kind: "denied" };
    }
    if (
      l.blockedUntil > now ||
      (config.billingMode === "free" &&
        Object.values(l.entries).filter((e) => e.reservedAt > now - 86400000)
          .length *
          4 +
          4 >
          (config.maxDailyRequests ?? 0)) ||
      Object.keys(l.entries).length >= config.maxTransactions ||
      l.reservedUSD + config.reservationUSD > config.maxUSD
    )
      return { kind: "denied" };
    l.reservedUSD += config.reservationUSD;
    l.entries[id] = { hash, reservedAt: now, result: null };
    return { kind: "reserved" };
  });
}
export async function complete(
  config: DirectorConfig,
  id: string,
  result: DirectorResult,
  visitor?: Visitor,
) {
  if (config.store) {
    if (!visitor) throw Error("missing_visitor");
    return completeShared(config.store, id, result, visitor);
  }
  await locked(config, (l) => {
    if (!l.entries[id]) throw Error("missing reservation");
    l.entries[id].result = ResultSchema.parse(result);
    if (retryDelay(result))
      l.blockedUntil = Math.max(
        l.blockedUntil,
        Date.now() + retryDelay(result),
      );
  });
}

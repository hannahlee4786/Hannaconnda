import { mkdir, readFile, writeFile, rename, rm } from "node:fs/promises";
import { resolve, isAbsolute } from "node:path";
import { createHash } from "node:crypto";
import { z } from "zod";
import { ResultSchema, type DirectorResult } from "../director/contracts.ts";
export type DirectorConfig = {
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
  if (
    env.DIRECTOR_ENABLED !== "true" ||
    env.DIRECTOR_SPEND_AUTHORIZED !== "true" ||
    !env.OPENAI_API_KEY ||
    !env.DIRECTOR_MODEL ||
    !env.DIRECTOR_STATE_DIR ||
    !isAbsolute(env.DIRECTOR_STATE_DIR)
  )
    return null;
  const maxUSD = number("DIRECTOR_MAX_USD"),
    input = number("DIRECTOR_INPUT_USD_PER_MILLION"),
    output = number("DIRECTOR_OUTPUT_USD_PER_MILLION"),
    maxTransactions = number("DIRECTOR_MAX_TRANSACTIONS");
  if (
    ![maxUSD, input, output, maxTransactions].every(
      (n) => Number.isFinite(n) && n > 0,
    ) ||
    !Number.isInteger(maxTransactions) ||
    maxTransactions > 10000
  )
    return null;
  return {
    key: env.OPENAI_API_KEY,
    model: env.DIRECTOR_MODEL,
    stateDir: env.DIRECTOR_STATE_DIR,
    maxUSD,
    reservationUSD: (4 * (24000 * input + 1500 * output)) / 1e6,
    maxTransactions,
  };
}
const Entry = z.strictObject({
  hash: z.string(),
  result: ResultSchema.nullable(),
});
const Ledger = z.strictObject({
  reservedUSD: z.number().finite().nonnegative(),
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
      ledger = { reservedUSD: 0, entries: {} };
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
): Promise<
  | { kind: "reserved" }
  | { kind: "cached"; result: DirectorResult }
  | { kind: "denied" }
> {
  return locked(config, (l) => {
    const entry = l.entries[id];
    if (entry)
      return entry.hash === hash && entry.result
        ? { kind: "cached", result: entry.result }
        : { kind: "denied" };
    if (
      Object.keys(l.entries).length >= config.maxTransactions ||
      l.reservedUSD + config.reservationUSD > config.maxUSD
    )
      return { kind: "denied" };
    l.reservedUSD += config.reservationUSD;
    l.entries[id] = { hash, result: null };
    return { kind: "reserved" };
  });
}
export async function complete(
  config: DirectorConfig,
  id: string,
  result: DirectorResult,
) {
  await locked(config, (l) => {
    if (!l.entries[id]) throw Error("missing reservation");
    l.entries[id].result = ResultSchema.parse(result);
  });
}

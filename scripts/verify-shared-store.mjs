import { readFile, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import {
  reserveShared,
  completeShared,
  allowSessionMint,
  redisCommand,
} from "../src/server/redis.ts";
if (!process.argv.includes("--live"))
  throw Error(
    "Pass --live to verify a dedicated Upstash store using disposable verify-* keys. No provider calls are made.",
  );
const file = process.argv
  .find((a) => a.startsWith("--credentials="))
  ?.slice(14);
const env = file ? JSON.parse(await readFile(file, "utf8")) : process.env;
if (
  !/^https:\/\/[a-z0-9-]+\.upstash\.io\/?$/.test(
    env.UPSTASH_REDIS_REST_URL ?? "",
  ) ||
  !env.UPSTASH_REDIS_REST_TOKEN
)
  throw Error("Upstash connection required.");
const namespace = `verify-${randomUUID()}`;
const config = {
  url: env.UPSTASH_REDIS_REST_URL,
  token: env.UPSTASH_REDIS_REST_TOKEN,
  namespace,
};
const digest = (s) => createHash("sha256").update(s).digest("hex");
const visitor = {
  session: digest("synthetic-session"),
  ip: digest("synthetic-ip"),
};
const limits = { total: 100, dailyCalls: 400, session: 250, ip: 250 };
const records = [];
async function run(label, fn) {
  await fn();
  records.push({ check: label, passed: true });
}
const configs = [];
const fresh = () => {
  const c = { ...config, namespace: `${namespace}-${configs.length}` };
  configs.push(c);
  return c;
};
try {
  await run(
    "parallel global reservations admit exactly one at cap1",
    async () => {
      const c = fresh();
      const ids = Array.from({ length: 16 }, () => randomUUID());
      const results = await Promise.all(
        ids.map((id) =>
          reserveShared(c, id, "same-input", visitor, { ...limits, total: 1 }),
        ),
      );
      assert.equal(results.filter((r) => r.kind === "reserved").length, 1);
      const id = ids[results.findIndex((r) => r.kind === "reserved")];
      const result = {
        encounter: null,
        trace: {
          requestId: id,
          blueprintId: "handoff",
          status: "unavailable",
          codes: ["unavailable"],
          calls: 0,
          elapsedMs: 0,
          inputTokens: 0,
          outputTokens: 0,
          strategyVersion: "office-context-v1",
        },
      };
      await completeShared(c, id, result, visitor);
      assert.equal(
        (
          await reserveShared(c, id, "same-input", visitor, {
            ...limits,
            total: 1,
          })
        ).kind,
        "cached",
      );
      assert.equal(
        (await reserveShared(c, id, "different-input", visitor, limits)).kind,
        "denied",
      );
      await assert.rejects(() => completeShared(c, id, result, visitor));
    },
  );
  await run(
    "four reserved calls consume the daily call allowance",
    async () => {
      const c = fresh();
      assert.equal(
        (
          await reserveShared(c, randomUUID(), "input", visitor, {
            ...limits,
            dailyCalls: 4,
          })
        ).kind,
        "reserved",
      );
      assert.equal(
        (
          await reserveShared(c, randomUUID(), "input", visitor, {
            ...limits,
            dailyCalls: 4,
          })
        ).kind,
        "denied",
      );
    },
  );
  await run(
    "session allowance holds independently of IP and total caps",
    async () => {
      const c = fresh();
      assert.equal(
        (
          await reserveShared(c, randomUUID(), "input", visitor, {
            ...limits,
            session: 1,
          })
        ).kind,
        "reserved",
      );
      assert.equal(
        (
          await reserveShared(c, randomUUID(), "input", visitor, {
            ...limits,
            session: 1,
          })
        ).kind,
        "denied",
      );
    },
  );
  await run("IP allowance survives a different signed guest", async () => {
    const c = fresh();
    assert.equal(
      (
        await reserveShared(c, randomUUID(), "input", visitor, {
          ...limits,
          ip: 1,
        })
      ).kind,
      "reserved",
    );
    assert.equal(
      (
        await reserveShared(
          c,
          randomUUID(),
          "input",
          { ...visitor, session: digest("other-session") },
          { ...limits, ip: 1 },
        )
      ).kind,
      "denied",
    );
  });
  await run("seven transactions per minute cap holds", async () => {
    const c = fresh();
    for (let i = 0; i < 7; i++)
      assert.equal(
        (await reserveShared(c, randomUUID(), "input", visitor, limits)).kind,
        "reserved",
      );
    assert.equal(
      (await reserveShared(c, randomUUID(), "input", visitor, limits)).kind,
      "denied",
    );
  });
  await run("provider cooldown is shared across guests", async () => {
    const c = fresh(),
      id = randomUUID();
    await reserveShared(c, id, "input", visitor, limits);
    await completeShared(
      c,
      id,
      {
        encounter: null,
        trace: {
          requestId: id,
          blueprintId: "handoff",
          status: "unavailable",
          codes: ["rate_limited"],
          retryAfterMs: 60000,
          calls: 1,
          elapsedMs: 1,
          inputTokens: 0,
          outputTokens: 0,
          strategyVersion: "office-context-v1",
        },
      },
      visitor,
    );
    assert.equal(
      (
        await reserveShared(
          c,
          randomUUID(),
          "input",
          { ...visitor, session: digest("new-guest") },
          limits,
        )
      ).kind,
      "denied",
    );
  });
  await run(
    "parallel session issuance caps at ten per IP per hour",
    async () => {
      const c = fresh();
      const result = await Promise.all(
        Array.from({ length: 16 }, () => allowSessionMint(c, visitor.ip)),
      );
      assert.equal(result.filter(Boolean).length, 10);
    },
  );
  const report = {
    date: new Date().toISOString(),
    source: "live-upstash-synthetic-reservations",
    providerCalls: 0,
    checks: records,
  };
  await writeFile(
    "outputs/shared-store-verification.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  for (const c of configs) {
    const keys = await redisCommand(c, ["KEYS", `cl:{${c.namespace}}:*`]);
    if (Array.isArray(keys) && keys.length) {
      assert.ok(keys.every((k) => k.startsWith(`cl:{${namespace}-`)));
      await redisCommand(c, ["DEL", ...keys]);
    }
  }
}

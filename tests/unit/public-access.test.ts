import { validHumanVerdict } from "../../src/server/bot-check.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  publicAccess,
  sameOrigin,
  mintSession,
  readSession,
  privateVisitor,
  SESSION_COOKIE,
} from "../../src/server/public-access.ts";
import { directorConfig } from "../../src/server/budget.ts";
import {
  redisCommand,
  reserveShared,
  completeShared,
  allowSessionMint,
} from "../../src/server/redis.ts";
const env = {
  VERCEL: "1",
  DIRECTOR_PUBLIC_ORIGIN: "https://game.example.com",
  DIRECTOR_SESSION_SECRET: "fixture-session-secret-with-at-least-32-chars",
  DIRECTOR_STORE: "upstash",
};
const request = (headers: Record<string, string> = {}) =>
  new Request("https://game.example.com/api/director", {
    method: "POST",
    headers: {
      host: "game.example.com",
      origin: "https://game.example.com",
      "sec-fetch-site": "same-origin",
      ...headers,
    },
  });
test("public AI requires exact HTTPS origin, platform mode, shared storage and a strong signing secret", () => {
  assert.ok(publicAccess(env));
  assert.ok(sameOrigin(request(), env));
  const deploymentEnv = { ...env, VERCEL_URL: "game-abc123-owner.vercel.app" };
  const deploymentRequest = new Request(
    "https://game-abc123-owner.vercel.app/api/director",
    {
      headers: {
        host: "game-abc123-owner.vercel.app",
        origin: "https://game-abc123-owner.vercel.app",
      },
    },
  );
  assert.equal(sameOrigin(deploymentRequest, deploymentEnv), true);
  assert.equal(sameOrigin(deploymentRequest, env), false);
  for (const patch of [
    { DIRECTOR_PUBLIC_ORIGIN: "http://game.example.com" },
    { DIRECTOR_PUBLIC_ORIGIN: "https://game.example.com/path" },
    { DIRECTOR_SESSION_SECRET: "short" },
    { DIRECTOR_STORE: "local" },
    { VERCEL: "0" },
  ])
    assert.equal(publicAccess({ ...env, ...patch }), null);
  for (const headers of [
    { origin: "https://attacker.example" },
    { host: "attacker.example" },
    { "sec-fetch-site": "cross-site" },
  ] as Record<string, string>[])
    assert.equal(sameOrigin(request(headers), env), false);
  assert.equal(
    sameOrigin(
      new Request("https://other.example/api/director", {
        headers: {
          origin: env.DIRECTOR_PUBLIC_ORIGIN,
          host: "game.example.com",
        },
      }),
      env,
    ),
    false,
  );
  assert.equal(
    sameOrigin(
      new Request("http://127.0.0.1:3100/api/director", {
        headers: { origin: "http://127.0.0.1:3100", host: "127.0.0.1:3100" },
      }),
      {},
    ),
    true,
  );
  assert.equal(sameOrigin(request(), {}), false);
});
test("signed guest sessions reject tampering, expiry and cross-secret tokens; quota identities never retain raw IP", () => {
  const now = 1800000000000,
    session = mintSession(env.DIRECTOR_SESSION_SECRET, now);
  const req = request({
    cookie: `${SESSION_COOKIE}=${session.token}`,
    "x-vercel-forwarded-for": "192.0.2.45",
  });
  assert.equal(readSession(req, env.DIRECTOR_SESSION_SECRET, now), session.id);
  assert.equal(readSession(req, "different-secret", now), null);
  assert.equal(
    readSession(req, env.DIRECTOR_SESSION_SECRET, now + 86400000),
    null,
  );
  assert.equal(readSession(req, env.DIRECTOR_SESSION_SECRET, now - 1000), null);
  assert.equal(
    readSession(
      request({ cookie: `${SESSION_COOKIE}=${session.token.slice(0, -1)}!` }),
      env.DIRECTOR_SESSION_SECRET,
      now,
    ),
    null,
  );
  const visitor = privateVisitor(req, env.DIRECTOR_SESSION_SECRET, session.id)!;
  assert.match(visitor.ip, /^[a-f0-9]{64}$/);
  assert.match(visitor.session, /^[a-f0-9]{64}$/);
  assert.equal(JSON.stringify(visitor).includes("192.0.2.45"), false);
  assert.equal(
    privateVisitor(
      request({ "x-forwarded-for": "192.0.2.45" }),
      env.DIRECTOR_SESSION_SECRET,
      session.id,
    ),
    null,
  );
});
test("serverless config refuses local or paid fallback and requires a pinned dedicated Redis endpoint", () => {
  const base = {
    ...env,
    DIRECTOR_ENABLED: "true",
    DIRECTOR_PROVIDER: "groq",
    DIRECTOR_BILLING_MODE: "free",
    DIRECTOR_GROQ_FREE_PLAN_CONFIRMED: "true",
    GROQ_API_KEY: "fixture-only",
    DIRECTOR_MODEL: "openai/gpt-oss-120b",
    DIRECTOR_MAX_TRANSACTIONS: "1000",
    DIRECTOR_MAX_DAILY_REQUESTS: "400",
    DIRECTOR_MAX_USD: "0",
    UPSTASH_REDIS_REST_URL: "https://test.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "fixture-only-not-a-real-token",
    DIRECTOR_QUOTA_NAMESPACE: "launch-test",
  };
  const config = directorConfig(base);
  assert.ok(config?.store);
  assert.equal(config.stateDir, "");
  assert.equal(config.reservationUSD, 0);
  for (const patch of [
    { DIRECTOR_STORE: "local" },
    { DIRECTOR_PROVIDER: "openai" },
    { UPSTASH_REDIS_REST_URL: "http://test.upstash.io" },
    { UPSTASH_REDIS_REST_URL: "https://attacker.example" },
    { UPSTASH_REDIS_REST_URL: "https://test.upstash.io/path" },
    { UPSTASH_REDIS_REST_TOKEN: "" },
    { DIRECTOR_QUOTA_NAMESPACE: "bad namespace" },
  ])
    assert.equal(directorConfig({ ...base, ...patch }), null);
});
const store = {
  url: "https://test.upstash.io",
  token: "fixture-only-not-real",
  namespace: "unit-test",
};
const visitor = { ip: "a".repeat(64), session: "b".repeat(64) };
test("shared transport keeps credentials in headers and passes one atomic script with all quota checks", async () => {
  let calls = 0;
  const transport: typeof fetch = async (url, init) => {
    calls++;
    assert.equal(url, store.url);
    assert.equal(
      new Headers(init?.headers).get("Authorization"),
      `Bearer ${store.token}`,
    );
    const body = String(init?.body);
    assert.equal(body.includes(store.token), false);
    const command = JSON.parse(body);
    assert.equal(command[0], "EVAL");
    assert.equal(command[2], 6);
    assert.ok(command[1].includes("ZREMRANGEBYSCORE"));
    assert.ok(command[1].includes("blockedUntil"));
    assert.ok(command[1].includes("HINCRBY"));
    assert.ok(command[1].includes("redis.call('TIME')"));
    return Response.json({ result: ["reserved"] });
  };
  assert.deepEqual(
    await reserveShared(
      store,
      crypto.randomUUID(),
      "hash",
      visitor,
      { total: 100, dailyCalls: 40, session: 6, ip: 12 },
      transport,
    ),
    { kind: "reserved" },
  );
  assert.equal(calls, 1);
});
test("shared store errors, corrupt replies, failed completions and mint limits fail closed without HTTP retry", async () => {
  let calls = 0;
  const failed: typeof fetch = async () => {
    calls++;
    return new Response("unavailable", { status: 503 });
  };
  await assert.rejects(() => redisCommand(store, ["PING"], failed));
  assert.equal(calls, 1);
  await assert.rejects(() =>
    redisCommand(store, ["PING"], async () =>
      Response.json({ error: "private-server-message" }),
    ),
  );
  await assert.rejects(() =>
    reserveShared(
      store,
      crypto.randomUUID(),
      "hash",
      visitor,
      { total: 100, dailyCalls: 40, session: 6, ip: 12 },
      async () => Response.json({ result: ["cached", "broken-json"] }),
    ),
  );
  assert.equal(
    await allowSessionMint(store, visitor.ip, async () =>
      Response.json({ result: 11 }),
    ),
    false,
  );
  const result = {
    encounter: null,
    trace: {
      requestId: crypto.randomUUID(),
      blueprintId: "handoff",
      status: "unavailable" as const,
      codes: ["rate_limited" as const],
      calls: 1,
      elapsedMs: 1,
      inputTokens: 0,
      outputTokens: 0,
      strategyVersion: "office-context-v1" as const,
    },
  };
  await assert.rejects(() =>
    completeShared(store, result.trace.requestId, result, visitor, async () =>
      Response.json({ result: 0 }),
    ),
  );
});

test("malformed or uncertain bot-verification replies fail closed", () => {
  assert.equal(validHumanVerdict({ isHuman: true, isBot: false }), true);
  for (const value of [
    null,
    {},
    { error: "verification unavailable" },
    { isHuman: true },
    { isHuman: false, isBot: false },
    { isHuman: true, isBot: true },
  ])
    assert.equal(validHumanVerdict(value), false);
});

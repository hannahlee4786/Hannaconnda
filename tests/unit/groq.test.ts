import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { groqProvider, configuredProvider } from "../../src/server/provider.ts";
import {
  ProviderRateLimitError,
  ProviderRequestError,
} from "../../src/server/provider-error.ts";
import { directorConfig, reserve, complete } from "../../src/server/budget.ts";
import type { ProviderInput } from "../../src/server/director.ts";
import {
  STRATEGY_VERSION,
  ResultSchema,
} from "../../src/director/contracts.ts";
import { createCareer, offers } from "../../src/core/career.ts";
import { directEncounter } from "../../src/server/director.ts";
const base = {
  DIRECTOR_ENABLED: "true",
  DIRECTOR_PROVIDER: "groq",
  DIRECTOR_BILLING_MODE: "free",
  GROQ_API_KEY: "fixture-only-not-a-real-key",
  DIRECTOR_MODEL: "openai/gpt-oss-120b",
  DIRECTOR_GROQ_FREE_PLAN_CONFIRMED: "true",
  DIRECTOR_STATE_DIR: "/tmp/groq-test-state",
  DIRECTOR_MAX_TRANSACTIONS: "12",
  DIRECTOR_MAX_DAILY_REQUESTS: "48",
  DIRECTOR_MAX_USD: "0",
  DIRECTOR_SPEND_AUTHORIZED: "false",
};
const input: ProviderInput = {
  kind: "generate",
  instructions: "Write a fictional scene.",
  data: { cue: "The file is ready." },
  schema: {
    type: "object",
    properties: { scene: { type: "string" } },
    required: ["scene"],
    additionalProperties: false,
  },
  signal: new AbortController().signal,
};
test("Groq Free configuration accepts zero USD only with explicit Free-plan confirmation and a pinned model", () => {
  const config = directorConfig(base)!;
  assert.ok(config);
  assert.equal(config.reservationUSD, 0);
  assert.equal(config.maxUSD, 0);
  assert.equal(config.billingMode, "free");
  assert.equal(configuredProvider(config).name, "groq");
  for (const patch of [
    { DIRECTOR_GROQ_FREE_PLAN_CONFIRMED: "false" },
    { DIRECTOR_BILLING_MODE: "paid" },
    { DIRECTOR_MODEL: "some-other-model" },
    { GROQ_API_KEY: "" },
    { DIRECTOR_MAX_USD: "1" },
    { DIRECTOR_MAX_DAILY_REQUESTS: "1001" },
    { DIRECTOR_MAX_TRANSACTIONS: "0" },
    { DIRECTOR_PROVIDER: "grok" },
  ])
    assert.equal(directorConfig({ ...base, ...patch }), null);
  assert.equal(
    directorConfig({
      ...base,
      DIRECTOR_PROVIDER: "openai",
      OPENAI_API_KEY: "fixture",
    }),
    null,
    "Free-mode configuration must not enable paid OpenAI",
  );
});
test("Groq transport pins endpoint/model, strict JSON, low hidden reasoning and bounded output without secret in body", async () => {
  let calls = 0;
  const provider = groqProvider(
    {
      key: "test-private-key",
      model: base.DIRECTOR_MODEL,
      freePlanConfirmed: true,
    },
    async (url, init) => {
      calls++;
      assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
      assert.equal(
        (init!.headers as Record<string, string>).Authorization,
        "Bearer test-private-key",
      );
      const body = JSON.parse(init!.body as string);
      assert.ok(!JSON.stringify(body).includes("test-private-key"));
      assert.equal(body.model, base.DIRECTOR_MODEL);
      assert.equal(body.response_format.json_schema.strict, true);
      assert.equal(body.reasoning_effort, "low");
      assert.equal(body.include_reasoning, false);
      assert.equal(body.reasoning_format, undefined);
      assert.equal(body.max_completion_tokens, 1500);
      assert.equal(body.stream, false);
      assert.equal(body.tools, undefined);
      return Response.json({
        model: base.DIRECTOR_MODEL,
        choices: [
          {
            finish_reason: "stop",
            message: { content: '{"scene":"Fictional office scene"}' },
          },
        ],
        usage: { prompt_tokens: 100, completion_tokens: 30 },
      });
    },
  );
  assert.deepEqual(await provider.call(input), {
    value: { scene: "Fictional office scene" },
    inputTokens: 100,
    outputTokens: 30,
  });
  assert.equal(calls, 1);
  for (const config of [
    { key: "test", model: base.DIRECTOR_MODEL, freePlanConfirmed: false },
    { key: "test", model: "unapproved-model", freePlanConfirmed: true },
  ])
    await assert.rejects(
      groqProvider(config, async () => {
        throw Error("must not call transport");
      }).call(input),
      /unavailable/,
    );
});
test("Groq refusal, truncation, model substitution, malformed response and HTTP failure never return a candidate", async () => {
  const good = {
    model: base.DIRECTOR_MODEL,
    choices: [{ finish_reason: "stop", message: { content: "{}" } }],
    usage: { prompt_tokens: 10, completion_tokens: 10 },
  };
  for (const value of [
    { ...good, model: "another-model" },
    {
      ...good,
      choices: [{ finish_reason: "length", message: { content: "{}" } }],
    },
    {
      ...good,
      choices: [
        {
          finish_reason: "stop",
          message: { refusal: "refused", content: "{}" },
        },
      ],
    },
    {
      ...good,
      choices: [
        { finish_reason: "stop", message: { tool_calls: [], content: "{}" } },
      ],
    },
    { ...good, choices: [] },
    {
      ...good,
      choices: [{ finish_reason: "stop", message: { content: "broken JSON" } }],
    },
  ])
    await assert.rejects(
      groqProvider(
        { key: "test", model: base.DIRECTOR_MODEL, freePlanConfirmed: true },
        async () => Response.json(value),
      ).call(input),
    );
  await assert.rejects(
    groqProvider(
      { key: "test", model: base.DIRECTOR_MODEL, freePlanConfirmed: true },
      async () =>
        new Response("Never expose this provider body", { status: 401 }),
    ).call(input),
    (e) =>
      e instanceof ProviderRequestError &&
      e.httpStatus === 401 &&
      e.message === "provider_error",
  );
});
test("quota errors stop without retry and preserve a bounded cooldown across server restarts", async () => {
  const dir = await mkdtemp(join(tmpdir(), "groq-quota-"));
  const config = directorConfig({ ...base, DIRECTOR_STATE_DIR: dir })!;
  try {
    let calls = 0;
    const provider = groqProvider(
      { key: "test", model: base.DIRECTOR_MODEL, freePlanConfirmed: true },
      async () => {
        calls++;
        return new Response("quota", {
          status: 429,
          headers: { "Retry-After": "90" },
        });
      },
    );
    await assert.rejects(
      provider.call(input),
      (e) => e instanceof ProviderRateLimitError && e.retryAfterMs === 90000,
    );
    assert.equal(calls, 1);
    const g = createCareer("groq-quota"),
      b = offers(g)[0],
      id = crypto.randomUUID();
    assert.equal((await reserve(config, id, "quota")).kind, "reserved");
    const result = await directEncounter(
      g,
      b.id,
      id,
      provider,
      new AbortController().signal,
    );
    assert.equal(result.encounter, null);
    assert.equal(result.trace.calls, 1);
    assert.equal(result.trace.retryAfterMs, 90000);
    assert.equal(g.learning.clock, 0);
    await complete(config, id, result);
    assert.equal(
      (await reserve({ ...config }, crypto.randomUUID(), "blocked")).kind,
      "denied",
    );
    assert.equal((await reserve(config, id, "quota")).kind, "cached");
    const ledger = JSON.parse(await readFile(join(dir, "ledger.json"), "utf8"));
    assert.ok(ledger.blockedUntil > Date.now());
    assert.equal(ledger.reservedUSD, 0);
    assert.equal(calls, 2);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("Free-plan rolling daily request reservations and global transaction caps remain durable at zero dollars", async () => {
  const dir = await mkdtemp(join(tmpdir(), "groq-caps-"));
  const config = directorConfig({
    ...base,
    DIRECTOR_STATE_DIR: dir,
    DIRECTOR_MAX_DAILY_REQUESTS: "4",
    DIRECTOR_MAX_TRANSACTIONS: "2",
  })!;
  try {
    const now = Date.now();
    assert.equal(
      (await reserve(config, crypto.randomUUID(), "first", now)).kind,
      "reserved",
    );
    assert.equal(
      (await reserve(config, crypto.randomUUID(), "same-day", now)).kind,
      "denied",
    );
    assert.equal(
      (await reserve(config, crypto.randomUUID(), "next-day", now + 86400001))
        .kind,
      "reserved",
    );
    assert.equal(
      (
        await reserve(
          config,
          crypto.randomUUID(),
          "over-total",
          now + 172800002,
        )
      ).kind,
      "denied",
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("Groq provenance is preserved in accepted results, independent of injected test transports", async () => {
  const g = createCareer("groq-provenance"),
    b = offers(g)[0];
  let calls = 0;
  const provider = groqProvider(
    { key: "test", model: base.DIRECTOR_MODEL, freePlanConfirmed: true },
    async () => {
      calls++;
      const data =
        calls === 1
          ? {
              scene: `The office is preparing a fictional supplier demonstration in the training room. A cardboard prototype is blocking the guest screen, and the team has brought a pile of last month's attendance sheets instead of the agenda. ${b.cue}`,
              angle: "A supplier demo rehearsal",
              cue: b.cue,
              replies: b.choices.map(({ id, text }) => ({
                id,
                text: `My approach: ${text}`,
              })),
            }
          : {
              verdict: "accept",
              bestChoiceId: b.choices.find((c) => c.grade === 2)!.id,
              requiredFactsPreserved: true,
              difficultyAppropriate: true,
              distractorsPlausible: true,
              assessments: b.choices.map(
                ({ id, grade, reaction, explanation }) => ({
                  id,
                  grade,
                  reaction,
                  explanation,
                }),
              ),
              reasons: [],
            };
      return Response.json({
        model: base.DIRECTOR_MODEL,
        choices: [
          { finish_reason: "stop", message: { content: JSON.stringify(data) } },
        ],
        usage: { prompt_tokens: 200, completion_tokens: 100 },
      });
    },
  );
  const result = await directEncounter(
    g,
    b.id,
    crypto.randomUUID(),
    provider,
    new AbortController().signal,
  );
  assert.ok(ResultSchema.safeParse(result).success);
  assert.equal(result.encounter?.provider, "groq");
  assert.equal(result.encounter?.strategyVersion, STRATEGY_VERSION);
  assert.equal(calls, 2);
});

test("a live-discovered scripted reply or resolved outcome is rejected before review/scoring", async () => {
  const { validateCandidate } =
    await import("../../src/director/validation.ts");
  const { QUESTION_BY_ID } = await import("../../src/content/catalog.ts");
  const b = QUESTION_BY_ID.handoff;
  const intro =
    "The office is preparing a supplier demonstration in a borrowed training room. The guest screen is showing last month's attendance sheet, and Robin asks about a file that was promised yesterday.";
  for (const extra of [
    `You: “${b.choices.find((c) => c.grade === 2)!.text.replace(/'/g, "’")}”`,
    "Jules: I'll handle it.",
    "You click send and the file lands in Robin's inbox.",
  ]) {
    const checked = validateCandidate(
      { scene: `${intro}\n${b.cue}\n${extra}`, angle: "A scripted response" },
      b,
      [],
    );
    assert.equal(checked.code, "answer_leak");
  }
});

test("a transient Groq JSON rejection uses only the director's one repair allowance", async () => {
  const { QUESTION_BY_ID } = await import("../../src/content/catalog.ts");
  const g = createCareer("groq-json-repair"),
    b = QUESTION_BY_ID[offers(g)[0].id];
  let calls = 0;
  const provider = groqProvider(
    { key: "test", model: base.DIRECTOR_MODEL, freePlanConfirmed: true },
    async () => {
      calls++;
      if (calls === 1)
        return Response.json(
          {
            error: {
              code: "json_validate_failed",
              failed_generation: "Never retain model reasoning.",
            },
          },
          { status: 400 },
        );
      const value =
        calls === 2
          ? {
              scene: `The office is rehearsing a supplier demonstration in the training room. A cardboard prototype is blocking the guest screen, and a stack of last month's attendance sheets has replaced the agenda. ${b.cue}`,
              angle: "Supplier demonstration rehearsal",
              cue: b.cue,
              replies: b.choices.map(({ id, text }) => ({
                id,
                text: `My approach: ${text}`,
              })),
            }
          : {
              verdict: "accept",
              bestChoiceId: b.choices.find((c) => c.grade === 2)!.id,
              requiredFactsPreserved: true,
              difficultyAppropriate: true,
              distractorsPlausible: true,
              assessments: b.choices.map(
                ({ id, grade, reaction, explanation }) => ({
                  id,
                  grade,
                  reaction,
                  explanation,
                }),
              ),
              reasons: [],
            };
      return Response.json({
        model: base.DIRECTOR_MODEL,
        choices: [
          {
            finish_reason: "stop",
            message: { content: JSON.stringify(value) },
          },
        ],
        usage: { prompt_tokens: 200, completion_tokens: 100 },
      });
    },
  );
  const result = await directEncounter(
    g,
    b.id,
    crypto.randomUUID(),
    provider,
    new AbortController().signal,
  );
  assert.ok(result.encounter);
  assert.equal(result.trace.calls, 3);
  assert.deepEqual(result.trace.codes, ["bad_schema"]);
  assert.equal(calls, 3);
  let failed = 0;
  const unavailable = groqProvider(
    { key: "test", model: base.DIRECTOR_MODEL, freePlanConfirmed: true },
    async () => {
      failed++;
      return Response.json(
        { error: { code: "json_validate_failed" } },
        { status: 400 },
      );
    },
  );
  const rejected = await directEncounter(
    g,
    b.id,
    crypto.randomUUID(),
    unavailable,
    new AbortController().signal,
  );
  assert.equal(rejected.encounter, null);
  assert.equal(failed, 2);
  assert.equal(g.learning.clock, 0);
});

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHmac, randomUUID } from "node:crypto";
import { createPreview } from "../src/core/preview.ts";
import { reduceCareer } from "../src/core/career.ts";
import { defaultBrief, LESSONS } from "../src/team/tasks.ts";
import { directTeam } from "../src/server/team.ts";
import { configuredProvider } from "../src/server/provider.ts";
import { reserve, complete, requestHash } from "../src/server/budget.ts";
import { redisCommand } from "../src/server/redis.ts";
import { validGame } from "../src/persistence/save.ts";
// Explicit operator-only verification. Uses the existing production shared
// namespace and conservative launch caps, never a fresh or refunded allowance.
if (!process.argv.includes("--live"))
  throw Error(
    "Pass --live for at most two Groq Free transactions (eight calls). No call made.",
  );
const credentials = JSON.parse(
  await readFile(".director-local/launch-secrets.json", "utf8"),
);
const config = {
  provider: "groq",
  billingMode: "free",
  key: credentials.GROQ_API_KEY,
  model: "openai/gpt-oss-120b",
  stateDir: "",
  maxUSD: 0,
  reservationUSD: 0,
  maxTransactions: 1000,
  maxDailyRequests: 400,
  store: {
    url: credentials.UPSTASH_REDIS_REST_URL,
    token: credentials.UPSTASH_REDIS_REST_TOKEN,
    namespace: "corporate-ladder-launch-v1",
  },
};
const digest = (s) =>
  createHmac("sha256", credentials.DIRECTOR_SESSION_SECRET)
    .update(s)
    .digest("hex");
const visitor = {
  session: digest("team-smoke-operator-2026-11-29"),
  ip: digest("team-smoke-operator-local"),
};
const quota = async () => ({
  total: await redisCommand(config.store, [
    "HGET",
    "cl:{corporate-ladder-launch-v1}:global",
    "total",
  ]),
  dayReservations: await redisCommand(config.store, [
    "ZCARD",
    "cl:{corporate-ladder-launch-v1}:day",
  ]),
});
let game = createPreview(5, "live-team-verification");
function act(payload) {
  const r = reduceCareer(game, {
    ...payload,
    careerId: game.id,
    expectedRevision: game.revision,
  });
  if (!r.ok) throw Error(r.error);
  game = r.state;
}
act({ type: "team-start", brief: defaultBrief(5) });
const report = {
  date: new Date().toISOString(),
  source: "live",
  boundary:
    "Actual server orchestrator, Groq transport, simulated tools, reducer and shared durable budget. CLI operator; not a hosted BotID/browser end-to-end claim.",
  quotaBefore: await quota(),
  transactions: [],
  providerCalls: [],
};
const rawProvider = configuredProvider(config);
const provider = {
  ...rawProvider,
  async call(input) {
    const output = await rawProvider.call(input);
    report.providerCalls.push({
      kind: input.kind,
      value: output.value,
      inputTokens: output.inputTokens,
      outputTokens: output.outputTokens,
    });
    return output;
  },
};
try {
  for (const operation of ["assignment", "evaluate"]) {
    if (operation === "evaluate") {
      const run = game.team.active?.run;
      const lesson = Object.keys(LESSONS).find((id) =>
        run?.checks.some(
          (c) => !c.met && LESSONS[id].checks.some((k) => c.id.endsWith(k)),
        ),
      );
      if (!lesson) {
        report.evaluationSkipped =
          "No eligible observed failure. No candidate invented.";
        break;
      }
      act({ type: "team-coach", lesson });
    }
    const requestId = randomUUID();
    act({ type: "team-request", requestId });
    const reservation = await reserve(
      config,
      requestId,
      requestHash({ type: "team", game, operation }),
      Date.now(),
      visitor,
    );
    if (reservation.kind !== "reserved") {
      report.blocked = "Shared budget denied; no provider call made.";
      break;
    }
    const result = await directTeam(
      game,
      requestId,
      operation,
      provider,
      new AbortController().signal,
    );
    await complete(config, requestId, result, visitor);
    report.transactions.push({ operation, result });
    if (result.error) break;
    act({ type: "team-result", result });
  }
  report.validRestorableGame = validGame(game);
  report.activeStrategy = game.team.lessons;
  report.strategyVersion = game.team.version;
  report.quotaAfter = await quota();
} finally {
  await mkdir("outputs/agent-live", { recursive: true });
  await writeFile(
    "outputs/agent-live/team-latest.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      {
        source: report.source,
        transactions: report.transactions.map((t) => ({
          operation: t.operation,
          error: t.result.error,
          calls: t.result.calls,
          score: t.result.run
            ? `${t.result.run.score}/${t.result.run.total}`
            : undefined,
          evaluation: t.result.evaluation,
        })),
        validRestorableGame: report.validRestorableGame,
        quotaBefore: report.quotaBefore,
        quotaAfter: report.quotaAfter,
        blocked: report.blocked,
      },
      null,
      2,
    ),
  );
}

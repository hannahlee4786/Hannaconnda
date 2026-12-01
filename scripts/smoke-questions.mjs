import { mkdir, writeFile, readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import {
  directorConfig,
  reserve,
  complete,
  requestHash,
} from "../src/server/budget.ts";
import { configuredProvider } from "../src/server/provider.ts";
import { directEncounter } from "../src/server/director.ts";
import { createPreview } from "../src/core/preview.ts";
import { offers, reduceCareer } from "../src/core/career.ts";
import {
  readSave,
  writeSave,
  DEFAULT_SETTINGS,
} from "../src/persistence/save.ts";

// Explicit local operator check; never part of check, CI or browser regression.
// Uses the existing configured ledger without changing limits or minting a store.
if (!process.argv.includes("--live"))
  throw Error(
    "Pass --live for at most two Groq Free transactions. No call made.",
  );
const config = directorConfig();
if (
  !config ||
  config.provider !== "groq" ||
  config.billingMode !== "free" ||
  config.store
)
  throw Error(
    "An existing local-ledger Groq Free configuration is required. No call made.",
  );
const transport = configuredProvider(config);
const drafts = [];
const provider = {
  ...transport,
  async call(input) {
    const output = await transport.call(input);
    // Structured fictional output only; never request headers, keys, provider
    // errors or hidden reasoning. Helps diagnose a rejected high-rank draft.
    drafts.push({ kind: input.kind, value: output.value });
    await writeFile(
      "outputs/agent-live/adaptive-question-drafts-latest.json",
      JSON.stringify(drafts, null, 2),
      { mode: 0o600 },
    );
    return output;
  },
};
let report = {
  source: "live",
  date: new Date().toISOString(),
  boundary:
    "Local server orchestrator, actual Groq Free transport, existing local durable allowance, synthetic preview careers. Not public hosting or an educational improvement study.",
  cases: [],
};
await mkdir("outputs/agent-live", { recursive: true });
if (process.argv.includes("--resume")) {
  const previous = JSON.parse(
    await readFile("outputs/agent-live/adaptive-questions-latest.json", "utf8"),
  );
  if (previous.source !== "live" || !Array.isArray(previous.cases))
    throw Error("Invalid prior live report.");
  report = previous;
}
const recheck = Number(
  process.argv.find((arg) => arg.startsWith("--recheck="))?.split("=")[1] ?? 0,
);
for (const rank of [1, 7]) {
  if (
    rank !== recheck &&
    report.cases.some((c) => c.rank === rank && c.encounter && c.replayStable)
  )
    continue;
  let game = createPreview(rank, `adaptive-live-rank-${rank}`);
  const q = offers(game)[0],
    requestId = crypto.randomUUID();
  const reservation = await reserve(
    config,
    requestId,
    requestHash({ game, blueprintId: q.id }),
  );
  if (reservation.kind !== "reserved") {
    report.blocked =
      "Existing local allowance denied. No further provider calls made.";
    break;
  }
  const result = await directEncounter(
    game,
    q.id,
    requestId,
    provider,
    new AbortController().signal,
  );
  await complete(config, requestId, result);
  let replayStable = false;
  if (result.encounter) {
    const act = (payload) => {
      const r = reduceCareer(game, {
        ...payload,
        careerId: game.id,
        expectedRevision: game.revision,
      });
      if (!r.ok) throw Error(`Invalid local smoke transition: ${r.error}`);
      game = r.state;
    };
    act({ type: "start", questionId: q.id, encounter: result.encounter });
    act({
      type: "reply",
      questionId: q.id,
      sessionId: game.active.id,
      choiceId: q.choices.find((c) => c.grade === 2).id,
    });
    let raw = "";
    if (
      !writeSave(
        {
          getItem: () => raw,
          setItem: (_, v) => {
            raw = v;
          },
          removeItem() {},
        },
        game,
        DEFAULT_SETTINGS,
      )
    )
      throw Error("Live question save was rejected.");
    const restored = readSave({
      getItem: () => raw,
      setItem() {
        throw Error("read-only");
      },
      removeItem() {},
    });
    replayStable =
      restored.kind === "ok" &&
      isDeepStrictEqual(restored.save.game, game) &&
      game.learning.clock === 1 &&
      game.readiness === 2;
    if (!replayStable)
      throw Error("Live result did not survive its scored save roundtrip.");
  }
  const previousCase = report.cases.find((c) => c.rank === rank);
  if (previousCase) {
    report.attempts ??= [];
    report.attempts.push(previousCase);
    report.cases = report.cases.filter((c) => c.rank !== rank);
  }
  report.cases.push({
    rank,
    trace: result.trace,
    encounter: result.encounter,
    replayStable,
  });
  console.log(
    JSON.stringify({
      rank,
      accepted: !!result.encounter,
      calls: result.trace.calls,
      codes: result.trace.codes,
      replayStable,
    }),
  );
  await writeFile(
    "outputs/agent-live/adaptive-questions-latest.json",
    JSON.stringify(report, null, 2),
    { mode: 0o600 },
  );
}
await writeFile(
  "outputs/agent-live/adaptive-questions-latest.json",
  JSON.stringify(report, null, 2),
  { mode: 0o600 },
);
if (report.cases.length !== 2 || report.cases.some((c) => !c.encounter))
  process.exitCode = 1;

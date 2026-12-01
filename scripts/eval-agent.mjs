import { createHash } from "node:crypto";
import { format } from "prettier";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createPreview } from "../src/core/preview.ts";
import {
  QUESTION_BY_ID,
  questionRank,
  CONTENT_VERSION,
} from "../src/content/catalog.ts";
import { directEncounter } from "../src/server/director.ts";
import { configuredProvider } from "../src/server/provider.ts";
import {
  directorConfig,
  reserve,
  complete,
  requestHash,
} from "../src/server/budget.ts";
import {
  INCUMBENT,
  CANDIDATE,
  assessExperiment,
  developmentReady,
} from "../src/director/strategy.ts";
const live = process.argv.includes("--live"),
  config = live ? directorConfig() : null;
if (live && (!config || process.env.DIRECTOR_EVAL_LIVE_AUTHORIZED !== "true"))
  throw Error(
    "Live evaluation needs configured provider access, spend limits and DIRECTOR_EVAL_LIVE_AUTHORIZED=true. No calls made.",
  );
const manifest = JSON.parse(
  await readFile(
    new URL("../tests/agent-eval/cases.json", import.meta.url),
    "utf8",
  ),
);
const heldout = process.argv.includes("--heldout");
if (live && heldout) {
  const approvalPath = process.argv
    .find((v) => v.startsWith("--development-review="))
    ?.split("=")
    .slice(1)
    .join("=");
  if (!approvalPath)
    throw Error(
      "Held-out calls need --development-review=<reviewed report> after the development comparison.",
    );
  const review = JSON.parse(await readFile(approvalPath, "utf8"));
  if (
    review.source !== "live" ||
    review.phase !== "development" ||
    review.manifest !== manifest.version ||
    review.approvedForHeldout !== true ||
    new Set(
      (review.approvedBy ?? []).filter(
        (v) => typeof v === "string" && v.trim(),
      ),
    ).size < 2 ||
    !Array.isArray(review.trials) ||
    !developmentReady(manifest.cases, review.trials)
  )
    throw Error(
      "Development results need complete independent review and two explicit approvals before held-out calls.",
    );
}
const phase = live ? (heldout ? "heldout" : "development") : "offline-all";
const selectedCases = live
  ? manifest.cases.filter((c) => c.split === phase)
  : manifest.cases;
const trials = [],
  details = [];
const runId = Date.now();
await mkdir(live ? "outputs/agent-live" : "outputs", { recursive: true });
const file = live
  ? `outputs/agent-live/${runId}-${phase}.json`
  : "outputs/agent-offline-evaluation.json";
const progress = async () =>
  writeFile(
    file,
    await format(
      JSON.stringify(
        {
          source: live ? "live" : "injected",
          phase,
          manifest: manifest.version,
          status: "in_progress",
          trials,
          details,
        },
        null,
        2,
      ),
      { parser: "json" },
    ),
  );
await progress();
for (const c of selectedCases)
  for (const strategy of [INCUMBENT, CANDIDATE])
    for (let repeat = 0; repeat < 2; repeat++) {
      const b = QUESTION_BY_ID[c.blueprintId],
        game = createPreview(questionRank(b.id), `eval-${c.id}-${repeat}`),
        requestId = crypto.randomUUID();
      const provider = live
        ? configuredProvider(config)
        : {
            name: "injected",
            model: "offline-fixtures-only",
            async call(input) {
              return {
                value:
                  input.kind === "generate"
                    ? {
                        scene:
                          c.fixture === "missing_cue"
                            ? "A fictional office scene with no required clue."
                            : `The team is rehearsing a fictional supplier demo in a borrowed training room. A cardboard prototype is blocking the guest screen, and someone has brought an old attendance sheet instead of an agenda. ${b.npc} moves the prototype aside and turns to Jules. ${b.cue}`,
                        angle: "A supplier demonstration rehearsal",
                        cue: b.cue,
                        replies: b.choices.map(({ id, text }) => ({
                          id,
                          text: `My approach: ${text}`,
                        })),
                      }
                    : {
                        verdict:
                          c.fixture === "ambiguous_best" ? "reject" : "accept",
                        bestChoiceId:
                          c.fixture === "ambiguous_best"
                            ? null
                            : b.choices.find((v) => v.grade === 2).id,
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
                        reasons:
                          c.fixture === "ambiguous_best"
                            ? ["ambiguous_best"]
                            : [],
                      },
                inputTokens: 300,
                outputTokens: 150,
              };
            },
          };
      let result;
      if (live) {
        const reserved = await reserve(
          config,
          requestId,
          requestHash({ caseId: c.id, strategy, repeat }),
        );
        if (reserved.kind !== "reserved")
          throw Error(
            "Evaluation budget unavailable; stopped before further calls.",
          );
      }
      result = await directEncounter(
        game,
        b.id,
        requestId,
        provider,
        new AbortController().signal,
        { strategyVersion: strategy },
      );
      if (live) await complete(config, requestId, result);
      trials.push({
        caseId: c.id,
        strategy,
        repeat,
        calls: result.trace.calls,
        reservationUSD: live ? config.reservationUSD : 0,
        accepted: !!result.encounter,
        humanValid: null,
        contradiction: false,
        reviewers: [],
      });
      details.push({ caseId: c.id, strategy, repeat, ...result });
      await progress();
    }
const sourceFiles = execFileSync(
  "git",
  [
    "ls-files",
    "--cached",
    "--others",
    "--exclude-standard",
    "src",
    "scripts",
    "tests/agent-eval",
  ],
  { encoding: "utf8" },
)
  .trim()
  .split("\n")
  .filter(Boolean)
  .sort();
const sourceDigest = createHash("sha256");
for (const path of sourceFiles) {
  sourceDigest.update(path + "\0");
  sourceDigest.update(await readFile(path));
}
const source = live ? "live" : "injected";
const report = {
  date: new Date().toISOString(),
  commit: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  workingTree: "May contain uncommitted feature changes; inspect the handoff.",
  sourceTreeSHA256: sourceDigest.digest("hex"),
  limits: {
    maxCalls: 4,
    callMs: 5000,
    transactionMs: 20000,
    maxOutputTokens: 1500,
    reservedInputTokenCeiling: 24000,
  },
  usageNote:
    "Usage covers completed parsed responses. Failed or interrupted calls can have unreported billed usage; reservations are never refunded.",
  source,
  phase,
  manifest: manifest.version,
  contentVersion: CONTENT_VERSION,
  model: live ? config.model : "offline-fixtures-only",
  transactions: trials.length,
  calls: trials.reduce((n, t) => n + t.calls, 0),
  accepted: trials.filter((t) => t.accepted).length,
  comparison: assessExperiment(manifest.cases, trials, source),
  trials,
};
await writeFile(
  file,
  await format(JSON.stringify({ ...report, details }), { parser: "json" }),
);
console.log(
  JSON.stringify({ ...report, trials: undefined, artifact: file }, null, 2),
);

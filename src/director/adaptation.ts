import type { GameState } from "../contracts/first-promotion.ts";
import {
  QUESTION_BY_ID,
  CHAPTERS,
  PHRASE_BY_ID,
  questionRank,
  type Question,
} from "../content/catalog.ts";
import { focusPhrase, stableHash, questionEstimate } from "./practice.ts";
import type { Encounter } from "./contracts.ts";

export const ADAPTATION_VERSION = "ranked-practice-v1" as const;
export const RANK_CHALLENGE = [
  "Recognize an idiom and connect it to one concrete next action.",
  "Distinguish correct wording from an incomplete handoff or poorly timed action.",
  "Separate a plausible recommendation from an unsupported commitment or missing owner.",
  "Compare professional replies that differ in audience, authority or dependency handling.",
  "Weigh credible management responses against capacity, evidence and stakeholder obligations.",
  "Distinguish cross-team alignment from premature commitment, using decision rights and evidence.",
  "Evaluate plausible executive tradeoffs, conditional commitments and portfolio accountability.",
] as const;

// Derived afresh from committed outcomes. No extra calls, autonomous prompt edits,
// hidden difficulty multiplier, or provider-driven changes to the scoring rules.
export function adaptationPlan(game: GameState, q: Question) {
  const phraseId = focusPhrase(q);
  const rows = game.learning.phrases.filter((p) => p.phraseId === phraseId);
  const row =
    questionEstimate(game.learning, q.id) ??
    rows.find((p) => p.skill === q.skill) ??
    [...rows].sort((a, b) => b.last - a.last)[0];
  const recent = game.learning.recent.filter(
    (e) =>
      (phraseId ? e.phraseId === phraseId : e.questionId === q.id) &&
      e.skill === q.skill,
  );
  const last = recent.findLast((e) => e.questionId === q.id) ?? recent.at(-1);
  const struggling = !!row && (last ? last.grade < 2 : row.beta > row.alpha);
  const mastered = !!row && row.streak >= 2 && !struggling;
  const rank = questionRank(q.id);
  const modes = ["new-artifact", "new-audience", "new-handoff"] as const;
  const framingEvidence = modes.map((frame) => {
    const events = recent.filter((e) => e.practice?.reframe === frame);
    return {
      frame,
      attempts: events.length,
      successes: events.filter((e) => e.grade === 2).length,
    };
  });
  const lastFrame = last?.practice?.reframe;
  const reframe = [...framingEvidence].sort((a, b) => {
    // Try another presentation after a miss; successful framings can be reused
    // on a new scene. Explore untried presentations before estimating preference.
    const score = (f: typeof a) =>
      (struggling && f.frame === lastFrame ? -10 : 0) +
      (mastered && f.frame === lastFrame ? -2 : 0) +
      (f.attempts === 0 ? 2 : (f.successes + 1) / (f.attempts + 2));
    return (
      score(b) - score(a) ||
      stableHash(`${game.seed}:${q.id}:${row?.observations ?? 0}:${a.frame}`) -
        stableHash(`${game.seed}:${q.id}:${row?.observations ?? 0}:${b.frame}`)
    );
  })[0].frame;
  const missed = [...recent].reverse().find((e) => e.grade < 2 && e.choiceId);
  const misconception =
    missed &&
    (missed.misconception ??
      QUESTION_BY_ID[missed.questionId].choices.find(
        (c) => c.id === missed.choiceId,
      )?.explanation);
  const untestedLingo = [...new Set(CHAPTERS[rank].ordinary.map(focusPhrase))]
    .filter(
      (id): id is string =>
        !!id && !game.learning.phrases.some((p) => p.phraseId === id),
    )
    .map((id) => ({ id, text: PHRASE_BY_ID[id].text }));
  return {
    version: ADAPTATION_VERSION,
    rank,
    level: Math.min(8, rank + Number(mastered)),
    mode: struggling
      ? ("revisit" as const)
      : mastered
        ? ("transfer" as const)
        : ("introduce" as const),
    observations: row?.observations ?? 0,
    streak: row?.streak ?? 0,
    targetLingo: phraseId
      ? {
          id: phraseId,
          text: PHRASE_BY_ID[phraseId].text,
          status: !row
            ? "untested"
            : struggling
              ? "needs-practice"
              : mastered
                ? "secure"
                : "practiced",
        }
      : null,
    untestedLingo,
    recentResults: {
      correct: recent.filter((e) => e.grade === 2).length,
      partial: recent.filter((e) => e.grade === 1).length,
      incorrect: recent.filter((e) => e.grade === 0).length,
    },
    reframe,
    framingEvidence,
    misconception: struggling && misconception ? misconception : null,
    challenge:
      mastered && rank === 7
        ? "Compare executive alternatives that all address the main goal, distinguishing reversible steps, conditional commitments and who bears the remaining risk."
        : RANK_CHALLENGE[Math.min(6, rank - 1 + Number(mastered))],
    instruction: struggling
      ? "Revisit the same distinction in a materially different office activity. Make the decisive fact concrete without revealing the answer. Keep the authored corporate-lingo replies; do not repeat the failed scene."
      : mastered
        ? "Test transfer after repeated success with a subtler, seniority-appropriate setting. Keep the authored replies and all decisive facts. Make the player interpret context instead of repeating the best reply's wording. Do not introduce hidden requirements."
        : "Introduce the selected concept at this rank's challenge. Preserve authored replies and corporate lingo. Untested lingo informs coverage; do not insert unrelated new idioms into this question.",
  };
}

export function matchesPracticePlan(
  game: GameState,
  encounter: Encounter,
): boolean {
  if (!encounter.adaptation) return true; // Published fixed-reply encounters.
  const expected = adaptationPlan(game, QUESTION_BY_ID[encounter.blueprintId]);
  return (
    ["version", "rank", "level", "mode", "reframe", "observations"] as const
  ).every((key) => encounter.adaptation![key] === expected[key]);
}

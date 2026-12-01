import {
  CHAPTERS,
  QUESTION_BY_ID,
  questionRank,
  type Question,
} from "../../src/content/catalog.ts";
import { createPreview } from "../../src/core/preview.ts";
import {
  currentQuestion,
  offers,
  reduceCareer,
  rankRules,
  type ActionPayload,
} from "../../src/core/career.ts";
import { initialCast } from "../../src/core/world.ts";
import {
  validGame,
  writeSave,
  DEFAULT_SETTINGS,
} from "../../src/persistence/save.ts";
import type { GameState } from "../../src/contracts/first-promotion.ts";
import { observeReply } from "../../src/director/practice.ts";
export function action(g: GameState, p: ActionPayload): GameState {
  const r = reduceCareer(g, {
    ...p,
    careerId: g.id,
    expectedRevision: g.revision,
  } as Parameters<typeof reduceCareer>[1]);
  if (!r.ok) throw Error(JSON.stringify({ p, error: r.error }));
  return r.state;
}
export function answer(g: GameState, grade: number) {
  const q = currentQuestion(g)!;
  return action(g, {
    type: "reply",
    sessionId: g.active!.id,
    questionId: q.id,
    choiceId: q.choices.find((c) => c.grade === grade)!.id,
  });
}
export function advance(g: GameState) {
  return action(g, { type: "continue", sessionId: g.active!.id });
}
function activity(g: GameState) {
  g = action(g, { type: "start", questionId: offers(g)[0]?.id });
  while (g.active && (g.phase === "question" || g.phase === "feedback"))
    g = g.phase === "question" ? answer(g, 2) : advance(g);
  return g;
}
export function preparedQuestion(q: Question): GameState {
  const rank = questionRank(q.id),
    pool = CHAPTERS[rank];
  for (let i = 0; i < 300; i++) {
    let g = createPreview(rank, `scenario-${q.id}-${i}`);
    if (pool.ordinary.some((x) => x.id === q.id)) {
      // Include a committed-style phrase observation so exploration is available.
      // Fresh advanced careers intentionally favor their new rank challenges.
      g.learning.skills[q.skill].beta = 2;
      g.learning.skills[q.skill].observations = 1;
      observeReply(
        g.learning,
        q,
        q.choices.find((c) => c.grade === 0)!,
      );
      g.learning.clock += 3;
      if (!offers(g).some((x) => x.id === q.id)) continue;
      g = action(g, { type: "start", questionId: q.id });
    } else if (pool.reviews.some((x) => x.id === q.id)) {
      for (let n = 0; n < rankRules(rank).outcomes; n++) g = activity(g);
      // Model a previous-attempt miss so each review item remains reachable
      // under the same adaptive priority used by real promotion reviews.
      observeReply(
        g.learning,
        q,
        q.choices.find((c) => c.grade === 0)!,
      );
      g.learning.clock += 3;
      g = action(g, { type: "start" });
      if (!g.active!.questionIds.includes(q.id)) continue;
    } else {
      if (pool.inbox.some((x) => x.id === q.id) && rank >= 3) {
        g.attempt = 2;
        g.world.reviewAttempt = 2;
      }
      g = activity(g);
      g = action(g, { type: "start" });
      if (g.active!.kind === "meeting" && g.active!.questionIds[0] !== q.id) {
        const packet = CHAPTERS[rank as 3 | 4 | 5 | 6 | 7].meeting;
        const branch =
          ([0, 1, 2] as const).find(
            (grade) => packet.followups[grade].id === q.id,
          ) ?? -1;
        if (branch < 0) throw Error("Unknown meeting branch");
        g = advance(answer(g, branch));
      }
    }
    while (currentQuestion(g)?.id !== q.id) g = advance(answer(g, 2));
    g.world.cast = initialCast(g);
    if (!validGame(g)) throw Error(`Invalid prepared scenario ${q.id}`);
    return g;
  }
  throw Error(`Could not expose ${q.id}`);
}
export function serialized(g: GameState) {
  let raw = "";
  const ok = writeSave(
    {
      getItem: () => raw,
      setItem: (_, v) => {
        raw = v;
      },
      removeItem: () => {},
    },
    g,
    DEFAULT_SETTINGS,
  );
  if (!ok) throw Error("Invalid QA save");
  return raw;
}
export function currentId(g: GameState) {
  return g.active ? QUESTION_BY_ID[g.active.questionIds[g.active.step]] : null;
}

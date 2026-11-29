import { INITIAL_WORLD, initialCast, face, LOCATIONS } from "./world.ts";
import {
  CONTENT_VERSION,
  INBOX,
  ORDINARY,
  QUESTION_BY_ID,
  REVIEWS,
  type Choice,
  type Grade,
  type Question,
} from "../content/junior.ts";
import type {
  GameState,
  Learning,
  Session,
} from "../contracts/first-promotion.ts";

export const FIRST_PROMOTION = {
  outcomes: 3,
  readiness: 4,
  reviewQuestions: 2,
  reviewPoints: 3,
} as const;
export type Action = { careerId: string; expectedRevision: number } & (
  | { type: "start"; questionId?: string }
  | { type: "reply"; sessionId: string; questionId: string; choiceId: string }
  | { type: "continue"; sessionId: string }
);
export type ActionPayload = Action extends infer A
  ? A extends Action
    ? Omit<A, "careerId" | "expectedRevision">
    : never
  : never;
export type Transition =
  | { ok: true; state: GameState }
  | { ok: false; error: "STALE_REVISION" | "WRONG_PHASE" | "INVALID_ID" };
export function initialLearning(): Learning {
  const estimate = () => ({ alpha: 1, beta: 1, observations: 0 });
  return {
    discovered: [],
    skills: {
      meaning: estimate(),
      timing: estimate(),
      audience: estimate(),
      accountability: estimate(),
    },
  };
}
export function createCareer(seed: string, retained?: Learning): GameState {
  const game: GameState = {
    schemaVersion: 1,
    contentVersion: CONTENT_VERSION,
    id: seed,
    seed,
    world: { ...INITIAL_WORLD },
    revision: 0,
    phase: "office",
    rank: 1,
    attempt: 1,
    readiness: 0,
    completed: 0,
    warnings: 0,
    active: null,
    result: null,
    outcomeGrade: null,
    reviewPoints: null,
    seen: [],
    learning: retained ? structuredClone(retained) : initialLearning(),
    totals: { fits: 0, awkward: 0, misfires: 0, inboxes: 0 },
  };
  game.world.cast = initialCast(game);
  return game;
}
export function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
export function orderedChoices(question: Question, seed: string): Choice[] {
  return [...question.choices].sort(
    (a, b) =>
      hash(`${seed}:${a.id}`) - hash(`${seed}:${b.id}`) ||
      a.id.localeCompare(b.id),
  );
}
export function nextKind(game: GameState): Session["kind"] {
  if (game.completed >= FIRST_PROMOTION.outcomes) return "review";
  return game.completed === 1 ? "inbox" : "ordinary";
}
export function offers(game: GameState): Question[] {
  if (game.phase !== "office" || nextKind(game) !== "ordinary") return [];
  const weakest = Object.entries(game.learning.skills).sort(
    ([a, x], [b, y]) =>
      x.alpha / (x.alpha + x.beta) - y.alpha / (y.alpha + y.beta) ||
      a.localeCompare(b),
  )[0][0];
  return [...ORDINARY]
    .sort(
      (a, b) =>
        Number(game.seen.includes(a.id)) - Number(game.seen.includes(b.id)) ||
        Number(b.skill === weakest) - Number(a.skill === weakest) ||
        hash(`${game.seed}:${game.attempt}:${game.completed}:${a.id}`) -
          hash(`${game.seed}:${game.attempt}:${game.completed}:${b.id}`),
    )
    .slice(0, 2);
}
export function currentQuestion(game: GameState): Question | null {
  return game.active
    ? (QUESTION_BY_ID[game.active.questionIds[game.active.step]] ?? null)
    : null;
}
export function normalizeInbox(grades: Grade[]): Grade {
  const sum = grades.reduce<number>((a, b) => a + b, 0);
  return sum >= 5 ? 2 : sum >= 3 ? 1 : 0;
}
function finishRegular(game: GameState, grade: Grade) {
  game.readiness += grade;
  game.completed += 1;
  game.outcomeGrade = grade;
  if (grade === 0 && game.warnings === 1) {
    game.warnings = 0;
    game.result = "fired";
  } else {
    if (grade === 0) game.warnings = 1;
    game.result =
      game.completed < 3
        ? "continue"
        : game.readiness >= 4
          ? "review-ready"
          : "retry";
  }
}
export function reduceCareer(state: GameState, action: Action): Transition {
  if (
    action.careerId !== state.id ||
    action.expectedRevision !== state.revision
  )
    return { ok: false, error: "STALE_REVISION" };
  const next = structuredClone(state);
  if (action.type === "start") {
    if (state.phase !== "office" || state.rank !== 1)
      return { ok: false, error: "WRONG_PHASE" };
    const kind = nextKind(state);
    let questionIds: string[];
    if (kind === "ordinary") {
      if (!offers(state).some((q) => q.id === action.questionId))
        return { ok: false, error: "INVALID_ID" };
      questionIds = [action.questionId!];
    } else if (kind === "inbox") questionIds = INBOX.map((q) => q.id);
    else
      questionIds = [...REVIEWS]
        .sort(
          (a, b) =>
            Number(state.seen.includes(a.id)) -
              Number(state.seen.includes(b.id)) ||
            hash(`${state.seed}:${state.attempt}:${a.id}`) -
              hash(`${state.seed}:${state.attempt}:${b.id}`),
        )
        .slice(0, 2)
        .map((q) => q.id);
    if (kind === "review") next.world.review = "delivered";
    next.active = {
      id: `${state.id}:${state.revision}`,
      kind,
      questionIds,
      step: 0,
      answers: [],
    };
    next.world.facing = face(
      next.world,
      LOCATIONS[QUESTION_BY_ID[questionIds[0]].npc],
    );
    next.result = null;
    next.outcomeGrade = null;
    next.reviewPoints = null;
    next.phase = "question";
    next.seen = [...new Set([...state.seen, ...questionIds])];
  } else if (action.type === "reply") {
    const session = state.active;
    const question = currentQuestion(state);
    if (state.phase !== "question" || !session || !question)
      return { ok: false, error: "WRONG_PHASE" };
    if (session.id !== action.sessionId || question.id !== action.questionId)
      return { ok: false, error: "INVALID_ID" };
    const choice = question.choices.find((c) => c.id === action.choiceId);
    if (!choice) return { ok: false, error: "INVALID_ID" };
    next.active!.answers.push({ questionId: question.id, choiceId: choice.id });
    const estimate = next.learning.skills[question.skill];
    estimate.alpha += choice.grade / 2;
    estimate.beta += 1 - choice.grade / 2;
    estimate.observations++;
    next.learning.discovered = [
      ...new Set(
        [
          ...next.learning.discovered,
          choice.phraseId,
          question.choices.find((c) => c.grade === 2)!.phraseId,
        ].filter((id): id is string => id !== null),
      ),
    ];
    const totalKey =
      choice.grade === 2 ? "fits" : choice.grade === 1 ? "awkward" : "misfires";
    next.totals[totalKey]++;
    next.phase = "feedback";
    if (session.kind === "ordinary") finishRegular(next, choice.grade);
    else if (next.active!.answers.length === session.questionIds.length) {
      const grades = next.active!.answers.map(
        (a) =>
          QUESTION_BY_ID[a.questionId].choices.find((c) => c.id === a.choiceId)!
            .grade,
      );
      if (session.kind === "inbox") {
        next.totals.inboxes++;
        finishRegular(next, normalizeInbox(grades));
      } else {
        next.reviewPoints = grades.reduce<number>((a, b) => a + b, 0);
        if (next.reviewPoints >= 3) {
          next.rank = 2;
          next.warnings = 0;
          next.result = "promoted";
        } else if (next.warnings === 1) {
          next.warnings = 0;
          next.result = "fired";
        } else {
          next.warnings = 1;
          next.result = "retry";
        }
      }
    }
  } else {
    if (state.phase !== "feedback" || !state.active)
      return { ok: false, error: "WRONG_PHASE" };
    if (state.active.id !== action.sessionId)
      return { ok: false, error: "INVALID_ID" };
    if (state.active.answers.length < state.active.questionIds.length) {
      next.active!.step++;
      next.phase = "question";
      next.world.facing = face(
        next.world,
        LOCATIONS[currentQuestion(next)!.npc],
      );
    } else if (state.result === "promoted" || state.result === "fired") {
      next.phase = state.result;
    } else {
      if (state.result === "retry") {
        next.attempt++;
        next.readiness = 0;
        next.completed = 0;
      }
      next.phase = "office";
      next.active = null;
      next.result = null;
      next.outcomeGrade = null;
      next.reviewPoints = null;
    }
  }
  if (
    next.completed === 3 &&
    next.readiness >= 4 &&
    next.world.review === "waiting"
  )
    next.world.review = "queued";
  next.revision++;
  return { ok: true, state: next };
}

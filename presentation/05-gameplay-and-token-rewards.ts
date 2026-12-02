/**
 * PRESENTATION COPY 05 - reading only; not part of the app build.
 * Original: src/core/career.ts
 *
 * PURPOSE: Connects gameplay to Pip: valid career transitions, correct-answer tokens and guarded training purchases.
 * SHOW: reduceCareer(); team-upgrade; team-start attributes snapshot; choice.grade === 2 reward.
 * SAY: Correct office replies fund training. Balance, level-cap and revision checks protect purchases and exactly-once scoring.
 *
 * This is a source snapshot with an introductory comment, not a runnable module.
 * Imports retain their original locations. Edit the original, then run:
 * npm run presentation:refresh
 */

import {
  initialTeam,
  TeamResultSchema,
  type Brief,
  type TeamResult,
  type LessonId,
  Attribute,
  type AttributeId,
} from "../team/contracts.ts";
import {
  attributeLevels,
  attributeLessons,
  trainingWallet,
  tokenBalance,
  attributeResults,
} from "../team/attributes.ts";
import { taskFor, parseTask, LESSONS } from "../team/tasks.ts";
import {
  authoredProgram,
  execute,
  validBrief,
  validEvaluation,
} from "../team/simulation.ts";
import { boardFor, evaluatePlan } from "./priority-board.ts";
import { BOARD_BY_ID } from "../content/priority-board.ts";
import { reflection } from "../director/strategy.ts";
import {
  initialDirector,
  EncounterSchema,
  validEncounter,
  type Encounter,
  type DirectorTrace,
} from "../director/contracts.ts";
import {
  practiceOffers,
  observeReply,
  practicePriority,
  focusPhrase,
} from "../director/practice.ts";
import { isChallenge } from "../content/challenges.ts";
import { matchesPracticePlan } from "../director/adaptation.ts";
import { rankInfo, type PlayableRank } from "../content/ranks.ts";
import { meetingFor } from "../content/later-career.ts";
import {
  INITIAL_WORLD,
  initialCast,
  face,
  LOCATIONS,
  reconcileWorld,
} from "./world.ts";
import {
  CONTENT_VERSION,
  CHAPTERS,
  QUESTION_BY_ID,
  type Choice,
  type Grade,
  type Question,
} from "../content/catalog.ts";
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
export const ENGINEER = {
  outcomes: 4,
  readiness: 6,
  reviewQuestions: 2,
  reviewPoints: 3,
} as const;
export function rankRules(rank: number) {
  return rankInfo(rank);
}
export function chapter(game: GameState) {
  return CHAPTERS[Math.min(game.rank, 7) as PlayableRank];
}
function resetAttempt(game: GameState, preserveWarnings = false) {
  game.attempt++;
  game.readiness = 0;
  game.completed = 0;
  if (!preserveWarnings) game.warnings = 0;
  game.world.review = "waiting";
  game.world.reviewRank = game.rank;
  game.world.reviewAttempt = game.attempt;
  if (preserveWarnings)
    game.world.cast = game.world.cast.map((actor) => ({
      ...actor,
      state: "arriving",
    }));
}
function secondWarning(game: GameState) {
  if (game.rank === 1) {
    game.warnings = 0;
    game.result = "fired";
  } else {
    game.rank = (game.rank - 1) as GameState["rank"];
    game.attempt = 0;
    resetAttempt(game);
    game.result = "demoted";
  }
}
export type Action = { careerId: string; expectedRevision: number } & (
  | { type: "team-start"; brief: Brief }
  | { type: "team-cancel" }
  | { type: "team-result"; result: TeamResult }
  | { type: "team-request"; requestId: string }
  | { type: "team-coach"; lesson: LessonId }
  | { type: "team-accept"; repair: boolean }
  | { type: "team-rollback" }
  | { type: "team-upgrade"; attribute: AttributeId }
  | { type: "board-start" }
  | {
      type: "board-move";
      planId: string;
      taskId: string;
      direction: "up" | "down";
    }
  | { type: "board-cancel"; planId: string }
  | { type: "board-submit"; planId: string }
  | { type: "board-continue"; planId: string }
  | { type: "enter-engineer" }
  | { type: "enter-chapter" }
  | { type: "director-mode"; mode: "authored" | "ai" }
  | { type: "director-request" }
  | { type: "director-result"; trace: DirectorTrace }
  | { type: "start"; questionId?: string; encounter?: Encounter }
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
    clock: 0,
    phrases: [],
    recent: [],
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
    team: initialTeam(),
    board: null,
    director: initialDirector(),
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
  if (game.completed >= rankRules(game.rank).outcomes) return "review";
  return game.completed === 1
    ? game.rank >= 3 && game.attempt % 2 === 1
      ? "meeting"
      : "inbox"
    : "ordinary";
}
export function offers(game: GameState): Question[] {
  if (game.phase !== "office" || nextKind(game) !== "ordinary") return [];
  return practiceOffers(game);
}
export function currentQuestion(game: GameState): Question | null {
  return game.active
    ? (game.active.encounter?.question ??
        QUESTION_BY_ID[game.active.questionIds[game.active.step]] ??
        null)
    : null;
}
export function normalizeInbox(grades: Grade[]): Grade {
  const sum = grades.reduce<number>((a, b) => a + b, 0);
  return sum >= 5 ? 2 : sum >= 3 ? 1 : 0;
}
export function normalizeMeeting(grades: Grade[]): Grade {
  const sum = grades.reduce<number>((a, b) => a + b, 0);
  return sum === 4 ? 2 : sum >= 2 ? 1 : 0;
}
function finishRegular(game: GameState, grade: Grade) {
  game.readiness += grade;
  game.completed += 1;
  game.outcomeGrade = grade;
  if (grade === 0 && game.warnings === 1) {
    secondWarning(game);
  } else {
    if (grade === 0) game.warnings = 1;
    game.result =
      game.completed < rankRules(game.rank).outcomes
        ? "continue"
        : game.readiness >= rankRules(game.rank).readiness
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
  // A saved assignment owns the office until review or discard. Other activities
  // cannot race it, and asynchronous responses still need the career revision.
  if (state.team.active && !action.type.startsWith("team-"))
    return { ok: false, error: "WRONG_PHASE" };
  if (action.type.startsWith("team-")) {
    if (
      state.phase !== "office" ||
      state.rank >= 8 ||
      (nextKind(state) !== "ordinary" &&
        action.type !== "team-rollback" &&
        action.type !== "team-upgrade")
    )
      return { ok: false, error: "WRONG_PHASE" };
    const a = state.team.active;
    if (action.type === "team-upgrade") {
      if (
        !Attribute.safeParse(action.attribute).success ||
        tokenBalance(state.team) < 1 ||
        attributeLevels(state.team)[action.attribute] >= 3 ||
        (a && (!a.run || a.requestId))
      )
        return { ok: false, error: "INVALID_ID" };
      const wallet = structuredClone(trainingWallet(state.team));
      wallet.spent[action.attribute]++;
      next.team.training = wallet;
      next.team.version++;
    } else if (action.type === "team-start") {
      const task = taskFor(state.rank, state.team.finished);
      if (a || !validBrief(task, action.brief))
        return { ok: false, error: "INVALID_ID" };
      next.team.active = {
        id: `${state.id}:${state.revision}`,
        taskId: task.id,
        rank: state.rank,
        brief: action.brief,
        run: null,
        runVersion: null,
        source: null,
        candidate: null,
        evaluation: null,
        requestId: null,
        attributes: attributeLevels(state.team),
      };
    } else if (action.type === "team-rollback") {
      if (
        a ||
        !state.team.memories.length ||
        state.team.lessons.join() === state.team.previous.join()
      )
        return { ok: false, error: "INVALID_ID" };
      next.team.lessons = [...state.team.previous];
      next.team.version++;
    } else {
      if (!a) return { ok: false, error: "INVALID_ID" };
      if (action.type === "team-cancel") next.team.active = null;
      else if (action.type === "team-request")
        next.team.active!.requestId = action.requestId;
      else if (action.type === "team-coach") {
        if (
          !a.run ||
          a.evaluation ||
          state.team.lessons.includes(action.lesson) ||
          !a.run.checks.some(
            (c) =>
              !c.met &&
              LESSONS[action.lesson].checks.some((k) => c.id.endsWith(k)),
          )
        )
          return { ok: false, error: "INVALID_ID" };
        next.team.active!.candidate = action.lesson;
      } else if (action.type === "team-result") {
        const r = TeamResultSchema.safeParse(action.result);
        if (
          !r.success ||
          r.data.error ||
          r.data.taskId !== a.taskId ||
          r.data.requestId !== a.requestId
        )
          return { ok: false, error: "INVALID_ID" };
        if (r.data.run) {
          if (
            r.data.run.training &&
            JSON.stringify(r.data.run.training) !==
              JSON.stringify(
                a.attributes
                  ? attributeLessons(state.team, a.attributes)
                  : state.team.lessons,
              )
          )
            return { ok: false, error: "INVALID_ID" };
          if (
            r.data.run.attributes &&
            JSON.stringify(r.data.run.attributes) !==
              JSON.stringify(a.attributes)
          )
            return { ok: false, error: "INVALID_ID" };
          const task = parseTask(a.taskId)!;
          try {
            if (
              JSON.stringify(
                execute(
                  task,
                  a.brief,
                  r.data.run.program,
                  r.data.run.training,
                  r.data.run.workflow,
                  r.data.run.attributes,
                ),
              ) !== JSON.stringify(r.data.run)
            )
              return { ok: false, error: "INVALID_ID" };
          } catch {
            return { ok: false, error: "INVALID_ID" };
          }
          next.team.active!.run = r.data.run;
          next.team.active!.runVersion = state.team.version;
          next.team.active!.source = r.data.source;
          next.team.active!.candidate = null;
          next.team.active!.evaluation = null;
        } else if (r.data.evaluation) {
          const e = r.data.evaluation;
          if (
            !a.candidate ||
            !validEvaluation(e) ||
            a.evaluation ||
            e.evidenceId !== a.id ||
            e.lesson !== a.candidate ||
            e.parent !== state.team.version ||
            e.source !== r.data.source
          )
            return { ok: false, error: "INVALID_ID" };
          next.team.active!.evaluation = e;
          next.team.evaluations = [...next.team.evaluations, e].slice(-4);
          if (e.accepted && e.source === "live") {
            next.team.memories = [
              ...next.team.memories.filter((m) => m.lesson !== e.lesson),
              {
                lesson: e.lesson,
                evidenceId: a.id,
                taskId: a.taskId,
                observedSource: a.source!,
                failures: a
                  .run!.checks.filter(
                    (c) =>
                      !c.met &&
                      LESSONS[e.lesson].checks.some((k) => c.id.endsWith(k)),
                  )
                  .map((c) => c.id)
                  .slice(0, 6),
                evaluationId: e.id,
                version: e.version,
              },
            ].slice(-6);
            next.team.previous = [...state.team.lessons];
            next.team.lessons = [
              ...new Set([...state.team.lessons, e.lesson]),
            ].slice(-6);
            next.team.version = e.version;
          }
        } else return { ok: false, error: "INVALID_ID" };
        next.team.active!.requestId = null;
      } else if (action.type === "team-accept") {
        if (!a.run || !a.source) return { ok: false, error: "INVALID_ID" };
        if (!action.repair && a.run.score < Math.ceil(a.run.total / 2))
          return { ok: false, error: "INVALID_ID" };
        next.team.history = [
          ...next.team.history,
          {
            id: a.id,
            taskId: a.taskId,
            source: a.source,
            score: a.run.score,
            total: a.run.total,
            version: a.runVersion!,
            repaired: action.repair,
            ...(a.run.attributes ? { attributes: a.run.attributes } : {}),
            performance: attributeResults(a.run).map(
              ({ id, passed, total }) => ({ id, passed, total }),
            ),
            skills: Object.entries(LESSONS).flatMap(([lesson, info]) => {
              const checks = a.run!.checks.filter((c) =>
                info.checks.some((k) => c.id.endsWith(k)),
              );
              return checks.length
                ? [
                    {
                      lesson: lesson as LessonId,
                      passed: checks.filter((c) => c.met).length,
                      total: checks.length,
                    },
                  ]
                : [];
            }),
          },
        ].slice(-8);
        next.team.finished++;
        next.team.active = null;
        const reviewed = action.repair
          ? execute(
              parseTask(a.taskId)!,
              a.brief,
              authoredProgram(parseTask(a.taskId)!, a.brief, [
                "verify",
                "dependencies",
                "capacity",
                "escalate",
              ]),
            )
          : a.run;
        const grade = reviewed.score === reviewed.total ? 2 : 1;
        finishRegular(next, grade);
        next.totals[grade === 2 ? "fits" : "awkward"]++;
        if (next.result === "retry") resetAttempt(next, true);
        next.result = null;
        next.outcomeGrade = null;
      }
    }
  } else if (action.type === "board-start") {
    if (
      state.phase !== "office" ||
      state.rank >= 8 ||
      nextKind(state) !== "ordinary"
    )
      return { ok: false, error: "WRONG_PHASE" };
    const board = boardFor(state);
    next.board = {
      id: `${state.id}:${state.revision}`,
      boardId: board.id,
      before: {
        attempt: state.attempt,
        completed: state.completed,
        readiness: state.readiness,
        warnings: state.warnings,
      },
      order: [...board.tasks]
        .sort(
          (a, b) =>
            hash(`${state.seed}:${state.revision}:${a.id}`) -
            hash(`${state.seed}:${state.revision}:${b.id}`),
        )
        .map((t) => t.id) as ("a" | "b" | "c" | "d")[],
    };
    next.phase = "planning";
  } else if (
    action.type === "board-move" ||
    action.type === "board-cancel" ||
    action.type === "board-submit" ||
    action.type === "board-continue"
  ) {
    if (
      !("planId" in action) ||
      !state.board ||
      action.planId !== state.board.id
    )
      return { ok: false, error: "INVALID_ID" };
    if (action.type === "board-continue") {
      if (state.phase !== "plan-feedback")
        return { ok: false, error: "WRONG_PHASE" };
      if (state.result === "fired") {
        next.phase = "fired";
      } else {
        if (state.result === "retry") resetAttempt(next, true);
        next.board = null;
        next.phase = "office";
        next.result = null;
        next.outcomeGrade = null;
      }
    } else {
      if (state.phase !== "planning")
        return { ok: false, error: "WRONG_PHASE" };
      if (action.type === "board-move") {
        const index = state.board.order.indexOf(action.taskId as "a");
        const target = index + (action.direction === "up" ? -1 : 1);
        if (
          index < 0 ||
          target < 0 ||
          target >= 4 ||
          !["up", "down"].includes(action.direction)
        )
          return { ok: false, error: "INVALID_ID" };
        const order = next.board!.order;
        [order[index], order[target]] = [order[target], order[index]];
      } else if (action.type === "board-cancel") {
        next.board = null;
        next.phase = "office";
      } else if (action.type === "board-submit") {
        const result = evaluatePlan(
          BOARD_BY_ID[state.board.boardId],
          state.board.order,
        );
        finishRegular(next, result.grade);
        next.totals[
          result.grade === 2
            ? "fits"
            : result.grade === 1
              ? "awkward"
              : "misfires"
        ]++;
        next.phase = "plan-feedback";
      } else return { ok: false, error: "INVALID_ID" };
    }
  } else if (action.type === "director-mode") {
    if (state.phase !== "office") return { ok: false, error: "WRONG_PHASE" };
    next.director.mode = action.mode;
  } else if (action.type === "director-request") {
    if (
      state.phase !== "office" ||
      nextKind(state) !== "ordinary" ||
      state.director.requests >= 100000
    )
      return { ok: false, error: "WRONG_PHASE" };
    next.director.requests++;
  } else if (action.type === "director-result") {
    if (
      state.phase !== "office" ||
      state.director.traces.some((t) => t.requestId === action.trace.requestId)
    )
      return { ok: false, error: "WRONG_PHASE" };
    next.director.traces = [...next.director.traces, action.trace].slice(-12);
    for (const code of new Set(action.trace.codes)) {
      const row = next.director.critiques.find(
        (c) => c.blueprintId === action.trace.blueprintId && c.code === code,
      );
      if (row) row.count = Math.min(100, row.count + 1);
      else
        next.director.critiques.push({
          blueprintId: action.trace.blueprintId,
          code,
          count: 1,
        });
    }
    next.director.critiques = next.director.critiques.slice(-8);
    const proposal = reflection(next.director.critiques);
    if (proposal) next.director.proposals = [proposal];
  } else if (
    action.type === "enter-engineer" ||
    action.type === "enter-chapter"
  ) {
    if (
      state.phase !== "promoted" ||
      state.rank >= 8 ||
      (action.type === "enter-engineer" && state.rank !== 2)
    )
      return { ok: false, error: "WRONG_PHASE" };
    next.world.reviewRank = next.rank;
    next.world.reviewAttempt = next.attempt;
    next.phase = "office";
    next.active = null;
    next.result = null;
    next.outcomeGrade = null;
    next.reviewPoints = null;
  } else if (action.type === "start") {
    if (state.phase !== "office" || state.rank >= 8)
      return { ok: false, error: "WRONG_PHASE" };
    const kind = nextKind(state);
    let questionIds: string[];
    if (kind === "ordinary") {
      if (!offers(state).some((q) => q.id === action.questionId))
        return { ok: false, error: "INVALID_ID" };
      if (
        action.encounter &&
        (!EncounterSchema.safeParse(action.encounter).success ||
          !validEncounter(action.encounter) ||
          !matchesPracticePlan(state, action.encounter) ||
          action.encounter.blueprintId !== action.questionId ||
          state.director.recentScenes.includes(action.encounter.fingerprint))
      )
        return { ok: false, error: "INVALID_ID" };
      questionIds = [action.questionId!];
    } else if (kind === "inbox")
      questionIds = chapter(state).inbox.map((q) => q.id);
    else if (kind === "meeting") {
      const packet = CHAPTERS[state.rank as 3 | 4 | 5 | 6 | 7].meeting;
      questionIds = [packet.opening.id, packet.followups[2].id];
    } else
      questionIds = [...chapter(state).reviews]
        .sort(
          (a, b) =>
            practicePriority(state.learning, b) -
              practicePriority(state.learning, a) ||
            Number(state.seen.includes(a.id)) -
              Number(state.seen.includes(b.id)) ||
            Number(isChallenge(b)) - Number(isChallenge(a)) ||
            hash(`${state.seed}:${state.attempt}:${a.id}`) -
              hash(`${state.seed}:${state.attempt}:${b.id}`),
        )
        .slice(0, rankRules(state.rank).reviewQuestions)
        .map((q) => q.id);
    if (action.encounter && kind !== "ordinary")
      return { ok: false, error: "INVALID_ID" };
    if (kind === "review") next.world.review = "delivered";
    next.active = {
      encounter: action.encounter ? structuredClone(action.encounter) : null,
      id: `${state.id}:${state.revision}`,
      kind,
      questionIds,
      step: 0,
      answers: [],
    };
    if (action.encounter)
      next.director.recentScenes = [
        ...next.director.recentScenes,
        action.encounter.fingerprint,
      ].slice(-12);
    next.world.facing = face(
      next.world,
      next.world.cast.find(
        (a) => a.person === QUESTION_BY_ID[questionIds[0]].npc,
      ) ?? LOCATIONS[QUESTION_BY_ID[questionIds[0]].npc],
    );
    next.result = null;
    next.outcomeGrade = null;
    next.reviewPoints = null;
    next.phase = "question";
    next.seen = [
      ...new Set([
        ...state.seen,
        ...(kind === "meeting" ? questionIds.slice(0, 1) : questionIds),
      ]),
    ];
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
    if (session.kind === "meeting" && session.step === 0) {
      const packet = meetingFor(question.id)!;
      next.active!.questionIds[1] = packet.followups[choice.grade].id;
      next.seen = [...new Set([...next.seen, next.active!.questionIds[1]])];
    }
    observeReply(
      next.learning,
      question,
      choice,
      `${session.id}:${question.id}`,
      session.encounter,
    );
    if (choice.grade === 2) {
      const wallet = structuredClone(trainingWallet(next.team));
      wallet.earned++;
      wallet.lastReward = `${session.id}:${question.id}`;
      next.team.training = wallet;
    }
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
          focusPhrase(question),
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
      if (session.kind === "inbox" || session.kind === "meeting") {
        if (session.kind === "inbox") next.totals.inboxes++;
        finishRegular(
          next,
          session.kind === "inbox"
            ? normalizeInbox(grades)
            : normalizeMeeting(grades),
        );
      } else {
        next.reviewPoints = grades.reduce<number>((a, b) => a + b, 0);
        if (next.reviewPoints >= rankRules(state.rank).reviewPoints) {
          next.rank = (state.rank + 1) as GameState["rank"];
          next.warnings = 0;
          next.result = "promoted";
        } else if (next.warnings === 1) {
          secondWarning(next);
        } else {
          next.warnings = 1;
          next.result = "retry";
        }
      }
    }
  } else if (action.type === "continue") {
    if (state.phase !== "feedback" || !state.active)
      return { ok: false, error: "WRONG_PHASE" };
    if (state.active.id !== action.sessionId)
      return { ok: false, error: "INVALID_ID" };
    if (state.active.answers.length < state.active.questionIds.length) {
      next.active!.step++;
      next.phase = "question";
      next.world.facing = face(
        next.world,
        next.world.cast.find((a) => a.person === currentQuestion(next)!.npc) ??
          LOCATIONS[currentQuestion(next)!.npc],
      );
    } else if (state.result === "promoted" || state.result === "fired") {
      next.phase = state.result;
      if (state.result === "promoted") {
        next.attempt = 0;
        resetAttempt(next);
        next.active = null;
      }
    } else {
      if (state.result === "retry") resetAttempt(next, true);
      next.phase = "office";
      next.active = null;
      next.result = null;
      next.outcomeGrade = null;
      next.reviewPoints = null;
    }
  }
  if (
    next.rank < 8 &&
    next.result !== "promoted" &&
    next.completed === rankRules(next.rank).outcomes &&
    next.readiness >= rankRules(next.rank).readiness &&
    next.world.review === "waiting"
  )
    next.world.review = "queued";
  next.world = reconcileWorld(next.world);
  next.revision++;
  return { ok: true, state: next };
}

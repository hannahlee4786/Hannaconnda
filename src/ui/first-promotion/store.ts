import { createDemo } from "../../core/demo.ts";
import type { DemoId } from "../../content/demos.ts";
import { teamFailureMessage } from "../../team/messages.ts";
import {
  TeamResultSchema,
  type Brief,
  type LessonId,
} from "../../team/contracts.ts";
import { parseTask } from "../../team/tasks.ts";
import { attributeLessons } from "../../team/attributes.ts";
import {
  authoredProgram,
  compareRuns,
  evaluationTasks,
  execute,
} from "../../team/simulation.ts";
import { ResultSchema } from "../../director/contracts.ts";
import { nextKind } from "../../core/career.ts";
import { createPreview } from "../../core/preview.ts";
import {
  step,
  canStart,
  tickActors,
  near,
  LOCATIONS,
  reviewDue,
  type Facing,
} from "../../core/world.ts";
import { useSyncExternalStore } from "react";
import { createCareer, reduceCareer, type Action } from "../../core/career.ts";
import type { GameState, Settings } from "../../contracts/first-promotion.ts";
import {
  DEFAULT_SETTINGS,
  readSave,
  SAVE_KEY,
  writeSave,
} from "../../persistence/save.ts";

type Snapshot = {
  teamBusy: boolean;
  teamMessage: string | null;
  directing: boolean;
  directorOffer: string | null;
  directorMessage: string | null;
  loaded: boolean;
  game: GameState | null;
  settings: Settings;
  notice: string | null;
  blocked: boolean;
  temporary: boolean;
};
const server: Snapshot = {
  teamBusy: false,
  teamMessage: null,
  directing: false,
  directorOffer: null,
  directorMessage: null,
  loaded: false,
  game: null,
  settings: DEFAULT_SETTINGS,
  notice: null,
  blocked: false,
  temporary: false,
};
let snapshot: Snapshot | null = null;
const listeners = new Set<() => void>();
function emit(next: Snapshot) {
  snapshot = next;
  for (const listener of listeners) listener();
}
function read(): Snapshot {
  if (typeof window === "undefined") return server;
  try {
    const result = readSave(window.localStorage);
    if (result.kind === "ok")
      return {
        ...server,
        loaded: true,
        game: result.save.game,
        settings: result.save.settings,
        notice: null,
        blocked: false,
        temporary: false,
      };
    const unavailable = result.kind === "unavailable";
    return {
      ...server,
      loaded: true,
      settings: {
        ...DEFAULT_SETTINGS,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches,
      },
      blocked: result.kind === "invalid" || result.kind === "unsupported",
      temporary: unavailable,
      notice:
        result.kind === "missing"
          ? null
          : unavailable
            ? "This browser can't save right now. You can still play, but your progress won't be saved."
            : "This save can't be opened in this version of the game. It hasn't been changed. Start a new career or play a temporary one.",
    };
  } catch {
    return {
      ...server,
      loaded: true,
      temporary: true,
      notice:
        "This browser can't save right now. Your progress in this session won't be saved.",
    };
  }
}
function getSnapshot() {
  if (!snapshot) snapshot = read();
  return snapshot;
}
function persist(next: Snapshot) {
  if (!next.blocked && !next.temporary) {
    let saved = false;
    try {
      saved = writeSave(window.localStorage, next.game, next.settings);
    } catch {
      /* Browser access itself can throw. */
    }
    if (!saved)
      next = {
        ...next,
        notice:
          "Progress isn't saving. Your game is still here in this tab. Free up browser storage, then retry.",
      };
    else next = { ...next, notice: null };
  }
  emit(next);
}
function storageChanged(event: StorageEvent) {
  if (getSnapshot().temporary) return;
  if (event.key === SAVE_KEY || event.key === null) {
    cancelGeneration();
    emit({
      ...getSnapshot(),
      blocked: true,
      teamBusy: false,
      directing: false,
      directorOffer: null,
      directorMessage: null,
      notice:
        "Another tab changed the save. Reload its progress or keep this tab as a temporary session.",
    });
  }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", storageChanged);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", storageChanged);
  };
}
export function useGameStore() {
  return useSyncExternalStore(subscribe, getSnapshot, () => server);
}
let generation: AbortController | null = null;
function cancelGeneration() {
  generation?.abort();
  generation = null;
}
async function generate(questionId: string) {
  const prev = getSnapshot();
  if (!prev.game || prev.blocked || prev.directing || prev.teamBusy) return;
  const controller = new AbortController();
  generation = controller;
  const reserved = reduceCareer(prev.game, {
    type: "director-request",
    careerId: prev.game.id,
    expectedRevision: prev.game.revision,
  });
  if (!reserved.ok) {
    generation = null;
    return;
  }
  persist({
    ...prev,
    game: reserved.state,
    directing: true,
    directorOffer: questionId,
    directorMessage: null,
  });
  const game = reserved.state,
    requestId = crypto.randomUUID();
  try {
    const requestSignal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(35000),
    ]);
    const sessionResponse = await fetch("/api/director/session", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}",
      signal: requestSignal,
    });
    if (!sessionResponse.ok) throw Error("unavailable");
    const response = await fetch("/api/director", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game, blueprintId: questionId, requestId }),
      credentials: "same-origin",
      signal: requestSignal,
    });
    if (!response.ok) throw Error("unavailable");
    const raw = await response.text();
    if (raw.length > 18000) throw Error("unavailable");
    const result = ResultSchema.parse(JSON.parse(raw));
    const current = getSnapshot();
    if (
      generation !== controller ||
      current.blocked ||
      current.game?.id !== game.id ||
      current.game.revision !== game.revision ||
      result.trace.requestId !== requestId ||
      result.trace.blueprintId !== questionId
    )
      return;
    const recorded = reduceCareer(current.game, {
      type: "director-result",
      trace: result.trace,
      careerId: game.id,
      expectedRevision: game.revision,
    });
    if (!recorded.ok) throw Error("unavailable");
    if (result.encounter) {
      const accepted = reduceCareer(recorded.state, {
        type: "start",
        questionId,
        encounter: result.encounter,
        careerId: game.id,
        expectedRevision: recorded.state.revision,
      });
      if (!accepted.ok) throw Error("unavailable");
      persist({
        ...current,
        game: accepted.state,
        teamBusy: false,
        directing: false,
        directorOffer: null,
        directorMessage: null,
      });
    } else
      persist({
        ...current,
        game: recorded.state,
        teamBusy: false,
        directing: false,
        directorMessage: result.trace.codes.includes("budget")
          ? "AI situations have reached the server's call or spending limit. You can keep playing with the authored scene."
          : "An AI situation isn't available right now. You can keep playing with the authored scene.",
      });
  } catch {
    const current = getSnapshot();
    if (generation !== controller) return;
    generation = null;
    if (current.game?.id === game.id && !current.blocked)
      emit({
        ...current,
        teamBusy: false,
        directing: false,
        directorMessage:
          "That situation didn't come through. No points or warnings changed. You can use the authored scene.",
      });
  } finally {
    if (generation === controller) {
      generation = null;
      emit({ ...getSnapshot(), directing: false });
    }
  }
}
async function runTeam(operation: "assignment" | "evaluate", authored = false) {
  const prev = getSnapshot();
  if (
    !prev.game?.team.active ||
    prev.blocked ||
    prev.teamBusy ||
    prev.directing
  )
    return;
  const requestId = crypto.randomUUID();
  const reserved = reduceCareer(prev.game, {
    type: "team-request",
    requestId,
    careerId: prev.game.id,
    expectedRevision: prev.game.revision,
  });
  if (!reserved.ok) return;
  const game = reserved.state;
  const controller = new AbortController();
  generation = controller;
  persist({ ...prev, game, teamBusy: true, teamMessage: null });
  try {
    let result;
    if (authored) {
      const a = game.team.active!,
        task = parseTask(a.taskId)!;
      const evaluation =
        operation === "evaluate" && a.candidate
          ? compareRuns({
              id: requestId,
              parent: game.team.version,
              lesson: a.candidate,
              evidenceId: a.id,
              source: "authored",
              focus: a.candidate,
              before: evaluationTasks(task, game.team.finished).map((t) =>
                execute(
                  t,
                  a.brief,
                  authoredProgram(t, a.brief, game.team.lessons, true),
                  game.team.lessons,
                  true,
                ),
              ),
              after: evaluationTasks(task, game.team.finished).map((t) =>
                execute(
                  t,
                  a.brief,
                  authoredProgram(
                    t,
                    a.brief,
                    [...game.team.lessons, a.candidate!],
                    true,
                  ),
                  [...game.team.lessons, a.candidate!],
                  true,
                ),
              ),
            })
          : null;
      result = TeamResultSchema.parse({
        type: "team",
        requestId,
        taskId: task.id,
        source: "authored",
        run:
          operation === "assignment"
            ? execute(
                task,
                a.brief,
                authoredProgram(
                  task,
                  a.brief,
                  a.attributes
                    ? attributeLessons(game.team, a.attributes)
                    : game.team.lessons,
                  true,
                ),
                a.attributes
                  ? attributeLessons(game.team, a.attributes)
                  : game.team.lessons,
                true,
                a.attributes,
              )
            : null,
        evaluation,
        error: null,
        calls: 0,
        model: "Authored practice",
      });
    } else {
      const signal = AbortSignal.any([
        controller.signal,
        AbortSignal.timeout(35000),
      ]);
      const session = await fetch("/api/director/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: "{}",
        signal,
      });
      if (!session.ok) throw Error("unavailable");
      const response = await fetch("/api/team", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game, requestId, operation }),
        signal,
      });
      const raw = await response.text();
      if (raw.length > 22000) throw Error("invalid_response");
      const body = JSON.parse(raw);
      if (!response.ok)
        throw Error(
          [
            "unavailable",
            "session_required",
            "verification_required",
            "origin_denied",
            "stale_or_illegal",
            "invalid_request",
          ].includes(body.error)
            ? body.error
            : "provider_error",
        );
      result = TeamResultSchema.parse(body);
    }
    const current = getSnapshot();
    if (
      generation !== controller ||
      current.blocked ||
      current.game?.id !== game.id ||
      current.game.revision !== game.revision
    )
      return;
    if (result.error) throw Error(result.error);
    const accepted = reduceCareer(current.game, {
      type: "team-result",
      result,
      careerId: game.id,
      expectedRevision: game.revision,
    });
    if (!accepted.ok) throw Error("invalid_action");
    persist({
      ...current,
      game: accepted.state,
      teamBusy: false,
      teamMessage: result.evaluation ? result.evaluation.reason : null,
    });
  } catch (error) {
    const current = getSnapshot();
    if (
      generation !== controller ||
      current.blocked ||
      current.game?.id !== game.id
    )
      return;
    emit({
      ...current,
      teamBusy: false,
      teamMessage: teamFailureMessage(
        error instanceof Error
          ? error.name === "TimeoutError"
            ? "timeout"
            : error.message
          : "provider_error",
      ),
    });
  } finally {
    if (generation === controller) {
      generation = null;
      emit({ ...getSnapshot(), teamBusy: false });
    }
  }
}
export const gameStore = {
  teamRun(operation: "assignment" | "evaluate", authored = false) {
    void runTeam(operation, authored);
  },
  teamUpgrade(attribute: import("../../team/contracts.ts").AttributeId) {
    const current = getSnapshot();
    if (
      !current.game ||
      current.blocked ||
      current.teamBusy ||
      current.directing
    )
      return false;
    return this.dispatch({
      type: "team-upgrade",
      attribute,
      careerId: current.game.id,
      expectedRevision: current.game.revision,
    });
  },
  teamStart(brief: Brief) {
    const g = getSnapshot().game;
    if (g)
      this.dispatch({
        type: "team-start",
        brief,
        careerId: g.id,
        expectedRevision: g.revision,
      });
  },
  teamDelegate(brief: Brief, authored = false) {
    const prev = getSnapshot();
    if (
      !prev.game ||
      prev.game.team.active ||
      prev.blocked ||
      prev.teamBusy ||
      prev.directing
    )
      return;
    this.teamStart(brief);
    if (getSnapshot().game?.team.active) void runTeam("assignment", authored);
  },
  teamTeach(lesson: LessonId, authored = false) {
    const prev = getSnapshot();
    if (!prev.game || prev.blocked || prev.teamBusy || prev.directing) return;
    const next = reduceCareer(prev.game, {
      type: "team-coach",
      lesson,
      careerId: prev.game.id,
      expectedRevision: prev.game.revision,
    });
    if (!next.ok) return;
    persist({ ...prev, game: next.state, teamMessage: null });
    void runTeam("evaluate", authored);
  },
  cancelTeam() {
    cancelGeneration();
    emit({
      ...getSnapshot(),
      teamBusy: false,
      teamMessage: "Stopped. Your handoff and saved habits are safe.",
    });
  },

  preview(rank: number, demo?: DemoId) {
    cancelGeneration();
    const prev = getSnapshot();
    emit({
      ...prev,
      game: demo
        ? createDemo(demo, crypto.randomUUID())
        : createPreview(rank, crypto.randomUUID()),
      teamMessage: null,
      teamBusy: false,
      directing: false,
      directorOffer: null,
      directorMessage: null,
      loaded: true,
      blocked: false,
      temporary: true,
      notice: null,
    });
  },
  start(temporary = false) {
    cancelGeneration();
    const prev = getSnapshot();
    const game = createCareer(crypto.randomUUID(), prev.game?.learning);
    persist({
      ...prev,
      game,
      teamMessage: null,
      teamBusy: false,
      directing: false,
      directorOffer: null,
      directorMessage: null,
      blocked: false,
      temporary,
      notice: temporary
        ? "Temporary career. The existing browser save won't be changed."
        : null,
    });
  },
  cancelDirector() {
    cancelGeneration();
    emit({
      ...getSnapshot(),
      teamBusy: false,
      directing: false,
      directorMessage:
        "AI preparation cancelled. No points or warnings changed.",
    });
  },
  authoredContinuation() {
    const prev = getSnapshot();
    if (prev.game && prev.directorOffer && !prev.directing)
      this.dispatch(
        {
          type: "start",
          questionId: prev.directorOffer,
          careerId: prev.game.id,
          expectedRevision: prev.game.revision,
        },
        true,
      );
  },
  dispatch(action: Action, authored = false) {
    const prev = getSnapshot();
    if (!prev.game || prev.blocked || prev.directing || prev.teamBusy) return;
    if (action.type === "start" && !canStart(prev.game, action.questionId))
      return;
    if (
      action.type === "start" &&
      action.questionId &&
      !authored &&
      prev.game.director.mode === "ai" &&
      nextKind(prev.game) === "ordinary"
    ) {
      void generate(action.questionId);
      return;
    }
    const result = reduceCareer(prev.game, action);
    if (result.ok)
      persist({
        ...prev,
        game: result.state,
        teamMessage: null,
        directorOffer: null,
        directorMessage: null,
      });
    return result.ok;
  },
  world(
    action:
      | { type: "step"; facing: Facing }
      | { type: "water" }
      | { type: "face"; facing: Facing },
  ) {
    const prev = getSnapshot();
    if (
      !prev.game ||
      prev.blocked ||
      prev.game.phase !== "office" ||
      prev.game.team.active
    )
      return;
    const world = prev.game.world;
    if (
      action.type === "water" &&
      (world.watered || !near(world, LOCATIONS["prop:desk_plant"]))
    )
      return;
    const next =
      action.type === "step"
        ? step(world, action.facing)
        : action.type === "face"
          ? { ...world, facing: action.facing }
          : { ...world, watered: true };
    if (JSON.stringify(world) !== JSON.stringify(next))
      persist({ ...prev, game: { ...prev.game, world: next } });
  },
  currentGame() {
    return getSnapshot().game;
  },
  tickActors() {
    const prev = getSnapshot();
    if (!prev.game || prev.blocked || prev.game.team.active) return;
    const world = tickActors(prev.game);
    if (world !== prev.game.world)
      persist({ ...prev, game: { ...prev.game, world } });
  },
  scheduledReview() {
    const game = getSnapshot().game;
    if (game && !game.team.active && reviewDue(game, !getSnapshot().blocked))
      this.dispatch({
        type: "start",
        careerId: game.id,
        expectedRevision: game.revision,
      });
  },
  settings(update: Partial<Settings>) {
    const prev = getSnapshot();
    persist({ ...prev, settings: { ...prev.settings, ...update } });
  },
  reload() {
    cancelGeneration();
    emit(read());
  },
  temporary() {
    emit({
      ...getSnapshot(),
      blocked: false,
      temporary: true,
      notice:
        "You're playing temporarily. Progress in this tab won't replace your saved career.",
    });
  },
  retrySave() {
    const prev = getSnapshot();
    persist({ ...prev, temporary: false });
  },
  clear() {
    cancelGeneration();
    try {
      window.localStorage.removeItem(SAVE_KEY);
      emit({ ...server, loaded: true });
    } catch {
      emit({
        ...getSnapshot(),
        notice:
          "The browser couldn't clear the save. Check storage permissions and try again.",
      });
    }
  },
};

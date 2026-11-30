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
  if (!prev.game || prev.blocked || prev.directing) return;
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
        directing: false,
        directorOffer: null,
        directorMessage: null,
      });
    } else
      persist({
        ...current,
        game: recorded.state,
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
export const gameStore = {
  preview(rank: number) {
    cancelGeneration();
    const prev = getSnapshot();
    emit({
      ...prev,
      game: createPreview(rank, crypto.randomUUID()),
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
    if (!prev.game || prev.blocked || prev.directing) return;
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
        directorOffer: null,
        directorMessage: null,
      });
  },
  world(
    action:
      | { type: "step"; facing: Facing }
      | { type: "water" }
      | { type: "face"; facing: Facing },
  ) {
    const prev = getSnapshot();
    if (!prev.game || prev.blocked || prev.game.phase !== "office") return;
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
    if (!prev.game || prev.blocked) return;
    const world = tickActors(prev.game);
    if (world !== prev.game.world)
      persist({ ...prev, game: { ...prev.game, world } });
  },
  scheduledReview() {
    const game = getSnapshot().game;
    if (game && reviewDue(game, !getSnapshot().blocked))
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

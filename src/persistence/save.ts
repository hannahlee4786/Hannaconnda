import {
  SaveSchema,
  type GameState,
  type Save,
  type Settings,
} from "../contracts/first-promotion.ts";
import {
  CONTENT_VERSION,
  INBOX,
  ORDINARY,
  QUESTION_BY_ID,
  REVIEWS,
} from "../content/junior.ts";
export const SAVE_KEY = "corporate-ladder:first-promotion:v1";
export type SaveStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type ReadResult =
  | { kind: "ok"; save: Save }
  | { kind: "missing" | "invalid" | "unsupported" | "unavailable" };
export const DEFAULT_SETTINGS: Settings = {
  readable: false,
  reducedMotion: false,
};

// Validate relationships as well as shapes before a restored session reaches UI.
export function validGame(game: GameState): boolean {
  if (
    new Set(game.seen).size !== game.seen.length ||
    new Set(game.learning.discovered).size !== game.learning.discovered.length
  )
    return false;
  if (game.readiness > game.completed * 2) return false;
  if (game.rank === 2 && game.result !== "promoted") return false;
  if (
    (game.phase === "promoted") !==
    (game.result === "promoted" && game.phase !== "feedback")
  )
    return false;
  if (
    (game.phase === "fired") !==
    (game.result === "fired" && game.phase !== "feedback")
  )
    return false;
  const s = game.active;
  if (game.phase === "office")
    return (
      s === null &&
      game.result === null &&
      game.rank === 1 &&
      (game.completed < 3 || game.readiness >= 4)
    );
  if (
    !s ||
    s.step >= s.questionIds.length ||
    new Set(s.questionIds).size !== s.questionIds.length
  )
    return false;
  const allowed =
    s.kind === "ordinary" ? ORDINARY : s.kind === "inbox" ? INBOX : REVIEWS;
  if (s.questionIds.some((id) => !allowed.some((q) => q.id === id)))
    return false;
  if (
    s.questionIds.length !==
    (s.kind === "ordinary" ? 1 : s.kind === "inbox" ? 3 : 2)
  )
    return false;
  if (
    s.kind === "inbox" &&
    s.questionIds.join() !== INBOX.map((q) => q.id).join()
  )
    return false;
  if (s.answers.some((a, index) => a.questionId !== s.questionIds[index]))
    return false;
  const answered = game.phase !== "question";
  if (s.answers.length !== s.step + (answered ? 1 : 0)) return false;
  if (game.phase === "question" && game.result !== null) return false;
  const finished = s.answers.length === s.questionIds.length;
  if (answered && (game.result !== null) !== finished) return false;
  if (s.kind === "review" && (game.completed !== 3 || game.readiness < 4))
    return false;
  if (
    game.result === "promoted" &&
    (game.rank !== 2 || s.kind !== "review" || (game.reviewPoints ?? 0) < 3)
  )
    return false;
  if (
    game.result === "review-ready" &&
    (game.completed !== 3 || game.readiness < 4)
  )
    return false;
  if (
    game.result === "retry" &&
    s.kind !== "review" &&
    (game.completed !== 3 || game.readiness >= 4)
  )
    return false;
  for (const a of s.answers)
    if (!QUESTION_BY_ID[a.questionId].choices.some((c) => c.id === a.choiceId))
      return false;
  return true;
}
export function readSave(storage: SaveStorage): ReadResult {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return { kind: "missing" };
    if (raw.length > 64000) return { kind: "invalid" };
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      return { kind: "invalid" };
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      (value.schemaVersion !== 1 ||
        !("contentVersion" in value) ||
        value.contentVersion !== CONTENT_VERSION)
    )
      return { kind: "unsupported" };
    const parsed = SaveSchema.safeParse(value);
    return parsed.success &&
      (parsed.data.game === null || validGame(parsed.data.game))
      ? { kind: "ok", save: parsed.data }
      : { kind: "invalid" };
  } catch {
    return { kind: "unavailable" };
  }
}
export function writeSave(
  storage: SaveStorage,
  game: GameState | null,
  settings: Settings,
): boolean {
  try {
    const save = SaveSchema.parse({
      schemaVersion: 1,
      contentVersion: CONTENT_VERSION,
      savedAt: new Date().toISOString(),
      game,
      settings,
    });
    if (game && !validGame(game)) return false;
    storage.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

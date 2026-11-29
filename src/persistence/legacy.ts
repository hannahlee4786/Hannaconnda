import { legacyWalkable as walkable } from "../core/world.ts";
import type { GameState } from "../contracts/legacy-first-promotion.ts";
import { INBOX, ORDINARY, REVIEWS, QUESTION_BY_ID } from "../content/junior.ts";
export function validLegacyGame(game: GameState): boolean {
  if (!walkable(game.world, game.world.cast)) return false;
  if (
    new Set(game.world.cast.map((a) => a.person)).size !==
      game.world.cast.length ||
    game.world.cast.some(
      (a, i) =>
        !walkable(
          a,
          game.world.cast.filter((_, j) => i !== j),
        ),
    )
  )
    return false;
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

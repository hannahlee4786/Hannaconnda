// Published v4 thresholds stay frozen even if the live balance table changes.
function rankRules(rank: number) {
  return rank === 1
    ? { outcomes: 3, readiness: 4, reviewQuestions: 2, reviewPoints: 3 }
    : { outcomes: 4, readiness: 6, reviewQuestions: 2, reviewPoints: 3 };
}
function normalizeInbox(grades: number[]): 0 | 1 | 2 {
  const sum = grades.reduce((a, b) => a + b, 0);
  return sum >= 5 ? 2 : sum >= 3 ? 1 : 0;
}
import { legacyWalkable as walkable } from "../core/world.ts";
import {
  CHAPTERS,
  questionRank,
  QUESTION_BY_ID,
} from "../content/catalog-v4.ts";
import type { GameState } from "../contracts/engineer-v4.ts";
export function validEngineerGame(game: GameState): boolean {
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
  const s = game.active;
  if (game.phase === "promoted")
    return (
      game.rank >= 2 &&
      game.result === "promoted" &&
      s === null &&
      game.completed === 0 &&
      game.readiness === 0 &&
      game.warnings === 0 &&
      game.outcomeGrade === null &&
      (game.reviewPoints ?? 0) >= 3
    );
  if (
    game.rank === 3 &&
    !(game.phase === "feedback" && game.result === "promoted")
  )
    return false;
  if (game.phase === "office")
    return (
      s === null &&
      game.result === null &&
      game.outcomeGrade === null &&
      game.reviewPoints === null &&
      game.rank <= 2 &&
      game.completed <= rankRules(game.rank).outcomes &&
      game.world.review ===
        (game.completed === rankRules(game.rank).outcomes
          ? "queued"
          : "waiting") &&
      (game.completed < rankRules(game.rank).outcomes ||
        game.readiness >= rankRules(game.rank).readiness) &&
      game.world.reviewRank === game.rank &&
      game.world.reviewAttempt === game.attempt
    );
  if (game.phase === "fired" && game.result !== "fired") return false;
  if (
    !s ||
    s.step >= s.questionIds.length ||
    new Set(s.questionIds).size !== s.questionIds.length
  )
    return false;
  const sourceRank = questionRank(s.questionIds[0]);
  const rules = rankRules(sourceRank);
  const pool = CHAPTERS[sourceRank];
  if (s.questionIds.some((id) => questionRank(id) !== sourceRank)) return false;
  const transition = game.result === "promoted" || game.result === "demoted";
  if (!transition && game.rank !== sourceRank) return false;
  if (
    game.result === "demoted" &&
    (sourceRank !== 2 ||
      game.rank !== 1 ||
      game.readiness !== 0 ||
      game.completed !== 0 ||
      game.warnings !== 0)
  )
    return false;
  if (game.result === "demoted") {
    if (
      game.world.review !== "waiting" ||
      game.world.reviewRank !== 1 ||
      game.world.reviewAttempt !== game.attempt
    )
      return false;
  } else {
    if (
      game.world.reviewRank !== sourceRank ||
      game.world.reviewAttempt !== game.attempt
    )
      return false;
    const schedule =
      s.kind === "review"
        ? "delivered"
        : game.completed === rules.outcomes &&
            game.readiness >= rules.readiness &&
            game.result !== "fired"
          ? "queued"
          : "waiting";
    if (game.world.review !== schedule) return false;
  }
  const allowed =
    s.kind === "ordinary"
      ? pool.ordinary
      : s.kind === "inbox"
        ? pool.inbox
        : pool.reviews;
  if (s.questionIds.some((id) => !allowed.some((q) => q.id === id)))
    return false;
  if (
    s.questionIds.length !==
    (s.kind === "ordinary" ? 1 : s.kind === "inbox" ? 3 : 2)
  )
    return false;
  if (
    s.kind === "inbox" &&
    s.questionIds.join() !== pool.inbox.map((q) => q.id).join()
  )
    return false;
  if (s.answers.some((a, index) => a.questionId !== s.questionIds[index]))
    return false;
  const answered = game.phase !== "question";
  if (s.answers.length !== s.step + (answered ? 1 : 0)) return false;
  if (game.phase === "question" && game.result !== null) return false;
  const finished = s.answers.length === s.questionIds.length;
  if (answered && (game.result !== null) !== finished) return false;
  if (
    s.kind === "review" &&
    game.result !== "demoted" &&
    (game.completed !== rules.outcomes || game.readiness < rules.readiness)
  )
    return false;
  if (
    game.result === "promoted" &&
    (game.rank !== sourceRank + 1 ||
      s.kind !== "review" ||
      (game.reviewPoints ?? 0) < 3)
  )
    return false;
  if (
    game.result === "review-ready" &&
    (game.completed !== rules.outcomes || game.readiness < rules.readiness)
  )
    return false;
  if (
    game.result === "retry" &&
    s.kind !== "review" &&
    (game.completed !== rules.outcomes || game.readiness >= rules.readiness)
  )
    return false;
  // A well-shaped session must also occur at its scheduled outcome and agree
  // with the stored aggregate. Never trust restored result labels alone.
  if (game.phase === "fired" && (sourceRank !== 1 || game.warnings !== 0))
    return false;
  if (game.result === "fired" && !["feedback", "fired"].includes(game.phase))
    return false;
  if (game.result === "demoted" && game.phase !== "feedback") return false;
  if (game.result === "promoted" && game.phase !== "feedback") return false;
  if (
    game.result !== "demoted" &&
    (game.completed > rules.outcomes || game.readiness > rules.outcomes * 2)
  )
    return false;
  const grades = s.answers.map(
    (a) =>
      QUESTION_BY_ID[a.questionId].choices.find((c) => c.id === a.choiceId)!
        .grade,
  );
  const points = grades.reduce<number>((sum, grade) => sum + grade, 0);
  if (s.kind === "review") {
    if (
      game.outcomeGrade !== null ||
      game.reviewPoints !== (finished ? points : null)
    )
      return false;
    if (
      finished &&
      points >= rules.reviewPoints !== (game.result === "promoted")
    )
      return false;
    if (
      finished &&
      points < rules.reviewPoints &&
      !["retry", "fired", "demoted"].includes(game.result ?? "")
    )
      return false;
    if (game.result === "retry" && game.warnings !== 1) return false;
  } else {
    if (game.reviewPoints !== null) return false;
    const grade = s.kind === "inbox" ? normalizeInbox(grades) : grades[0];
    if (game.outcomeGrade !== (finished ? grade : null)) return false;
    if (game.result === "demoted" || game.result === "fired") {
      if (grade !== 0) return false;
    } else {
      const before = game.completed - (finished ? 1 : 0);
      if (
        before < 0 ||
        before >= rules.outcomes ||
        (s.kind === "inbox") !== (before === 1)
      )
        return false;
      if (finished) {
        const expected =
          game.completed < rules.outcomes
            ? "continue"
            : game.readiness >= rules.readiness
              ? "review-ready"
              : "retry";
        if (
          game.result !== expected ||
          (grade === 0 && game.warnings !== 1) ||
          game.readiness < grade
        )
          return false;
      }
    }
  }
  for (const a of s.answers)
    if (!QUESTION_BY_ID[a.questionId].choices.some((c) => c.id === a.choiceId))
      return false;
  return true;
}

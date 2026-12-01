import { SaveSchema as CareerV7SaveSchema } from "../contracts/career-v7.ts";
import { SaveSchema as CareerV8SaveSchema } from "../contracts/career-v8.ts";
import { initialTeam } from "../team/contracts.ts";
import { validTeam } from "../team/simulation.ts";
import { SaveSchema as CareerV6SaveSchema } from "../contracts/career-v6.ts";
import { boardFor, evaluatePlan } from "../core/priority-board.ts";
import { BOARD_BY_ID } from "../content/priority-board.ts";
import { focusPhrase } from "../director/practice.ts";
import { SaveSchema as CareerV5SaveSchema } from "../contracts/career-v5.ts";
import { initialDirector, validEncounter } from "../director/contracts.ts";
import { SaveSchema as EngineerSaveSchema } from "../contracts/engineer-v4.ts";
import { validEngineerGame } from "./engineer-v4.ts";
import { meetingFor } from "../content/later-career.ts";
import {
  LegacySaveSchema,
  LegacyV1SaveSchema,
  LegacyV2SaveSchema,
} from "../contracts/legacy-first-promotion.ts";
import { validLegacyGame } from "./legacy.ts";
import { normalizeInbox, normalizeMeeting, rankRules } from "../core/career.ts";
import {
  INITIAL_WORLD,
  initialCast,
  walkable,
  legacyWalkable,
  reconcileWorld,
} from "../core/world.ts";
import {
  SaveSchema,
  type GameState,
  type Save,
  type Settings,
} from "../contracts/first-promotion.ts";
import {
  CONTENT_VERSION,
  CHAPTERS,
  questionRank,
  QUESTION_BY_ID,
} from "../content/catalog.ts";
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
export function validGame(game: GameState, oldFootprint = false): boolean {
  if (
    !validTeam(game.team, game.rank) ||
    (game.team.active &&
      (game.phase !== "office" ||
        game.board ||
        game.active ||
        game.completed === 1 ||
        game.completed >= rankRules(game.rank).outcomes))
  )
    return false;
  const allowedFooting = oldFootprint ? legacyWalkable : walkable;
  if (!allowedFooting(game.world, game.world.cast)) return false;
  if (
    new Set(game.world.cast.map((a) => a.person)).size !==
      game.world.cast.length ||
    game.world.cast.some(
      (a, i) =>
        !allowedFooting(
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
  if (
    new Set(game.learning.phrases.map((p) => `${p.phraseId}:${p.skill}`))
      .size !== game.learning.phrases.length ||
    game.learning.phrases.some(
      (p) =>
        p.last > game.learning.clock ||
        p.due < p.last ||
        p.observations > game.learning.clock ||
        p.streak > p.observations ||
        Math.abs(p.alpha + p.beta - 2 - p.observations) > 0.00001,
    ) ||
    new Set(game.learning.questions?.map((p) => p.questionId) ?? []).size !==
      (game.learning.questions?.length ?? 0) ||
    game.learning.questions?.some(
      (p) =>
        p.last > game.learning.clock ||
        p.due < p.last ||
        p.observations > game.learning.clock ||
        p.streak > p.observations ||
        Math.abs(p.alpha + p.beta - 2 - p.observations) > 0.00001,
    ) ||
    game.learning.recent.length > game.learning.clock ||
    new Set(game.learning.recent.map((e) => e.eventId)).size !==
      game.learning.recent.length ||
    game.learning.recent.some((e) => {
      const q = QUESTION_BY_ID[e.questionId];
      return (
        !q ||
        q.npc !== e.npc ||
        q.skill !== e.skill ||
        focusPhrase(q) !== e.phraseId ||
        (e.misconception !== undefined && e.grade === 2) ||
        (e.choiceId !== undefined &&
          !q.choices.some((c) => c.id === e.choiceId && c.grade === e.grade)) ||
        (e.practice !== undefined &&
          (e.practice.level < questionRank(q.id) ||
            e.practice.level > questionRank(q.id) + 1))
      );
    }) ||
    new Set(game.director.traces.map((t) => t.requestId)).size !==
      game.director.traces.length
  )
    return false;
  if (game.board) {
    const p = game.board;
    const board = BOARD_BY_ID[p.boardId];
    const before = p.before;
    const rules = rankRules(board.rank);
    if (
      game.active ||
      game.reviewPoints !== null ||
      !["planning", "plan-feedback", "fired"].includes(game.phase) ||
      before.completed === 1 ||
      before.completed >= rules.outcomes ||
      before.readiness > before.completed * 2 ||
      boardFor({
        rank: board.rank,
        attempt: before.attempt,
        completed: before.completed,
      }).id !== board.id
    )
      return false;
    const submitted = game.phase !== "planning";
    const grade = evaluatePlan(board, p.order).grade;
    const second = submitted && grade === 0 && before.warnings === 1;
    const demoted = second && board.rank > 1;
    const completed = before.completed + (submitted ? 1 : 0);
    const readiness = before.readiness + (submitted ? grade : 0);
    const result = !submitted
      ? null
      : second
        ? board.rank === 1
          ? "fired"
          : "demoted"
        : completed < rules.outcomes
          ? "continue"
          : readiness >= rules.readiness
            ? "review-ready"
            : "retry";
    return (
      game.rank === (demoted ? board.rank - 1 : board.rank) &&
      game.attempt === (demoted ? 1 : before.attempt) &&
      game.completed === (demoted ? 0 : completed) &&
      game.readiness === (demoted ? 0 : readiness) &&
      game.warnings ===
        (second ? 0 : submitted && grade === 0 ? 1 : before.warnings) &&
      game.result === result &&
      game.outcomeGrade === (submitted ? grade : null) &&
      (game.phase !== "fired" || result === "fired") &&
      game.world.reviewRank === game.rank &&
      game.world.reviewAttempt === game.attempt &&
      game.world.review ===
        (!demoted && result === "review-ready" ? "queued" : "waiting")
    );
  }
  if (game.phase === "planning" || game.phase === "plan-feedback") return false;
  const s = game.active;
  if (
    s?.encounter &&
    (s.kind !== "ordinary" ||
      s.questionIds.length !== 1 ||
      s.encounter.blueprintId !== s.questionIds[0] ||
      !validEncounter(s.encounter))
  )
    return false;
  if (game.phase === "promoted")
    return (
      game.rank >= 2 &&
      game.result === "promoted" &&
      s === null &&
      game.completed === 0 &&
      game.readiness === 0 &&
      game.warnings === 0 &&
      game.outcomeGrade === null &&
      (game.reviewPoints ?? 0) >= rankRules(game.rank - 1).reviewPoints &&
      game.world.review === "waiting" &&
      game.world.reviewRank === game.rank &&
      game.world.reviewAttempt === game.attempt
    );
  if (
    game.rank === 8 &&
    !(game.phase === "feedback" && game.result === "promoted")
  )
    return false;
  if (game.phase === "office")
    return (
      s === null &&
      game.result === null &&
      game.outcomeGrade === null &&
      game.reviewPoints === null &&
      game.rank < 8 &&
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
    (sourceRank <= 1 ||
      game.rank !== sourceRank - 1 ||
      game.readiness !== 0 ||
      game.completed !== 0 ||
      game.warnings !== 0)
  )
    return false;
  if (game.result === "demoted") {
    if (
      game.world.review !== "waiting" ||
      game.world.reviewRank !== game.rank ||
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
        : s.kind === "meeting" && "meeting" in pool
          ? [pool.meeting.opening, ...Object.values(pool.meeting.followups)]
          : pool.reviews;
  if (s.questionIds.some((id) => !allowed.some((q) => q.id === id)))
    return false;
  if (
    s.questionIds.length !==
    (s.kind === "ordinary"
      ? 1
      : s.kind === "inbox"
        ? 3
        : s.kind === "meeting"
          ? 2
          : rules.reviewQuestions)
  )
    return false;
  if (
    s.kind === "inbox" &&
    s.questionIds.join() !== pool.inbox.map((q) => q.id).join()
  )
    return false;
  if (s.kind === "meeting") {
    const packet = meetingFor(s.questionIds[0]);
    if (!packet || sourceRank < 3) return false;
    const openingAnswer = s.answers[0];
    const grade = openingAnswer
      ? packet.opening.choices.find((c) => c.id === openingAnswer.choiceId)
          ?.grade
      : 2;
    if (grade === undefined || s.questionIds[1] !== packet.followups[grade].id)
      return false;
  }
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
      (game.reviewPoints ?? 0) < rules.reviewPoints)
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
    const grade =
      s.kind === "inbox"
        ? normalizeInbox(grades)
        : s.kind === "meeting"
          ? normalizeMeeting(grades)
          : grades[0];
    if (game.outcomeGrade !== (finished ? grade : null)) return false;
    if (game.result === "demoted" || game.result === "fired") {
      if (grade !== 0) return false;
    } else {
      const before = game.completed - (finished ? 1 : 0);
      if (
        before < 0 ||
        before >= rules.outcomes ||
        ["inbox", "meeting"].includes(s.kind) !== (before === 1) ||
        (before === 1 &&
          s.kind !==
            (sourceRank >= 3 && game.attempt % 2 === 1 ? "meeting" : "inbox"))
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
      (![1, 2, 3, 4, 5, 6, 7, 8, 9].includes(value.schemaVersion as number) ||
        !("contentVersion" in value) ||
        ![CONTENT_VERSION, "engineer-2", "first-promotion-1"].includes(
          value.contentVersion as string,
        ))
    )
      return { kind: "unsupported" };
    if (value && typeof value === "object" && "schemaVersion" in value) {
      const version = value.schemaVersion;
      const schema =
        version === 1
          ? LegacyV1SaveSchema
          : version === 2
            ? LegacyV2SaveSchema
            : null;
      if (schema && !schema.safeParse(value).success)
        return { kind: "invalid" };
    }
    // Keep the storage slot. Migrations are read-only until a later successful current-version save.
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 1
    ) {
      const legacy = value as {
        schemaVersion: number;
        game?: Omit<GameState, "world"> | null;
      };
      if (
        legacy.game !== null &&
        legacy.game !== undefined &&
        (typeof legacy.game !== "object" || Array.isArray(legacy.game))
      )
        return { kind: "invalid" };
      if (legacy.game && "world" in legacy.game) return { kind: "invalid" };
      value = {
        ...legacy,
        schemaVersion: 2,
        game: legacy.game
          ? {
              ...legacy.game,
              world: {
                ...Object.fromEntries(
                  Object.entries(INITIAL_WORLD).filter(
                    ([key]) => !["reviewRank", "reviewAttempt"].includes(key),
                  ),
                ),
                review:
                  legacy.game.active?.kind === "review" ||
                  legacy.game.rank === 2
                    ? "delivered"
                    : legacy.game.completed === 3 && legacy.game.readiness >= 4
                      ? "queued"
                      : "waiting",
              },
            }
          : legacy.game,
      };
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 2
    ) {
      const legacy = value as { schemaVersion: number; game: GameState | null };
      if (
        legacy.game !== null &&
        (typeof legacy.game !== "object" || Array.isArray(legacy.game))
      )
        return { kind: "invalid" };
      const migrated = legacy.game
        ? { ...legacy.game, world: { ...legacy.game.world, cast: [] } }
        : null;
      // Validate before deriving an actor from restored content IDs.
      const shape = LegacySaveSchema.safeParse({
        ...legacy,
        schemaVersion: 3,
        game: migrated,
      });
      if (!shape.success) return { kind: "invalid" };
      if (shape.data.game)
        shape.data.game.world.cast = initialCast({
          ...shape.data.game,
          team: initialTeam(),
          board: null,
          director: initialDirector(),
          learning: {
            ...shape.data.game.learning,
            clock: 0,
            phrases: [],
            recent: [],
          },
          active: shape.data.game.active
            ? { ...shape.data.game.active, encounter: null }
            : null,
          contentVersion: CONTENT_VERSION,
          world: {
            ...shape.data.game.world,
            reviewRank: 1,
            reviewAttempt: shape.data.game.attempt,
          },
        });
      value = shape.data;
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 3
    ) {
      const legacy = LegacySaveSchema.safeParse(value);
      if (
        !legacy.success ||
        (legacy.data.game && !validLegacyGame(legacy.data.game))
      )
        return { kind: "invalid" };
      const old = legacy.data.game;
      const game = old
        ? {
            ...old,
            contentVersion: "engineer-2",
            world: {
              ...old.world,
              // The published flag was once per career and could stay delivered
              // after a failed review. Derive this attempt's schedule from its
              // validated career, without resubmitting a pending session.
              review:
                old.active?.kind === "review"
                  ? ("delivered" as const)
                  : old.completed === 3 && old.readiness >= 4
                    ? ("queued" as const)
                    : ("waiting" as const),
              reviewRank: 1 as 1 | 2,
              reviewAttempt: old.attempt,
            },
          }
        : null;
      if (game?.phase === "promoted") {
        game.active = null;
        game.completed = 0;
        game.readiness = 0;
        game.world.review = "waiting";
        game.world.reviewRank = 2;
        game.attempt++;
        game.world.reviewAttempt = game.attempt;
      }
      value = {
        ...legacy.data,
        schemaVersion: 4,
        contentVersion: "engineer-2",
        game,
      };
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 4
    ) {
      const legacy = EngineerSaveSchema.safeParse(value);
      if (
        !legacy.success ||
        (legacy.data.game && !validEngineerGame(legacy.data.game))
      )
        return { kind: "invalid" };
      const old = legacy.data.game;
      const game = old
        ? {
            ...old,
            contentVersion: CONTENT_VERSION,
            world: {
              ...old.world,
              reviewRank: old.world
                .reviewRank as GameState["world"]["reviewRank"],
            },
          }
        : null;
      if (game?.phase === "promoted") {
        game.attempt = 1;
        game.world = {
          ...game.world,
          reviewRank: game.rank,
          reviewAttempt: 1,
          review: "waiting",
        };
      }
      value = {
        ...legacy.data,
        schemaVersion: 5,
        contentVersion: CONTENT_VERSION,
        game,
      };
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 5
    ) {
      const old = CareerV5SaveSchema.safeParse(value);
      if (!old.success) return { kind: "invalid" };
      value = {
        ...old.data,
        schemaVersion: 6,
        game: old.data.game
          ? {
              ...old.data.game,
              director: initialDirector(),
              learning: {
                ...old.data.game.learning,
                clock: 0,
                phrases: [],
                recent: [],
              },
              active: old.data.game.active
                ? { ...old.data.game.active, encounter: null }
                : null,
            }
          : null,
      };
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 6
    ) {
      const old = CareerV6SaveSchema.safeParse(value);
      if (!old.success) return { kind: "invalid" };
      value = {
        ...old.data,
        schemaVersion: 7,
        game: old.data.game ? { ...old.data.game, board: null } : null,
      };
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 7
    ) {
      const old = CareerV7SaveSchema.safeParse(value);
      if (!old.success) return { kind: "invalid" };
      value = {
        ...old.data,
        schemaVersion: 8,
        game: old.data.game ? { ...old.data.game, team: initialTeam() } : null,
      };
    }
    if (
      value &&
      typeof value === "object" &&
      "schemaVersion" in value &&
      value.schemaVersion === 8
    ) {
      const old = CareerV8SaveSchema.safeParse(value);
      if (!old.success) return { kind: "invalid" };
      value = { ...old.data, schemaVersion: 9 };
    }
    const parsed = SaveSchema.safeParse(value);
    if (!parsed.success) return { kind: "invalid" };
    if (parsed.data.game) {
      // Check the full career against its published footprint before moving
      // only newly blocked feet; never repair invalid scores or content IDs.
      if (!validGame(parsed.data.game, true)) return { kind: "invalid" };
      parsed.data.game.world = reconcileWorld(parsed.data.game.world);
      if (!validGame(parsed.data.game)) return { kind: "invalid" };
    }
    return { kind: "ok", save: parsed.data };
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
      schemaVersion: 9,
      contentVersion: CONTENT_VERSION,
      savedAt: new Date().toISOString(),
      game,
      settings,
    });
    if (game && !validGame(game)) return false;
    const serialized = JSON.stringify(save);
    if (serialized.length > 64000) return false;
    storage.setItem(SAVE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

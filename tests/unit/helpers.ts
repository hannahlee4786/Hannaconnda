import assert from "node:assert/strict";
import type { GameState } from "../../src/contracts/first-promotion.ts";
import {
  currentQuestion,
  offers,
  reduceCareer,
  type Action,
} from "../../src/core/career.ts";
import type { Grade } from "../../src/content/catalog.ts";
export type Payload = Action extends infer A
  ? A extends Action
    ? Omit<A, "careerId" | "expectedRevision">
    : never
  : never;
export function act(game: GameState, payload: Payload): GameState {
  const result = reduceCareer(game, {
    ...payload,
    careerId: game.id,
    expectedRevision: game.revision,
  } as Action);
  assert.equal(result.ok, true, JSON.stringify(result));
  return result.state;
}
export function start(game: GameState): GameState {
  return act(game, { type: "start", questionId: offers(game)[0]?.id });
}
export function reply(game: GameState, grade: Grade): GameState {
  const question = currentQuestion(game)!;
  return act(game, {
    type: "reply",
    sessionId: game.active!.id,
    questionId: question.id,
    choiceId: question.choices.find((c) => c.grade === grade)!.id,
  });
}
export function advance(game: GameState): GameState {
  return act(game, { type: "continue", sessionId: game.active!.id });
}
export function session(game: GameState, grades: Grade[]): GameState {
  game = start(game);
  for (const grade of grades) {
    game = reply(game, grade);
    game = advance(game);
  }
  return game;
}

// Build historical fixtures with their published shape, never future memory fields.
export function publishedGame(game: GameState) {
  const { team, board, director, learning, active, ...rest } =
    structuredClone(game);
  const { clock, phrases, recent, questions, ...oldLearning } = learning;
  void team;
  void board;
  void director;
  void clock;
  void phrases;
  void recent;
  void questions;
  let oldActive = null;
  if (active) {
    const { encounter, ...session } = active;
    void encounter;
    oldActive = session;
  }
  return { ...rest, learning: oldLearning, active: oldActive };
}

import { createCareer } from "./career.ts";
import { initialCast } from "./world.ts";
import type { GameState } from "../contracts/first-promotion.ts";
export function createPreview(rank: number, seed: string): GameState {
  if (!Number.isInteger(rank) || rank < 1 || rank > 8)
    throw new RangeError("Unknown test level");
  const game = createCareer(seed);
  game.rank = rank as GameState["rank"];
  game.world.reviewRank = game.rank;
  if (rank === 8) {
    game.phase = "promoted";
    game.result = "promoted";
    game.reviewPoints = 6;
  }
  game.world.cast = initialCast(game);
  return game;
}

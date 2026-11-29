import type { GameState } from "../contracts/first-promotion.ts";
import { questionRank } from "./catalog.ts";

// All eight art identities are ready for the career ladder. Only ranks 1–2
// have playable chapters; rank 3 is the current milestone ending.
export const OFFICES = [
  {
    rank: 1,
    title: "Junior Engineer",
    name: "The shared floor",
    image: "/art/office-room-refined.png",
  },
  {
    rank: 2,
    title: "Engineer",
    name: "A desk worth keeping",
    image: "/art/offices/rank-2-engineer.png",
  },
  {
    rank: 3,
    title: "Senior Engineer",
    name: "The quiet project room",
    image: "/art/offices/rank-3-senior.png",
  },
  {
    rank: 4,
    title: "Team Lead",
    name: "The team studio",
    image: "/art/offices/rank-4-lead.png",
  },
  {
    rank: 5,
    title: "Manager",
    name: "A door that closes",
    image: "/art/offices/rank-5-manager.png",
  },
  {
    rank: 6,
    title: "Director",
    name: "The corner office",
    image: "/art/offices/rank-6-director.png",
  },
  {
    rank: 7,
    title: "Vice President",
    name: "The executive floor",
    image: "/art/offices/rank-7-vp.png",
  },
  {
    rank: 8,
    title: "CEO",
    name: "The top-floor suite",
    image: "/art/offices/rank-8-ceo.png",
  },
] as const;

export function officeForRank(rank: number) {
  return OFFICES.find((office) => office.rank === rank) ?? OFFICES[0];
}
export function officeForGame(game: GameState) {
  // Finish the spoken line in its original room. Collect/Continue settles the
  // transition; the next render moves the player to their earned office.
  const rank =
    game.phase === "feedback" &&
    (game.result === "promoted" || game.result === "demoted") &&
    game.active
      ? questionRank(game.active.questionIds[0])
      : game.rank;
  return officeForRank(rank);
}

export const RANKS = [
  {
    title: "Junior Engineer",
    chapter: "The first floor",
    outcomes: 3,
    readiness: 4,
    reviewQuestions: 2,
    reviewPoints: 3,
  },
  {
    title: "Engineer",
    chapter: "More than a title",
    outcomes: 4,
    readiness: 6,
    reviewQuestions: 2,
    reviewPoints: 3,
  },
  {
    title: "Senior Engineer",
    chapter: "The person people ask",
    outcomes: 4,
    readiness: 7,
    reviewQuestions: 2,
    reviewPoints: 4,
  },
  {
    title: "Team Lead",
    chapter: "Everyone needs a minute",
    outcomes: 5,
    readiness: 8,
    reviewQuestions: 2,
    reviewPoints: 4,
  },
  {
    title: "Manager",
    chapter: "The calendar is yours now",
    outcomes: 5,
    readiness: 9,
    reviewQuestions: 3,
    reviewPoints: 5,
  },
  {
    title: "Director",
    chapter: "A wider view",
    outcomes: 6,
    readiness: 10,
    reviewQuestions: 3,
    reviewPoints: 5,
  },
  {
    title: "Vice President",
    chapter: "The promise leaves the building",
    outcomes: 7,
    readiness: 13,
    reviewQuestions: 3,
    reviewPoints: 6,
  },
  {
    title: "CEO",
    chapter: "The top floor",
    outcomes: 0,
    readiness: 0,
    reviewQuestions: 0,
    reviewPoints: 0,
  },
] as const;
export type PlayableRank = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export function rankInfo(rank: number) {
  return RANKS[rank - 1] ?? RANKS[0];
}

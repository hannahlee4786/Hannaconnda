import {
  EXTRA_PHRASES,
  EXTRA_ORDINARY,
  EXTRA_QUESTIONS,
} from "./phrase-expansion.ts";
import { editedFeedback, FEEDBACK_COPY } from "./feedback-copy.ts";
import {
  ORDINARY,
  INBOX,
  REVIEWS,
  validateContent as validateJunior,
} from "./junior.ts";
import {
  ENGINEER_ORDINARY,
  ENGINEER_INBOX,
  ENGINEER_REVIEWS,
  ENGINEER_BANDS,
} from "./engineer.ts";
export { PEOPLE, type Question, type Choice, type Grade } from "./junior.ts";
import { PHRASES as JUNIOR_PHRASES } from "./junior.ts";
import {
  LATER_CHAPTERS,
  LATER_PHRASES,
  LATER_QUESTIONS,
} from "./later-career.ts";
import type { PlayableRank } from "./ranks.ts";
import { CHALLENGE_QUESTIONS, challengePool } from "./challenges.ts";
import {
  ADVANCED_PHRASES,
  ADVANCED_QUESTIONS,
  advancedPool,
} from "./advanced-lingo.ts";
export const CONTENT_VERSION = "career-3";
export const PHRASES = [
  ...JUNIOR_PHRASES,
  ...LATER_PHRASES,
  ...EXTRA_PHRASES,
  ...ADVANCED_PHRASES,
];
export const PHRASE_BY_ID = Object.fromEntries(PHRASES.map((p) => [p.id, p]));
export { ORDINARY, INBOX, REVIEWS };
export const CHAPTERS = {
  ...LATER_CHAPTERS,
  1: { ordinary: ORDINARY, inbox: INBOX, reviews: REVIEWS },
  2: {
    ordinary: ENGINEER_ORDINARY,
    inbox: ENGINEER_INBOX,
    reviews: ENGINEER_REVIEWS,
  },
};
for (let rank = 1; rank <= 7; rank++) {
  const chapter = CHAPTERS[rank as PlayableRank];
  chapter.ordinary = [
    ...chapter.ordinary,
    ...EXTRA_ORDINARY[rank],
    ...challengePool(rank, "ordinary"),
    ...advancedPool(rank),
  ];
  chapter.reviews = [...chapter.reviews, ...challengePool(rank, "review")];
}
const CURRENT_ENGINEER_BANDS = {
  ...ENGINEER_BANDS,
  ...Object.fromEntries(EXTRA_ORDINARY[2].map((q) => [q.id, 2])),
  ...Object.fromEntries(
    [...CHALLENGE_QUESTIONS, ...ADVANCED_QUESTIONS]
      .filter((q) => q.id.startsWith("eng_"))
      .map((q) => [q.id, 2]),
  ),
};
export const QUESTIONS = [
  ...ORDINARY,
  ...INBOX,
  ...REVIEWS,
  ...ENGINEER_ORDINARY,
  ...ENGINEER_INBOX,
  ...ENGINEER_REVIEWS,
  ...LATER_QUESTIONS,
  ...EXTRA_QUESTIONS,
  ...CHALLENGE_QUESTIONS,
  ...ADVANCED_QUESTIONS,
].map(editedFeedback);
export const QUESTION_BY_ID = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);
export function questionRank(id: string): PlayableRank {
  return id.startsWith("eng_")
    ? 2
    : /^r[3-7]_/.test(id)
      ? (Number(id[1]) as PlayableRank)
      : 1;
}
export function validateContent(): string[] {
  const errors = validateJunior();
  const ids = new Set<string>();
  for (const id of Object.keys(FEEDBACK_COPY))
    if (!QUESTION_BY_ID[id]) errors.push(`Unknown feedback edit ${id}`);
  for (const q of QUESTIONS) {
    if (ids.has(q.id)) errors.push(`Duplicate question ${q.id}`);
    ids.add(q.id);
    if (
      q.choices
        .map((c) => c.grade)
        .sort()
        .join() !== "0,1,2" ||
      new Set(q.choices.map((c) => c.id)).size !== 3
    )
      errors.push(`Invalid choices ${q.id}`);
    for (const c of q.choices)
      if (c.phraseId && !PHRASE_BY_ID[c.phraseId])
        errors.push(`Unknown phrase ${c.phraseId}`);
    if (
      questionRank(q.id) === 2 &&
      ![1, 2].includes(CURRENT_ENGINEER_BANDS[q.id])
    )
      errors.push(`Invalid band ${q.id}`);
  }
  return errors;
}

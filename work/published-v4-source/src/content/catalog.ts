import {
  ORDINARY,
  INBOX,
  REVIEWS,
  PHRASE_BY_ID,
  validateContent as validateJunior,
} from "./junior.ts";
import {
  ENGINEER_ORDINARY,
  ENGINEER_INBOX,
  ENGINEER_REVIEWS,
  ENGINEER_BANDS,
} from "./engineer.ts";
export {
  CONTENT_VERSION,
  PEOPLE,
  PHRASES,
  PHRASE_BY_ID,
  type Question,
  type Choice,
  type Grade,
} from "./junior.ts";
export { ORDINARY, INBOX, REVIEWS };
export const CHAPTERS = {
  1: { ordinary: ORDINARY, inbox: INBOX, reviews: REVIEWS },
  2: {
    ordinary: ENGINEER_ORDINARY,
    inbox: ENGINEER_INBOX,
    reviews: ENGINEER_REVIEWS,
  },
};
export const QUESTIONS = [
  ...ORDINARY,
  ...INBOX,
  ...REVIEWS,
  ...ENGINEER_ORDINARY,
  ...ENGINEER_INBOX,
  ...ENGINEER_REVIEWS,
];
export const QUESTION_BY_ID = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);
export function questionRank(id: string): 1 | 2 {
  return id.startsWith("eng_") ? 2 : 1;
}
export function validateContent(): string[] {
  const errors = validateJunior();
  const ids = new Set<string>();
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
    if (questionRank(q.id) === 2 && ![1, 2].includes(ENGINEER_BANDS[q.id]))
      errors.push(`Invalid band ${q.id}`);
  }
  return errors;
}

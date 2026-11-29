// Frozen published Engineer catalog. Do not extend with future chapters.
import { ORDINARY, INBOX, REVIEWS } from "./junior.ts";
import {
  ENGINEER_ORDINARY,
  ENGINEER_INBOX,
  ENGINEER_REVIEWS,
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

import type { Question } from "./catalog.ts";

// Presentation copy stays separate from blueprints: saved AI encounters validate
// their original topic against the published question and must keep loading.
const TITLES: Record<string, string> = {
  eng_extra_close_loop: "The link is fixed, but Robin hasn’t heard",
  eng_challenge_ordinary_opportunity_cost: "Two tasks, two hours",
};

export function scenarioTitle(
  question: Pick<Question, "id" | "topic">,
): string {
  return TITLES[question.id] ?? question.topic;
}

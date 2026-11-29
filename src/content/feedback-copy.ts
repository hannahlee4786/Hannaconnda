import type { Question } from "./junior.ts";
// Wording edits for the current catalog. Published content modules remain intact
// for save validation. IDs, clues, reply text, phrase tags and grades do not change.
export const FEEDBACK_COPY: Record<
  string,
  Partial<Record<0 | 1 | 2, string>>
> = {
  mail_file: {
    2: "You own the missed send, get Robin the slides and check that the file opens.",
  },
  mail_wait: {
    2: "You give Jo a time after approval arrives, with room before the deadline.",
  },
  handoff: { 2: "You own the missed handoff and get Robin the file." },
  tracker: {
    2: "The current tracker does the job. Reusing it saves unnecessary work.",
  },
  review_plan: { 2: "You name the missing checks and put them before launch." },
  review_reuse: {
    2: "The approved tracker already fits. There's no need to build another.",
  },
  eng_scope: {
    2: "You suggest a change Mara can approve and keep the security check.",
    0: "Taking responsibility doesn't let you skip the required security check.",
  },
  eng_client: {
    2: "You explain what's affected and when you'll check again, without promising a recovery time.",
    0: "The service hasn't recovered. Calling the migration done would mislead the client.",
  },
  eng_reuse: {
    1: "You avoid the unsafe tracker, but put off a decision when a suitable tool is already available.",
  },
  eng_public: {
    2: "You give everyone the right date and fix the invite without singling Robin out.",
  },
  eng_dependency: {
    2: "Jo knows when you'll reply and what you'll send if the tests fail.",
  },
  eng_incident: {
    2: "You own the cause, start the approved repair and set a check-in time.",
  },
  eng_mail_capacity: {
    1: "Saying you'll try both doesn't tell Mara what she can promise Sales.",
  },
  eng_mail_status: {
    0: "Your time is approved. That doesn't mean the demo environment is ready.",
  },
  eng_review_scope: {
    1: "You mention the limit, but choose a priority that needs Mara's approval.",
    2: "You state the limit and ask Mara to agree the new date before you promise it.",
  },
  eng_review_audience: {
    2: "You explain the impact and next update without guessing when the supplier will recover.",
  },
  eng_review_reuse: {
    2: "The approved tool meets the requirements. Asking for access gets work started today.",
  },
  eng_review_handoff: {
    0: "You can't give a go-ahead before reading the required audit.",
    2: "You name who decides, what they're waiting for and when Operations will hear back.",
  },
};
export function editedFeedback(question: Question): Question {
  const edits = FEEDBACK_COPY[question.id];
  return edits
    ? {
        ...question,
        choices: question.choices.map((choice) => ({
          ...choice,
          explanation: edits[choice.grade] ?? choice.explanation,
        })) as Question["choices"],
      }
    : question;
}

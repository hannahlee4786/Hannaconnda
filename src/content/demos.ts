export const DEMOS = [
  {
    id: "conversation",
    title: "Office conversation",
    rank: 1,
    description: "Choose a reply and see how your coworker responds.",
  },
  {
    id: "inbox",
    title: "Inbox Triage",
    rank: 1,
    description:
      "Reply to three messages to finish one activity and see your result.",
  },
  {
    id: "meeting",
    title: "Meeting Rescue",
    rank: 3,
    description:
      "Handle a meeting that’s going sideways. Your first answer changes the next situation.",
  },
  {
    id: "priority-board",
    title: "Priority Board",
    rank: 5,
    description:
      "Schedule four jobs around their deadlines and the tasks they depend on.",
  },
  {
    id: "intern",
    title: "Meet Pip, your AI intern",
    rank: 1,
    description:
      "Read Pip’s job report, then spend tokens from correct replies to improve its skills.",
  },
  {
    id: "experienced-intern",
    title: "An experienced AI crew",
    rank: 5,
    description:
      "Try a temporary Manager career with three recorded AI jobs. Read the crew’s notebook, see the saved habit Check the source, then assign another job.",
  },
  {
    id: "team",
    title: "Manage the AI crew",
    rank: 5,
    description:
      "Pip, Ada and Ren share a job. Review the result and choose which of Pip’s skills to train.",
  },
  {
    id: "portfolio",
    title: "Make a VP tradeoff",
    rank: 7,
    description:
      "Decide which project gets the crew’s time when there isn’t enough for every deadline.",
  },
  {
    id: "phrasebook",
    title: `Browse all ${PHRASES.length} phrase cards`,
    rank: 1,
    description:
      "Read the meaning, a fitting use and a common mistake for every phrase. This sample book starts fully unlocked.",
  },
  {
    id: "ai-situations",
    title: "Try an AI situation",
    rank: 3,
    description:
      "Choose a scenario to try an AI situation. Opening this demo alone doesn’t call the AI.",
  },
  {
    id: "review",
    title: "Promotion review",
    rank: 7,
    description:
      "Try the final review before CEO. This temporary career starts with the review already unlocked.",
  },
  {
    id: "ceo",
    title: "CEO ending",
    rank: 8,
    description:
      "Look around the executive office and see the ending without playing through every rank.",
  },
] as const;
export type DemoId = (typeof DEMOS)[number]["id"];
export function demoFor(id: string) {
  return DEMOS.find((d) => d.id === id);
}
import { PHRASES } from "./catalog.ts";

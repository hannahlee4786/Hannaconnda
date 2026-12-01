export const DEMOS = [
  {
    id: "conversation",
    title: "Office conversation",
    rank: 1,
    description:
      "Choose a reply and see how it lands. A new phrase from the expanded deck is ready to play.",
  },
  {
    id: "inbox",
    title: "Inbox Triage",
    rank: 1,
    description:
      "Reply to three messages. They count as one activity, so finish the packet to see your result.",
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
      "Put four jobs in order without breaking their deadlines or dependencies.",
  },
  {
    id: "intern",
    title: "Meet Pip, your AI intern",
    rank: 1,
    description:
      "Give Pip a job, inspect the handoff, and test a habit. Live AI and no-AI practice are available.",
  },
  {
    id: "experienced-intern",
    title: "An experienced AI crew",
    rank: 5,
    description:
      "Start as Manager with three recorded live AI jobs and the saved habit Check the source. Inspect the notebook, then give the crew another job. Career progress is prepared for this temporary demo.",
  },
  {
    id: "team",
    title: "Manage the AI crew",
    rank: 5,
    description:
      "Pip, Ada and Ren share a job. Review the result and coach a habit the crew can keep.",
  },
  {
    id: "portfolio",
    title: "Make a VP tradeoff",
    rank: 7,
    description:
      "Choose which workstream the AI crew should protect when it can’t promise everything.",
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
      "AI situations are switched on. Choose a conversation to request one; opening this demo makes no AI call.",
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

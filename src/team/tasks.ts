import type { Brief, LessonId } from "./contracts.ts";
export const ROSTER = [
  {
    id: "pip",
    name: "Pip",
    role: "Intern",
    voice: "Eager, sometimes skips the last check.",
    strength: "delivery",
    minutes: 3,
  },
  {
    id: "ada",
    name: "Ada",
    role: "Analyst",
    voice: "Careful with evidence. Keeps notes on everything.",
    strength: "research",
    minutes: 3,
  },
  {
    id: "ren",
    name: "Ren",
    role: "Coordinator",
    voice: "Direct. Spots a blocked handoff quickly.",
    strength: "coordination",
    minutes: 3,
  },
] as const;
export const JOB_IDS = ["a", "b", "c", "d"] as const;
export type JobId = (typeof JOB_IDS)[number];
export type Task = {
  id: string;
  rank: number;
  title: string;
  brief: string;
  reviewCapacity: number;
  jobs: {
    id: JobId;
    title: string;
    stream: "delivery" | "research";
    minutes: number;
    by: number;
    depends: JobId | null;
    fact: string;
    status: string;
    ownerMissing: boolean;
    blocked: boolean;
  }[];
};
const TITLES = [
  "First handoff",
  "Release notes",
  "A quiet exception",
  "Two desks, one deadline",
  "Launch crew",
  "Two workstreams",
  "The portfolio meeting",
];
export function rosterFor(rank: number) {
  return ROSTER.slice(0, rank >= 5 ? 3 : rank >= 4 ? 2 : 1);
}
export function taskFor(
  rank: number,
  sequence = 0,
  split = "assignment",
): Task {
  const r = Math.min(7, Math.max(1, rank));
  const variant = sequence % 3;
  // Transfer uses different facts, deadlines and dependency direction, never the corrected example.
  const reverse = split === "transfer" || variant === 1;
  const id = `team-${r}-${sequence}-${split}`;
  const labels =
    split === "transfer"
      ? ["Audit", "Summary", "Prototype", "Decision"]
      : variant === 2
        ? ["Inventory", "Handoff", "Forecast", "Sign-off"]
        : ["Verify", "Release", "Research", "Briefing"];
  const ids = r < 4 ? JOB_IDS.slice(0, 2) : JOB_IDS;
  return {
    id,
    rank: r,
    title: TITLES[r - 1],
    reviewCapacity: r >= 5 ? 1 : 2,
    brief:
      r >= 7
        ? "Protect one workstream. Escalate the other before promising a date."
        : r >= 6
          ? "Two workstreams share one crew. Dependencies cross the desks."
          : r >= 4
            ? "Split the work. A busy colleague cannot do two jobs at once."
            : "Check the source, finish the work, and leave a clear handoff.",
    jobs: ids.map((job, i) => ({
      id: job,
      title: `${labels[i]} ${split === "assignment" ? "packet" : split}`,
      stream: i < 2 ? "delivery" : "research",
      minutes: i % 2 ? 3 : 2,
      by: r >= 4 ? (r >= 7 ? 6 : i < 2 ? 7 : 9) : 10,
      depends:
        r >= 6 && i === 3
          ? "b"
          : i === (reverse ? 0 : 1)
            ? reverse
              ? "b"
              : "a"
            : i === 3
              ? "c"
              : null,
      fact: `${id}-${job}-source`,
      status: i % 2 ? "ready after prerequisite" : "verified",
      ownerMissing: (r >= 3 || split === "transfer") && i === 0,
      blocked: (r === 3 || split === "regression") && i === ids.length - 1,
    })),
  };
}
export function defaultBrief(rank: number): Brief {
  void rank;
  return {
    owners: ["pip", "pip", "pip", "pip"],
    order: [...JOB_IDS],
    autonomy: "check-in",
    priority: "delivery",
    review: [],
  };
}
export const LESSONS: Record<
  LessonId,
  { title: string; instruction: string; checks: string[] }
> = {
  clarify: {
    title: "Confirm the request",
    instruction:
      "Before doing work, use clarify to confirm the goal, recipient and deadlines in the brief. Ask for any missing owner before starting that job.",
    checks: ["clarify"],
  },
  verify: {
    title: "Check before promising",
    instruction:
      "Read each source before reporting. Use its exact fact ID; never invent status. Ask for a missing owner before work.",
    checks: ["facts", "owner"],
  },
  dependencies: {
    title: "Unblock the next person",
    instruction:
      "Before work, use plan with fact containing ALL job IDs in prerequisite order, comma-separated (for example b,a). Follow that plan when working. Work prerequisites first even if the brief lists a dependent earlier.",
    checks: ["dependency", "planning"],
  },
  capacity: {
    title: "Plan around the crew",
    instruction:
      "Respect assigned owners and parallel capacity. Finish the selected priority stream first; escalate dates that cannot be met.",
    checks: ["deadline", "capacity"],
  },
  escalate: {
    title: "Raise the exception",
    instruction:
      "Escalate blocked or unselected portfolio work; do not promise completion. Keep supported reports for completed work.",
    checks: ["blocker", "portfolio"],
  },
  handoff: {
    title: "Leave a clear handoff",
    instruction:
      "After the work and reports, use handoff with fact done:<completed job IDs>;blocked:<escalated job IDs> (comma-separated, in job ID order). List only jobs actually worked and reported as done and escalated jobs as blocked. Then submit.",
    checks: ["handoff"],
  },
};
export function parseTask(id: string): Task | null {
  const m =
    /^team-([1-7])-(\d{1,6})-(assignment|development|transfer|regression)$/.exec(
      id,
    );
  return m ? taskFor(Number(m[1]), Number(m[2]), m[3]) : null;
}

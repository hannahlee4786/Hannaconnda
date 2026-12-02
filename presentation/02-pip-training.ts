/**
 * PRESENTATION COPY 02 - reading only; not part of the app build.
 * Original: src/team/attributes.ts
 *
 * PURPOSE: Defines Pip's five attributes, token balance, derived levels and upgrade instructions.
 * SHOW: attributeLevels(); attributeLessons(); attributePolicy(); ATTRIBUTE_UPGRADES.
 * SAY: Upgrades change saved instructions and simulated capabilities; the underlying model weights do not change.
 *
 * This is a source snapshot with an introductory comment, not a runnable module.
 * Imports retain their original locations. Edit the original, then run:
 * npm run presentation:refresh
 */

import type {
  Attributes,
  AttributeId,
  LessonId,
  Team,
  Run,
} from "./contracts.ts";
export const EMPTY_ATTRIBUTES: Attributes = {
  efficiency: 0,
  accuracy: 0,
  research: 0,
  delivery: 0,
  communication: 0,
};
export const ATTRIBUTE_IDS: AttributeId[] = [
  "efficiency",
  "accuracy",
  "research",
  "delivery",
  "communication",
];
export const ATTRIBUTES: Record<
  AttributeId,
  { name: string; helps: string; checks: string[] }
> = {
  efficiency: {
    name: "Efficiency",
    helps: "Plan work, meet deadlines, and work faster.",
    checks: ["planning", "dependency", "deadline", "capacity", "questions"],
  },
  accuracy: {
    name: "Accuracy",
    helps: "Check facts and catch incorrect citations.",
    checks: ["facts", "owner"],
  },
  research: {
    name: "Research",
    helps: "Use more sources and find missing information.",
    checks: ["research"],
  },
  delivery: {
    name: "Delivery",
    helps: "Finish the job and leave a clear update.",
    checks: ["handoff", "submitted"],
  },
  communication: {
    name: "Communication",
    helps: "Clarify requests and raise blockers.",
    checks: ["clarify", "blocker"],
  },
};
export function trainingWallet(team: Team) {
  return team.training ?? { earned: 0, spent: { ...EMPTY_ATTRIBUTES } };
}
export function tokenBalance(team: Team) {
  const w = trainingWallet(team);
  return w.earned - ATTRIBUTE_IDS.reduce((n, id) => n + w.spent[id], 0);
}
export function attributeLevels(team: Team): Attributes {
  const has = (id: LessonId) => team.lessons.includes(id);
  const base: Attributes = {
    efficiency: has("capacity") ? 2 : has("dependencies") ? 1 : 0,
    accuracy: has("verify") ? 1 : 0,
    research: has("verify") ? 2 : 0,
    delivery: has("handoff") ? 1 : 0,
    communication: has("escalate") ? 2 : has("clarify") ? 1 : 0,
  };
  const spent = trainingWallet(team).spent;
  return Object.fromEntries(
    ATTRIBUTE_IDS.map((id) => [id, Math.min(3, base[id] + spent[id])]),
  ) as Attributes;
}
export function attributeLessons(
  team: Team,
  levels: Attributes = attributeLevels(team),
): LessonId[] {
  const lessons = new Set(team.lessons);
  if (levels.efficiency >= 1) lessons.add("dependencies");
  if (levels.efficiency >= 2) lessons.add("capacity");
  if (levels.research >= 1) lessons.add("verify");
  if (levels.delivery >= 1) lessons.add("handoff");
  if (levels.communication >= 1) lessons.add("clarify");
  if (levels.communication >= 2) lessons.add("escalate");
  return [...lessons];
}
export function attributePolicy(levels: Attributes) {
  const guidance: Record<AttributeId, string[]> = {
    efficiency: [
      "Write a prerequisite-first plan before work.",
      "Account for every owner’s capacity and deadline. Trained work tools remove the non-specialist time surcharge.",
      "Recheck work order and avoid redundant actions. Work tools reduce each job by one simulated minute, with a one-minute minimum.",
    ],
    accuracy: [
      "Copy exact source IDs instead of guessing.",
      "Use the citation checker on every report; it can correct a citation only from a source you actually read.",
      "Review every completion claim against the work and source receipts before sending.",
    ],
    research: [
      "You can inspect one source on this job; choose the source most needed.",
      "Read every relevant source, including blockers and dependencies.",
      "Research tools confirm missing owners without simulated question time; investigate uncertainty before committing.",
    ],
    delivery: [
      "Prepare an accurate handoff before submit, listing all completed and blocked jobs.",
      "The handoff template can fill the correct summary from actual work receipts.",
      "A final handoff checklist runs at submit; still make sure every job is completed or escalated.",
    ],
    communication: [
      "Confirm the goal, recipient and deadlines before work.",
      "Escalate blocked work instead of claiming it is finished.",
      "Proactively confirm unclear owners and check for missing updates before submitting.",
    ],
  };
  return ATTRIBUTE_IDS.flatMap((id) =>
    guidance[id]
      .slice(0, levels[id])
      .map((text) => `${ATTRIBUTES[id].name} level ${levels[id]}: ${text}`),
  );
}
export function attributeResults(run: Run) {
  return ATTRIBUTE_IDS.map((id) => {
    const checks = run.checks.filter((c) =>
      ATTRIBUTES[id].checks.some(
        (suffix) => c.id === suffix || c.id.endsWith(":" + suffix),
      ),
    );
    return {
      id,
      name: ATTRIBUTES[id].name,
      passed: checks.filter((c) => c.met).length,
      total: checks.length,
      wrong: checks.filter((c) => !c.met).map((c) => c.label),
      right: checks.filter((c) => c.met).map((c) => c.label),
    };
  });
}

// Player-facing consequences mirror the executor's three training tiers.
export const ATTRIBUTE_UPGRADES: Record<AttributeId, readonly string[]> = {
  efficiency: [
    "Plan prerequisites before starting.",
    "Use faster tools and plan around capacity.",
    "Save one minute on each piece of work.",
  ],
  research: [
    "Check one source per job.",
    "Check every source on the job.",
    "Confirm missing owners without spending time.",
  ],
  communication: [
    "Confirm the request before starting.",
    "Raise blockers before making a promise.",
    "Check unclear owners and missing updates.",
  ],
  accuracy: [
    "Use exact source IDs in reports.",
    "Correct citations against sources Pip read.",
    "Review completion claims before sending.",
  ],
  delivery: [
    "Prepare a handoff before submitting.",
    "Build the handoff from work receipts.",
    "Run a final handoff check at submit.",
  ],
};

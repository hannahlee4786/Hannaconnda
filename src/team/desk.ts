import type { Brief, LessonId, Run } from "./contracts.ts";
import { defaultBrief, JOB_IDS, LESSONS, type Task } from "./tasks.ts";

// Ready-to-send staffing, not an answer program. The agent still chooses its tools,
// sources, questions, work order, reports and exceptions.
export function delegationBrief(
  task: Task,
  priority: Brief["priority"] = "delivery",
): Brief {
  const brief = defaultBrief(task.rank);
  brief.autonomy = "independent";
  brief.priority = priority;
  if (task.rank >= 4)
    brief.owners = ["pip", "pip", "ada", task.rank >= 5 ? "ren" : "ada"];
  return brief;
}
export function coachingOptions(run: Run, learned: readonly LessonId[]) {
  return (Object.keys(LESSONS) as LessonId[]).filter(
    (id) =>
      !learned.includes(id) &&
      run.checks.some(
        (c) => !c.met && LESSONS[id].checks.some((k) => c.id.endsWith(k)),
      ),
  );
}
export function coachingMistake(run: Run, lesson: LessonId) {
  const check = run.checks.find(
    (c) => !c.met && LESSONS[lesson].checks.some((k) => c.id.endsWith(k)),
  );
  if (!check) return "There is an opportunity to improve this job.";
  if (check.id.endsWith("clarify"))
    return "Pip started without confirming the goal, recipient and deadline.";
  if (check.id.endsWith("planning"))
    return "Pip started without a plan for prerequisites and deadlines.";
  if (check.id.endsWith("handoff"))
    return "Pip did not leave an accurate summary of finished and blocked work.";
  if (check.id.endsWith("facts"))
    return "The report did not match a checked source.";
  if (check.id.endsWith("owner"))
    return "The work started without confirming its owner.";
  if (check.id.endsWith("dependency"))
    return "Work started before its prerequisite was done.";
  if (check.id.endsWith("deadline"))
    return "The work missed its simulated deadline.";
  if (check.id.endsWith("blocker"))
    return "Blocked work was not handled safely.";
  return check.label;
}
export const HABITS: Record<LessonId, { title: string; why: string }> = {
  clarify: {
    title: "Confirm the request",
    why: "Confirm the goal, who needs the result and when it is due before starting.",
  },
  verify: {
    title: "Check the source",
    why: "Read the original, report what it says, and confirm any missing owner.",
  },
  dependencies: {
    title: "Plan before starting",
    why: "Write the order, check deadlines and finish prerequisites first.",
  },
  capacity: {
    title: "Make promises the team can keep",
    why: "Plan around who’s free and flag dates the crew can’t meet.",
  },
  escalate: {
    title: "Speak up when work is blocked",
    why: "Raise the problem instead of calling unfinished work done.",
  },
  handoff: {
    title: "Leave a clear handoff",
    why: "Say what is finished, what is blocked and what needs a follow-up.",
  },
};
export function jobName(task: Task, id: string) {
  const job = task.jobs.find((j) => j.id === id)!;
  if (job.stream === "research")
    return job.depends ? "Prepare the findings" : "Check the research";
  return job.depends ? "Prepare the handoff" : "Check the packet";
}
export function jobOutcome(task: Task, run: Run, id: string) {
  const issues = run.checks.filter((c) => c.id.startsWith(id + ":") && !c.met);
  if (issues.some((c) => c.id.endsWith(":blocker")))
    return "Claimed work it couldn’t safely hand off.";
  if (issues.some((c) => c.id.endsWith(":dependency")))
    return "Started before its prerequisite was done.";
  if (issues.some((c) => c.id.endsWith(":facts")))
    return "The report didn’t match a checked source.";
  if (issues.some((c) => c.id.endsWith(":owner")))
    return "Started without confirming the owner.";
  if (issues.some((c) => c.id.endsWith(":deadline")))
    return "Missed the simulated deadline.";
  return run.program.actions.some((a) => a.job === id && a.kind === "escalate")
    ? "Flagged the exception instead of making a false promise."
    : "Checked and ready to hand off.";
}
export function actionLabel(task: Task, run: Run, index: number) {
  const op = run.program.actions[index];
  const name = jobName(task, op.job).toLowerCase();
  const job = task.jobs.find((j) => j.id === op.job)!;
  switch (op.kind) {
    case "clarify":
      return run.checks.some((c) => c.id === "workflow:clarify" && c.met)
        ? "Confirmed the goal, recipient and deadlines before starting."
        : "Tried to confirm the request; this routine still needs coaching.";
    case "plan":
      return `Planned the work in this order: ${op.fact
        .split(",")
        .map((id) =>
          task.jobs.some((j) => j.id === id)
            ? jobName(task, id).toLowerCase()
            : id,
        )
        .join(" → ")}.`;
    case "handoff":
      return run.checks.some((c) => c.id === "workflow:handoff" && c.met)
        ? "Prepared an accurate summary of completed work and blockers for Robin."
        : "Tried to prepare a handoff; the summary still needs work.";
    case "read":
      return run.training && !run.training.includes("verify")
        ? `Source checking for ${name} still needs coaching.`
        : `Read the source to ${name}.`;
    case "ask":
      return job.ownerMissing
        ? `Asked who owns the work: ${name}.`
        : `Asked about an owner already listed: ${name}.`;
    case "work":
      return `Did the work: ${name}.`;
    case "report":
      if (
        (run.attributes?.accuracy ?? 0) >= 2 &&
        run.checks.some((c) => c.id === `${op.job}:facts` && c.met)
      )
        return `Checked the report's citation against a source: ${name}.`;
      return op.fact === job.fact
        ? `Cited the source ID in a report: ${name}.`
        : `Wrote a report without the correct source: ${name}.`;
    case "escalate":
      return `Raised an exception: ${name}.`;
    case "submit":
      return "Submitted the handoff to Jules.";
  }
}
export function assignee(brief: Brief, id: string) {
  return brief.owners[JOB_IDS.indexOf(id as (typeof JOB_IDS)[number])];
}

export function workflowEvidence(task: Task, run: Run) {
  const stages = [
    "clarify",
    "verify",
    "dependencies",
    "escalate",
    "handoff",
  ] as const;
  return stages.map((id) => {
    const learned = run.training?.includes(id) ?? false;
    const relevant = run.checks.filter((c) =>
      LESSONS[id].checks.some((k) => c.id.endsWith(k)),
    );
    const applicable =
      id !== "escalate" ||
      task.rank >= 7 ||
      task.jobs.some(
        (j) =>
          j.blocked ||
          (j.depends && task.jobs.find((p) => p.id === j.depends)?.blocked),
      );
    const used =
      learned &&
      relevant.length > 0 &&
      relevant.every((c) => c.met) &&
      (id !== "escalate" ||
        run.program.actions.some((a) => a.kind === "escalate"));
    const evidence =
      id === "clarify"
        ? "Confirmed the goal, Robin as recipient and the deadlines before working."
        : id === "verify"
          ? "Checked the source receipts before reporting the facts."
          : id === "dependencies"
            ? "Wrote a plan and completed prerequisites in order."
            : id === "escalate"
              ? "Raised the blocker instead of promising unfinished work."
              : "Left Robin an accurate summary of finished work and blockers.";
    return {
      id,
      title: HABITS[id].title,
      status: !applicable
        ? "No blocker on this job"
        : used
          ? "Learned rule used"
          : learned
            ? "Needs another reminder"
            : "Not learned yet",
      evidence: !applicable
        ? "Pip did not need to raise a blocker."
        : used
          ? evidence
          : learned
            ? "The rule was available, but this attempt did not meet its checks."
            : `Teach “${HABITS[id].title}” to build this routine.`,
    };
  });
}

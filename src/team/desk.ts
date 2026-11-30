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
export const HABITS: Record<LessonId, { title: string; why: string }> = {
  verify: {
    title: "Check the source",
    why: "Read the original, report what it says, and confirm any missing owner.",
  },
  dependencies: {
    title: "Do the first thing first",
    why: "Finish prerequisites before the work that depends on them.",
  },
  capacity: {
    title: "Make promises the team can keep",
    why: "Plan around who’s free and flag dates the crew can’t meet.",
  },
  escalate: {
    title: "Speak up when work is blocked",
    why: "Raise the problem instead of calling unfinished work done.",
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
    case "read":
      return `Read the source to ${name}.`;
    case "ask":
      return job.ownerMissing
        ? `Asked who owns the work: ${name}.`
        : `Asked about an owner already listed: ${name}.`;
    case "work":
      return `Did the work: ${name}.`;
    case "report":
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

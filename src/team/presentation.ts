import type { Brief, Program, Run } from "./contracts.ts";
import { actionLabel, assignee } from "./desk.ts";
import type { Task } from "./tasks.ts";

export type AgentId = Brief["owners"][number];
export type AgentMotion =
  | "idle"
  | "thinking"
  | "planning"
  | "researching"
  | "working"
  | "communicating"
  | "delivering"
  | "review"
  | "success"
  | "upgraded";

// This is a replay of validated operations, never inferred live tool progress.
export function actionActor(
  brief: Brief,
  action: Program["actions"][number],
): AgentId {
  return ["clarify", "plan", "handoff", "submit"].includes(action.kind)
    ? "pip"
    : assignee(brief, action.job);
}
export function actionMotion(run: Run, index: number): AgentMotion {
  const action = run.program.actions[index];
  const met = (id: string) => run.checks.find((c) => c.id === id)?.met;
  switch (action.kind) {
    case "read":
      return met(`${action.job}:research`) === false ? "review" : "researching";
    case "plan":
      return met("workflow:planning") === false ? "review" : "planning";
    case "clarify":
      return met("workflow:clarify") === false ? "review" : "communicating";
    case "ask":
      return "communicating";
    case "escalate":
      return met(`${action.job}:blocker`) === false
        ? "review"
        : "communicating";
    case "work":
      return "working";
    case "report":
      return met(`${action.job}:facts`) === false ? "review" : "delivering";
    case "handoff":
      return met("workflow:handoff") === false ? "review" : "delivering";
    case "submit":
      return run.score === run.total ? "success" : "review";
  }
}
export function agentResult(
  task: Task,
  brief: Brief,
  run: Run,
  agent: AgentId,
) {
  const jobs = task.jobs.filter((job) => assignee(brief, job.id) === agent);
  const checks = run.checks.filter(
    (c) =>
      jobs.some((job) => c.id.startsWith(job.id + ":")) ||
      (agent === "pip" && !c.id.includes(":")) ||
      (agent === "pip" && c.id.startsWith("workflow:")),
  );
  return {
    passed: checks.filter((c) => c.met).length,
    total: checks.length,
    motion: (checks.length && checks.every((c) => c.met)
      ? "success"
      : checks.length
        ? "review"
        : "idle") as AgentMotion,
  };
}

export function actionCaption(task: Task, run: Run, index: number) {
  const action = run.program.actions[index];
  if (action.kind === "read" && actionMotion(run, index) === "review")
    return "Tried to check a source; Research training was insufficient.";
  if (action.kind === "escalate" && actionMotion(run, index) === "review")
    return "Tried to raise a blocker; the exception still needed review.";
  return actionLabel(task, run, index);
}

// Persisted check labels are part of historical run validation. Clarify the
// player-facing wording without changing old receipts or execution results.
export function checkCaption(
  check: Pick<Run["checks"][number], "id" | "label">,
) {
  return check.id === "questions"
    ? "Kept the number of questions within the limit"
    : check.label;
}

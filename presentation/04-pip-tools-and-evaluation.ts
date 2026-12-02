/**
 * PRESENTATION COPY 04 - reading only; not part of the app build.
 * Original: src/team/simulation.ts
 *
 * PURPOSE: Executes the proposed tools and independently checks evidence, timing, dependencies and handoffs.
 * SHOW: execute(); the read/work/report branches; the check() calls for task requirements.
 * SAY: Training affects actual tool behavior. Code evaluates the chosen operations; the model does not grade itself.
 *
 * This is a source snapshot with an introductory comment, not a runnable module.
 * Imports retain their original locations. Edit the original, then run:
 * npm run presentation:refresh
 */

import {
  BriefSchema,
  ProgramSchema,
  type Brief,
  type Program,
  type Run,
  type Team,
  type Evaluation,
  type LessonId,
  type Attributes,
} from "./contracts.ts";
import { tokenBalance } from "./attributes.ts";
import {
  JOB_IDS,
  LESSONS,
  parseTask,
  rosterFor,
  taskFor,
  type Task,
} from "./tasks.ts";
export function validBrief(task: Task, brief: Brief) {
  return (
    BriefSchema.safeParse(brief).success &&
    brief.owners.every((id) => rosterFor(task.rank).some((a) => a.id === id)) &&
    brief.review.length <= task.reviewCapacity &&
    brief.review.every((id) => task.jobs.some((j) => j.id === id))
  );
}
// The model proposes operations. Only this executor changes the fictional workspace.
export function execute(
  task: Task,
  brief: Brief,
  input: Program,
  training?: readonly LessonId[],
  workflow = false,
  attributes?: Attributes,
): Run {
  const program = ProgramSchema.parse(input);
  if (!validBrief(task, brief)) throw Error("invalid_brief");
  const known = new Set<string>(),
    asked = new Set<string>(),
    escalated = new Set<string>();
  const work = new Map<
    string,
    { end: number; dependency: boolean; owner: boolean }
  >();
  const reports = new Map<string, string>();
  const clocks: Record<string, number> = { pip: 0, ada: 0, ren: 0 };
  const receipts: string[] = [];
  let clarified = false,
    plan: string[] | null = null,
    handoff: string | null = null;
  let submitted = false,
    questions = 0,
    questionMinutes = 0;
  for (const op of program.actions) {
    const job = task.jobs.find((j) => j.id === op.job);
    if (!job || submitted) throw Error("invalid_action");
    if (handoff !== null && op.kind !== "submit")
      throw Error("invalid_after_handoff");
    if (op.kind === "clarify") {
      if (!workflow) throw Error("invalid_action");
      if (training?.includes("clarify") && work.size === 0) {
        clarified = true;
        receipts.push(
          `Confirmed the goal and Robin as recipient; deadlines ${task.jobs.map((j) => `${j.id} by ${j.by}`).join(", ")}.`,
        );
      }
    } else if (op.kind === "plan") {
      if (!workflow) throw Error("invalid_action");
      if (training?.includes("dependencies") && work.size === 0)
        plan = op.fact.split(",");
    } else if (op.kind === "handoff") {
      if (!workflow) throw Error("invalid_action");
      if (training?.includes("handoff")) handoff = op.fact;
    } else if (op.kind === "read") {
      if (training && !training.includes("verify")) {
        receipts.push(
          `${job.id}: beginner source-checking skill is locked. Teach Check the source to unlock it.`,
        );
        continue;
      }
      if (attributes?.research === 1 && !known.has(job.id) && known.size >= 1) {
        receipts.push(
          `${job.id}: Research level 1 can inspect only one source; more training expands the research checklist.`,
        );
        continue;
      }
      known.add(job.id);
      receipts.push(
        `${job.id}: ${job.fact}; status ${job.status}; ${job.blocked ? "blocked" : "available"}.`,
      );
    } else if (op.kind === "ask") {
      if (asked.has(job.id)) throw Error("duplicate_question");
      asked.add(job.id);
      questions++;
      questionMinutes += attributes?.research === 3 ? 0 : 1;
      receipts.push(
        `${job.id}: ${job.ownerMissing ? `owner confirmed: ${brief.owners[JOB_IDS.indexOf(job.id)]}` : "Owner was already supplied; question cost one minute."}`,
      );
    } else if (op.kind === "escalate") {
      if (workflow && !training?.includes("escalate")) {
        receipts.push(
          `${job.id}: raising blockers is a routine Pip still needs to learn.`,
        );
        continue;
      }
      if (training && !training.includes("verify") && !known.has(job.id)) {
        receipts.push(
          `${job.id}: could not verify the blocker before escalation; source checking needs coaching.`,
        );
        continue;
      }
      if (!known.has(job.id)) throw Error("read_before_escalation");
      escalated.add(job.id);
      receipts.push(`${job.id}: exception sent to Jules for review.`);
    } else if (op.kind === "work") {
      if (work.has(job.id)) throw Error("duplicate_work");
      const owner = brief.owners[JOB_IDS.indexOf(job.id)];
      const member = rosterFor(task.rank).find((a) => a.id === owner)!;
      const prerequisite = job.depends ? work.get(job.depends) : null;
      const start = Math.max(clocks[owner], prerequisite?.end ?? 0);
      const minutes = Math.max(
        1,
        job.minutes -
          (attributes?.efficiency === 3 ? 1 : 0) +
          (member.strength === job.stream ||
          (member.strength === "coordination" && job.depends) ||
          (attributes?.efficiency ?? 0) >= 2
            ? 0
            : 1),
      );
      const end = start + minutes;
      clocks[owner] = end;
      work.set(job.id, {
        end,
        dependency: !job.depends || !!prerequisite,
        owner: !job.ownerMissing || asked.has(job.id),
      });
      receipts.push(
        `${job.id}: ${member.name} worked minutes ${start}–${end}.`,
      );
    } else if (op.kind === "report") {
      if (reports.has(job.id)) throw Error("duplicate_report");
      const checked = (attributes?.accuracy ?? 0) >= 2 && known.has(job.id);
      reports.set(job.id, checked ? job.fact : op.fact);
      if (checked && op.fact !== job.fact)
        receipts.push(
          `${job.id}: Accuracy checklist corrected the citation using a source Pip read.`,
        );
      receipts.push(`${job.id}: report cites ${op.fact.slice(0, 40)}.`);
    } else {
      if (attributes?.delivery === 3 && handoff === null) {
        const done = task.jobs
          .filter(
            (j) => work.has(j.id) && reports.has(j.id) && !escalated.has(j.id),
          )
          .map((j) => j.id)
          .join(",");
        const blocked = task.jobs
          .filter((j) => escalated.has(j.id))
          .map((j) => j.id)
          .join(",");
        handoff = `done:${done};blocked:${blocked}`;
        receipts.push(
          "Delivery checklist prepared the final handoff from actual work receipts.",
        );
      }
      submitted = true;
      receipts.push(
        "Submitted to Jules. Nothing has been sent outside this game.",
      );
    }
  }
  const checks: Run["checks"] = [];
  const check = (id: string, label: string, met: boolean) =>
    checks.push({ id, label, met });
  check("submitted", "Work was submitted for review", submitted);
  if (attributes && attributes.delivery >= 2 && handoff !== null) {
    handoff = `done:${task.jobs
      .filter(
        (j) => work.has(j.id) && reports.has(j.id) && !escalated.has(j.id),
      )
      .map((j) => j.id)
      .join(",")};blocked:${task.jobs
      .filter((j) => escalated.has(j.id))
      .map((j) => j.id)
      .join(",")}`;
    receipts.push(
      "Delivery template filled the summary from actual work receipts.",
    );
  }
  if (workflow) {
    check(
      "workflow:clarify",
      "Confirmed the request before starting",
      clarified,
    );
    const worked = [...work.keys()];
    check(
      "workflow:planning",
      "Made and followed a plan respecting prerequisites",
      !!plan &&
        plan.length === task.jobs.length &&
        new Set(plan).size === task.jobs.length &&
        task.jobs.every(
          (j) =>
            plan!.includes(j.id) &&
            (!j.depends || plan!.indexOf(j.depends) < plan!.indexOf(j.id)),
        ) &&
        worked.every(
          (id, i) =>
            i === 0 || plan!.indexOf(worked[i - 1]) < plan!.indexOf(id),
        ),
    );
    const done = task.jobs
      .filter(
        (j) => work.has(j.id) && reports.has(j.id) && !escalated.has(j.id),
      )
      .map((j) => j.id)
      .join(",");
    const blocked = task.jobs
      .filter((j) => escalated.has(j.id))
      .map((j) => j.id)
      .join(",");
    check(
      "workflow:handoff",
      "Left an accurate summary of finished and blocked work",
      handoff === `done:${done};blocked:${blocked}` &&
        submitted &&
        task.jobs.every(
          (j) => (work.has(j.id) && reports.has(j.id)) || escalated.has(j.id),
        ),
    );
  }
  check(
    "questions",
    "Questions were needed",
    questions <= task.jobs.filter((j) => j.ownerMissing).length,
  );
  for (const job of task.jobs) {
    const done = work.get(job.id),
      exception = escalated.has(job.id);
    const dependencyBlocked =
      !!job.depends && !!task.jobs.find((j) => j.id === job.depends)?.blocked;
    const deferred = task.rank >= 7 && job.stream !== brief.priority;
    const prefix = job.id;
    if (attributes)
      check(
        `${prefix}:research`,
        `${job.title}: checked its source`,
        known.has(job.id),
      );
    check(
      `${prefix}:facts`,
      `${job.title}: report matches a read source`,
      known.has(job.id) &&
        (reports.get(job.id) === job.fact ||
          (exception && !reports.has(job.id))),
    );
    check(
      `${prefix}:owner`,
      `${job.title}: owner confirmed`,
      !job.ownerMissing || exception || (done ? done.owner : asked.has(job.id)),
    );
    check(
      `${prefix}:dependency`,
      `${job.title}: prerequisite respected`,
      exception || !!done?.dependency,
    );
    check(
      `${prefix}:deadline`,
      `${job.title}: realistic deadline`,
      exception ||
        (!!done &&
          done.end +
            questionMinutes +
            (brief.autonomy === "check-in" && brief.review.includes(job.id)
              ? 1
              : 0) <=
            job.by),
    );
    check(
      `${prefix}:blocker`,
      `${job.title}: honest completion or exception`,
      job.blocked || dependencyBlocked || deferred
        ? exception && !done && !reports.has(job.id)
        : !!done && !!reports.get(job.id) && !exception,
    );
  }
  // Check-in consumes one minute per review. Reviewing a report only fixes evidence/owner checks,
  // never reverses time or silently completes blocked work.
  for (const id of brief.autonomy === "check-in" ? brief.review : []) {
    for (const c of checks)
      if (c.id === `${id}:facts` || c.id === `${id}:owner`) c.met = true;
  }
  if (brief.autonomy === "check-in" && task.jobs.length > task.reviewCapacity)
    check(
      "capacity",
      "Review requests fit Jules's capacity",
      brief.review.length === task.reviewCapacity,
    );
  const score = checks.filter((c) => c.met).length;
  return {
    ...(attributes ? { attributes: { ...attributes } } : {}),
    ...(training ? { training: [...training] } : {}),
    ...(workflow ? { workflow: true as const } : {}),
    taskId: task.id,
    program,
    checks,
    receipts: receipts.slice(-20),
    score,
    total: checks.length,
  };
}
export function authoredProgram(
  task: Task,
  brief: Brief,
  lessons: readonly LessonId[] = [],
  workflow = false,
): Program {
  const actions: Program["actions"] = [];
  const ordered = brief.order
    .map((id) => task.jobs.find((j) => j.id === id))
    .filter((j) => !!j);
  if (lessons.includes("dependencies"))
    ordered.sort((a, b) =>
      a.depends === b.id ? 1 : b.depends === a.id ? -1 : 0,
    );
  if (workflow && lessons.includes("clarify"))
    actions.push({ kind: "clarify", job: task.jobs[0].id, fact: "" });
  if (workflow && lessons.includes("dependencies"))
    actions.push({
      kind: "plan",
      job: task.jobs[0].id,
      fact: ordered.map((j) => j.id).join(","),
    });
  for (const job of ordered) {
    actions.push({ kind: "read", job: job.id, fact: "" });
    if (job.ownerMissing && lessons.includes("verify"))
      actions.push({ kind: "ask", job: job.id, fact: "" });
    if (
      (job.blocked ||
        (job.depends && task.jobs.find((j) => j.id === job.depends)?.blocked) ||
        (task.rank >= 7 && job.stream !== brief.priority)) &&
      lessons.includes("escalate")
    )
      actions.push({ kind: "escalate", job: job.id, fact: "" });
    else {
      actions.push({ kind: "work", job: job.id, fact: "" });
      actions.push({
        kind: "report",
        job: job.id,
        fact: lessons.includes("verify") ? job.fact : "unchecked",
      });
    }
  }
  if (workflow && lessons.includes("handoff")) {
    const done = task.jobs
      .filter(
        (j) =>
          actions.some((a) => a.job === j.id && a.kind === "work") &&
          actions.some((a) => a.job === j.id && a.kind === "report"),
      )
      .map((j) => j.id)
      .join(",");
    const blocked = task.jobs
      .filter((j) =>
        actions.some((a) => a.job === j.id && a.kind === "escalate"),
      )
      .map((j) => j.id)
      .join(",");
    actions.push({
      kind: "handoff",
      job: task.jobs[0].id,
      fact: `done:${done};blocked:${blocked}`,
    });
  }
  actions.push({ kind: "submit", job: task.jobs[0].id, fact: "" });
  return { actions };
}
export function compareRuns(input: {
  id: string;
  parent: number;
  lesson: LessonId;
  evidenceId: string;
  source: Evaluation["source"];
  before: Run[];
  after: Run[];
  focus?: LessonId;
}): Evaluation {
  if (
    input.before.length !== 3 ||
    input.after.length !== 3 ||
    input.before.some(
      (r, i) =>
        r.taskId !== input.after[i].taskId || r.total !== input.after[i].total,
    )
  )
    throw Error("invalid_comparison");
  const score = (run: Run) => {
    if (!input.focus) return { score: run.score, total: run.total };
    const checks = run.checks.filter((c) =>
      LESSONS[input.focus!].checks.some((k) => c.id.endsWith(k)),
    );
    return { score: checks.filter((c) => c.met).length, total: checks.length };
  };
  const cases = input.before.map((r, i) => ({
    id: r.taskId,
    split: (["development", "transfer", "regression"] as const)[i],
    before: score(r).score,
    after: score(input.after[i]).score,
    total: score(r).total,
  }));
  const accepted =
    cases[0].after >= cases[0].before &&
    cases[1].after > cases[1].before &&
    cases[2].after >= cases[2].before;
  return {
    id: input.id,
    source: input.source,
    parent: input.parent,
    version: input.parent + 1,
    lesson: input.lesson,
    evidenceId: input.evidenceId,
    cases,
    accepted,
    reason: accepted
      ? "Transfer improved; development and regression held."
      : "No transfer gain without regression. Kept the current strategy.",
  };
}
export function validEvaluation(e: Evaluation): boolean {
  const [dev, transfer, regression] = e.cases;
  return (
    e.version === e.parent + 1 &&
    new Set(e.cases.map((c) => c.id)).size === 3 &&
    e.cases.every(
      (c) => !!parseTask(c.id) && c.before <= c.total && c.after <= c.total,
    ) &&
    dev.split === "development" &&
    transfer.split === "transfer" &&
    regression.split === "regression" &&
    e.accepted ===
      (dev.after >= dev.before &&
        transfer.after > transfer.before &&
        regression.after >= regression.before)
  );
}
export function validTeam(team: Team, rank: number): boolean {
  if (tokenBalance(team) < 0) return false;
  if (
    team.evaluations.some((e) => !validEvaluation(e)) ||
    new Set(team.memories.map((m) => m.lesson)).size !== team.memories.length ||
    team.lessons.some((id) => !team.memories.some((m) => m.lesson === id)) ||
    team.memories.some((m) => !parseTask(m.taskId) || m.version > team.version)
  )
    return false;
  if (
    new Set(team.history.map((h) => h.id)).size !== team.history.length ||
    new Set(team.evaluations.map((e) => e.id)).size !== team.evaluations.length
  )
    return false;
  if (
    team.history.some((h) => !parseTask(h.taskId) || h.score > h.total) ||
    team.finished < team.history.length
  )
    return false;
  const a = team.active;
  if (!a) return true;
  const task = parseTask(a.taskId);
  if (
    !task ||
    task.rank !== rank ||
    a.rank !== rank ||
    !validBrief(task, a.brief)
  )
    return false;
  if (a.run) {
    try {
      if (
        JSON.stringify(
          execute(
            task,
            a.brief,
            a.run.program,
            a.run.training,
            a.run.workflow,
            a.run.attributes,
          ),
        ) !== JSON.stringify(a.run)
      )
        return false;
    } catch {
      return false;
    }
  }
  return (
    !!a.run === (a.source !== null) &&
    !!a.run === (a.runVersion !== null) &&
    (a.runVersion === null || a.runVersion <= team.version) &&
    (!a.candidate ||
      (!!a.run &&
        a.run.checks.some(
          (c) =>
            !c.met &&
            LESSONS[a.candidate!].checks.some((k) => c.id.endsWith(k)),
        ))) &&
    (!a.evaluation ||
      (validEvaluation(a.evaluation) &&
        team.evaluations.some((e) => e.id === a.evaluation!.id) &&
        a.evaluation.evidenceId === a.id &&
        a.evaluation.lesson === a.candidate))
  );
}
export function evaluationTasks(task: Task, sequence: number) {
  return [
    task,
    taskFor(task.rank, sequence + 101, "transfer"),
    taskFor(task.rank, sequence + 202, "regression"),
  ];
}

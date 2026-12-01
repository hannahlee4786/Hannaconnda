import { test } from "node:test";
import assert from "node:assert/strict";
import {
  execute,
  authoredProgram,
  compareRuns,
  evaluationTasks,
} from "../../src/team/simulation.ts";
import { taskFor } from "../../src/team/tasks.ts";
import { delegationBrief, workflowEvidence } from "../../src/team/desk.ts";
import { RunSchema, type LessonId } from "../../src/team/contracts.ts";

test("beginner cannot bypass source checking by guessing a correct source ID; coaching transfers to later jobs", () => {
  for (const sequence of [0, 1, 2, 4]) {
    const task = taskFor(1, sequence),
      brief = delegationBrief(task);
    const program = authoredProgram(task, brief, [
      "verify",
      "dependencies",
      "capacity",
      "escalate",
    ]);
    const novice = execute(task, brief, program, []);
    const coached = execute(task, brief, program, ["verify"]);
    assert.ok(novice.score < novice.total);
    assert.ok(novice.checks.some((c) => c.id.endsWith(":facts") && !c.met));
    assert.equal(coached.score, coached.total);
    assert.ok(RunSchema.safeParse(novice).success);
    assert.deepEqual(
      execute(task, brief, novice.program, novice.training),
      novice,
    );
    assert.equal(execute(task, brief, program).training, undefined);
  }
});

test("learned workflow routines reappear on different jobs and report actual use", () => {
  const learned: LessonId[] = [
    "clarify",
    "verify",
    "dependencies",
    "capacity",
    "escalate",
    "handoff",
  ];
  for (const rank of [1, 3, 5, 7])
    for (const sequence of [0, 1, 2]) {
      const task = taskFor(rank, sequence),
        brief = delegationBrief(task);
      const before = execute(
        task,
        brief,
        authoredProgram(task, brief, [], true),
        [],
        true,
      );
      assert.ok(
        before.checks.some((c) => c.id === "workflow:clarify" && !c.met),
      );
      assert.ok(
        before.checks.some((c) => c.id === "workflow:planning" && !c.met),
      );
      assert.ok(
        before.checks.some((c) => c.id === "workflow:handoff" && !c.met),
      );
      const after = execute(
        task,
        brief,
        authoredProgram(task, brief, learned, true),
        learned,
        true,
      );
      assert.ok(RunSchema.safeParse(after).success);
      assert.deepEqual(
        execute(task, brief, after.program, after.training, after.workflow),
        after,
      );
      for (const step of workflowEvidence(task, after))
        assert.ok(
          ["Learned rule used", "No blocker on this job"].includes(step.status),
          `${rank}/${sequence} ${step.id} ${step.status}`,
        );
    }
});

test("a late request confirmation, a false plan and an incomplete handoff do not count as learned workflow use", () => {
  const task = taskFor(1),
    brief = delegationBrief(task),
    learned: LessonId[] = ["clarify", "verify", "dependencies", "handoff"];
  const program = authoredProgram(task, brief, learned, true);
  const clarify = program.actions.shift()!;
  program.actions.splice(
    program.actions.findIndex((a) => a.kind === "work") + 1,
    0,
    clarify,
  );
  program.actions.find((a) => a.kind === "plan")!.fact = "b,a";
  program.actions.find((a) => a.kind === "handoff")!.fact = "done:a;blocked:";
  const run = execute(task, brief, program, learned, true);
  for (const id of [
    "workflow:clarify",
    "workflow:planning",
    "workflow:handoff",
  ])
    assert.equal(run.checks.find((c) => c.id === id)?.met, false);
});
test("beginner comparison measures an unlock and keeps honest regression checks", () => {
  const task = taskFor(1),
    brief = delegationBrief(task),
    tasks = evaluationTasks(task, 0);
  const runs = (training: "verify"[]) =>
    tasks.map((t) =>
      execute(
        t,
        brief,
        authoredProgram(t, brief, [
          "verify",
          "dependencies",
          "capacity",
          "escalate",
        ]),
        training,
      ),
    );
  const comparison = compareRuns({
    id: "comparison",
    parent: 0,
    lesson: "verify",
    evidenceId: "job",
    source: "live",
    focus: "verify",
    before: runs([]),
    after: runs(["verify"]),
  });
  assert.equal(comparison.accepted, true);
  assert.ok(comparison.cases[1].after > comparison.cases[1].before);
  const after = runs(["verify"]);
  for (const run of after) {
    for (const check of run.checks)
      if (check.id.endsWith(":deadline")) check.met = false;
    run.score = run.checks.filter((c) => c.met).length;
  }
  const focused = compareRuns({
    id: "focused",
    parent: 0,
    lesson: "verify",
    focus: "verify",
    evidenceId: "job",
    source: "live",
    before: runs([]),
    after,
  });
  assert.equal(
    focused.accepted,
    true,
    "an unrelated timing mistake must not erase source-checking progress",
  );
});

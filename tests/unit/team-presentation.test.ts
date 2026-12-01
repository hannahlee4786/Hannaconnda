import { test } from "node:test";
import assert from "node:assert/strict";
import { taskFor } from "../../src/team/tasks.ts";
import { delegationBrief } from "../../src/team/desk.ts";
import { authoredProgram, execute } from "../../src/team/simulation.ts";
import {
  actionActor,
  actionMotion,
  actionCaption,
  agentResult,
} from "../../src/team/presentation.ts";
import {
  EMPTY_ATTRIBUTES,
  attributeLessons,
} from "../../src/team/attributes.ts";
import { initialTeam } from "../../src/team/contracts.ts";
import { createDemo } from "../../src/core/demo.ts";

test("replay assigns job actions to their owners and global actions to Pip", () => {
  const brief = delegationBrief(taskFor(5));
  for (const kind of ["read", "ask", "work", "report", "escalate"] as const) {
    assert.equal(actionActor(brief, { kind, job: "c", fact: "" }), "ada");
    assert.equal(actionActor(brief, { kind, job: "d", fact: "" }), "ren");
  }
  for (const kind of ["plan", "clarify", "handoff", "submit"] as const)
    assert.equal(actionActor(brief, { kind, job: "d", fact: "" }), "pip");
});

test("missed source checks and unsafe submissions never animate as completed research or a clean job", () => {
  const task = taskFor(5),
    brief = delegationBrief(task);
  const run = execute(
    task,
    brief,
    authoredProgram(task, brief, [], true),
    [],
    true,
    EMPTY_ATTRIBUTES,
  );
  const read = run.program.actions.findIndex((a) => a.kind === "read");
  assert.equal(actionMotion(run, read), "review");
  assert.match(actionCaption(task, run, read), /Tried to check a source/);
  assert.equal(actionMotion(run, run.program.actions.length - 1), "review");
  for (const agent of ["pip", "ada", "ren"] as const)
    assert.equal(agentResult(task, brief, run, agent).motion, "review");
  const levels = {
    efficiency: 3,
    research: 3,
    accuracy: 3,
    delivery: 3,
    communication: 3,
  };
  const lessons = attributeLessons(initialTeam(), levels);
  const trained = execute(
    task,
    brief,
    authoredProgram(task, brief, lessons, true),
    lessons,
    true,
    levels,
  );
  const source = trained.program.actions.findIndex((a) => a.kind === "read");
  assert.equal(actionMotion(trained, source), "researching");
  const clone = structuredClone(trained);
  for (const agent of ["pip", "ada", "ren"] as const)
    agentResult(task, brief, trained, agent);
  assert.deepEqual(
    trained,
    clone,
    "presentation cannot change the executed result",
  );
});

test("demo-only sample tokens allow training with zero purchased levels and no fabricated AI history", () => {
  for (const id of ["intern", "team", "portfolio"] as const) {
    const game = createDemo(id, "presentation-" + id);
    assert.equal(game.team.training?.earned, 3);
    assert.deepEqual(game.team.training?.spent, EMPTY_ATTRIBUTES);
    assert.equal(game.team.history.length, 0);
    assert.equal(game.team.active, null);
    assert.equal(game.completed, 0);
  }
});

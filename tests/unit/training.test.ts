import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  createCareer,
  currentQuestion,
  reduceCareer,
} from "../../src/core/career.ts";
import { act, start, session } from "./helpers.ts";
import {
  attributeLevels,
  attributeLessons,
  tokenBalance,
  EMPTY_ATTRIBUTES,
  attributePolicy,
  attributeResults,
} from "../../src/team/attributes.ts";
import { initialTeam } from "../../src/team/contracts.ts";
import { authoredProgram, execute } from "../../src/team/simulation.ts";
import { delegationBrief } from "../../src/team/desk.ts";
import { parseTask, taskFor } from "../../src/team/tasks.ts";
import {
  validGame,
  writeSave,
  readSave,
  DEFAULT_SETTINGS,
} from "../../src/persistence/save.ts";
function funded(tokens = 4) {
  const game = createCareer("funded");
  game.team.training = { earned: tokens, spent: { ...EMPTY_ATTRIBUTES } };
  return game;
}
function job(game: ReturnType<typeof createCareer>) {
  game = act(game, {
    type: "team-start",
    brief: delegationBrief(taskFor(game.rank, game.team.finished)),
  });
  const requestId = randomUUID();
  game = act(game, { type: "team-request", requestId });
  const a = game.team.active!,
    task = parseTask(a.taskId)!,
    levels = a.attributes!,
    lessons = attributeLessons(game.team, levels);
  return act(game, {
    type: "team-result",
    result: {
      type: "team",
      requestId,
      taskId: task.id,
      source: "fixture",
      run: execute(
        task,
        a.brief,
        authoredProgram(task, a.brief, lessons, true),
        lessons,
        true,
        levels,
      ),
      evaluation: null,
      error: null,
      calls: 0,
      model: "unit-fixture",
    },
  });
}
test("fully correct replies earn one token each; partial, wrong, duplicate and stale replies do not", () => {
  for (const grade of [0, 1, 2] as const) {
    const before = start(createCareer("reward-" + grade)),
      question = currentQuestion(before)!;
    const payload = {
      type: "reply" as const,
      careerId: before.id,
      expectedRevision: before.revision,
      sessionId: before.active!.id,
      questionId: question.id,
      choiceId: question.choices.find((c) => c.grade === grade)!.id,
    };
    const result = reduceCareer(before, payload);
    assert.ok(result.ok);
    if (!result.ok) return;
    assert.equal(tokenBalance(result.state.team), grade === 2 ? 1 : 0);
    assert.equal(reduceCareer(result.state, payload).ok, false);
  }
  let g = session(createCareer("inbox-rewards"), [2]);
  g = session(g, [2, 1, 2]);
  assert.equal(tokenBalance(g.team), 3);
});
test("upgrades spend exactly one token, cap at three and refuse overspending or invalid areas", () => {
  let g = funded(3);
  for (let level = 1; level <= 3; level++) {
    g = act(g, { type: "team-upgrade", attribute: "research" });
    assert.equal(attributeLevels(g.team).research, level);
    assert.equal(tokenBalance(g.team), 3 - level);
  }
  assert.equal(
    reduceCareer(g, {
      type: "team-upgrade",
      attribute: "research",
      careerId: g.id,
      expectedRevision: g.revision,
    }).ok,
    false,
  );
  assert.equal(
    reduceCareer(g, {
      type: "team-upgrade",
      attribute: "accuracy",
      careerId: g.id,
      expectedRevision: g.revision,
    }).ok,
    false,
  );
  assert.equal(
    reduceCareer(funded(), {
      type: "team-upgrade",
      attribute: "not-real" as "research",
      careerId: "funded",
      expectedRevision: 0,
    }).ok,
    false,
  );
});
test("training applies to the next job, never edits a previous result, and Pip jobs cannot farm tokens", () => {
  let g = job(funded(1));
  const original = structuredClone(g.team.active!.run!);
  assert.equal(
    attributeResults(original).find((r) => r.id === "research")!.passed,
    0,
  );
  g = act(g, { type: "team-upgrade", attribute: "research" });
  assert.equal(attributeLevels(g.team).research, 1);
  assert.deepEqual(g.team.active!.run, original);
  assert.equal(g.team.active!.attributes!.research, 0);
  g = act(g, { type: "team-accept", repair: true });
  assert.equal(tokenBalance(g.team), 0);
  g = session(g, [2, 2, 2]);
  assert.equal(tokenBalance(g.team), 3);
  g = job(g);
  const next = g.team.active!.run!;
  assert.equal(next.attributes!.research, 1);
  assert.equal(
    attributeResults(next).find((r) => r.id === "research")!.passed,
    1,
  );
  assert.deepEqual(
    execute(
      parseTask(next.taskId)!,
      g.team.active!.brief,
      next.program,
      next.training,
      next.workflow,
      next.attributes,
    ),
    next,
  );
  const forged = structuredClone(next);
  forged.attributes!.research = 2;
  assert.equal(
    reduceCareer(g, {
      type: "team-result",
      result: {
        type: "team",
        requestId: randomUUID(),
        taskId: next.taskId,
        source: "fixture",
        run: forged,
        evaluation: null,
        error: null,
        calls: 0,
        model: "forged",
      },
      careerId: g.id,
      expectedRevision: g.revision,
    }).ok,
    false,
  );
});
test("upgrades are blocked while a request is pending", () => {
  let g = act(funded(), {
    type: "team-start",
    brief: delegationBrief(taskFor(1)),
  });
  g = act(g, { type: "team-request", requestId: randomUUID() });
  assert.equal(
    reduceCareer(g, {
      type: "team-upgrade",
      attribute: "research",
      careerId: g.id,
      expectedRevision: g.revision,
    }).ok,
    false,
  );
});
test("each attribute changes the appropriate guidance and research, citation and delivery aids are replayable", () => {
  for (const id of [
    "efficiency",
    "accuracy",
    "research",
    "delivery",
    "communication",
  ] as const) {
    assert.ok(attributePolicy({ ...EMPTY_ATTRIBUTES, [id]: 1 }).length > 0);
  }
  const task = taskFor(1),
    brief = delegationBrief(task),
    team = initialTeam();
  const levels = { ...EMPTY_ATTRIBUTES, research: 2, accuracy: 1, delivery: 3 };
  const lessons = attributeLessons(team, levels),
    p = authoredProgram(task, brief, lessons, true);
  p.actions = p.actions.filter((a) => a.kind !== "handoff");
  p.actions
    .filter((a) => a.kind === "report")
    .forEach((a) => (a.fact = "unchecked"));
  const before = execute(task, brief, p, lessons, true, levels),
    after = execute(task, brief, p, lessons, true, { ...levels, accuracy: 2 });
  assert.ok(
    attributeResults(after).find((r) => r.id === "accuracy")!.passed >
      attributeResults(before).find((r) => r.id === "accuracy")!.passed,
  );
  assert.ok(after.receipts.some((r) => r.includes("Accuracy checklist")));
  assert.equal(
    after.checks.find((c) => c.id === "workflow:handoff")!.met,
    true,
  );
  const oneSource = execute(task, brief, p, lessons, true, {
    ...levels,
    research: 1,
  });
  assert.equal(
    attributeResults(oneSource).find((r) => r.id === "research")!.passed,
    1,
  );
  assert.equal(
    attributeResults(after).find((r) => r.id === "research")!.passed,
    2,
  );
});
test("wallet, purchased levels and frozen results survive saves; legacy habits carry over without free coins", () => {
  let g = act(funded(2), { type: "team-upgrade", attribute: "communication" });
  g = job(g);
  let raw = "";
  const storage = {
    getItem: () => raw,
    setItem: (_k: string, v: string) => {
      raw = v;
    },
    removeItem() {},
  };
  assert.ok(writeSave(storage, g, DEFAULT_SETTINGS));
  const restored = readSave(storage);
  assert.equal(restored.kind, "ok");
  if (restored.kind === "ok")
    assert.deepEqual(restored.save.game?.team, g.team);
  const bad = structuredClone(g);
  bad.team.training!.earned = 0;
  assert.equal(validGame(bad), false);
  const legacy = initialTeam();
  legacy.lessons = ["verify", "dependencies"];
  assert.equal(attributeLevels(legacy).research, 2);
  assert.equal(attributeLevels(legacy).efficiency, 1);
  assert.equal(tokenBalance(legacy), 0);
});

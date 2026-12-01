import { ProviderSchemaError } from "../../src/server/provider-error.ts";
import { teamFailureMessage } from "../../src/team/messages.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createCareer, reduceCareer, nextKind } from "../../src/core/career.ts";
import { createPreview } from "../../src/core/preview.ts";
import {
  initialTeam,
  TeamResultSchema,
  type Program,
} from "../../src/team/contracts.ts";
import {
  authoredProgram,
  compareRuns,
  execute,
  evaluationTasks,
} from "../../src/team/simulation.ts";
import {
  defaultBrief,
  taskFor,
  rosterFor,
  parseTask,
} from "../../src/team/tasks.ts";
import { directTeam } from "../../src/server/team.ts";
import { SaveSchema as FrozenV7 } from "../../src/contracts/career-v7.ts";
import {
  readSave,
  writeSave,
  SAVE_KEY,
  validGame,
  DEFAULT_SETTINGS,
} from "../../src/persistence/save.ts";
import { TransactionResultSchema } from "../../src/server/transaction-result.ts";
import { act, start, reply, advance } from "./helpers.ts";
import type { DirectorProvider } from "../../src/server/director.ts";
const all = ["verify", "dependencies", "capacity", "escalate"] as const;
function runGame(
  rank = 1,
  source: "authored" | "live" | "fixture" = "authored",
) {
  let g = createPreview(rank, "test-team");
  g = act(g, { type: "team-start", brief: defaultBrief(rank) });
  const id = randomUUID();
  g = act(g, { type: "team-request", requestId: id });
  const a = g.team.active!,
    task = taskFor(rank);
  const run = execute(task, a.brief, authoredProgram(task, a.brief));
  return act(g, {
    type: "team-result",
    result: {
      type: "team",
      requestId: id,
      taskId: task.id,
      source,
      run,
      evaluation: null,
      error: null,
      calls: source === "live" ? 2 : 0,
      model: "unit-fixture",
    },
  });
}
test("task tools independently check evidence, owners, dependencies, deadline and escalation", () => {
  const task = taskFor(3, 0, "transfer"),
    brief = defaultBrief(3);
  const poor = execute(task, brief, authoredProgram(task, brief));
  assert.ok(poor.checks.some((c) => !c.met && c.id.endsWith("facts")));
  assert.ok(poor.checks.some((c) => !c.met && c.id.endsWith("owner")));
  assert.ok(poor.checks.some((c) => !c.met && c.id.endsWith("dependency")));
  const coached = execute(task, brief, authoredProgram(task, brief, [...all]));
  assert.equal(coached.score, coached.total);
  assert.ok(coached.receipts.some((r) => r.includes("owner confirmed")));
});
test("unknown jobs, duplicate work, duplicate questions, unread escalation and post-submit actions are refused", () => {
  const task = taskFor(1),
    brief = defaultBrief(1);
  for (const actions of [
    [{ kind: "work", job: "d", fact: "" }],
    [
      { kind: "work", job: "a", fact: "" },
      { kind: "work", job: "a", fact: "" },
    ],
    [
      { kind: "ask", job: "a", fact: "" },
      { kind: "ask", job: "a", fact: "" },
    ],
    [{ kind: "escalate", job: "a", fact: "" }],
    [
      { kind: "submit", job: "a", fact: "" },
      { kind: "read", job: "a", fact: "" },
    ],
  ] as Program["actions"][])
    assert.throws(() => execute(task, brief, { actions }));
});
test("asking an unnecessary question consumes deadline time and fails question check", () => {
  const task = taskFor(1),
    brief = defaultBrief(1),
    p = authoredProgram(task, brief, [...all]);
  task.jobs[1].by = 5;
  const before = execute(task, brief, p);
  p.actions.unshift({ kind: "ask", job: "a", fact: "" });
  const after = execute(task, brief, p);
  assert.ok(after.score < before.score);
  assert.equal(after.checks.find((c) => c.id === "questions")?.met, false);
});
test("team allocation changes actual parallel capacity and deadline outcomes", () => {
  const task = taskFor(5),
    brief = defaultBrief(5);
  brief.autonomy = "independent";
  const serial = execute(task, brief, authoredProgram(task, brief, [...all]));
  brief.owners = ["pip", "pip", "ada", "ada"];
  const parallel = execute(task, brief, authoredProgram(task, brief, [...all]));
  assert.ok(parallel.score > serial.score);
  assert.equal(parallel.score, parallel.total);
  assert.deepEqual(
    [1, 4, 5, 7].map((r) => rosterFor(r).length),
    [1, 2, 3, 3],
  );
  assert.throws(() =>
    execute(taskFor(1), brief, authoredProgram(taskFor(1), brief)),
  );
});
test("review slots and autonomy change corrections; review never fixes a deadline", () => {
  const task = taskFor(5),
    brief = defaultBrief(5);
  brief.review = ["d"];
  const checked = execute(task, brief, authoredProgram(task, brief));
  assert.equal(checked.checks.find((c) => c.id === "d:facts")?.met, true);
  assert.equal(checked.checks.find((c) => c.id === "d:deadline")?.met, false);
  brief.autonomy = "independent";
  const independent = execute(task, brief, authoredProgram(task, brief));
  assert.equal(independent.checks.find((c) => c.id === "d:facts")?.met, false);
  brief.review = ["a", "b"];
  assert.throws(() => execute(task, brief, authoredProgram(task, brief)));
});
test("VP portfolio selection changes which work must be escalated", () => {
  const task = taskFor(7),
    brief = defaultBrief(7);
  brief.owners = ["pip", "pip", "ada", "ada"];
  brief.autonomy = "independent";
  const p = authoredProgram(task, brief, [...all]);
  const delivery = execute(task, brief, p);
  brief.priority = "research";
  const research = execute(task, brief, p);
  assert.ok(research.score < delivery.score);
  assert.ok(delivery.receipts.some((r) => r.startsWith("c: exception")));
});
test("paired comparison rejects ties and corrected-example overfitting", () => {
  const task = taskFor(1),
    b = defaultBrief(1),
    tasks = evaluationTasks(task, 0);
  assert.notEqual(tasks[0].id, tasks[1].id);
  assert.notEqual(tasks[1].jobs[0].fact, task.jobs[0].fact);
  const before = tasks.map((t) => execute(t, b, authoredProgram(t, b)));
  const after = tasks.map((t) =>
    execute(t, b, authoredProgram(t, b, [...all])),
  );
  const base = {
    id: randomUUID(),
    parent: 0,
    lesson: "verify" as const,
    evidenceId: "observed-task",
    source: "fixture" as const,
    before,
  };
  assert.equal(compareRuns({ ...base, after: before }).accepted, false);
  assert.equal(
    compareRuns({ ...base, after: [after[0], before[1], after[2]] }).accepted,
    false,
  );
  assert.equal(compareRuns({ ...base, after }).accepted, true);
  assert.throws(() =>
    compareRuns({ ...base, after: [after[0], after[0], after[2]] }),
  );
});
test("assignments do not score until reviewed and duplicate/stale results cannot commit", () => {
  const g = runGame();
  assert.equal(g.completed, 0);
  assert.equal(g.readiness, 0);
  assert.ok(validGame(g));
  const action = {
    type: "team-accept" as const,
    repair: true,
    careerId: g.id,
    expectedRevision: g.revision,
  };
  const r = reduceCareer(g, action);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.state.completed, 1);
  assert.equal(r.state.readiness, 2);
  assert.equal(r.state.team.history[0].repaired, true);
  const sourceSkill = r.state.team.history[0].skills?.find(
    (s) => s.lesson === "verify",
  );
  assert.ok(sourceSkill && sourceSkill.passed < sourceSkill.total);
  let serialized = "";
  const storage = {
    getItem: () => serialized,
    removeItem() {},
    setItem: (_key: string, value: string) => {
      serialized = value;
    },
  };
  assert.equal(writeSave(storage, r.state, DEFAULT_SETTINGS), true);
  const restored = readSave(storage);
  assert.equal(restored.kind, "ok");
  if (restored.kind === "ok")
    assert.deepEqual(
      restored.save.game?.team.history[0].skills,
      r.state.team.history[0].skills,
    );
  assert.ok(validGame(r.state));
  assert.equal(reduceCareer(r.state, action).ok, false);
  assert.equal(
    reduceCareer(g, {
      type: "board-start",
      careerId: g.id,
      expectedRevision: g.revision,
    }).ok,
    false,
  );
});
test("all seven playable ranks can finish team activities without changing career thresholds", () => {
  for (let rank = 1; rank <= 7; rank++) {
    const g = act(runGame(rank), { type: "team-accept", repair: true });
    assert.ok(validGame(g), `rank ${rank}`);
    assert.equal(g.completed, 1);
    assert.equal(g.warnings, 0);
  }
  assert.equal(
    reduceCareer(createPreview(8, "ceo"), {
      type: "team-start",
      brief: defaultBrief(8),
      careerId: "ceo",
      expectedRevision: 0,
    }).ok,
    false,
  );
});
test("coaching must match an observed failure and discard never scores", () => {
  let g = runGame();
  assert.equal(
    reduceCareer(g, {
      type: "team-coach",
      lesson: "escalate",
      careerId: g.id,
      expectedRevision: g.revision,
    }).ok,
    false,
  );
  g = act(g, { type: "team-coach", lesson: "verify" });
  assert.equal(g.team.lessons.length, 0);
  assert.equal(g.team.active!.candidate, "verify");
  g = act(g, { type: "team-cancel" });
  assert.equal(g.readiness, 0);
  assert.equal(g.warnings, 0);
  assert.ok(validGame(g));
});
test("only a live accepted comparison changes policy; rollback restores prior lessons", () => {
  let g = act(runGame(), { type: "team-coach", lesson: "verify" });
  const task = taskFor(1),
    b = g.team.active!.brief,
    ts = evaluationTasks(task, 0);
  for (const source of ["fixture", "live"] as const) {
    const id = randomUUID();
    g = act(g, { type: "team-request", requestId: id });
    const e = compareRuns({
      id,
      parent: 0,
      lesson: "verify",
      source,
      evidenceId: g.team.active!.id,
      before: ts.map((t) => execute(t, b, authoredProgram(t, b))),
      after: ts.map((t) => execute(t, b, authoredProgram(t, b, [...all]))),
    });
    g = act(g, {
      type: "team-result",
      result: {
        type: "team",
        requestId: id,
        taskId: task.id,
        source,
        run: null,
        evaluation: e,
        error: null,
        calls: 2,
        model: "injected-fixture",
      },
    });
    if (source === "fixture") {
      assert.equal(g.team.version, 0);
      g.team.active!.evaluation = null;
    }
  }
  assert.deepEqual(g.team.lessons, ["verify"]);
  assert.equal(g.team.version, 1);
  assert.ok(validGame(g));
  g = act(g, { type: "team-accept", repair: true });
  assert.equal(
    g.team.history[0].version,
    0,
    "The original work keeps its actual policy version after a new lesson is activated",
  );
  // Reject logs may evict the accepted comparison; retained memory still permits rollback.
  g.team.evaluations = [];
  g = act(g, { type: "team-rollback" });
  assert.deepEqual(g.team.lessons, []);
  assert.equal(g.team.version, 2);
});
test("v7 migration preserves a pending board and is read-only; current team restores exactly", () => {
  const g = act(createCareer("migration"), { type: "board-start" });
  const { team, ...old } = g;
  void team;
  const prior = {
    schemaVersion: 7,
    contentVersion: g.contentVersion,
    savedAt: new Date().toISOString(),
    game: old,
    settings: DEFAULT_SETTINGS,
  };
  assert.ok(FrozenV7.safeParse(prior).success);
  let raw = JSON.stringify(prior);
  const storage = {
    getItem: () => raw,
    setItem: (_k: string, v: string) => {
      raw = v;
    },
    removeItem() {},
  };
  const original = raw;
  const read = readSave(storage);
  assert.equal(read.kind, "ok");
  assert.equal(raw, original);
  if (read.kind === "ok")
    assert.deepEqual(read.save.game, { ...old, team: initialTeam() });
  const current = act(runGame(5), { type: "team-coach", lesson: "verify" });
  assert.equal(writeSave(storage, current, DEFAULT_SETTINGS), true);
  const restored = readSave(storage);
  assert.equal(restored.kind, "ok");
  if (restored.kind === "ok") assert.deepEqual(restored.save.game, current);
  current.team.active!.run!.score++;
  assert.equal(writeSave(storage, current, DEFAULT_SETTINGS), false);
  assert.equal(SAVE_KEY, "corporate-ladder:first-promotion:v1");
});
test("real orchestrator executes injected tool choices and labels them fixture", async () => {
  const g = act(createCareer("protocol"), {
    type: "team-start",
    brief: defaultBrief(1),
  });
  g.team.lessons = ["verify"];
  let calls = 0;
  const provider: DirectorProvider = {
    name: "injected",
    model: "unit-fixture",
    async call(input) {
      calls++;
      const data = input.data as { receipts?: string[]; assignment: unknown };
      if (calls === 1) {
        assert.equal(JSON.stringify(data).includes('source"'), false);
        return {
          value: {
            actions: [
              { kind: "read", job: "a", fact: "" },
              { kind: "read", job: "b", fact: "" },
            ],
          },
          inputTokens: 0,
          outputTokens: 0,
        };
      }
      assert.ok(
        data.receipts?.some((r) => r.includes("team-1-0-assignment-a-source")),
      );
      return {
        value: {
          actions: authoredProgram(taskFor(1), g.team.active!.brief, [
            ...all,
          ]).actions.filter((a) => a.kind !== "read"),
        },
        inputTokens: 0,
        outputTokens: 0,
      };
    },
  };
  const r = await directTeam(
    g,
    randomUUID(),
    "assignment",
    provider,
    new AbortController().signal,
  );
  assert.equal(r.error, null);
  assert.equal(r.source, "fixture");
  assert.equal(r.calls, 2);
  assert.equal(r.run?.score, r.run!.total - 3);
  assert.equal(r.run?.workflow, true);
  assert.ok(TransactionResultSchema.safeParse(r).success);
});
test("invalid or failed provider never creates a run or evaluation", async () => {
  const g = act(createCareer("fail"), {
    type: "team-start",
    brief: defaultBrief(1),
  });
  for (const value of [
    { actions: [{ kind: "work", job: "a", fact: "" }] },
    { actions: [{ kind: "read", job: "unknown", fact: "" }] },
  ]) {
    const provider: DirectorProvider = {
      name: "injected",
      model: "unit-fixture",
      async call() {
        return { value, inputTokens: 0, outputTokens: 0 };
      },
    };
    const r = await directTeam(
      g,
      randomUUID(),
      "assignment",
      provider,
      new AbortController().signal,
    );
    assert.equal(r.error, "invalid_action");
    assert.equal(r.run, null);
    assert.equal(r.calls, 1);
    assert.ok(TeamResultSchema.safeParse(r).success);
  }
});

test("a full career can use team work, preserve scheduled minigames and reach terminal CEO", () => {
  let g = createCareer("team-career");
  for (let steps = 0; steps < 150 && g.rank < 8; steps++) {
    if (g.phase === "promoted") g = act(g, { type: "enter-chapter" });
    else if (g.phase === "office" && nextKind(g) === "ordinary") {
      const b = defaultBrief(g.rank);
      if (g.rank >= 4) b.owners = ["pip", "pip", "ada", "ada"];
      b.autonomy = "independent";
      g = act(g, { type: "team-start", brief: b });
      const id = randomUUID();
      g = act(g, { type: "team-request", requestId: id });
      const a = g.team.active!,
        t = parseTask(a.taskId)!;
      g = act(g, {
        type: "team-result",
        result: {
          type: "team",
          requestId: id,
          taskId: t.id,
          source: "authored",
          run: execute(t, b, authoredProgram(t, b, [...all])),
          evaluation: null,
          error: null,
          calls: 0,
          model: "authored",
        },
      });
      g = act(g, { type: "team-accept", repair: true });
    } else if (g.phase === "office") g = start(g);
    else if (g.phase === "question") g = reply(g, 2);
    else g = advance(g);
    assert.ok(validGame(g), `${g.rank}/${g.phase}/${g.completed}`);
  }
  assert.equal(g.rank, 8);
  assert.equal(g.phase, "feedback");
  assert.ok(g.team.finished >= 20);
  g = advance(g);
  assert.equal(g.phase, "promoted");
  assert.equal(g.team.active, null);
  assert.ok(validGame(g));
});
test("a repair is evaluated rather than granting an unconditional perfect outcome", () => {
  const g = act(runGame(5), { type: "team-accept", repair: true });
  assert.equal(g.readiness, 1);
  assert.equal(g.team.history[0].repaired, true);
});
test("restored comparisons cannot contradict their case scores or lose memory provenance", () => {
  let g = runGame();
  g.team.lessons = ["verify"];
  assert.equal(validGame(g), false);
  g = runGame();
  const ts = evaluationTasks(taskFor(1), 0),
    b = g.team.active!.brief;
  const runs = ts.map((t) => execute(t, b, authoredProgram(t, b)));
  const e = compareRuns({
    id: randomUUID(),
    parent: 0,
    lesson: "verify",
    source: "fixture",
    evidenceId: g.team.active!.id,
    before: runs,
    after: runs,
  });
  e.accepted = true;
  g.team.evaluations = [e];
  assert.equal(validGame(g), false);
});

test("a late owner question cannot retroactively validate completed work", () => {
  const t = taskFor(3),
    b = defaultBrief(3),
    p = authoredProgram(t, b, ["verify"]);
  const i = p.actions.findIndex((a) => a.kind === "ask");
  const [ask] = p.actions.splice(i, 1);
  p.actions.splice(p.actions.length - 1, 0, ask);
  const r = execute(t, b, p);
  assert.equal(r.checks.find((c) => c.id === "a:owner")?.met, false);
});
test("an already-aborted transaction never calls a provider", async () => {
  const g = act(createCareer("aborted"), {
      type: "team-start",
      brief: defaultBrief(1),
    }),
    c = new AbortController();
  c.abort();
  let calls = 0;
  const p: DirectorProvider = {
    name: "injected",
    model: "fixture",
    async call() {
      calls++;
      throw Error("unexpected");
    },
  };
  const r = await directTeam(g, randomUUID(), "assignment", p, c.signal);
  assert.equal(r.error, "timeout");
  assert.equal(r.calls, 0);
  assert.equal(calls, 0);
  assert.equal(r.source, "fixture");
});

test("captured live programs replay exactly under the current evaluator without new provider calls", () => {
  const report = JSON.parse(
    readFileSync(
      new URL("../../outputs/team-live-verification.json", import.meta.url),
      "utf8",
    ),
  );
  const t = taskFor(5),
    b = defaultBrief(5),
    recorded = report.transactions[0].result.run;
  assert.deepEqual(execute(t, b, recorded.program), recorded);
  const cases = report.transactions[1].result.evaluation.cases;
  for (const [i, task] of evaluationTasks(t, 0).entries()) {
    assert.equal(
      execute(task, b, report.providerCalls[2].value.programs[i]).score,
      cases[i].before,
    );
    assert.equal(
      execute(task, b, report.providerCalls[3].value.programs[i]).score,
      cases[i].after,
    );
  }
  assert.equal(report.transactions[1].result.evaluation.accepted, false);
});

test("a Groq schema rejection has one bounded repair and can produce validated work", async () => {
  const g = act(createCareer("repair-protocol"), {
    type: "team-start",
    brief: defaultBrief(1),
  });
  g.team.lessons = ["verify"];
  let calls = 0;
  const p: DirectorProvider = {
    name: "injected",
    model: "fixture",
    async call() {
      calls++;
      if (calls === 2) throw new ProviderSchemaError();
      return {
        value:
          calls === 1
            ? {
                actions: [
                  { kind: "read", job: "a", fact: "" },
                  { kind: "read", job: "b", fact: "" },
                ],
              }
            : {
                actions: authoredProgram(taskFor(1), g.team.active!.brief, [
                  "verify",
                  "dependencies",
                ]).actions.filter((a) => a.kind !== "read"),
              },
        inputTokens: 0,
        outputTokens: 0,
      };
    },
  };
  const r = await directTeam(
    g,
    randomUUID(),
    "assignment",
    p,
    new AbortController().signal,
  );
  assert.equal(r.error, null);
  assert.equal(r.calls, 3);
  assert.equal(r.run!.score, r.run!.total - 3);
});
test("repeated provider schema failure stops and reports invalid_response without fake work", async () => {
  const g = act(createCareer("repair-limit"), {
    type: "team-start",
    brief: defaultBrief(1),
  });
  let calls = 0;
  const p: DirectorProvider = {
    name: "injected",
    model: "fixture",
    async call() {
      calls++;
      throw new ProviderSchemaError();
    },
  };
  const r = await directTeam(
    g,
    randomUUID(),
    "assignment",
    p,
    new AbortController().signal,
  );
  assert.equal(r.error, "invalid_response");
  assert.equal(calls, 2);
  assert.equal(r.calls, 2);
  assert.equal(r.run, null);
  assert.equal(r.evaluation, null);
});
test("team error copy distinguishes allowance, malformed output and unavailable configuration", () => {
  assert.match(teamFailureMessage("budget"), /allowance/);
  assert.match(teamFailureMessage("invalid_response"), /couldn't validate/);
  assert.match(teamFailureMessage("unavailable"), /isn't available/);
  assert.match(teamFailureMessage("timeout"), /too long/);
  assert.doesNotMatch(
    teamFailureMessage("private raw error"),
    /private raw error/,
  );
});

test("one-click delegation is valid at every rank and leaves tool decisions to the agent", async () => {
  const { delegationBrief } = await import("../../src/team/desk.ts");
  const { validBrief } = await import("../../src/team/simulation.ts");
  for (let rank = 1; rank <= 7; rank++) {
    const task = taskFor(rank),
      brief = delegationBrief(task, "research");
    assert.ok(validBrief(task, brief));
    assert.equal(brief.autonomy, "independent");
    assert.deepEqual(brief.review, []);
    assert.equal(brief.priority, "research");
    if (rank >= 4) assert.notEqual(brief.owners[0], brief.owners[2]);
    const raw = execute(task, brief, authoredProgram(task, brief));
    assert.ok(raw.checks.some((c) => !c.met && c.id.endsWith(":facts")));
  }
});

test("coaching cards are tied to observed mistakes and omit retained habits", async () => {
  const { delegationBrief, coachingOptions, jobOutcome, actionLabel } =
    await import("../../src/team/desk.ts");
  const task = taskFor(1),
    brief = delegationBrief(task);
  const run = execute(task, brief, authoredProgram(task, brief));
  assert.deepEqual(coachingOptions(run, []), ["verify"]);
  assert.deepEqual(coachingOptions(run, ["verify"]), []);
  assert.match(jobOutcome(task, run, "a"), /didn’t match a checked source/);
  assert.match(actionLabel(task, run, 2), /without the correct source/);
  const good = execute(task, brief, authoredProgram(task, brief, ["verify"]));
  assert.deepEqual(coachingOptions(good, []), []);
  assert.match(jobOutcome(task, good, "a"), /ready to hand off/);
});

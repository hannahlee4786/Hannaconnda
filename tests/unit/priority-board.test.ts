import { initialTeam } from "../../src/team/contracts.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PRIORITY_BOARDS,
  BOARD_BY_ID,
} from "../../src/content/priority-board.ts";
import {
  boardFor,
  evaluatePlan,
  ruleText,
} from "../../src/core/priority-board.ts";
import { createPreview } from "../../src/core/preview.ts";
import { nextKind, reduceCareer } from "../../src/core/career.ts";
import {
  GameSchema,
  type GameState,
} from "../../src/contracts/first-promotion.ts";
import { SaveSchema as FrozenV6 } from "../../src/contracts/career-v6.ts";
import {
  validGame,
  readSave,
  writeSave,
  DEFAULT_SETTINGS,
} from "../../src/persistence/save.ts";
import { act, session } from "./helpers.ts";

function permutations(ids: string[]): string[][] {
  return ids.length
    ? ids.flatMap((id, i) =>
        permutations(ids.filter((_, j) => i !== j)).map((rest) => [
          id,
          ...rest,
        ]),
      )
    : [[]];
}
const orders = permutations(["a", "b", "c", "d"]);
function durable(g: GameState) {
  assert.equal(GameSchema.safeParse(g).success, true);
  assert.equal(validGame(g), true, `${g.rank}/${g.phase}/${g.result}`);
  let raw = "";
  assert.equal(
    writeSave(
      {
        getItem: () => raw,
        setItem: (_, v) => {
          raw = v;
        },
        removeItem() {},
      },
      g,
      DEFAULT_SETTINGS,
    ),
    true,
  );
  const r = readSave({
    getItem: () => raw,
    setItem() {
      throw Error("read-only");
    },
    removeItem() {
      throw Error("read-only");
    },
  });
  assert.equal(r.kind, "ok");
  if (r.kind === "ok") assert.deepEqual(r.save.game, g);
  return g;
}
function moveTo(g: GameState, order: string[]) {
  for (let i = 0; i < order.length; i++)
    while (g.board!.order.indexOf(order[i] as "a") > i)
      g = durable(
        act(g, {
          type: "board-move",
          planId: g.board!.id,
          taskId: order[i],
          direction: "up",
        }),
      );
  return g;
}
function graded(g: GameState, grade: number) {
  g = act(g, { type: "board-start" });
  const board = BOARD_BY_ID[g.board!.boardId];
  g = moveTo(
    g,
    orders.find((order) => evaluatePlan(board, order).grade === grade)!,
  );
  return durable(act(g, { type: "board-submit", planId: g.board!.id }));
}

test("fourteen reviewed boards have feasible, deterministic constraints and accept every valid ordering", () => {
  assert.equal(PRIORITY_BOARDS.length, 14);
  assert.equal(new Set(PRIORITY_BOARDS.map((b) => b.id)).size, 14);
  for (let rank = 1; rank <= 7; rank++) {
    const packets = PRIORITY_BOARDS.filter((b) => b.rank === rank);
    assert.equal(packets.length, 2);
    assert.notEqual(
      boardFor({ rank: rank as 1, attempt: 1, completed: 0 }).id,
      boardFor({ rank: rank as 1, attempt: 2, completed: 0 }).id,
    );
    for (const board of packets) {
      assert.equal(board.tasks.length, 4);
      assert.equal(board.rules.length, 3);
      assert.ok(
        board.tasks.every(
          (t) => t.minutes > 0 && t.title.length > 4 && t.detail.length > 10,
        ),
      );
      const results = orders.map((o) => evaluatePlan(board, o));
      for (const grade of [0, 1, 2])
        assert.ok(results.some((r) => r.grade === grade));
      if (board === packets[1])
        assert.ok(results.filter((r) => r.grade === 2).length > 1);
      for (const r of results) {
        assert.equal(
          r.timeline.at(-1)!.end,
          board.tasks.reduce((s, t) => s + t.minutes, 0),
        );
        assert.equal(r.grade, r.met === 3 ? 2 : r.met === 2 ? 1 : 0);
        for (const { rule } of r.checks)
          assert.ok(ruleText(board, rule).length > 15);
      }
      assert.throws(() => evaluatePlan(board, ["a", "a", "b", "c"]));
      assert.throws(() => evaluatePlan(board, ["a", "b", "c", "z"]));
    }
  }
});

test("draft moves persist, cancel is score-free, stale and forged board actions are rejected", () => {
  const original = createPreview(1, "board-draft");
  let g = durable(act(original, { type: "board-start" }));
  const id = g.board!.id;
  const moved = g.board!.order[1];
  const oldRevision = g.revision;
  g = durable(
    act(g, { type: "board-move", planId: id, taskId: moved, direction: "up" }),
  );
  assert.equal(g.board!.order[0], moved);
  const reject = (payload: object) =>
    reduceCareer(g, {
      careerId: g.id,
      expectedRevision: g.revision,
      ...payload,
    } as Parameters<typeof reduceCareer>[1]);
  assert.equal(
    reject({
      type: "board-move",
      planId: id,
      taskId: "missing",
      direction: "up",
    }).ok,
    false,
  );
  assert.equal(
    reject({ type: "board-move", planId: id, taskId: moved, direction: "up" })
      .ok,
    false,
  );
  assert.equal(reject({ type: "board-submit", planId: "forged" }).ok, false);
  assert.equal(
    reduceCareer(g, {
      type: "board-submit",
      planId: id,
      careerId: g.id,
      expectedRevision: oldRevision,
    }).ok,
    false,
  );
  assert.equal(reject({ type: "start", questionId: "handoff" }).ok, false);
  g = durable(act(g, { type: "board-cancel", planId: id }));
  assert.deepEqual(g.learning, original.learning);
  assert.deepEqual(g.totals, original.totals);
  assert.equal(g.completed, 0);
  assert.equal(g.readiness, 0);
  assert.equal(g.warnings, 0);
  assert.equal(g.board, null);
  assert.equal(g.phase, "office");
});

test("all ranks and grades score a board once, preserve phrase practice and resume the existing schedule", () => {
  for (let rank = 1; rank <= 7; rank++)
    for (const grade of [0, 1, 2]) {
      const original = createPreview(rank, `board-${rank}-${grade}`);
      let g = graded(original, grade);
      assert.equal(g.readiness, grade);
      assert.equal(g.completed, 1);
      assert.equal(g.warnings, grade === 0 ? 1 : 0);
      assert.deepEqual(g.learning, original.learning);
      assert.equal(
        Object.values(g.totals).reduce((a, b) => a + b, 0),
        1,
      );
      assert.equal(
        reduceCareer(g, {
          type: "board-submit",
          planId: g.board!.id,
          careerId: g.id,
          expectedRevision: g.revision,
        }).ok,
        false,
      );
      assert.equal(
        reduceCareer(g, {
          type: "board-cancel",
          planId: g.board!.id,
          careerId: g.id,
          expectedRevision: g.revision,
        }).ok,
        false,
      );
      g = durable(act(g, { type: "board-continue", planId: g.board!.id }));
      assert.equal(g.phase, "office");
      assert.equal(g.board, null);
      assert.equal(nextKind(g), rank >= 3 ? "meeting" : "inbox");
      assert.equal(
        reduceCareer(g, {
          type: "board-start",
          careerId: g.id,
          expectedRevision: g.revision,
        }).ok,
        false,
      );
    }
});

test("board second warnings fire Junior and demote later ranks exactly once with valid feedback saves", () => {
  for (let rank = 1; rank <= 7; rank++) {
    let g = createPreview(rank, `second-warning-${rank}`);
    g.warnings = 1;
    g = graded(g, 0);
    assert.equal(g.result, rank === 1 ? "fired" : "demoted");
    assert.equal(g.rank, rank === 1 ? 1 : rank - 1);
    assert.equal(g.warnings, 0);
    g = durable(act(g, { type: "board-continue", planId: g.board!.id }));
    assert.equal(g.phase, rank === 1 ? "fired" : "office");
    if (rank > 1) {
      assert.equal(g.completed, 0);
      assert.equal(g.readiness, 0);
      assert.equal(g.attempt, 1);
    }
  }
});

test("boards can unlock review or trigger a same-rank readiness retry without changing thresholds", () => {
  let g = session(createPreview(1, "board-review"), [2]);
  g = session(g, [2, 2, 2]);
  g = graded(g, 2);
  assert.equal(g.result, "review-ready");
  assert.equal(g.world.review, "queued");
  g = durable(act(g, { type: "board-continue", planId: g.board!.id }));
  assert.equal(nextKind(g), "review");
  let low = session(createPreview(1, "board-retry"), [1]);
  low = session(low, [1, 1, 1]);
  low = graded(low, 1);
  assert.equal(low.result, "retry");
  low = durable(act(low, { type: "board-continue", planId: low.board!.id }));
  assert.equal(low.rank, 1);
  assert.equal(low.attempt, 2);
  assert.equal(low.completed, 0);
  assert.equal(low.warnings, 0);
});

test("restored boards reject duplicate tasks, wrong rank, forged grade, result, phase and score", () => {
  const draft = act(createPreview(2, "board-corrupt"), { type: "board-start" });
  const feedback = graded(createPreview(2, "board-corrupt-feedback"), 2);
  for (const mutate of [
    (g: GameState) => {
      g.board!.order = ["a", "a", "b", "c"];
    },
    (g: GameState) => {
      g.rank = 3;
    },
    (g: GameState) => {
      g.phase = "office";
    },
    (g: GameState) => {
      g.board!.boardId = PRIORITY_BOARDS[0].id;
    },
    (g: GameState) => {
      g.completed = 1;
    },
    (g: GameState) => {
      g.board = null;
    },
  ]) {
    const g = structuredClone(draft);
    mutate(g);
    assert.equal(GameSchema.safeParse(g).success && validGame(g), false);
  }
  for (const mutate of [
    (g: GameState) => {
      g.readiness = 1;
    },
    (g: GameState) => {
      g.outcomeGrade = 1;
    },
    (g: GameState) => {
      g.result = "review-ready";
    },
    (g: GameState) => {
      g.world.review = "queued";
    },
  ]) {
    const g = structuredClone(feedback);
    mutate(g);
    assert.equal(validGame(g), false);
  }
});

test("published v6 saves migrate read-only to v8 without changing pending questions, feedback or learning", () => {
  const fixtures = JSON.parse(
    readFileSync(
      new URL("../fixtures/published-groq-v6.json", import.meta.url),
      "utf8",
    ),
  );
  for (const old of fixtures) {
    assert.equal(FrozenV6.safeParse(old).success, true);
    const raw = JSON.stringify(old);
    const r = readSave({
      getItem: () => raw,
      setItem() {
        throw Error("read-only");
      },
      removeItem() {
        throw Error("read-only");
      },
    });
    assert.equal(r.kind, "ok");
    if (r.kind === "ok") {
      assert.equal(r.save.schemaVersion, 8);
      assert.deepEqual(r.save.game, {
        ...old.game,
        board: null,
        team: initialTeam(),
      });
      durable(r.save.game!);
    }
    assert.equal(
      FrozenV6.safeParse({
        ...old,
        game: { ...old.game, board: null, team: initialTeam() },
      }).success,
      false,
    );
  }
});

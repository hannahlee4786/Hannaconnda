import { QUESTION_BY_ID as PUBLISHED_QUESTIONS } from "../../src/content/catalog-v4.ts";
import { publishedGame } from "./helpers.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCareer, nextKind, reduceCareer } from "../../src/core/career.ts";
import {
  CHAPTERS,
  validateContent,
  type Grade,
} from "../../src/content/catalog.ts";
import { GameSchema } from "../../src/contracts/first-promotion.ts";
import {
  DEFAULT_SETTINGS,
  readSave,
  SAVE_KEY,
  validGame,
  writeSave,
} from "../../src/persistence/save.ts";
import { reviewDue, tickActors, present } from "../../src/core/world.ts";
import { act, advance, reply, session, start } from "./helpers.ts";

export function promotedJunior() {
  let g = createCareer("engineer-tests");
  for (const grades of [[2], [2, 2, 2], [2], [2, 2]] as Grade[][])
    g = session(g, grades);
  return g;
}
export function engineer() {
  return act(promotedJunior(), { type: "enter-engineer" });
}
function roundtrip(g: ReturnType<typeof engineer>) {
  let raw = "";
  const storage = {
    getItem: () => raw,
    setItem: (_key: string, v: string) => {
      raw = v;
    },
    removeItem: () => {},
  };
  assert.ok(
    GameSchema.safeParse(g).success,
    JSON.stringify(GameSchema.safeParse(g)),
  );
  assert.ok(validGame(g), JSON.stringify(g));
  assert.ok(writeSave(storage, g, DEFAULT_SETTINGS));
  const result = readSave(storage);
  assert.equal(result.kind, "ok");
  if (result.kind === "ok") assert.deepEqual(result.save.game, g);
}
test("Engineer pool includes progressively closer conversations, one ordered inbox and five separate reviews", () => {
  assert.deepEqual(validateContent(), []);
  assert.equal(CHAPTERS[2].ordinary.length, 14);
  assert.equal(CHAPTERS[2].inbox.length, 3);
  assert.equal(CHAPTERS[2].reviews.length, 5);
  assert.equal(
    new Set(
      Object.values(CHAPTERS[2])
        .flat()
        .map((q) => q.id),
    ).size,
    22,
  );
});
test("explicit continuation retains recap and learning; duplicate/stale continuation is rejected", () => {
  const old = promotedJunior();
  old.world.watered = true;
  roundtrip(old);
  const g = act(old, { type: "enter-engineer" });
  roundtrip(g);
  assert.deepEqual(g.learning, old.learning);
  assert.deepEqual(g.totals, old.totals);
  assert.deepEqual(g.seen, old.seen);
  assert.equal(g.world.watered, old.world.watered);
  assert.equal(g.rank, 2);
  assert.equal(g.completed, 0);
  assert.equal(g.readiness, 0);
  assert.equal(g.active, null);
  assert.equal(
    reduceCareer(g, {
      type: "enter-engineer",
      careerId: g.id,
      expectedRevision: old.revision,
    }).ok,
    false,
  );
  assert.equal(
    reduceCareer(g, {
      type: "enter-engineer",
      careerId: g.id,
      expectedRevision: g.revision,
    }).ok,
    false,
  );
});
test("Engineer earns Senior after four outcomes and a 3/4 review; explicit continuation is required", () => {
  let g = engineer();
  for (const grades of [[2], [2, 2, 1], [1], [1]] as Grade[][]) {
    g = session(g, grades);
    roundtrip(g);
  }
  assert.equal(g.completed, 4);
  assert.equal(g.readiness, 6);
  assert.equal(nextKind(g), "review");
  g = session(g, [2, 1]);
  roundtrip(g);
  assert.equal(g.rank, 3);
  assert.equal(g.phase, "promoted");
  assert.equal(g.completed, 0);
  assert.equal(g.readiness, 0);
  assert.equal(g.active, null);
  assert.equal(g.totals.inboxes, 2);
  for (const type of ["start", "enter-engineer"] as const)
    assert.equal(
      reduceCareer(g, { type, careerId: g.id, expectedRevision: g.revision })
        .ok,
      false,
    );
});
test("insufficient readiness retries at Engineer with warnings retained, fresh schedule and no score replay", () => {
  let g = engineer();
  const attempt = g.attempt;
  for (const grades of [[0], [2, 2, 2], [1], [1]] as Grade[][])
    g = session(g, grades);
  roundtrip(g);
  assert.equal(g.rank, 2);
  assert.equal(g.attempt, attempt + 1);
  assert.equal(g.warnings, 1);
  assert.equal(g.completed, 0);
  assert.equal(g.world.review, "waiting");
  assert.equal(g.world.reviewAttempt, g.attempt);
});
test("failed review adds exactly one warning; second warning demotes before eligibility", () => {
  let g = engineer();
  for (const grades of [[0], [2, 2, 2], [2], [2]] as Grade[][])
    g = session(g, grades);
  assert.equal(g.readiness, 6);
  assert.equal(g.warnings, 1);
  g = start(g);
  g = advance(reply(g, 0));
  assert.equal(g.warnings, 1);
  g = reply(g, 0);
  roundtrip(g);
  assert.equal(g.result, "demoted");
  assert.equal(g.rank, 1);
  assert.equal(g.completed, 0);
  assert.equal(g.readiness, 0);
  assert.equal(g.warnings, 0);
  g = advance(g);
  roundtrip(g);
  assert.equal(g.phase, "office");
  assert.equal(nextKind(g), "ordinary");
  g = session(g, [0]);
  g = session(g, [0, 0, 0]);
  assert.equal(g.phase, "fired");
});
test("review failure without prior warning retries once, and ordinary/inbox second warnings demote", () => {
  let g = engineer();
  for (const grades of [[2], [2, 2, 2], [2], [2], [0, 0]] as Grade[][])
    g = session(g, grades);
  roundtrip(g);
  assert.equal(g.rank, 2);
  assert.equal(g.warnings, 1);
  g = reply(start(g), 0);
  roundtrip(g);
  assert.equal(g.rank, 1);
  assert.equal(g.result, "demoted");
  g = engineer();
  g = session(g, [0]);
  g = start(g);
  g = advance(reply(g, 0));
  g = advance(reply(g, 0));
  assert.equal(g.rank, 2);
  g = reply(g, 0);
  roundtrip(g);
  assert.equal(g.rank, 1);
  assert.equal(g.result, "demoted");
});
test("rank-local review scheduler requeues after retry and never redelivers a pending review", () => {
  let g = engineer();
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const grades of [[2], [2, 2, 2], [2], [2]] as Grade[][])
      g = session(g, grades);
    for (
      let i = 0;
      i < 400 &&
      (!present(g, "mara") || g.world.cast.some((a) => a.state !== "present"));
      i++
    )
      g = { ...g, world: tickActors(g) };
    roundtrip(g);
    assert.ok(reviewDue(g, true));
    assert.equal(reviewDue(g, false), false);
    assert.equal(
      reviewDue(
        { ...g, world: { ...g.world, reviewAttempt: g.attempt - 1 } },
        true,
      ),
      false,
    );
    g = start(g);
    roundtrip(g);
    assert.equal(reviewDue(g, true), false);
    g = advance(reply(g, 1));
    g = advance(reply(g, 1));
  }
  assert.equal(g.rank, 1);
});
test("all Engineer first-attempt reply branches persist, including pending Inbox/review and consequences", () => {
  const initial = engineer();
  const stack = [initial];
  let count = 0;
  while (stack.length) {
    const g = stack.pop()!;
    assert.ok(validGame(g), JSON.stringify(g));
    assert.ok(GameSchema.safeParse(g).success);
    count++;
    if (g.attempt !== initial.attempt || g.rank !== 2 || g.phase === "promoted")
      continue;
    if (g.phase === "office") stack.push(start(g));
    else if (g.phase === "feedback") stack.push(advance(g));
    else for (const grade of [0, 1, 2] as Grade[]) stack.push(reply(g, grade));
  }
  assert.ok(count > 1000, `Only ${count} states traversed`);
});
// Historical migration fixtures must contain only published IDs, even after
// the current practice pool gains new content. Find a deterministic old-only path.
function publishedCareer(label: string) {
  for (let n = 0; n < 500; n++) {
    const initial = createCareer(`${label}:${n}`);
    let game = initial;
    for (const grades of [[2], [2, 2, 2], [2], [2, 2]] as Grade[][])
      game = session(game, grades);
    if (game.seen.every((id) => !!PUBLISHED_QUESTIONS[id])) return initial;
  }
  throw new Error("No published-only fixture path");
}
test("published v1/v2/v3 saves migrate read-only, including promotion, Inbox, review and settings-only", () => {
  const states = [
    publishedCareer("published"),
    start(publishedCareer("pending")),
  ];
  let g = publishedCareer("legacy-path");
  for (const grades of [[2], [2, 2, 2], [2]] as Grade[][]) {
    g = session(g, grades);
    states.push(g);
  }
  states.push(start(g));
  g = start(g);
  g = advance(reply(g, 2));
  g = reply(g, 2);
  states.push(g);
  // Published promotion ending still held the finished review and readiness.
  states.push({ ...g, phase: "promoted" as const });
  for (const version of [1, 2, 3])
    for (const source of [...states, null]) {
      const game = source
        ? JSON.parse(JSON.stringify(publishedGame(source)))
        : null;
      if (game) {
        game.contentVersion = "first-promotion-1";
        delete game.world.reviewRank;
        delete game.world.reviewAttempt;
        if (version === 1) delete game.world;
        else if (version === 2) delete game.world.cast;
      }
      const raw = JSON.stringify({
        schemaVersion: version,
        contentVersion: "first-promotion-1",
        savedAt: new Date().toISOString(),
        game,
        settings: DEFAULT_SETTINGS,
      });
      let writes = 0;
      const storage = {
        getItem: () => raw,
        setItem: () => {
          writes++;
        },
        removeItem: () => {},
      };
      const result = readSave(storage);
      assert.equal(
        result.kind,
        "ok",
        `${version} ${source?.phase} ${source?.active?.kind}`,
      );
      assert.equal(writes, 0);
      assert.equal(storage.getItem(), raw);
      if (result.kind === "ok" && source) {
        assert.deepEqual(result.save.game?.learning, {
          ...publishedGame(source).learning,
          clock: 0,
          phrases: [],
          recent: [],
        });
        assert.deepEqual(result.save.game?.totals, source.totals);
        if (source.phase === "promoted")
          assert.equal(
            act(result.save.game!, { type: "enter-engineer" }).rank,
            2,
          );
      }
    }
  assert.ok(SAVE_KEY);
});

test("published retry with an old delivered flag migrates into a fresh schedulable attempt", () => {
  let g = publishedCareer("old-retry");
  for (const grades of [[2], [2, 2, 2], [2], [0, 0]] as Grade[][])
    g = session(g, grades);
  const game = JSON.parse(JSON.stringify(publishedGame(g)));
  game.contentVersion = "first-promotion-1";
  game.world.review = "delivered";
  delete game.world.reviewRank;
  delete game.world.reviewAttempt;
  const raw = JSON.stringify({
    schemaVersion: 3,
    contentVersion: "first-promotion-1",
    savedAt: new Date().toISOString(),
    game,
    settings: DEFAULT_SETTINGS,
  });
  const result = readSave({
    getItem: () => raw,
    setItem: () => {
      throw Error("read-only");
    },
    removeItem: () => {},
  });
  assert.equal(result.kind, "ok");
  if (result.kind !== "ok") return;
  assert.equal(result.save.game!.warnings, 1);
  assert.equal(result.save.game!.world.review, "waiting");
  let restored = result.save.game!;
  for (const grades of [[2], [2, 2, 2], [2]] as Grade[][])
    restored = session(restored, grades);
  assert.equal(restored.world.review, "queued");
});

test("rank-local invalid sessions, fake aggregates and future/unknown legacy content remain protected", () => {
  const g = engineer();
  const cases = [
    { ...g, completed: 4, readiness: 8 },
    { ...g, completed: 4, readiness: 0 },
    { ...g, rank: 1 as const, completed: 4, readiness: 8 },
  ];
  for (const bad of cases) assert.equal(validGame(bad), false);
  let pending = start(g);
  pending = reply(pending, 2);
  assert.equal(validGame({ ...pending, outcomeGrade: 0 }), false);
  assert.equal(validGame({ ...pending, result: "promoted" }), false);
  let review = g;
  for (const grades of [[2], [2, 2, 2], [2], [2]] as Grade[][])
    review = session(review, grades);
  review = advance(reply(start(review), 2));
  review = reply(review, 2);
  assert.equal(validGame({ ...review, reviewPoints: 3 }), false);
  for (const [schemaVersion, contentVersion] of [
    [10, "engineer-2"],
    [3, "future-content"],
  ] as const) {
    const raw = JSON.stringify({ schemaVersion, contentVersion });
    assert.equal(
      readSave({
        getItem: () => raw,
        setItem: () => {
          throw Error("read-only");
        },
        removeItem: () => {},
      }).kind,
      "unsupported",
    );
  }
});

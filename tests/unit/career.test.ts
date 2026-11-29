import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createCareer,
  currentQuestion,
  normalizeInbox,
  offers,
  orderedChoices,
  reduceCareer,
} from "../../src/core/career.ts";
import { ORDINARY, type Grade } from "../../src/content/junior.ts";
import { validGame } from "../../src/persistence/save.ts";
import { advance, reply, session, start } from "./helpers.ts";

test("first promotion is a complete ordinary/inbox/ordinary/review journey", () => {
  let game = createCareer("promotion");
  game = session(game, [2]);
  assert.equal(game.completed, 1);
  game = session(game, [2, 2, 1]);
  assert.equal(game.completed, 2);
  assert.equal(game.readiness, 4);
  assert.equal(game.totals.inboxes, 1);
  game = session(game, [1]);
  assert.equal(game.readiness, 5);
  assert.equal(game.completed, 3);
  game = session(game, [2, 1]);
  assert.equal(game.phase, "promoted");
  assert.equal(game.rank, 2);
  assert.equal(game.reviewPoints, 3);
  assert.equal(
    game.totals.fits + game.totals.awkward + game.totals.misfires,
    7,
  );
  assert.equal(
    reduceCareer(game, {
      type: "start",
      careerId: game.id,
      expectedRevision: game.revision,
    }).ok,
    false,
  );
});
test("inbox subitems don't award readiness or warnings individually", () => {
  let game = session(createCareer("inbox"), [2]);
  game = start(game);
  for (let i = 0; i < 2; i++) {
    game = reply(game, 0);
    assert.equal(game.completed, 1);
    assert.equal(game.warnings, 0);
    assert.equal(game.readiness, 2);
    game = advance(game);
  }
  game = reply(game, 0);
  assert.equal(game.completed, 2);
  assert.equal(game.warnings, 1);
  assert.equal(game.readiness, 2);
});
test("two warnings fire, and learning can be retained by a fresh career", () => {
  let game = session(createCareer("fired"), [0]);
  game = session(game, [0, 0, 0]);
  assert.equal(game.phase, "fired");
  assert.equal(game.warnings, 0);
  const fresh = createCareer("new-company", game.learning);
  assert.deepEqual(fresh.learning, game.learning);
  assert.equal(fresh.completed, 0);
  assert.equal(fresh.warnings, 0);
  assert.notEqual(fresh.learning, game.learning);
});
test("insufficient readiness retries without erasing learning", () => {
  let game = session(createCareer("retry"), [1]);
  game = session(game, [1, 1, 1]);
  game = session(game, [1]);
  assert.equal(game.phase, "office");
  assert.equal(game.attempt, 2);
  assert.equal(game.completed, 0);
  assert.equal(game.readiness, 0);
  assert.ok(game.learning.discovered.length);
});
test("failed review adds one warning, even with two misfire answers", () => {
  let game = session(createCareer("review"), [2]);
  game = session(game, [2, 2, 2]);
  game = session(game, [2]);
  game = session(game, [0, 0]);
  assert.equal(game.phase, "office");
  assert.equal(game.attempt, 2);
  assert.equal(game.warnings, 1);
  game = session(game, [0]);
  assert.equal(game.phase, "fired");
});
test("stale, invalid and repeated actions cannot change or double-grade state", () => {
  const game = start(createCareer("repeat"));
  const original = structuredClone(game);
  const q = currentQuestion(game)!;
  const action = {
    type: "reply" as const,
    careerId: game.id,
    expectedRevision: game.revision,
    sessionId: game.active!.id,
    questionId: q.id,
    choiceId: q.choices[0].id,
  };
  const result = reduceCareer(game, action);
  assert.equal(result.ok, true);
  assert.deepEqual(game, original);
  if (result.ok) {
    const duplicate = reduceCareer(result.state, action);
    assert.deepEqual(duplicate, { ok: false, error: "STALE_REVISION" });
  }
  assert.equal(
    reduceCareer(game, { ...action, choiceId: "missing" }).ok,
    false,
  );
  assert.equal(
    reduceCareer(game, { ...action, questionId: "missing" }).ok,
    false,
  );
  assert.equal(
    reduceCareer(game, { ...action, sessionId: "missing" }).ok,
    false,
  );
});
test("all 27 inbox grade vectors follow the explicit scoring table", () => {
  const expected: Grade[] = [0, 0, 0, 1, 1, 2, 2];
  let count = 0;
  for (const a of [0, 1, 2] as Grade[])
    for (const b of [0, 1, 2] as Grade[])
      for (const c of [0, 1, 2] as Grade[]) {
        assert.equal(normalizeInbox([a, b, c]), expected[a + b + c]);
        count++;
      }
  assert.equal(count, 27);
});
test("stable shuffling preserves all choice IDs and isn't always grade-descending", () => {
  const q = ORDINARY[0];
  assert.deepEqual(orderedChoices(q, "same"), orderedChoices(q, "same"));
  assert.deepEqual(
    orderedChoices(q, "same")
      .map((c) => c.id)
      .sort(),
    q.choices.map((c) => c.id).sort(),
  );
  assert.ok(
    Array.from(
      { length: 20 },
      (_, i) => orderedChoices(q, `${i}`)[0].grade,
    ).some((g) => g !== 2),
  );
});
test("offers avoid seen ordinary encounters when unseen content exists", () => {
  let game = createCareer("offers");
  const first = offers(game).map((q) => q.id);
  game = session(game, [2]);
  game = session(game, [2, 2, 2]);
  assert.ok(offers(game).every((q) => q.id !== first[0]));
});
test("every reachable first-attempt grade branch produces a valid durable state", () => {
  const stack = [createCareer("exhaustive")];
  let checked = 0;
  while (stack.length) {
    const game = stack.pop()!;
    assert.ok(validGame(game), JSON.stringify(game));
    checked++;
    if (game.attempt > 1 || game.phase === "promoted" || game.phase === "fired")
      continue;
    if (game.phase === "office") stack.push(start(game));
    else if (game.phase === "feedback") stack.push(advance(game));
    else
      for (const grade of [0, 1, 2] as Grade[]) stack.push(reply(game, grade));
  }
  assert.ok(checked > 1000);
});

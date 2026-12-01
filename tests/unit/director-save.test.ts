import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  readSave,
  writeSave,
  DEFAULT_SETTINGS,
} from "../../src/persistence/save.ts";
import { createCareer } from "../../src/core/career.ts";
import { act, reply, advance } from "./helpers.ts";

test("published v5 career snapshots migrate read-only through all seven ranks, pending questions and feedback", () => {
  const fixture = JSON.parse(
    readFileSync(
      new URL("../fixtures/published-career-v5.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(
    fixture.sourceCommit,
    "f9743ef701d6813eb1c318879fe692716c76360a",
  );
  assert.ok(fixture.saves.length > 100);
  for (const save of fixture.saves) {
    const raw = JSON.stringify(save);
    let writes = 0;
    const storage = {
      getItem: () => raw,
      setItem: () => {
        writes++;
      },
      removeItem: () => {
        writes++;
      },
    };
    const result = readSave(storage);
    assert.equal(result.kind, "ok", `${save.game.rank}/${save.game.phase}`);
    assert.equal(writes, 0);
    if (result.kind !== "ok") continue;
    const g = result.save.game!;
    assert.equal(result.save.schemaVersion, 9);
    assert.deepEqual(
      g.active,
      save.game.active ? { ...save.game.active, encounter: null } : null,
    );
    assert.deepEqual(
      {
        ...g,
        active: save.game.active,
        team: undefined,
        board: undefined,
        director: undefined,
        learning: save.game.learning,
      },
      { ...save.game, team: undefined, board: undefined, director: undefined },
    );
    assert.deepEqual(g.learning, {
      ...save.game.learning,
      clock: 0,
      phrases: [],
      recent: [],
    });
    if (g.phase === "question") {
      const graded = reply(g, 2);
      assert.equal(graded.learning.clock, 1);
      assert.equal(advance(graded).learning.clock, 1);
    }
  }
});
test("v5 score corruption is rejected before memory defaults; reads never repair result fields", () => {
  const fixture = JSON.parse(
    readFileSync(
      new URL("../fixtures/published-career-v5.json", import.meta.url),
      "utf8",
    ),
  );
  const save = fixture.saves.find(
    (s: { game: { phase: string } }) => s.game.phase === "feedback",
  );
  save.game.outcomeGrade = save.game.outcomeGrade === 2 ? 0 : 2;
  const raw = JSON.stringify(save);
  assert.equal(
    readSave({
      getItem: () => raw,
      setItem: () => {
        throw Error("must not write");
      },
      removeItem: () => {},
    }).kind,
    "invalid",
  );
});
test("new careers retain phrase learning but reset director critique, traces and AI mode", () => {
  let g = createCareer("first");
  g = act(g, { type: "start", questionId: offers(g)[0].id });
  g = reply(g, 0);
  const fresh = createCareer("fresh", g.learning);
  assert.deepEqual(fresh.learning, g.learning);
  assert.equal(fresh.director.mode, "authored");
  assert.equal(fresh.director.requests, 0);
  const s = {
    raw: "",
    getItem() {
      return this.raw;
    },
    setItem(_k: string, v: string) {
      this.raw = v;
    },
    removeItem() {},
  };
  assert.ok(writeSave(s, fresh, DEFAULT_SETTINGS));
});
import { offers } from "../../src/core/career.ts";

test("corrupt or duplicated recent callback evidence cannot enter a restored game", () => {
  let g = createCareer("recent-corrupt");
  g = act(g, { type: "start", questionId: offers(g)[0].id });
  g = reply(g, 2);
  const s = {
    raw: "",
    getItem() {
      return this.raw;
    },
    setItem(_k: string, v: string) {
      this.raw = v;
    },
    removeItem() {},
  };
  assert.ok(writeSave(s, g, DEFAULT_SETTINGS));
  const original = s.raw;
  for (const change of ["npc", "duplicate", "clock"]) {
    const value = JSON.parse(original);
    if (change === "npc")
      value.game.learning.recent[0].npc =
        value.game.learning.recent[0].npc === "dev" ? "jo" : "dev";
    else if (change === "duplicate")
      value.game.learning.recent.push(value.game.learning.recent[0]);
    else value.game.learning.clock = 0;
    s.raw = JSON.stringify(value);
    assert.equal(readSave(s).kind, "invalid");
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMOS } from "../../src/content/demos.ts";
import { createDemo } from "../../src/core/demo.ts";
import {
  validGame,
  writeSave,
  DEFAULT_SETTINGS,
  readSave,
} from "../../src/persistence/save.ts";
import { currentQuestion } from "../../src/core/career.ts";

test("every feature demo starts a valid real activity with no fake live work or learned habits", () => {
  for (const d of DEMOS) {
    const game = createDemo(d.id, "demo-" + d.id);
    assert.equal(validGame(game), true, d.id);
    assert.equal(game.team.lessons.length, 0);
    assert.equal(game.director.traces.length, 0);
    if (d.id === "inbox" || d.id === "meeting" || d.id === "review")
      assert.equal(game.active?.kind, d.id);
    if (d.id === "priority-board") assert.equal(game.phase, "planning");
    if (d.id === "phrasebook")
      assert.equal(game.learning.discovered.length, 32);
    if (d.id === "ai-situations") assert.equal(game.director.mode, "ai");
    if (d.id === "conversation")
      assert.match(currentQuestion(game)!.id, /^extra_/);
    let raw = "";
    const storage = {
      getItem: () => raw,
      setItem: (_: string, v: string) => {
        raw = v;
      },
      removeItem: () => {},
    };
    assert.equal(writeSave(storage, game, DEFAULT_SETTINGS), true, d.id);
    assert.equal(readSave(storage).kind, "ok", d.id);
  }
});

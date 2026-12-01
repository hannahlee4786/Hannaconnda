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

test("every demo is valid; only the recorded experienced demo restores learned habits", () => {
  for (const d of DEMOS) {
    const game = createDemo(d.id, "demo-" + d.id);
    assert.equal(validGame(game), true, d.id);
    assert.equal(
      game.team.lessons.length,
      d.id === "experienced-intern" ? 1 : 0,
    );
    if (d.id === "experienced-intern") {
      assert.equal(game.rank, 5);
      assert.equal(game.team.finished, 3);
      assert.deepEqual(game.team.lessons, ["verify"]);
      assert.deepEqual(
        game.team.history.map((h) => [h.source, h.score, h.total, h.version]),
        [
          ["live", 10, 12, 0],
          ["live", 12, 12, 1],
          ["live", 11, 12, 1],
        ],
      );
      assert.equal(game.team.evaluations[0].accepted, true);
      assert.equal(game.team.evaluations[0].source, "live");
      assert.equal(
        game.team.memories[0].evaluationId,
        game.team.evaluations[0].id,
      );
      const other = createDemo(d.id, "another-viewer");
      other.team.lessons.length = 0;
      assert.deepEqual(game.team.lessons, ["verify"]);
    }
    assert.equal(game.director.traces.length, 0);
    if (d.id === "inbox" || d.id === "meeting" || d.id === "review")
      assert.equal(game.active?.kind, d.id);
    if (d.id === "priority-board") assert.equal(game.phase, "planning");
    if (d.id === "phrasebook")
      assert.equal(game.learning.discovered.length, 38);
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

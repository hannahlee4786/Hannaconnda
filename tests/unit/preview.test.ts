import { test } from "node:test";
import assert from "node:assert/strict";
import { createPreview } from "../../src/core/preview.ts";
import { GameSchema } from "../../src/contracts/first-promotion.ts";
import { validGame } from "../../src/persistence/save.ts";
test("each test level starts a fresh valid career and CEO is terminal", () => {
  for (let rank = 1; rank <= 8; rank++) {
    const g = createPreview(rank, `test-${rank}`);
    assert.ok(GameSchema.safeParse(g).success);
    assert.ok(validGame(g));
    assert.equal(g.rank, rank);
    assert.equal(g.attempt, 1);
    assert.equal(g.completed, 0);
    assert.equal(g.readiness, 0);
    assert.equal(g.phase, rank === 8 ? "promoted" : "office");
    assert.equal(g.world.reviewRank, rank);
  }
  for (const rank of [0, 9, 1.5, NaN])
    assert.throws(() => createPreview(rank, "invalid"));
});

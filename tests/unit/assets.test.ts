import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
async function sprite(path: string) {
  const { data, info } = await sharp(path)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const colors = new Set<string>();
  for (let i = 0; i < data.length; i += 4) {
    assert.ok(data[i + 3] === 0 || data[i + 3] === 255);
    if (data[i + 3]) colors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
  }
  return { width: info.width, height: info.height, colors: colors.size };
}
test("game sprites use coarse native grids and at most 16 visible colors", async () => {
  const idle = await sprite("public/art/office-cast-idle-game.png");
  assert.equal(idle.width, 150);
  assert.equal(idle.height, 50);
  assert.ok(idle.colors > 0 && idle.colors <= 16);
  const actions = await sprite("public/art/office-cast-actions-game.png");
  assert.equal(actions.width, 160);
  assert.equal(actions.height, 250);
  assert.ok(actions.colors > 0 && actions.colors <= 16);
  assert.equal(actions.width / 4, 40);
  assert.equal(actions.height / 5, 50);
});
test("the original approved idle master remains unchanged", () => {
  assert.equal(
    createHash("sha256")
      .update(readFileSync("public/art/office-cast-approved.png"))
      .digest("hex"),
    "34b8a832985d3b58181092410be10463dfa072dccba90a68d132389b9b3f933e",
  );
});

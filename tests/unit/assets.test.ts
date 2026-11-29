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

test("Jules has four directions and distinct grounded stride frames", async () => {
  const s = await sprite("public/art/jules-directions-game.png");
  assert.deepEqual([s.width, s.height], [160, 150]);
  assert.ok(s.colors <= 16);
  for (let direction = 0; direction < 4; direction++) {
    const frames = [];
    for (let row = 0; row < 3; row++) {
      const { data } = await sharp("public/art/jules-directions-game.png")
        .extract({ left: direction * 40, top: row * 50, width: 40, height: 50 })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      let bottom = -1;
      for (let y = 0; y < 50; y++)
        for (let x = 0; x < 40; x++) if (data[(y * 40 + x) * 4 + 3]) bottom = y;
      assert.equal(bottom, 47);
      frames.push(data);
    }
    assert.notDeepEqual(frames[1], frames[2]);
  }
});

test("coworker direction atlas shares the cast's native grid and hard palette", async () => {
  const s = await sprite("public/art/coworker-directions-game.png");
  assert.deepEqual([s.width, s.height], [160, 200]);
  assert.ok(s.colors <= 16);
});

test("full-body coworker strides change upper-body arm poses and keep every foot anchored", async () => {
  const s = await sprite("public/art/coworker-walk-game.png");
  assert.deepEqual([s.width, s.height], [160, 600]);
  assert.ok(s.colors <= 16);
  for (let person = 0; person < 4; person++)
    for (let dir = 0; dir < 4; dir++) {
      const arms = [];
      for (let pose = 0; pose < 3; pose++) {
        const { data } = await sharp("public/art/coworker-walk-game.png")
          .extract({
            left: dir * 40,
            top: (person * 3 + pose) * 50,
            width: 40,
            height: 50,
          })
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        let bottom = -1;
        for (let y = 0; y < 50; y++)
          for (let x = 0; x < 40; x++)
            if (data[(y * 40 + x) * 4 + 3]) bottom = y;
        assert.equal(bottom, 47);
        if (pose > 0) arms.push(data.subarray(22 * 40 * 4, 37 * 40 * 4));
      }
      assert.notDeepEqual(
        arms[0],
        arms[1],
        `arm poses must change: person ${person}, direction ${dir}`,
      );
    }
});

test("watering frames preserve body scale, binary alpha and the shared foot anchor", async () => {
  const s = await sprite("public/art/jules-watering-game.png");
  assert.deepEqual([s.width, s.height], [192, 80]);
  assert.ok(s.colors <= 16);
  for (let col = 0; col < 3; col++) {
    const { data } = await sharp("public/art/jules-watering-game.png")
      .extract({ left: col * 64, top: 0, width: 64, height: 80 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let bottom = 0;
    for (let y = 0; y < 80; y++)
      for (let x = 0; x < 64; x++) if (data[(y * 64 + x) * 4 + 3]) bottom = y;
    assert.equal(bottom, 76);
  }
});

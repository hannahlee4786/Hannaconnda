import { test } from "node:test";
import assert from "node:assert/strict";
import {
  OFFICES,
  officeForGame,
  officeForRank,
} from "../../src/content/offices.ts";
import { createCareer } from "../../src/core/career.ts";
import { act, session, start, reply, advance } from "./helpers.ts";
import type { Grade } from "../../src/content/catalog.ts";

test("office ladder has a distinct identity per rank and a safe Junior fallback", () => {
  assert.equal(OFFICES.length, 8);
  assert.equal(new Set(OFFICES.map((o) => o.image)).size, 8);
  for (let rank = 1; rank <= 8; rank++)
    assert.equal(officeForRank(rank).rank, rank);
  assert.equal(officeForRank(0), OFFICES[0]);
  assert.equal(officeForRank(99), OFFICES[0]);
});
test("office changes after promotion feedback, survives continuation and returns on demotion without scoring", () => {
  let g = createCareer("office-ranks");
  assert.equal(officeForGame(g).rank, 1);
  for (const grades of [[2], [2, 2, 2], [2]] as Grade[][])
    g = session(g, grades);
  g = start(g);
  g = advance(reply(g, 2));
  g = reply(g, 2);
  assert.equal(g.rank, 2);
  assert.equal(officeForGame(g).rank, 1);
  g = advance(g);
  assert.equal(officeForGame(g).rank, 2);
  g = act(g, { type: "enter-engineer" });
  assert.equal(officeForGame(g).rank, 2);
  g = session(g, [0]);
  g = start(g);
  g = advance(reply(g, 0));
  g = advance(reply(g, 0));
  g = reply(g, 0);
  assert.equal(g.rank, 1);
  assert.equal(officeForGame(g).rank, 2);
  const totals = structuredClone(g.totals),
    world = structuredClone(g.world);
  g = advance(g);
  assert.equal(officeForGame(g).rank, 1);
  assert.deepEqual(g.totals, totals);
  assert.deepEqual(g.world, world);
  g = { ...g, phase: "promoted", rank: 3 };
  assert.equal(officeForGame(g).rank, 3);
});

test("every rank background exists and the approved Junior image stays unchanged", async () => {
  const { readFileSync } = await import("node:fs");
  const { createHash } = await import("node:crypto");
  const { default: sharp } = await import("sharp");
  const hashes = new Set<string>();
  for (const office of OFFICES) {
    const bytes = readFileSync(`public${office.image}`);
    const meta = await sharp(bytes).metadata();
    assert.ok(meta.width && meta.height);
    assert.ok(Math.abs(meta.width / meta.height - 16 / 9) < 0.01, office.image);
    hashes.add(createHash("sha256").update(bytes).digest("hex"));
  }
  assert.equal(hashes.size, 8);
  assert.equal(
    createHash("sha256")
      .update(readFileSync("public/art/office-room-refined.png"))
      .digest("hex"),
    "3cc55b972c413437a084d0547e23e0861716ee9f73af08355c5d83040534a71f",
  );
});

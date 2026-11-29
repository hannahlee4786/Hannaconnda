import { publishedGame } from "./helpers.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  walkable,
  legacyWalkable,
  step,
  tickActors,
  DOOR,
  reconcileWorld,
} from "../../src/core/world.ts";
import { createPreview } from "../../src/core/preview.ts";
import {
  readSave,
  DEFAULT_SETTINGS,
  validGame,
} from "../../src/persistence/save.ts";
const formerlyOpen = [
  { x: 248, y: 112 },
  { x: 160, y: 112 },
  { x: 280, y: 88 },
  { x: 96, y: 140 },
  { x: 108, y: 92 },
];
test("wider desk, sideboard, lounge and shelf edges block feet that formerly crossed the art", () => {
  for (const p of formerlyOpen) {
    assert.ok(legacyWalkable(p), JSON.stringify(p));
    assert.equal(walkable(p), false, JSON.stringify(p));
  }
  const g = createPreview(7, "desk-edge");
  g.world = { ...g.world, x: 264, y: 112, cast: [] };
  assert.equal(step(g.world, "left").x, 264);
  // Plant stance, desk interaction and both door approaches remain usable.
  for (const p of [
    { x: 152, y: 96 },
    { x: 184, y: 132 },
    DOOR,
    { x: 296, y: 104 },
  ])
    assert.ok(walkable(p), JSON.stringify(p));
});
test("a VP NPC arrival routes around the full right furniture edges", () => {
  let g = createPreview(7, "vp-route");
  g.world.cast = [
    { person: "mara", ...DOOR, state: "arriving", facing: "down" },
  ];
  const path = [];
  for (let i = 0; i < 500 && g.world.cast[0].state !== "present"; i++) {
    g = { ...g, world: tickActors(g) };
    const a = g.world.cast[0];
    path.push({ x: a.x, y: a.y });
    assert.ok(walkable(a, [g.world]));
    assert.ok(walkable(g.world, g.world.cast));
  }
  assert.equal(g.world.cast[0].state, "present");
  assert.ok(path.length > 10);
  assert.ok(path.every((p) => !(p.x >= 156 && p.x <= 260 && p.y <= 128)));
});
test("saved feet inside newly widened furniture relocate read-only without changing the career", () => {
  const g = createPreview(7, "old-edge-save");
  g.world = {
    ...g.world,
    x: 248,
    y: 112,
    cast: [
      { person: "mara", ...DOOR, x: 280, state: "arriving", facing: "down" },
    ],
  };
  assert.equal(validGame(g), false);
  assert.equal(validGame(g, true), true);
  const raw = JSON.stringify({
    schemaVersion: 5,
    contentVersion: g.contentVersion,
    savedAt: "2026-11-29T18:00:00.000Z",
    settings: DEFAULT_SETTINGS,
    game: publishedGame(g),
  });
  let writes = 0;
  const result = readSave({
    getItem: () => raw,
    setItem: () => {
      writes++;
    },
    removeItem: () => {
      writes++;
    },
  });
  assert.equal(result.kind, "ok");
  assert.equal(writes, 0);
  if (result.kind !== "ok") return;
  const corrected = result.save.game!;
  assert.ok(validGame(corrected));
  assert.deepEqual({ ...corrected, world: g.world }, g);
  assert.notDeepEqual(corrected.world, g.world);
  assert.equal(reconcileWorld(corrected.world), corrected.world);
  const corrupt = { ...JSON.parse(raw), game: { ...g, readiness: 14 } };
  assert.equal(
    readSave({
      getItem: () => JSON.stringify(corrupt),
      setItem: () => {
        writes++;
      },
      removeItem: () => {},
    }).kind,
    "invalid",
  );
  assert.equal(writes, 0);
});

test("all working ranks keep the plant, room lanes and NPC arrivals reachable with the shared furniture bounds", async () => {
  const { desiredPerson } = await import("../../src/core/world.ts");
  for (let rank = 1; rank <= 7; rank++)
    for (const point of [
      { x: 144, y: 152 },
      { x: 152, y: 96 },
      { x: 296, y: 140 },
      { x: 104, y: 104 },
    ]) {
      let g = createPreview(rank, `all-furniture-${rank}`);
      g.world = { ...g.world, ...point, cast: [] };
      const person = desiredPerson(g)!;
      g.world.cast = [{ person, ...DOOR, state: "arriving", facing: "down" }];
      for (let i = 0; i < 500 && g.world.cast[0].state !== "present"; i++) {
        g = { ...g, world: tickActors(g) };
        assert.ok(validGame(g), `${rank} ${JSON.stringify(point)}`);
      }
      assert.equal(
        g.world.cast[0].state,
        "present",
        `${rank} ${JSON.stringify(point)}`,
      );
    }
  const ending = createPreview(8, "ceo-geometry");
  assert.ok(validGame(ending));
  assert.ok(walkable(ending.world, ending.world.cast));
});

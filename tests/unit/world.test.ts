import { publishedGame } from "./helpers.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCareer } from "../../src/core/career.ts";
import {
  INITIAL_WORLD,
  NPC_IDS,
  approach,
  arrivalPoint,
  tickActors,
  desiredPerson,
  present,
  type World,
  LOCATIONS,
  interactions,
  near,
  reviewDue,
  route,
  step,
  walkable,
  face,
} from "../../src/core/world.ts";
import { advance, reply, start } from "./helpers.ts";
import {
  DEFAULT_SETTINGS,
  readSave,
  SAVE_KEY,
  writeSave,
} from "../../src/persistence/save.ts";

test("foot collision blocks desks and room edges while preserving facing", () => {
  for (const facing of ["left", "right", "up", "down"] as const) {
    let w = { ...INITIAL_WORLD };
    for (let i = 0; i < 200; i++) {
      w = step(w, facing);
      assert.ok(walkable(w));
    }
    assert.equal(w.facing, facing);
  }
  const w = { ...INITIAL_WORLD, x: 96, y: 140 };
  assert.equal(step(w, "left").x, 96);
  assert.equal(step(w, "left").facing, "left");
  assert.equal(step({ ...w, x: 168, y: 112 }, "right").x, 168);
});
test("click routes reach every interaction around furniture with only legal adjacent steps", () => {
  for (const goal of Object.values(LOCATIONS)) {
    const path = route(INITIAL_WORLD, goal);
    assert.ok(path.length > 0);
    let prev = { x: INITIAL_WORLD.x, y: INITIAL_WORLD.y };
    for (const p of path) {
      assert.ok(walkable(p));
      assert.equal(Math.abs(prev.x - p.x) + Math.abs(prev.y - p.y), 4);
      prev = p;
    }
    assert.ok(near(prev, goal));
  }
  const deskRoute = route(INITIAL_WORLD, { x: 55, y: 140 });
  assert.ok(deskRoute.every((p) => walkable(p)));
  assert.equal(face(INITIAL_WORLD, { x: 144, y: 96 }), "up");
});
test("NPC routes expose only current eligible offers; review waits for safe office and is delivered once", () => {
  let g = createCareer("schedule");
  assert.ok(interactions(g).every((t) => t.id.startsWith("npc:")));
  for (let activity = 0; activity < 3; activity++) {
    g = start(g);
    assert.equal(interactions(g).length, 0);
    while (g.phase !== "office") {
      g = g.phase === "question" ? reply(g, 2) : advance(g);
    }
  }
  for (
    let i = 0;
    i < 400 &&
    (!present(g, "mara") || g.world.cast.some((a) => a.state !== "present"));
    i++
  )
    g = { ...g, world: tickActors(g) };
  assert.equal(g.world.review, "queued");
  assert.equal(reviewDue(g, false), false);
  assert.equal(reviewDue(g, true), true);
  assert.equal(reviewDue({ ...g, phase: "feedback" }, true), false);
  g = start(g);
  assert.equal(g.world.review, "delivered");
  assert.equal(reviewDue(g, true), false);
  const world = structuredClone(g.world);
  g = reply(g, 2);
  g = advance(g);
  g = reply(g, 2);
  g = advance(g);
  assert.deepEqual(g.world.cast, world.cast);
  assert.equal(g.world.reviewRank, 2);
  assert.equal(g.world.review, "waiting");
  assert.equal(g.rank, 2);
});
test("v1 saves migrate without storage writes or career changes; v3 retains plant, position and scheduler", () => {
  let raw = "";
  let writes = 0;
  const storage = {
    getItem: () => raw,
    setItem: (_k: string, v: string) => {
      raw = v;
      writes++;
    },
    removeItem: () => {},
  };
  const g = createCareer("legacy");
  assert.equal(writeSave(storage, g, DEFAULT_SETTINGS), true);
  const legacy = JSON.parse(raw);
  legacy.game = publishedGame(g);
  legacy.schemaVersion = 1;
  legacy.contentVersion = "first-promotion-1";
  legacy.game.contentVersion = "first-promotion-1";
  delete legacy.game.world;
  raw = JSON.stringify(legacy);
  const before = raw;
  const n = writes;
  const result = readSave(storage);
  assert.equal(result.kind, "ok");
  assert.equal(raw, before);
  assert.equal(writes, n);
  if (result.kind !== "ok") return;
  assert.deepEqual(result.save.game, g);
  g.world = { ...g.world, x: 144, y: 96, facing: "up", watered: true };
  assert.ok(writeSave(storage, g, DEFAULT_SETTINGS));
  const restored = readSave(storage);
  assert.equal(restored.kind, "ok");
  if (restored.kind === "ok") assert.deepEqual(restored.save.game, g);
  const invalid = JSON.parse(raw);
  invalid.game.world.x = 40;
  invalid.game.world.y = 140;
  raw = JSON.stringify(invalid);
  assert.equal(readSave(storage).kind, "invalid");
  assert.ok(SAVE_KEY);
});

test("coworker footprints block keys and click routes, with legal conversation stops", () => {
  for (const id of NPC_IDS) {
    const npc = LOCATIONS[id];
    assert.equal(walkable(npc, [npc]), false);
    const stop = approach(id);
    assert.ok(walkable(stop));
    assert.ok(near(stop, npc));
    let world: World = {
      ...INITIAL_WORLD,
      ...stop,
      cast: [
        {
          person: id,
          ...npc,
          facing: "down" as const,
          state: "present" as const,
        },
      ],
    };
    for (let i = 0; i < 20; i++) {
      world = step(world, face(world, npc));
      assert.ok(walkable(world));
      assert.ok(
        Math.abs(world.x - npc.x) >= 24 || Math.abs(world.y - npc.y) >= 16,
      );
    }
    const path = route(INITIAL_WORLD, npc);
    assert.ok(path.length > 0);
    assert.ok(path.every((p) => walkable(p)));
  }
});

test("chapter flow sends coworkers through the door, saves arrivals, and never crosses the player", () => {
  let g = createCareer("office-flow");
  assert.equal(g.world.cast.length, 1);
  const original = g.world.cast[0].person;
  g = advance(reply(start(g), 2));
  assert.equal(desiredPerson(g), null);
  let sawDeparture = false,
    sawArrival = false;
  for (let i = 0; i < 400; i++) {
    const world = tickActors(g);
    g = { ...g, world };
    assert.ok(world.cast.length <= 1);
    assert.ok(walkable(world, world.cast));
    for (const actor of world.cast) {
      assert.ok(walkable(actor, [world]));
      sawDeparture ||= actor.state === "leaving";
      sawArrival ||= actor.state === "arriving";
    }
    if (!g.world.cast.length) break;
  }
  assert.equal(g.world.cast.length, 0);
  assert.ok(sawDeparture);
  assert.ok(original);
  assert.equal(sawArrival, false);
  g = start(g);
  for (let i = 0; i < 3; i++) g = advance(reply(g, 2));
  for (
    let i = 0;
    i < 400 && !g.world.cast.some((a) => a.state === "present");
    i++
  ) {
    g = { ...g, world: tickActors(g) };
    sawArrival ||= g.world.cast.some((a) => a.state === "arriving");
    assert.ok(walkable(g.world, g.world.cast));
  }
  assert.ok(sawArrival);
  assert.ok(g.world.cast.some((a) => a.state === "present"));
  const active = start(g);
  assert.deepEqual(tickActors(active), active.world);
});

test("a retry reopens arrival and retargets incoming coworkers when Jules moves", () => {
  let g = createCareer("moving-retry");
  g = advance(reply(start(g), 1));
  g = start(g);
  for (let i = 0; i < 3; i++) g = advance(reply(g, 1));
  g = reply(start(g), 1);
  g = { ...g, world: { ...g.world, x: 240, y: 164 } };
  g = advance(g);
  assert.equal(g.attempt, 2);
  assert.ok(g.world.cast.every((a) => a.state === "arriving"));
  // Let the new coworker enter, then move Jules away from the earlier position.
  for (let i = 0; i < 100; i++) {
    g = { ...g, world: tickActors(g) };
    if (g.world.cast.some((a) => a.state === "arriving" && a.x < 292)) break;
  }
  g = { ...g, world: { ...g.world, x: 112, y: 104 } };
  for (
    let i = 0;
    i < 400 && !g.world.cast.some((a) => a.state === "present");
    i++
  ) {
    g = { ...g, world: tickActors(g) };
    assert.ok(walkable(g.world, g.world.cast));
    for (const actor of g.world.cast) assert.ok(walkable(actor, [g.world]));
  }
  const actor = g.world.cast.find((a) => a.state === "present")!;
  assert.ok(actor);
  assert.ok(near(actor, g.world));
  assert.ok(!near(actor, { x: 240, y: 164 }));
  const target = interactions(g).find((t) => t.person === actor.person)!;
  assert.deepEqual(target.point, actor);
  const settled = structuredClone(g.world.cast);
  g = { ...g, world: { ...g.world, x: 144, y: 164 } };
  assert.deepEqual(tickActors(g).cast, settled);
});

test("arrival spacing prefers a clear side and can fall back around furniture", () => {
  for (const player of [
    { x: 144, y: 152 },
    { x: 112, y: 104 },
    { x: 152, y: 96 },
    { x: 16, y: 100 },
    { x: 304, y: 164 },
  ]) {
    const target = arrivalPoint({ x: 296, y: 88 }, player)!;
    assert.ok(target);
    assert.ok(near(target, player));
    assert.ok(walkable(target, [player]));
    const sides = [
      { x: player.x - 24, y: player.y },
      { x: player.x + 24, y: player.y },
    ];
    if (sides.some((p) => walkable(p, [player])))
      assert.equal(Math.abs(target.x - player.x), 24);
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCareer } from "../../src/core/career.ts";
import { CONTENT_VERSION } from "../../src/content/junior.ts";
import {
  DEFAULT_SETTINGS,
  readSave,
  SAVE_KEY,
  writeSave,
  type SaveStorage,
} from "../../src/persistence/save.ts";
import { advance, reply, start } from "./helpers.ts";
function storage(): SaveStorage {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => {
      m.set(k, v);
    },
    removeItem: (k) => {
      m.delete(k);
    },
  };
}
test("roundtrip every pending and feedback state without regrading", () => {
  const s = storage();
  let game = createCareer("restore");
  for (let i = 0; i < 30; i++) {
    assert.equal(writeSave(s, game, DEFAULT_SETTINGS), true);
    const read = readSave(s);
    assert.equal(read.kind, "ok");
    if (read.kind === "ok") assert.deepEqual(read.save.game, game);
    if (game.phase === "promoted") break;
    game =
      game.phase === "office"
        ? start(game)
        : game.phase === "question"
          ? reply(game, 2)
          : advance(game);
  }
  assert.equal(game.phase, "promoted");
});
test("missing, corrupt, oversized and future saves never overwrite their input", () => {
  const s = storage();
  assert.equal(readSave(s).kind, "missing");
  for (const [raw, kind] of [
    ["{oops", "invalid"],
    ["x".repeat(64001), "invalid"],
    [
      JSON.stringify({ schemaVersion: 99, contentVersion: CONTENT_VERSION }),
      "unsupported",
    ],
  ] as const) {
    s.setItem(SAVE_KEY, raw);
    assert.equal(readSave(s).kind, kind);
    assert.equal(s.getItem(SAVE_KEY), raw);
  }
});
test("reject structurally valid but impossible active sessions", () => {
  const s = storage();
  let game = start(createCareer("invalid"));
  game = reply(game, 2);
  assert.equal(writeSave(s, game, DEFAULT_SETTINGS), true);
  const value = JSON.parse(s.getItem(SAVE_KEY)!);
  value.game.active.step = 2;
  s.setItem(SAVE_KEY, JSON.stringify(value));
  assert.equal(readSave(s).kind, "invalid");
});
test("storage denial and quota failures are explicit recoverable results", () => {
  const s = {
    getItem() {
      throw Error("denied");
    },
    setItem() {
      throw Error("quota");
    },
    removeItem() {
      throw Error("denied");
    },
  };
  assert.equal(readSave(s).kind, "unavailable");
  assert.equal(writeSave(s, createCareer("quota"), DEFAULT_SETTINGS), false);
});

test("settings can persist before a career exists", () => {
  const s = storage();
  assert.equal(
    writeSave(s, null, { readable: true, reducedMotion: true }),
    true,
  );
  const result = readSave(s);
  assert.equal(result.kind, "ok");
  if (result.kind === "ok") {
    assert.equal(result.save.game, null);
    assert.equal(result.save.settings.readable, true);
  }
});

test("malformed migration inputs stay invalid rather than becoming temporary sessions", () => {
  const s = storage();
  for (const game of [false, 0, "bad", [], {}, { world: null }]) {
    s.setItem(
      SAVE_KEY,
      JSON.stringify({
        schemaVersion: 2,
        contentVersion: CONTENT_VERSION,
        savedAt: new Date().toISOString(),
        game,
        settings: DEFAULT_SETTINGS,
      }),
    );
    const before = s.getItem(SAVE_KEY);
    assert.equal(readSave(s).kind, "invalid");
    assert.equal(s.getItem(SAVE_KEY), before);
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
test("newer cached payloads remain counted without blocking new reservations or being served by this version", async () => {
  const { mkdtemp, writeFile, readFile, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { randomUUID } = await import("node:crypto");
  const { reserve } = await import("../../src/server/budget.ts");
  const dir = await mkdtemp(join(tmpdir(), "crew-ledger-"));
  const oldId = randomUUID(),
    now = Date.now();
  const oldEntry = {
    hash: "newer-app",
    reservedAt: now,
    result: { type: "team", futureVersion: 99 },
  };
  const config = {
    provider: "groq" as const,
    billingMode: "free" as const,
    stateDir: dir,
    key: "unit-fixture",
    model: "unit-fixture",
    maxUSD: 0,
    reservationUSD: 0,
    maxTransactions: 2,
    maxDailyRequests: 8,
  };
  try {
    await writeFile(
      join(dir, "ledger.json"),
      JSON.stringify({
        reservedUSD: 0,
        blockedUntil: 0,
        entries: { [oldId]: oldEntry },
      }),
    );
    assert.equal(
      (await reserve(config, oldId, "newer-app", now)).kind,
      "denied",
    );
    assert.equal(
      (await reserve(config, randomUUID(), "new-request", now)).kind,
      "reserved",
    );
    assert.equal(
      (await reserve(config, randomUUID(), "over-limit", now)).kind,
      "denied",
    );
    const ledger = JSON.parse(await readFile(join(dir, "ledger.json"), "utf8"));
    assert.deepEqual(ledger.entries[oldId], oldEntry);
    assert.equal(Object.keys(ledger.entries).length, 2);
    assert.equal(ledger.reservedUSD, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

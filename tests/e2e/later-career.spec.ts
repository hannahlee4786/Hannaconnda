import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { QUESTION_BY_ID } from "../../src/content/catalog";
import { rankInfo } from "../../src/content/ranks";
import {
  createCareer,
  offers,
  currentQuestion,
  reduceCareer,
  rankRules,
  nextKind,
  type ActionPayload,
} from "../../src/core/career";
import { initialCast } from "../../src/core/world";
import { writeSave, DEFAULT_SETTINGS } from "../../src/persistence/save";
import type { GameState } from "../../src/contracts/first-promotion";
const KEY = "corporate-ladder:first-promotion:v1";
const v4 = JSON.parse(
  readFileSync(
    new URL("../fixtures/published-engineer-v4.json", import.meta.url),
    "utf8",
  ),
);
async function state(page: Page): Promise<GameState> {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).game,
    KEY,
  );
}
async function restore(page: Page, save: unknown) {
  await page.addInitScript(
    ({ key, save }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(save));
    },
    { key: KEY, save },
  );
  await page.goto("/play");
  await expect(page.locator(".id-role")).toBeVisible();
}
async function begin(page: Page) {
  if ((await state(page)).phase === "question") return;
  const kind = nextKind(await state(page));
  if (kind === "meeting")
    await page
      .getByRole("button", { name: "Enter Meeting Rescue", exact: false })
      .click();
  else if (kind === "inbox")
    await page
      .getByRole("button", { name: "Open Inbox Triage", exact: false })
      .click();
  else if (kind === "review")
    await expect
      .poll(async () => (await state(page)).phase, { timeout: 15000 })
      .toBe("question");
  else await page.locator(".encounter-card").first().click({ timeout: 15000 });
  await expect(page.locator(".choices button")).toHaveCount(3);
}
async function choose(page: Page, grade: number, keyboard = false) {
  const g = await state(page),
    q = QUESTION_BY_ID[g.active!.questionIds[g.active!.step]],
    choice = q.choices.find((c) => c.grade === grade)!;
  if (keyboard) {
    const texts = await page.locator(".choices button").allTextContents();
    await page.keyboard.press(
      String(texts.findIndex((t) => t.includes(choice.text)) + 1),
    );
  } else
    await page.getByRole("button", { name: choice.text, exact: true }).click();
  await expect(page.locator(".feedback")).toBeVisible();
}
async function continueReply(page: Page) {
  await page.locator(".feedback").getByRole("button").click();
}
async function activity(page: Page, grade = 2) {
  await begin(page);
  while ((await state(page)).phase === "question") {
    await choose(page, grade);
    await continueReply(page);
  }
}
function action(g: GameState, payload: ActionPayload) {
  const r = reduceCareer(g, {
    ...payload,
    careerId: g.id,
    expectedRevision: g.revision,
  });
  if (!r.ok) throw Error(JSON.stringify(r));
  return r.state;
}
function rankStart(rank: number) {
  let g = createCareer("browser-rank-fixture");
  while (!(g.rank === rank && g.phase === "promoted")) {
    if (g.phase === "promoted") {
      if (g.rank === rank) break;
      g = action(g, { type: "enter-chapter" });
    } else if (g.phase === "office")
      g = action(g, { type: "start", questionId: offers(g)[0]?.id });
    else if (g.phase === "question") {
      const q = currentQuestion(g)!;
      g = action(g, {
        type: "reply",
        sessionId: g.active!.id,
        questionId: q.id,
        choiceId: q.choices.find((c) => c.grade === 2)!.id,
      });
    } else g = action(g, { type: "continue", sessionId: g.active!.id });
  }
  return action(g, { type: "enter-chapter" });
}
function saveFor(g: GameState) {
  g.world.cast = initialCast(g);
  let raw = "";
  if (
    !writeSave(
      {
        getItem: () => raw,
        setItem: (_k, v) => {
          raw = v;
        },
        removeItem: () => {},
      },
      g,
      DEFAULT_SETTINGS,
    )
  )
    throw Error("Invalid test fixture");
  return JSON.parse(raw);
}

test("published Senior ending continues through all later chapters to CEO, with persistent meeting branches and changing offices", async ({
  page,
}, info) => {
  test.setTimeout(240000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await restore(page, v4.saves.at(-1));
  await expect(page.locator(".id-role")).toHaveText("Senior Engineer");
  for (let rank = 3; rank <= 7; rank++) {
    await page
      .getByRole("button", {
        name: `Begin ${rankInfo(rank).title} chapter`,
        exact: false,
      })
      .click();
    const room = page.getByRole("region", { name: "Walkable office" });
    await expect(room).toHaveAttribute("data-office-rank", String(rank));
    await expect(page.locator(".id-role")).toHaveText(rankInfo(rank).title);
    await activity(page);
    if (rank === 7 && info.project.name === "mobile") {
      await page.getByRole("button", { name: "Settings", exact: true }).click();
      await page.getByRole("checkbox", { name: "Readable text" }).check();
      await page.getByRole("checkbox", { name: "Reduce motion" }).check();
      await page.keyboard.press("Escape");
    }
    await begin(page);
    const before = await state(page);
    expect(before.active!.kind).toBe("meeting");
    await expect(page.locator('.world-npc[data-person="dev"]')).toHaveAttribute(
      "data-speaker",
      "true",
    );
    await choose(page, 2, true);
    const first = await state(page);
    expect(first.completed).toBe(1);
    expect(first.readiness).toBe(2);
    await page.reload();
    await expect(page.locator(".feedback")).toBeVisible();
    expect(await state(page)).toEqual(first);
    await continueReply(page);
    await expect(page.locator(".scene-text")).toContainText("You said:");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `docs/verification/images/later-career/rank-${rank}-meeting-${info.project.name}.png`,
      fullPage: true,
    });
    await choose(page, 2);
    await continueReply(page);
    expect((await state(page)).completed).toBe(2);
    expect((await state(page)).readiness).toBe(4);
    for (let i = 2; i < rankRules(rank).outcomes; i++) await activity(page);
    await begin(page);
    const pending = await state(page);
    expect(pending.active!.questionIds).toHaveLength(
      rankRules(rank).reviewQuestions,
    );
    await page.reload();
    await expect(page.locator(".choices button")).toHaveCount(3);
    expect(await state(page)).toEqual(pending);
    for (let i = 0; i < rankRules(rank).reviewQuestions; i++) {
      await choose(page, 2, true);
      await continueReply(page);
    }
    await expect(page.locator(".id-role")).toHaveText(rankInfo(rank + 1).title);
  }
  await expect(
    page.getByRole("heading", { name: "The top floor. Same Jules." }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Walkable office" }),
  ).toHaveAttribute("data-office-rank", "8");
  await expect(
    page.getByRole("button", { name: /Begin .* chapter/ }),
  ).toHaveCount(0);
  await expect(page.locator(".story-panel")).toContainText("Career complete");
  const ending = await state(page);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "The top floor. Same Jules." }),
  ).toBeVisible();
  expect(await state(page)).toEqual(ending);
  await page.screenshot({
    path: `docs/verification/images/later-career/ceo-ending-${info.project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test("a poor Meeting Rescue opening can be repaired; only the aggregate scores and reload keeps the chosen branch", async ({
  page,
}, info) => {
  const g = rankStart(3);
  await restore(page, saveFor(g));
  await activity(page);
  await begin(page);
  const before = await state(page);
  await choose(page, 0);
  const first = await state(page);
  expect(first.warnings).toBe(0);
  expect(first.completed).toBe(before.completed);
  await continueReply(page);
  const branch = await state(page);
  await expect(page.locator(".scene-text")).toContainText(
    "Dev stops before acting",
  );
  await page.reload();
  await expect(page.locator(".choices button")).toHaveCount(3);
  expect(await state(page)).toEqual(branch);
  await choose(page, 2);
  const repaired = await state(page);
  expect(repaired.readiness).toBe(before.readiness + 1);
  expect(repaired.completed).toBe(before.completed + 1);
  expect(repaired.warnings).toBe(0);
  await page.screenshot({
    path: `docs/verification/images/later-career/meeting-repaired-${info.project.name}.png`,
    fullPage: true,
  });
  await continueReply(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.keyboard.press("1");
  expect((await state(page)).revision).toBe(repaired.revision + 1);
  await page.keyboard.press("Escape");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("Director failed review retries locally, then a second warning demotes exactly one rank and restores its office", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await restore(page, saveFor(rankStart(6)));
  for (let i = 0; i < rankRules(6).outcomes; i++) await activity(page);
  await begin(page);
  await expect(page.locator(".scene-caption")).toContainText("1 of 3");
  for (let i = 0; i < 3; i++) {
    await choose(page, 0);
    if (i < 2) expect((await state(page)).warnings).toBe(0);
    else
      await expect(page.locator(".feedback")).toContainText(
        "Passed over for promotion",
      );
    await continueReply(page);
  }
  let g = await state(page);
  expect(g.rank).toBe(6);
  expect(g.attempt).toBe(2);
  expect(g.warnings).toBe(1);
  await expect(
    page.getByRole("heading", {
      name: "Passed over for promotion",
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Passed over for promotion",
      exact: true,
    }),
  ).toBeVisible();
  expect((await state(page)).attempt).toBe(2);
  expect((await state(page)).warnings).toBe(1);
  await page.screenshot({
    path: `docs/verification/images/later-career/passed-over-${info.project.name}.png`,
    fullPage: true,
  });
  await activity(page, 0);
  g = await state(page);
  expect(g.rank).toBe(5);
  expect(g.attempt).toBe(1);
  expect(g.warnings).toBe(0);
  await expect(
    page.getByRole("region", { name: "Walkable office" }),
  ).toHaveAttribute("data-office-rank", "5");
  await expect(page.locator(".id-role")).toHaveText("Manager");
  await page.reload();
  await expect(page.locator(".id-role")).toHaveText("Manager");
  await page.screenshot({
    path: `docs/verification/images/later-career/director-demotion-${info.project.name}.png`,
    fullPage: true,
  });
});

test("retry arrivals approach Jules current position and E talks to the moved coworker", async ({
  page,
}, info) => {
  let g = createCareer("retry-live-position");
  for (let activityIndex = 0; activityIndex < 3; activityIndex++) {
    g = action(g, { type: "start", questionId: offers(g)[0]?.id });
    const count = g.active!.questionIds.length;
    for (let i = 0; i < count; i++) {
      const q = currentQuestion(g)!;
      g = action(g, {
        type: "reply",
        sessionId: g.active!.id,
        questionId: q.id,
        choiceId: q.choices.find((c) => c.grade === 1)!.id,
      });
      if (activityIndex !== 2 || i !== count - 1)
        g = action(g, { type: "continue", sessionId: g.active!.id });
    }
  }
  expect(g.result).toBe("retry");
  const fixture = saveFor(g);
  fixture.game.world.cast = [];
  await restore(page, fixture);
  await continueReply(page);
  expect((await state(page)).attempt).toBe(2);
  const old = (await state(page)).world;
  const room = page.getByRole("region", { name: "Walkable office" }),
    box = (await room.boundingBox())!;
  await room.click({
    position: { x: (box.width * 112) / 320, y: (box.height * 104) / 180 },
  });
  await expect
    .poll(
      async () => {
        const w = (await state(page)).world;
        return Math.abs(w.x - 112) + Math.abs(w.y - 104);
      },
      { timeout: 10000 },
    )
    .toBeLessThanOrEqual(12);
  await expect
    .poll(
      async () =>
        (await state(page)).world.cast.some((a) => a.state === "present"),
      { timeout: 15000 },
    )
    .toBe(true);
  const current = (await state(page)).world,
    actor = current.cast.find((a) => a.state === "present")!;
  expect(
    Math.hypot(actor.x - current.x, actor.y - current.y),
  ).toBeLessThanOrEqual(24);
  expect(Math.hypot(actor.x - old.x, actor.y - old.y)).toBeGreaterThan(24);
  await page.keyboard.press("e");
  await expect(page.locator(".choices button")).toHaveCount(3);
  await page.screenshot({
    path: `docs/verification/images/later-career/retry-live-position-${info.project.name}.png`,
    fullPage: true,
  });
});

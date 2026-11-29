import { test, expect, type Page } from "@playwright/test";
import { QUESTION_BY_ID } from "../../src/content/junior";
const KEY = "corporate-ladder:first-promotion:v1";
async function state(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).game,
    KEY,
  );
}
async function choose(page: Page, grade: number) {
  const game = await state(page);
  const q = QUESTION_BY_ID[game.active.questionIds[game.active.step]];
  await page
    .getByRole("button", {
      name: q.choices.find((c) => c.grade === grade)!.text,
      exact: true,
    })
    .click();
}
async function beginActivity(page: Page) {
  if (await page.getByRole("button", { name: "Open Inbox Triage" }).isVisible())
    await page.getByRole("button", { name: "Open Inbox Triage" }).click();
  else if (
    await page
      .getByRole("button", { name: "Enter promotion review" })
      .isVisible()
  )
    await page.getByRole("button", { name: "Enter promotion review" }).click();
  else await page.locator(".encounter-card").first().click();
}
async function clockIn(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in" }).click();
  await expect(page).toHaveURL(/\/play$/);
}

test("complete a promotion with exact feedback/inbox reload and retained phrasebook", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await clockIn(page);
  for (let i = 0; i < 4; i++) {
    await beginActivity(page);
    let g = await state(page);
    const count = g.active.questionIds.length;
    for (let j = 0; j < count; j++) {
      await choose(page, 2);
      await expect(page.locator(".feedback")).toBeVisible();
      if (i === 1 && j === 0) {
        const before = await state(page);
        await page.reload();
        await expect(page.locator(".feedback")).toBeVisible();
        expect(await state(page)).toEqual(before);
      }
      await page.locator(".feedback").getByRole("button").click();
      g = await state(page);
    }
  }
  await expect(
    page.getByRole("heading", { name: "New title. Same coffee." }),
  ).toBeVisible();
  expect((await state(page)).rank).toBe(2);
  await page.getByRole("button", { name: "Open your phrasebook" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").locator("article")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "New title. Same coffee." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("two warnings lead to firing; restart keeps learning and clears warnings", async ({
  page,
}) => {
  await clockIn(page);
  await beginActivity(page);
  await choose(page, 0);
  await page.locator(".feedback").getByRole("button").click();
  await beginActivity(page);
  for (let i = 0; i < 3; i++) {
    await choose(page, 0);
    await page.locator(".feedback").getByRole("button").click();
  }
  await expect(
    page.getByRole("heading", { name: "A brief career. A strong exit." }),
  ).toBeVisible();
  const learned = (await state(page)).learning.discovered.length;
  await page.getByRole("button", { name: "Try another company" }).click();
  const fresh = await state(page);
  expect(fresh.warnings).toBe(0);
  expect(fresh.completed).toBe(0);
  expect(fresh.learning.discovered.length).toBe(learned);
});
test("invalid save stays untouched until explicit replacement or clear", async ({
  page,
}) => {
  await page.addInitScript((key) => localStorage.setItem(key, "{broken"), KEY);
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText(
    "hasn’t been changed".replace("’", "'"),
  );
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe(
    "{broken",
  );
  await page.getByRole("button", { name: "Clock in" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Keep current career" }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe(
    "{broken",
  );
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Clear save and phrasebook" }).click();
  await page.getByRole("button", { name: "Clear everything" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), KEY),
  ).toBeNull();
});
test("settings persist, focus returns from dialog, and narrow layout does not overflow", async ({
  page,
}) => {
  await clockIn(page);
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  await page.getByRole("checkbox", { name: "Readable text" }).check();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await page.reload();
  await expect(page.locator(".game-shell")).toHaveClass(/readable/);
  await expect(page.locator(".game-shell")).toHaveClass(/still/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await beginActivity(page);
  const first = page.locator(".choices button").first();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".feedback")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});
test("save writes failing keep the playable session and show a recovery notice", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await clockIn(page);
  await expect(page.getByRole("status")).toContainText("Progress isn't saving");
  await page.locator(".encounter-card").first().click();
  await expect(page.locator(".choices button")).toHaveCount(3);
});
test("another tab changing progress pauses this tab until a deliberate choice", async ({
  page,
  context,
}) => {
  await clockIn(page);
  const second = await context.newPage();
  await second.goto("/");
  await second.getByRole("button", { name: "Settings", exact: true }).click();
  await second.getByRole("checkbox", { name: "Readable text" }).check();
  await expect(page.getByRole("status")).toContainText("Another tab changed");
  await expect(page.locator(".encounter-card").first()).toBeDisabled();
  await page.getByRole("button", { name: "Reload saved progress" }).click();
  await expect(page.locator(".encounter-card").first()).toBeEnabled();
  await second.close();
});

test("an unanswered scene restores and repeated clicks apply one reply", async ({
  page,
}) => {
  await clockIn(page);
  await beginActivity(page);
  const before = await state(page);
  await page.reload();
  await expect(page.locator(".choices button")).toHaveCount(3);
  expect(await state(page)).toEqual(before);
  await page
    .locator(".choices button")
    .first()
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect(page.locator(".feedback")).toBeVisible();
  const after = await state(page);
  expect(after.revision).toBe(before.revision + 1);
  expect(after.active.answers.length).toBe(1);
  expect(after.completed).toBe(1);
});

test("a low-readiness attempt retries at the same rank with learning retained", async ({
  page,
}) => {
  await clockIn(page);
  for (let activity = 0; activity < 3; activity++) {
    await beginActivity(page);
    const count = (await state(page)).active.questionIds.length;
    for (let item = 0; item < count; item++) {
      await choose(page, 1);
      await page.locator(".feedback").getByRole("button").click();
    }
  }
  const next = await state(page);
  expect(next.phase).toBe("office");
  expect(next.rank).toBe(1);
  expect(next.attempt).toBe(2);
  expect(next.readiness).toBe(0);
  expect(next.learning.discovered.length).toBeGreaterThan(0);
});

test("character actions follow interaction events and reduced motion freezes them", async ({
  page,
}) => {
  await clockIn(page);
  await beginActivity(page);
  await expect(page.locator(".scene-jules .pixel-actor")).toHaveAttribute(
    "data-motion",
    "walk-talk",
  );
  expect(
    await page
      .locator(".scene-jules")
      .evaluate((el) => el.getAnimations().length),
  ).toBeGreaterThan(0);
  await page.keyboard.press("1");
  await expect(page.locator(".feedback")).toBeVisible();
  await expect(page.locator(".scene-colleague .pixel-actor")).toHaveAttribute(
    "data-motion",
    /positive|thoughtful/,
  );
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.keyboard.press("Escape");
  expect(
    await page
      .locator(".office-art")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

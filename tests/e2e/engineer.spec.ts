import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { QUESTION_BY_ID } from "../../src/content/catalog";
const KEY = "corporate-ladder:first-promotion:v1";
const published = JSON.parse(
  readFileSync(
    new URL("../fixtures/published-first-promotion-v3.json", import.meta.url),
    "utf8",
  ),
);
async function state(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).game,
    KEY,
  );
}
async function choose(page: Page, grade: number, keyboard = false) {
  const g = await state(page);
  const q = QUESTION_BY_ID[g.active.questionIds[g.active.step]];
  const choice = q.choices.find((c) => c.grade === grade)!;
  if (keyboard) {
    const texts = await page.locator(".choices button").allTextContents();
    const index = texts.findIndex((t) => t.includes(choice.text));
    await page.keyboard.press(String(index + 1));
  } else
    await page.getByRole("button", { name: choice.text, exact: true }).click();
  await expect(page.locator(".feedback")).toBeVisible();
}
async function begin(page: Page) {
  // Automatic review delivery may complete while the actor walks in.
  if ((await state(page)).phase === "question") return;
  const inbox = page.getByRole("button", { name: "Open Inbox Triage" });
  const review = page.getByRole("button", { name: "Enter promotion review" });
  if (await inbox.isVisible()) await inbox.click();
  else if (await review.isVisible()) {
    await expect
      .poll(async () => (await state(page)).phase, { timeout: 15000 })
      .toBe("question");
  } else
    await page.locator(".encounter-card").first().click({ timeout: 15000 });
}
async function activity(page: Page, grades: number[], reload = false) {
  await begin(page);
  for (let i = 0; i < grades.length; i++) {
    if (reload) {
      const before = await state(page);
      await page.reload();
      await expect(page.locator(".choices button")).toHaveCount(3);
      expect(await state(page)).toEqual(before);
    }
    await choose(page, grades[i], i % 2 === 0);
    if (reload) {
      const before = await state(page);
      await page.reload();
      await expect(page.locator(".feedback")).toBeVisible();
      expect(await state(page)).toEqual(before);
    }
    await page.locator(".feedback").getByRole("button").click();
  }
}
async function restorePromotion(page: Page) {
  await page.addInitScript(
    ({ key, save }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(save));
    },
    { key: KEY, save: published },
  );
  await page.goto("/play");
  await expect(
    page.getByRole("heading", { name: "New title. Same coffee." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Begin Engineer chapter" }).click();
  await expect(page.locator(".career-progress")).toContainText("0 of 4");
}
test("earned Junior → Engineer → Senior journey survives pending/reply reloads and visible keyboard choices", async ({
  page,
}, info) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in" }).click();
  for (const grades of [[2], [2, 2, 2], [2], [2, 2]])
    await activity(page, grades);
  await expect(
    page.getByRole("button", { name: "Begin Engineer chapter" }),
  ).toBeVisible();
  const recap = await state(page);
  await page.reload();
  await page.getByRole("button", { name: "Begin Engineer chapter" }).click();
  expect((await state(page)).totals).toEqual(recap.totals);
  expect((await state(page)).learning).toEqual(recap.learning);
  await activity(page, [2]);
  await activity(page, [2, 2, 2], true);
  await activity(page, [2], true);
  await activity(page, [2]);
  await activity(page, [2, 1], true);
  await expect(page.locator(".id-role")).toHaveText("Senior Engineer");
  await expect(
    page.getByRole("button", { name: "Begin Engineer chapter" }),
  ).toHaveCount(0);
  expect((await state(page)).rank).toBe(3);
  expect((await state(page)).totals.inboxes).toBe(2);
  await page.reload();
  await expect(page.locator(".id-role")).toHaveText("Senior Engineer");
  expect(errors).toEqual([]);
  await page.screenshot({
    path: `docs/verification/images/later-career/engineer-regression/engineer-senior-${info.project.name}.png`,
    fullPage: true,
  });
});
test("published promotion continues without replay; Engineer retry retains warning and second review failure demotes", async ({
  page,
}, info) => {
  test.setTimeout(90000);
  await restorePromotion(page);
  expect((await state(page)).totals).toEqual(published.game.totals);
  for (const grades of [[0], [2, 2, 2], [1], [1]]) await activity(page, grades);
  let g = await state(page);
  expect(g.rank).toBe(2);
  expect(g.warnings).toBe(1);
  expect(g.completed).toBe(0);
  for (const grades of [[2], [2, 2, 2], [2], [2]]) await activity(page, grades);
  await activity(page, [1, 1], true);
  g = await state(page);
  expect(g.rank).toBe(1);
  expect(g.warnings).toBe(0);
  expect(g.completed).toBe(0);
  await expect(page.locator(".id-role")).toHaveText("Junior Engineer");
  await page.screenshot({
    path: `docs/verification/images/later-career/engineer-regression/engineer-demotion-${info.project.name}.png`,
    fullPage: true,
  });
});
test("Engineer actor transit, menu-safe review, rank-local deduplication and reduced-motion narrow layout", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await restorePromotion(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.keyboard.press("Escape");
  await activity(page, [2]);
  await expect
    .poll(
      async () =>
        (await state(page)).world.cast.some(
          (a: { state: string }) => a.state === "leaving",
        ),
      { timeout: 5000 },
    )
    .toBe(true);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Open Inbox Triage" }),
  ).toBeVisible();
  await activity(page, [2, 2, 2]);
  await expect
    .poll(
      async () =>
        (await state(page)).world.cast.some(
          (a: { state: string }) => a.state === "arriving",
        ),
      { timeout: 5000 },
    )
    .toBe(true);
  await page.reload();
  await activity(page, [2]);
  await activity(page, [2]);
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  const before = await state(page);
  await page.waitForTimeout(1000);
  expect((await state(page)).phase).toBe("office");
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect
    .poll(async () => (await state(page)).phase, { timeout: 15000 })
    .toBe("question");
  const review = await state(page);
  expect(review.world.reviewRank).toBe(2);
  expect(review.world.reviewAttempt).toBe(review.attempt);
  expect(review.revision).toBe(before.revision + 1);
  await page.reload();
  expect(await state(page)).toEqual(review);
  await page.waitForTimeout(500);
  expect((await state(page)).revision).toBe(review.revision);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `docs/verification/images/later-career/engineer-regression/engineer-review-${info.project.name}.png`,
    fullPage: true,
  });
});

test("Engineer keeps the label-free E plant interaction after step controls and modal focus", async ({
  page,
}) => {
  await restorePromotion(page);
  const room = page.getByRole("region", { name: "Walkable office" });
  const before = await state(page);
  const box = (await room.boundingBox())!;
  await room.click({ position: { x: box.width * 0.45, y: box.height * 0.54 } });
  const water = page.getByRole("button", { name: "Water plant", exact: true });
  await expect(water).toBeEnabled({ timeout: 10000 });
  await page.getByRole("button", { name: "Walk up", exact: true }).click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.keyboard.press("e");
  expect((await state(page)).world.watered).toBe(false);
  await page.keyboard.press("Escape");
  // Ordinary page focus must still allow the nearby E shortcut.
  await page.getByRole("heading", { level: 1 }).focus();
  await page.keyboard.press("e");
  await expect.poll(async () => (await state(page)).world.watered).toBe(true);
  expect((await state(page)).totals).toEqual(before.totals);
  expect((await state(page)).revision).toBe(before.revision);
  await expect(page.locator(".world-plant .world-label")).toHaveCount(0);
  await page.reload();
  expect((await state(page)).world.watered).toBe(true);
});

test("Engineer office image renders, reloads and keeps the full E watering cycle", async ({
  page,
}, info) => {
  await restorePromotion(page);
  const room = page.getByRole("region", { name: "Walkable office" });
  await expect(room).toHaveAttribute("data-office-rank", "2");
  await expect(page.locator(".office-background")).toHaveCSS(
    "background-image",
    /rank-2-engineer/,
  );
  expect(
    await page.evaluate(async () => {
      const img = new Image();
      img.src = "/art/offices/rank-2-engineer.png";
      await img.decode();
      return img.naturalWidth;
    }),
  ).toBeGreaterThan(1000);
  const box = (await room.boundingBox())!;
  await room.click({ position: { x: box.width * 0.45, y: box.height * 0.54 } });
  await expect(
    page.getByRole("button", { name: "Water plant", exact: true }),
  ).toBeEnabled({ timeout: 10000 });
  const before = await state(page);
  await page.keyboard.press("e");
  await expect(page.locator(".world-player")).toHaveAttribute(
    "data-action",
    "water",
  );
  // The React interaction lock must last for the complete 2.6-second CSS cycle.
  await page.waitForTimeout(1500);
  await expect(page.locator(".world-player")).toHaveAttribute(
    "data-action",
    "water",
  );
  await page.screenshot({
    path: `docs/verification/images/later-career/engineer-regression/engineer-watering-${info.project.name}.png`,
    fullPage: true,
  });
  await expect(page.locator(".world-player")).toHaveAttribute(
    "data-action",
    "idle",
    { timeout: 3000 },
  );
  expect((await state(page)).revision).toBe(before.revision);
  expect((await state(page)).totals).toEqual(before.totals);
  await page.reload();
  await expect(room).toHaveAttribute("data-office-rank", "2");
  await expect(
    page.getByRole("button", { name: "Check plant", exact: true }),
  ).toBeEnabled();
});

test("a failed rank background request still shows the approved room instead of an empty floor", async ({
  page,
}, info) => {
  const { default: sharp } = await import("sharp");
  await page.route("**/art/offices/rank-2-engineer.png", (route) =>
    route.abort(),
  );
  await restorePromotion(page);
  const background = page.locator(".office-background");
  const stats = await sharp(await background.screenshot()).stats();
  // A solid fallback color has zero variance; the approved furnished room must remain visible.
  expect(stats.channels[0].stdev).toBeGreaterThan(20);
  expect(stats.channels[1].stdev).toBeGreaterThan(20);
  await page.screenshot({
    path: `docs/verification/images/later-career/engineer-regression/background-fallback-${info.project.name}.png`,
    fullPage: true,
  });
});

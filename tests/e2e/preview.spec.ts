import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { QUESTION_BY_ID } from "../../src/content/catalog";
import { rankInfo } from "../../src/content/ranks";
const KEY = "corporate-ladder:first-promotion:v1";
const source = JSON.parse(
  readFileSync(
    new URL("../fixtures/published-first-promotion-v3.json", import.meta.url),
    "utf8",
  ),
);
test("all eight level links are temporary, reload fresh and preserve the saved career", async ({
  page,
}, info) => {
  await page.addInitScript(
    ({ key, raw }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    { key: KEY, raw: JSON.stringify(source) },
  );
  await page.goto("/test");
  const original = await page.evaluate((key) => localStorage.getItem(key), KEY);
  for (let rank = 1; rank <= 8; rank++) {
    await page
      .getByRole("link", {
        name: `${rankInfo(rank).title}${rank === 8 ? " ending" : ""}`,
        exact: true,
      })
      .click();
    await expect(
      page.getByRole("navigation", { name: "Level testing" }),
    ).toContainText(`Test level ${rank}:`);
    await expect(page.locator(".id-role")).toHaveText(rankInfo(rank).title);
    expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe(
      original,
    );
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await expect(
      page.getByRole("button", {
        name: "Clear save and phrasebook",
        exact: true,
      }),
    ).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Retry saving", exact: true }),
    ).toHaveCount(0);
    if (rank === 3) {
      await page.locator(".encounter-card").first().click({ timeout: 15000 });
      const scene = await page.locator(".scene-text").textContent();
      const question = Object.values(QUESTION_BY_ID).find(
        (q) => q.scene === scene,
      )!;
      await page
        .getByRole("button", {
          name: question.choices.find((c) => c.grade === 2)!.text,
          exact: true,
        })
        .click();
      expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe(
        original,
      );
      await page.reload();
      await expect(page.locator(".encounter-card").first()).toBeVisible();
      await expect(page.locator(".career-progress")).toContainText("0 of 4");
    }
    await page.getByRole("link", { name: "Choose another test level" }).click();
  }
  await page.getByRole("link", { name: "Return to your saved career" }).click();
  await expect(page.locator(".id-role")).toHaveText("Engineer");
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game.id,
      KEY,
    ),
  ).toBe(source.game.id);
  await page.goto("/test/7");
  await expect(page.locator(".id-role")).toHaveText("Vice President");
  await page.screenshot({
    path: `docs/verification/images/later-career/test-level-vp-${info.project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

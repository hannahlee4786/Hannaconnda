import { test, expect } from "@playwright/test";
import { createPreview } from "../../src/core/preview.ts";
import { initialCast } from "../../src/core/world.ts";
import {
  SAVE_KEY,
  DEFAULT_SETTINGS,
  writeSave,
} from "../../src/persistence/save.ts";

const scenarios = [
  [
    "eng_extra_close_loop",
    "The link is fixed, but Robin hasn’t heard",
    "You repaired the shared folder link",
  ],
  [
    "eng_challenge_ordinary_opportunity_cost",
    "Two tasks, two hours",
    "You own the two hours left before four",
  ],
] as const;

for (const [id, title, scene] of scenarios) {
  test(`Robin scenario opens the distinct situation: ${id}`, async ({
    page,
  }, info) => {
    const game = createPreview(2, "copy-qa");
    game.learning.clock = 5;
    game.learning.questions = scenarios.map(([questionId]) => ({
      questionId,
      alpha: 1,
      beta: 2,
      observations: 1,
      last: 1,
      due: 4,
      streak: 0,
    }));
    game.world.cast = initialCast(game);
    let raw = "";
    expect(
      writeSave(
        {
          getItem: () => raw,
          setItem: (_, value) => {
            raw = value;
          },
          removeItem() {},
        },
        game,
        DEFAULT_SETTINGS,
      ),
    ).toBe(true);
    await page.addInitScript(
      ({ key, value }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, value);
      },
      { key: SAVE_KEY, value: raw },
    );
    await page.goto("/play");
    await expect(
      page.getByRole("heading", { name: "Choose a scenario" }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Same coworker, two different situations. Pick one to play.",
      ),
    ).toBeVisible();
    const cards = page.locator(".encounter-card");
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toContainText("Scenario 1 with Robin");
    await expect(cards.nth(1)).toContainText("Scenario 2 with Robin");
    for (const [, label] of scenarios)
      await expect(cards.filter({ hasText: label })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .locator(".encounter-list")
      .screenshot({ path: info.outputPath("scenario-choices.png") });
    const selected = cards.filter({ hasText: title });
    await selected.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    await expect(page.getByText(scene, { exact: false })).toBeVisible();
    await expect(page.locator(".choices button")).toHaveCount(3);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).game.active.questionIds,
        SAVE_KEY,
      ),
    ).toEqual([id]);
  });
}

test("landing page omits the removed feature-summary paragraph", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Clock in", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/Seven chapters, three mini-games/)).toHaveCount(
    0,
  );
  await expect(
    page.getByText(/Optional AI situations add new context/),
  ).toHaveCount(0);
});

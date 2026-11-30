import { test, expect } from "@playwright/test";
import { QUESTIONS } from "../../src/content/catalog.ts";
import { SAVE_KEY, validGame } from "../../src/persistence/save.ts";
import { preparedQuestion, serialized } from "./prepared";

for (const q of QUESTIONS) {
  test(`${q.id}: all three replies, feedback, reload and continue`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const raw = serialized(preparedQuestion(q));
    await page.addInitScript((key) => {
      const queued = sessionStorage.getItem("project-qa:next-save");
      if (queued) {
        localStorage.setItem(key, queued);
        sessionStorage.removeItem("project-qa:next-save");
      }
    }, SAVE_KEY);
    await page.goto("/play");
    for (const choice of q.choices) {
      await page.evaluate(
        (raw) => sessionStorage.setItem("project-qa:next-save", raw),
        raw,
      );
      await page.reload();
      await expect(page.locator(".choices button")).toHaveCount(3);
      await expect(
        page.getByRole("button", { name: choice.text, exact: true }),
      ).toBeEnabled();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const clipped = await page
        .locator(".choices button")
        .evaluateAll((els) =>
          els.some((e) => e.scrollWidth > e.clientWidth + 1),
        );
      expect(clipped, q.id + " clipped reply").toBe(false);
      if (choice.grade === 2)
        await page.locator(".story-panel").screenshot({
          path: `test-results/project-qa-captures/${info.project.name}/${q.id}.png`,
        });
      await page
        .getByRole("button", { name: choice.text, exact: true })
        .click();
      const feedback = page.locator(".feedback");
      await expect(feedback).toBeVisible();
      await expect(feedback).toContainText(choice.reaction);
      await expect(feedback).toContainText(choice.explanation);
      const state = await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).game,
        SAVE_KEY,
      );
      expect(validGame(state), q.id + " feedback relationship").toBe(true);
      expect(state.active.answers.at(-1).choiceId).toBe(choice.id);
      await page.reload();
      await expect(feedback).toContainText(choice.explanation);
      expect(
        await page.evaluate(
          (key) => JSON.parse(localStorage.getItem(key)!).game,
          SAVE_KEY,
        ),
      ).toEqual(state);
      await feedback.getByRole("button").click();
      const next = await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).game,
        SAVE_KEY,
      );
      expect(validGame(next), q.id + " continue relationship").toBe(true);
    }
    expect(errors).toEqual([]);
  });
}

import { DEMOS } from "../../src/content/demos.ts";
import { test, expect } from "@playwright/test";
import { createPreview } from "../../src/core/preview.ts";
import { taskFor, defaultBrief } from "../../src/team/tasks.ts";
import { authoredProgram, execute } from "../../src/team/simulation.ts";
import {
  ATTRIBUTES,
  ATTRIBUTE_IDS,
  EMPTY_ATTRIBUTES,
} from "../../src/team/attributes.ts";
import { SAVE_KEY, validGame } from "../../src/persistence/save.ts";
import { action, serialized } from "./prepared";
function handoff(rank = 7) {
  let g = createPreview(rank, "control-qa");
  g.team.training = { earned: 3, spent: { ...EMPTY_ATTRIBUTES } };
  const brief = defaultBrief(rank);
  brief.autonomy = "independent";
  brief.order = ["b", "a", "d", "c"];
  g = action(g, { type: "team-start", brief });
  const requestId = crypto.randomUUID();
  g = action(g, { type: "team-request", requestId });
  const task = taskFor(rank);
  return action(g, {
    type: "team-result",
    result: {
      type: "team",
      requestId,
      taskId: task.id,
      source: "authored",
      run: execute(task, brief, authoredProgram(task, brief)),
      evaluation: null,
      error: null,
      calls: 0,
      model: "Scripted QA fixture",
    },
  });
}
async function restore(
  page: import("@playwright/test").Page,
  game: ReturnType<typeof handoff>,
) {
  const raw = serialized(game);
  await page.addInitScript(
    ({ key, raw }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    { key: SAVE_KEY, raw },
  );
  await page.goto("/play");
  await page
    .getByRole("button", { name: "See Pip’s job →", exact: true })
    .click();
}
for (const attribute of ATTRIBUTE_IDS)
  test(`${attribute}: one token buys one level without editing the result`, async ({
    page,
  }) => {
    await restore(page, handoff());
    const before = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game,
      SAVE_KEY,
    );
    await page
      .getByRole("button", {
        name: `Train ${ATTRIBUTES[attribute].name} for 1 token`,
        exact: true,
      })
      .click();
    const after = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game,
      SAVE_KEY,
    );
    expect(after.team.training.spent[attribute]).toBe(1);
    expect(after.team.training.earned).toBe(3);
    expect(after.team.active.run).toEqual(before.team.active.run);
    expect(validGame(after)).toBe(true);
    await page.getByRole("button", { name: /^Finish job/ }).click();
    await expect(
      page.getByRole("heading", { name: "Job finished!", exact: true }),
    ).toBeVisible();
  });
test("wallet and purchased levels survive reload", async ({ page }) => {
  await restore(page, handoff(1));
  const train = page.getByRole("button", {
    name: "Train Research for 1 token",
    exact: true,
  });
  await train.click();
  await train.click();
  await page.reload();
  await page
    .getByRole("button", { name: "See Pip’s job →", exact: true })
    .click();
  await expect(page.getByLabel("Research level 2 of 3")).toBeVisible();
  await expect(
    page.getByRole("status", { name: "Training tokens" }),
  ).toContainText("1");
  expect(
    validGame(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).game,
        SAVE_KEY,
      ),
    ),
  ).toBe(true);
});
test("settings, dismissal and demo links remain usable", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("checkbox", { name: /Readable text/ }).check();
  await page.getByRole("checkbox", { name: /Reduce motion/ }).check();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.reload();
  await expect(page.locator(".game-shell")).toHaveClass(/readable/);
  await expect(page.locator(".game-shell")).toHaveClass(/still/);
  await page.getByRole("link", { name: "Try features", exact: true }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.locator(".demo-grid article")).toHaveCount(DEMOS.length);
});
test("save controls protect the isolated QA career until deletion is confirmed", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  const id = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).game.id,
    SAVE_KEY,
  );
  await page
    .getByRole("link", { name: "Corporate Ladder", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Start a new career", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Keep current career", exact: true })
    .click();
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game.id,
      SAVE_KEY,
    ),
  ).toBe(id);
  await page
    .getByRole("link", { name: "Continue career", exact: true })
    .click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page
    .getByRole("button", { name: "Clear save and phrasebook", exact: true })
    .click();
  await page.getByRole("button", { name: "Keep my save", exact: true }).click();
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game.id,
      SAVE_KEY,
    ),
  ).toBe(id);
  await page
    .getByRole("button", { name: "Clear save and phrasebook", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Clear everything", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Clock in", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).toBeNull();
});

import { test, expect, type Page } from "@playwright/test";
import {
  SAVE_KEY,
  writeSave,
  DEFAULT_SETTINGS,
} from "../../src/persistence/save.ts";
import { authoredProgram, execute } from "../../src/team/simulation.ts";
import { parseTask } from "../../src/team/tasks.ts";
import {
  attributeLevels,
  attributeLessons,
  EMPTY_ATTRIBUTES,
} from "../../src/team/attributes.ts";
import { createCareer } from "../../src/core/career.ts";
import { session } from "../unit/helpers.ts";
const saved = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).game, SAVE_KEY);
async function seed(page: Page) {
  const game = session(session(createCareer("funded-browser"), [2]), [2, 2, 2]);
  let raw = "";
  writeSave(
    {
      getItem: () => raw,
      setItem: (_key, v) => {
        raw = v;
      },
      removeItem() {},
    },
    game,
    DEFAULT_SETTINGS,
  );
  await page.addInitScript(
    ({ key, raw }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    { key: SAVE_KEY, raw },
  );
}
async function open(page: Page, prepared = false, rank = 1) {
  await page.goto(rank === 1 ? (prepared ? "/play" : "/") : "/test/" + rank);
  if (rank === 1 && !prepared)
    await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await page.getByRole("button", { name: "Visit Pip →", exact: true }).click();
}
async function mockPip(page: Page) {
  await page.route("**/api/team", async (route) => {
    const { game, requestId } = route.request().postDataJSON(),
      a = game.team.active,
      t = parseTask(a.taskId)!;
    const attributes = a.attributes ?? attributeLevels(game.team),
      lessons = attributeLessons(game.team, attributes);
    const run = execute(
      t,
      a.brief,
      authoredProgram(t, a.brief, lessons, true),
      lessons,
      true,
      attributes,
    );
    await route.fulfill({
      json: {
        type: "team",
        requestId,
        taskId: t.id,
        source: "fixture",
        run,
        evaluation: null,
        error: null,
        calls: 0,
        model: "browser-fixture",
      },
    });
  });
}
async function work(page: Page) {
  await page
    .getByRole("button", { name: "Send Pip to work →", exact: true })
    .click();
}
async function inbox(page: Page) {
  await page
    .getByRole("button", { name: "Open Inbox Triage →", exact: true })
    .click();
  for (const answer of [
    "Let's get the ball rolling. Start with the first checklist item.",
    "I dropped the ball. Sending them now, and I'll check you can open them.",
    "Let's circle back tomorrow at 11, after approval arrives.",
  ]) {
    await page.getByRole("button", { name: answer, exact: true }).click();
    await expect(
      page.getByText("+1 training token for Pip!", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Continue →", exact: true }).click();
  }
}
test("Pip has five attributes, an empty wallet, and no unaffordable upgrades", async ({
  page,
}, info) => {
  await open(page);
  await expect(
    page.getByRole("region", { name: "Pip’s attributes" }).getByRole("button"),
  ).toHaveCount(5);
  await expect(
    page.getByRole("status", { name: "Training tokens" }),
  ).toContainText("0");
  for (const name of [
    "Efficiency",
    "Accuracy",
    "Research",
    "Deliverables",
    "Communication",
  ])
    await expect(
      page.getByRole("button", {
        name: `Train ${name} for 1 token`,
        exact: true,
      }),
    ).toBeDisabled();
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.screenshot({
    path: `/tmp/pip-check.3AEHBn/pip-attributes-${info.project.name}.png`,
  });
});
test("correct inbox replies fund targeted upgrades and research improves on the next job", async ({
  page,
}, info) => {
  await mockPip(page);
  await open(page);
  await work(page);
  await expect(
    page.getByRole("region", { name: "Pip’s attributes" }),
  ).toContainText("0/2 sources");
  await page
    .getByRole("button", { name: "Finish job (+2)", exact: true })
    .click();
  expect((await saved(page)).team.training?.earned ?? 0).toBe(0);
  await page
    .getByRole("button", { name: "Back to office →", exact: true })
    .click();
  await inbox(page);
  expect((await saved(page)).team.training.earned).toBe(3);
  await page.getByRole("button", { name: "Visit Pip →", exact: true }).click();
  const train = page.getByRole("button", {
    name: "Train Research for 1 token",
    exact: true,
  });
  await train.click();
  await train.click();
  await expect(page.getByLabel("Research level 2 of 3")).toBeVisible();
  await expect(
    page.getByRole("status", { name: "Training tokens" }),
  ).toContainText("1");
  await work(page);
  await expect(page.getByRole("region", { name: "Job report" })).toContainText(
    "Checked every source.",
  );
  const g = await saved(page);
  expect(g.team.active.run.attributes.research).toBe(2);
  await expect(
    page.getByRole("region", { name: "Pip’s attributes" }),
  ).toContainText("2/2 sources");
  await page.screenshot({
    path: `/tmp/pip-check.3AEHBn/pip-attribute-result-${info.project.name}.png`,
  });
  await page
    .getByRole("button", { name: "Train Efficiency for 1 token", exact: true })
    .click();
  const upgraded = await saved(page);
  expect(upgraded.team.active.run.attributes.efficiency).toBe(0);
  expect(upgraded.team.training.spent.efficiency).toBe(1);
  await page.reload();
  await page
    .getByRole("button", { name: "See Pip’s job →", exact: true })
    .click();
  await expect(page.getByLabel("Efficiency level 1 of 3")).toBeVisible();
  await expect(page.getByLabel("Research level 2 of 3")).toBeVisible();
  await expect(
    page.getByRole("status", { name: "Training tokens" }),
  ).toContainText("0");
});
test("upgrades stop at level three and a remaining token is not consumed by a maxed area", async ({
  page,
}) => {
  await seed(page);
  await open(page, true);
  const button = page.getByRole("button", {
    name: "Train Communication for 1 token",
    exact: true,
  });
  await button.click();
  await button.click();
  await button.click();
  await expect(button).toBeDisabled();
  await expect(page.getByLabel("Communication level 3 of 3")).toBeVisible();
  await expect(
    page.getByRole("status", { name: "Training tokens" }),
  ).toContainText("1");
  expect((await saved(page)).team.training.spent.communication).toBe(3);
});
test("a pending job blocks spending and Stop preserves the wallet", async ({
  page,
}) => {
  await seed(page);
  await page.route("**/api/team", async (r) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await r.fulfill({ json: { error: "unavailable" } }).catch(() => {});
  });
  await open(page, true);
  await work(page);
  await expect(
    page.getByRole("button", {
      name: "Train Research for 1 token",
      exact: true,
    }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  expect((await saved(page)).team.training.earned).toBe(4);
  expect((await saved(page)).team.training.spent).toEqual(EMPTY_ATTRIBUTES);
});
test("guided jobs are labeled and cannot create training tokens", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/team", (r) => {
    calls++;
    return r.abort();
  });
  await open(page);
  await page.getByText("More", { exact: true }).click();
  await page
    .getByRole("button", { name: "Try a guided example", exact: true })
    .click();
  await expect(
    page.getByText("Guided job · scripted, no AI request", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Finish job (+2)", exact: true })
    .click();
  expect((await saved(page)).team.training?.earned ?? 0).toBe(0);
  expect(calls).toBe(0);
});
test("AI failure offers a guided recovery without losing earned tokens", async ({
  page,
}) => {
  await seed(page);
  await page.route("**/api/team", (r) =>
    r.fulfill({ status: 503, json: { error: "unavailable" } }),
  );
  await open(page, true);
  await work(page);
  await expect(page.locator(".pip-error")).toBeVisible();
  await page.getByText("More", { exact: true }).click();
  await page
    .getByRole("button", { name: "Try a guided example", exact: true })
    .click();
  await expect(page.getByRole("region", { name: "Job report" })).toBeVisible();
  expect((await saved(page)).team.training.earned).toBe(4);
});
test("VP keeps the priority choice and keyboard focus stays inside the game", async ({
  page,
}) => {
  await mockPip(page);
  await open(page, false, 7);
  await page.getByRole("radio", { name: "Research", exact: true }).check();
  const request = page.waitForRequest("**/api/team");
  await work(page);
  expect((await request).postDataJSON().game.team.active.brief.priority).toBe(
    "research",
  );
  await expect(page.getByRole("region", { name: "Job report" })).toBeVisible();
  await page.getByRole("button", { name: /^Finish job \(\+[12]\)$/ }).focus();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => !!document.activeElement?.closest("dialog")),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

import { test, expect, type Page } from "@playwright/test";
import { SAVE_KEY } from "../../src/persistence/save.ts";
import {
  authoredProgram,
  execute,
  compareRuns,
  evaluationTasks,
} from "../../src/team/simulation.ts";
import { parseTask } from "../../src/team/tasks.ts";
const saved = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).game, SAVE_KEY);
async function open(page: Page, rank = 1) {
  await page.goto(rank === 1 ? "/" : "/test/" + rank);
  if (rank === 1)
    await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await page.getByRole("button", { name: "Visit Pip →", exact: true }).click();
}
async function mockPip(page: Page, gain = true, clean = false) {
  await page.route("**/api/team", async (route) => {
    const { game, requestId, operation } = route.request().postDataJSON(),
      a = game.team.active,
      t = parseTask(a.taskId)!;
    const source = gain ? "live" : "fixture";
    const make = (task: typeof t, lessons: typeof game.team.lessons) =>
      execute(
        task,
        a.brief,
        authoredProgram(task, a.brief, lessons, !clean),
        clean ? undefined : lessons,
        !clean,
      );
    const run =
      operation === "assignment"
        ? make(
            t,
            clean
              ? ["verify", "dependencies", "capacity", "escalate"]
              : game.team.lessons,
          )
        : null;
    const tasks = evaluationTasks(t, game.team.finished);
    const before = tasks.map((x) => make(x, game.team.lessons));
    const evaluation =
      operation === "evaluate"
        ? compareRuns({
            id: requestId,
            parent: game.team.version,
            lesson: a.candidate,
            focus: a.candidate,
            evidenceId: a.id,
            source,
            before,
            after: gain
              ? tasks.map((x) => make(x, [...game.team.lessons, a.candidate]))
              : before,
          })
        : null;
    await route.fulfill({
      json: {
        type: "team",
        requestId,
        taskId: t.id,
        source,
        run,
        evaluation,
        error: null,
        calls: 2,
        model: "browser-test",
      },
    });
  });
}
async function work(page: Page) {
  await page
    .getByRole("button", { name: "Send Pip to work →", exact: true })
    .click();
}
async function guide(page: Page) {
  await page.getByText("More", { exact: true }).click();
  await page
    .getByRole("button", { name: "Try a guided example", exact: true })
    .click();
}

test("the default screen is one game card, one action, and six habit stars", async ({
  page,
}, info) => {
  await open(page);
  const d = page.getByRole("dialog");
  await expect(
    d.getByRole("button", { name: "Send Pip to work →" }),
  ).toBeVisible();
  await expect(
    d.getByRole("list", { name: "Pip’s habits" }).locator("li"),
  ).toHaveCount(6);
  await expect(
    d.getByText("No habits saved yet.", { exact: true }),
  ).not.toBeVisible();
  await expect(d.getByText(/checks passed/)).not.toBeVisible();
  expect(await d.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.screenshot({
    path: `/tmp/pip-check.3AEHBn/pip-simple-${info.project.name}.png`,
  });
});
test("guided coaching is labeled, uses no AI, and never adds a live star", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/team", (r) => {
    calls++;
    return r.abort();
  });
  await open(page);
  await guide(page);
  await expect(
    page.getByText("Oops. Can you help?", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Guided example · no live AI · habits aren’t saved", {
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Teach: Ask what’s needed first",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Practice complete!", exact: true }),
  ).toBeFocused();
  expect((await saved(page)).team.lessons).toEqual([]);
  await page
    .getByRole("button", { name: "Finish job (+2)", exact: true })
    .click();
  await expect(page.getByText("Nice teamwork!", { exact: true })).toBeVisible();
  expect((await saved(page)).completed).toBe(1);
  await page
    .getByRole("button", { name: "Back to office →", exact: true })
    .click();
  await page.reload();
  expect((await saved(page)).completed).toBe(1);
  expect(calls).toBe(0);
});
test("mocked live coaching saves a star and Pip remembers it on the next job", async ({
  page,
}, info) => {
  await mockPip(page);
  await open(page);
  await work(page);
  await page
    .getByRole("button", {
      name: "Teach: Ask what’s needed first",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "New habit!", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("listitem", { name: "Ask: learned", exact: true }),
  ).toBeVisible();
  expect((await saved(page)).team.lessons).toEqual(["clarify"]);
  await page
    .getByRole("button", { name: "Finish job (+2)", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Back to office →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Open Inbox Triage →", exact: true })
    .click();
  for (const reply of [
    "Let's get the ball rolling. Start with the first checklist item.",
    "I dropped the ball. Sending them now, and I'll check you can open them.",
    "Let's circle back tomorrow at 11, after approval arrives.",
  ]) {
    await page.getByRole("button", { name: reply, exact: true }).click();
    await page.getByRole("button", { name: "Continue →", exact: true }).click();
  }
  await page.getByRole("button", { name: "Visit Pip →", exact: true }).click();
  await work(page);
  await expect(
    page.getByText("Remembered: Ask", { exact: false }),
  ).toBeVisible();
  expect(
    await page
      .locator(".pip-speech")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await expect(
    page.getByRole("button", {
      name: "Teach: Check before you send",
      exact: true,
    }),
  ).toBeVisible();
  await page.screenshot({
    path: `/tmp/pip-check.3AEHBn/pip-remembered-${info.project.name}.png`,
  });
  await page.reload();
  await page
    .getByRole("button", { name: "See Pip’s job →", exact: true })
    .click();
  await expect(
    page.getByText("Remembered: Ask", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("listitem", { name: "Ask: learned", exact: true }),
  ).toBeVisible();
});
test("a rejected lesson never celebrates or adds a star", async ({ page }) => {
  await mockPip(page, false);
  await open(page);
  await work(page);
  await page
    .getByRole("button", {
      name: "Teach: Ask what’s needed first",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Not quite yet…", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/unlocked!/)).toHaveCount(0);
  expect((await saved(page)).team.lessons).toEqual([]);
});
test("unavailable AI keeps the job and offers a guided recovery", async ({
  page,
}) => {
  await page.route("**/api/team", (r) =>
    r.fulfill({ status: 503, json: { error: "unavailable" } }),
  );
  await open(page);
  await work(page);
  await expect(page.locator(".pip-error")).toBeVisible();
  const id = (await saved(page)).team.active.id;
  await guide(page);
  await expect(
    page.getByRole("heading", { name: "Oops. Can you help?", exact: true }),
  ).toBeVisible();
  expect((await saved(page)).team.active.id).toBe(id);
  expect((await saved(page)).completed).toBe(0);
});
test("stop preserves the current job and does not score it", async ({
  page,
}) => {
  await page.route("**/api/team", async (r) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await r.fulfill({ json: { error: "unavailable" } }).catch(() => {});
  });
  await open(page);
  await work(page);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Send Pip to work →", exact: true }),
  ).toBeVisible();
  expect((await saved(page)).team.active).not.toBeNull();
  expect((await saved(page)).completed).toBe(0);
});
test("a clean job can finish without inventing a new habit", async ({
  page,
}) => {
  await mockPip(page, false, true);
  await open(page);
  await work(page);
  await expect(
    page.getByRole("heading", { name: "Job done!", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^Teach:/ })).toHaveCount(0);
  await page
    .getByRole("button", { name: "Finish job (+2)", exact: true })
    .click();
  expect((await saved(page)).team.lessons).toEqual([]);
});
test("VP priority stays meaningful and keyboard focus remains in the dialog", async ({
  page,
}) => {
  await mockPip(page);
  await open(page, 7);
  await page.getByRole("radio", { name: "Research", exact: true }).check();
  const request = page.waitForRequest("**/api/team");
  await work(page);
  expect((await request).postDataJSON().game.team.active.brief.priority).toBe(
    "research",
  );
  await expect(
    page.getByRole("heading", { name: "Oops. Can you help?", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: /^Teach:/ }).focus();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => !!document.activeElement?.closest("dialog")),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

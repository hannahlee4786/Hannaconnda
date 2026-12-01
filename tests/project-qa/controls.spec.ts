import { test, expect } from "@playwright/test";
import { createPreview } from "../../src/core/preview.ts";
import { taskFor, defaultBrief } from "../../src/team/tasks.ts";
import {
  authoredProgram,
  execute,
  evaluationTasks,
  compareRuns,
} from "../../src/team/simulation.ts";
import { SAVE_KEY, validGame } from "../../src/persistence/save.ts";
import { action, serialized } from "./prepared";
function handoff(rank = 7) {
  let g = createPreview(rank, "control-qa");
  const brief = defaultBrief(rank);
  brief.autonomy = "independent";
  brief.order = ["b", "a", "d", "c"];
  g = action(g, { type: "team-start", brief });
  const requestId = crypto.randomUUID();
  g = action(g, { type: "team-request", requestId });
  const task = taskFor(rank);
  const result = {
    type: "team" as const,
    requestId,
    taskId: task.id,
    source: "authored" as const,
    run: execute(task, brief, authoredProgram(task, brief)),
    evaluation: null,
    error: null,
    calls: 0,
    model: "Scripted QA fixture",
  };
  return action(g, { type: "team-result", result });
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

for (const lesson of [
  "verify",
  "dependencies",
  "capacity",
  "escalate",
] as const)
  test(`${lesson}: scripted coaching and one file action`, async ({ page }) => {
    await restore(page, handoff());
    await expect(page.getByRole("button", { name: /^Teach:/ })).toHaveCount(1);
    if (lesson !== "verify") {
      await page.getByText("More", { exact: true }).click();
      await page
        .getByText("Choose a different lesson", { exact: true })
        .click();
    }
    const tips = {
      verify: "Check before you send",
      dependencies: "Make a plan first",
      capacity: "Only promise what you can finish",
      escalate: "Ask for help when you’re stuck",
    };
    await page
      .getByRole("button", { name: "Teach: " + tips[lesson], exact: true })
      .click();
    await expect(
      page.getByRole("heading", {
        name: "Practice complete!",
        exact: true,
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: /^Finish job/ }).click();
    await expect(
      page.getByRole("heading", { name: "Nice teamwork!", exact: true }),
    ).toBeVisible();
    const g = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game,
      SAVE_KEY,
    );
    expect(g.team.lessons).toEqual([]);
    expect(g.team.finished).toBe(1);
    expect(validGame(g)).toBe(true);
  });

test("saved habit notebook, undo control and version are durable (synthetic comparison fixture)", async ({
  page,
}) => {
  let g = handoff(1);
  g = action(g, { type: "team-coach", lesson: "verify" });
  const id = crypto.randomUUID();
  g = action(g, { type: "team-request", requestId: id });
  const a = g.team.active!,
    task = taskFor(1),
    tasks = evaluationTasks(task, g.team.finished);
  const evaluation = compareRuns({
    id,
    parent: 0,
    lesson: "verify",
    evidenceId: a.id,
    source: "live",
    before: tasks.map((t) => execute(t, a.brief, authoredProgram(t, a.brief))),
    after: tasks.map((t) =>
      execute(t, a.brief, authoredProgram(t, a.brief, ["verify"])),
    ),
  });
  expect(evaluation.accepted).toBe(true);
  g = action(g, {
    type: "team-result",
    result: {
      type: "team",
      requestId: id,
      taskId: task.id,
      source: "live",
      run: null,
      evaluation,
      error: null,
      calls: 0,
      model: "Synthetic QA comparison",
    },
  });
  await restore(page, g);
  await page.getByRole("button", { name: /^Finish job/ }).click();
  await page.getByText("More", { exact: true }).click();
  await page
    .getByRole("button", { name: "Undo last learned habit", exact: true })
    .click();
  const after = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).game,
    SAVE_KEY,
  );
  expect(after.team.lessons).toEqual([]);
  expect(after.team.version).toBe(2);
  expect(validGame(after)).toBe(true);
  await page.reload();
  expect(
    (
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).game,
        SAVE_KEY,
      )
    ).team.version,
  ).toBe(2);
});

test("settings, dismissal and the demo link remain usable", async ({
  page,
}) => {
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
  await expect(page.locator(".demo-grid article")).toHaveCount(11);
});

test("save controls cancel replacement and deletion, then clear only the isolated QA career", async ({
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

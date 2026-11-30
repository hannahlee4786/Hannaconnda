import { test, expect, type Page } from "@playwright/test";
import { createPreview } from "../../src/core/preview";
import { createCareer } from "../../src/core/career";
import { BOARD_BY_ID } from "../../src/content/priority-board";
import { evaluatePlan } from "../../src/core/priority-board";
import {
  SAVE_KEY,
  readSave,
  writeSave,
  DEFAULT_SETTINGS,
} from "../../src/persistence/save";
import type { GameState } from "../../src/contracts/first-promotion";

async function load(page: Page, game = createCareer("board-browser")) {
  let raw = "";
  if (
    !writeSave(
      {
        getItem: () => raw,
        setItem: (_, v) => {
          raw = v;
        },
        removeItem() {},
      },
      game,
      DEFAULT_SETTINGS,
    )
  )
    throw Error("Invalid fixture");
  await page.addInitScript(
    ({ key, raw }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    { key: SAVE_KEY, raw },
  );
  await page.goto("/play");
  await expect(
    page.getByRole("button", { name: "Open Priority Board" }),
  ).toBeVisible();
}
async function saved(page: Page): Promise<GameState> {
  const raw = await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
  const result = readSave({
    getItem: () => raw,
    setItem() {
      throw Error("read-only");
    },
    removeItem() {},
  });
  expect(result.kind).toBe("ok");
  if (result.kind !== "ok") throw Error("Save failed validation");
  return result.save.game!;
}
async function arrange(page: Page, order: string[]) {
  for (let i = 0; i < order.length; i++) {
    while (
      (
        await page
          .locator(".board-tasks > li")
          .evaluateAll((els) =>
            els.map((el) => el.getAttribute("data-task-id")),
          )
      ).indexOf(order[i]) > i
    )
      await page
        .locator(`[data-task-id="${order[i]}"]`)
        .getByRole("button", { name: / up$/ })
        .click();
  }
}
function permutations(ids: string[]): string[][] {
  return ids.length
    ? ids.flatMap((id, i) =>
        permutations(ids.filter((_, j) => i !== j)).map((rest) => [
          id,
          ...rest,
        ]),
      )
    : [[]];
}
const orders = permutations(["a", "b", "c", "d"]);

test("Priority Board keyboard moves, draft reload, atomic score and feedback reload", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let requests = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/director")) requests++;
  });
  await load(page);
  await page.getByRole("button", { name: "Open Priority Board" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("list", { name: "Your task order" }),
  ).toBeVisible();
  await expect(page.locator(".board-time")).toHaveCount(0);
  await expect(page.locator(".board-task-bottom > span")).toHaveCount(4);
  await page.screenshot({
    path: `docs/verification/images/team-followup/${info.project.name}-board-without-ranges.png`,
    fullPage: true,
  });
  const second = page.locator(".board-tasks > li").nth(1);
  const taskId = await second.getAttribute("data-task-id");
  const up = second.getByRole("button", { name: / up$/ });
  await up.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".board-tasks > li").first()).toHaveAttribute(
    "data-task-id",
    taskId!,
  );
  await expect(page.locator(".board-tasks h2").first()).toBeFocused();
  const draft = await saved(page);
  await page.reload();
  await expect(
    page.getByRole("list", { name: "Your task order" }),
  ).toBeVisible();
  expect((await saved(page)).board).toEqual(draft.board);
  const board = BOARD_BY_ID[draft.board!.boardId];
  await arrange(
    page,
    orders.find((o) => evaluatePlan(board, o).grade === 2)!,
  );
  await page.screenshot({
    path: `docs/verification/images/priority-board/draft-${info.project.name}.png`,
    fullPage: true,
  });
  const before = await saved(page);
  await page.getByRole("button", { name: "Submit plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Plan result: Fit" }),
  ).toBeFocused();
  const graded = await saved(page);
  expect(graded.completed).toBe(before.completed + 1);
  expect(graded.readiness).toBe(before.readiness + 2);
  expect(graded.learning).toEqual(before.learning);
  await expect(page.getByRole("button", { name: "Submit plan" })).toHaveCount(
    0,
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Plan result: Fit" }),
  ).toBeVisible();
  expect((await saved(page)).totals).toEqual(graded.totals);
  expect((await saved(page)).learning).toEqual(graded.learning);
  await page.screenshot({
    path: `docs/verification/images/priority-board/fit-${info.project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Continue", exact: false }).click();
  await expect(
    page.getByRole("button", { name: "Open Inbox Triage" }),
  ).toBeVisible();
  expect(requests).toBe(0);
  expect(errors).toEqual([]);
});

test("cancel changes no score, every rank has an isolated board, and temporary previews preserve the real save", async ({
  page,
}) => {
  await load(page);
  await page.getByRole("button", { name: "Open Priority Board" }).click();
  const before = await saved(page);
  await page.getByRole("button", { name: "Cancel plan" }).click();
  const cancelled = await saved(page);
  expect(cancelled.completed).toBe(0);
  expect(cancelled.readiness).toBe(0);
  expect(cancelled.totals).toEqual(before.totals);
  const raw = await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
  for (let rank = 1; rank <= 7; rank++) {
    await page.goto(`/test/${rank}`);
    await page.getByRole("button", { name: "Open Priority Board" }).click();
    await expect(
      page.getByRole("list", { name: "Your task order" }),
    ).toBeVisible();
    await expect(page.locator(".board-tasks > li")).toHaveCount(4);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
    ).toBe(raw);
  }
});

test("a failed plan applies a second warning once, demotes and preserves the source board on reload", async ({
  page,
}, info) => {
  const g = createPreview(4, "board-demotion-browser");
  g.warnings = 1;
  await load(page, g);
  await page.getByRole("button", { name: "Open Priority Board" }).click();
  const draft = await saved(page);
  const board = BOARD_BY_ID[draft.board!.boardId];
  await arrange(
    page,
    orders.find((o) => evaluatePlan(board, o).grade === 0)!,
  );
  await page.getByRole("button", { name: "Submit plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Plan result: Misfire" }),
  ).toBeVisible();
  let result = await saved(page);
  expect(result.rank).toBe(3);
  expect(result.result).toBe("demoted");
  expect(result.warnings).toBe(0);
  await page.reload();
  await expect(page.locator(".priority-board")).toContainText("second warning");
  expect((await saved(page)).board).toEqual(result.board);
  await page.screenshot({
    path: `docs/verification/images/priority-board/demotion-${info.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Continue", exact: false }).click();
  result = await saved(page);
  expect(result.rank).toBe(3);
  expect(result.phase).toBe("office");
  expect(result.completed).toBe(0);
});

test("storage conflicts block board submission and a narrow readable layout keeps controls usable", async ({
  page,
}) => {
  await load(page);
  await page.getByRole("button", { name: "Open Priority Board" }).click();
  const before = await saved(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const checkboxes = dialog.getByRole("checkbox");
  if (await checkboxes.count()) await checkboxes.first().check();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Submit plan" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.evaluate(
    (key) =>
      window.dispatchEvent(
        new StorageEvent("storage", {
          key,
          newValue: localStorage.getItem(key),
        }),
      ),
    SAVE_KEY,
  );
  await expect(
    page.getByRole("button", { name: "Submit plan" }),
  ).toBeDisabled();
  expect((await saved(page)).completed).toBe(before.completed);
});

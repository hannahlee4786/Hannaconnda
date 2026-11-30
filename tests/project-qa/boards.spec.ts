import { test, expect } from "@playwright/test";
import { PRIORITY_BOARDS } from "../../src/content/priority-board.ts";
import { boardFor, evaluatePlan } from "../../src/core/priority-board.ts";
import { createPreview } from "../../src/core/preview.ts";
import { SAVE_KEY, validGame } from "../../src/persistence/save.ts";
import { action, serialized } from "./prepared";
function permutations(ids: string[]): string[][] {
  return ids.length
    ? ids.flatMap((id, i) =>
        permutations(ids.filter((_, j) => j !== i)).map((rest) => [
          id,
          ...rest,
        ]),
      )
    : [[]];
}
for (const board of PRIORITY_BOARDS)
  test(`${board.id}: every mover, all constraints, submit and continue`, async ({
    page,
  }) => {
    let g = createPreview(board.rank, "board-" + board.id);
    for (let attempt = 1; attempt <= 2; attempt++) {
      g.attempt = attempt;
      g.world.reviewAttempt = attempt;
      if (boardFor(g).id === board.id) break;
    }
    expect(boardFor(g).id).toBe(board.id);
    g = action(g, { type: "board-start" });
    const raw = serialized(g);
    await page.addInitScript(
      ({ key, raw }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
      },
      { key: SAVE_KEY, raw },
    );
    await page.goto("/play");
    await expect(page.locator(".board-tasks > li")).toHaveCount(4);
    for (const task of board.tasks) {
      const up = page.getByRole("button", {
        name: `Move ${task.title} up`,
        exact: true,
      });
      const down = page.getByRole("button", {
        name: `Move ${task.title} down`,
        exact: true,
      });
      if (await up.isEnabled()) {
        await up.click();
        await down.click();
      } else {
        await down.click();
        await up.click();
      }
    }
    const desired = permutations(["a", "b", "c", "d"]).find(
      (order) => evaluatePlan(board, order).grade === 2,
    )!;
    expect(desired).toBeTruthy();
    for (let i = 0; i < desired.length; i++) {
      const current = await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).game.board.order,
        SAVE_KEY,
      );
      for (let n = current.indexOf(desired[i]); n > i; n--)
        await page
          .getByRole("button", {
            name: `Move ${board.tasks.find((t) => t.id === desired[i])!.title} up`,
            exact: true,
          })
          .click();
    }
    await page.getByRole("button", { name: /Submit plan/ }).click();
    await expect(
      page.getByRole("heading", { name: "Plan result: Fit", exact: true }),
    ).toBeVisible();
    let after = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game,
      SAVE_KEY,
    );
    expect(validGame(after)).toBe(true);
    expect(after.completed).toBe(1);
    expect(after.readiness).toBe(2);
    await page.locator(".feedback").getByRole("button").click();
    after = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game,
      SAVE_KEY,
    );
    expect(validGame(after)).toBe(true);
    expect(after.board).toBeNull();
  });

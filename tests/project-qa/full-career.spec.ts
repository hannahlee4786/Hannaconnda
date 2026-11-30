import { test, expect } from "@playwright/test";
import { QUESTION_BY_ID } from "../../src/content/catalog.ts";
import { SAVE_KEY, validGame } from "../../src/persistence/save.ts";
import { nextKind } from "../../src/core/career.ts";
import type { GameState } from "../../src/contracts/first-promotion.ts";

test("fresh Junior-to-CEO career through visible controls, all ranks and reloads", async ({
  page,
}, info) => {
  test.setTimeout(420000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const state = () =>
    page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game as GameState,
      SAVE_KEY,
    );
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  const visited = new Set<number>();
  let steps = 0;
  while (steps++ < 250) {
    const g = await state();
    visited.add(g.rank);
    expect(validGame(g)).toBe(true);
    if (g.rank === 8 && g.phase === "promoted") break;
    if (g.phase === "office") {
      const kind = nextKind(g);
      if (kind === "ordinary")
        await page.locator(".encounter-card").first().click({ timeout: 20000 });
      else if (kind === "inbox")
        await page.getByRole("button", { name: /Open Inbox Triage/ }).click();
      else if (kind === "meeting")
        await page
          .getByRole("button", { name: /Enter Meeting Rescue/ })
          .click({ timeout: 20000 });
      else
        await expect
          .poll(async () => (await state()).phase, { timeout: 20000 })
          .toBe("question");
    } else if (g.phase === "question") {
      const q = QUESTION_BY_ID[g.active!.questionIds[g.active!.step]];
      await page
        .getByRole("button", {
          name: q.choices.find((c) => c.grade === 2)!.text,
          exact: true,
        })
        .click();
    } else if (g.phase === "feedback") {
      if (g.active!.step === 0 && g.active!.kind === "ordinary") {
        await page.reload();
        await expect(page.locator(".feedback")).toBeVisible();
        expect(await state()).toEqual(g);
      }
      await page.locator(".feedback").getByRole("button").click();
    } else if (g.phase === "promoted") {
      await page.screenshot({
        path: `test-results/project-qa-career/${info.project.name}-rank-${g.rank}.png`,
      });
      await page.getByRole("button", { name: /Begin .* chapter/ }).click();
    } else throw Error("Unexpected career phase " + g.phase);
  }
  const end = await state();
  expect([...visited]).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(end.rank).toBe(8);
  expect(end.phase).toBe("promoted");
  expect(end.totals.misfires).toBe(0);
  expect(errors).toEqual([]);
  await page.screenshot({
    path: `test-results/project-qa-career/${info.project.name}-ceo.png`,
  });
  await page.reload();
  expect((await state()).rank).toBe(8);
});

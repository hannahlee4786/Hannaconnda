import { test, expect, type Page } from "@playwright/test";
import { QUESTION_BY_ID } from "../../src/content/catalog.ts";
import {
  directEncounter,
  type DirectorProvider,
} from "../../src/server/director.ts";
import { createCareer, offers } from "../../src/core/career.ts";
import { SAVE_KEY } from "../../src/persistence/save.ts";
const screenshotDir = "docs/verification/images/director";
async function saved(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).game,
    SAVE_KEY,
  );
}
async function clockIn(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await expect(page.locator(".encounter-card").first()).toBeEnabled();
}
async function enable(page: Page) {
  await page.getByLabel("Try AI situations", { exact: true }).check();
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

test("injected-provider encounter plays through the UI, freezes on reload and commits one phrase event", async ({
  page,
}, info) => {
  let requests = 0;
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/api/director", async (route) => {
    requests++;
    const { game, blueprintId, requestId } = route.request().postDataJSON(),
      b = QUESTION_BY_ID[blueprintId];
    const provider: DirectorProvider = {
      name: "injected",
      model: "browser-test-only",
      async call(input) {
        return {
          value:
            input.kind === "generate"
              ? {
                  scene: `The office is rehearsing a fictional vendor demonstration in a borrowed training room. Someone has left a cardboard mock-up on the conference table, and the guest screen has just come online. ${b.npc} sets the agenda beside it and turns to Jules. ${b.cue}`,
                  angle: "A vendor demo rehearsal",
                  cue: b.cue,
                  replies: b.choices.map(({ id, text }) => ({
                    id,
                    text: `My approach: ${text}`,
                  })),
                }
              : {
                  verdict: "accept",
                  bestChoiceId: b.choices.find((c) => c.grade === 2)!.id,
                  requiredFactsPreserved: true,
                  difficultyAppropriate: true,
                  distractorsPlausible: true,
                  assessments: b.choices.map(
                    ({ id, grade, reaction, explanation }) => ({
                      id,
                      grade,
                      reaction,
                      explanation,
                    }),
                  ),
                  reasons: [],
                },
          inputTokens: 300,
          outputTokens: 150,
        };
      },
    };
    await sleep(180);
    const result = await directEncounter(
      game,
      blueprintId,
      requestId,
      provider,
      new AbortController().signal,
    );
    expect(result.encounter).toBeTruthy();
    await route.fulfill({ json: result });
  });
  await clockIn(page);
  await enable(page);
  const before = await saved(page);
  await page.locator(".encounter-card").first().click();
  await expect(
    page.getByText("Preparing and checking your situation…"),
  ).toBeVisible();
  await expect(
    page.getByText("Injected-provider test situation / reviewed replies"),
  ).toBeVisible();
  const pending = await saved(page);
  expect(pending.active.encounter.provider).toBe("injected");
  expect(pending.readiness).toBe(before.readiness);
  expect(pending.learning.clock).toBe(before.learning.clock);
  await page.screenshot({
    path: `${screenshotDir}/${info.project.name}-accepted.png`,
    fullPage: true,
  });
  await page.reload();
  await expect(page.locator(".scene-text")).toHaveText(
    pending.active.encounter.question.scene,
  );
  expect((await saved(page)).active).toEqual(pending.active);
  expect(requests).toBe(1);
  const best = pending.active.encounter.question.choices.find(
    (c: { grade: number }) => c.grade === 2,
  );
  await page.getByRole("button", { name: best.text, exact: true }).click();
  await expect(page.locator(".feedback")).toBeVisible();
  const graded = await saved(page);
  expect(graded.learning.clock).toBe(before.learning.clock + 1);
  expect(graded.readiness).toBe(before.readiness + 2);
  await page.reload();
  expect((await saved(page)).learning).toEqual(graded.learning);
  await page.locator(".feedback").getByRole("button").click();
  expect((await saved(page)).learning.clock).toBe(graded.learning.clock);
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("real unconfigured endpoint offers authored continuation without changing points", async ({
  page,
}, info) => {
  await clockIn(page);
  await enable(page);
  const before = await saved(page);
  await page.locator(".encounter-card").first().click();
  await expect(
    page.getByRole("button", { name: "Use authored scene" }),
  ).toBeVisible();
  const failed = await saved(page);
  expect(failed.director.traces.at(-1).codes).toEqual(["unavailable"]);
  expect(failed.director.traces.at(-1).calls).toBe(0);
  expect(failed.phase).toBe("office");
  expect(failed.readiness).toBe(before.readiness);
  expect(failed.warnings).toBe(before.warnings);
  expect(failed.learning).toEqual(before.learning);
  await page.getByText("Practice notes", { exact: true }).click();
  await page.screenshot({
    path: `${screenshotDir}/${info.project.name}-unavailable.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Use authored scene" }).click();
  await expect(
    page.getByText("Authored situation", { exact: true }),
  ).toBeVisible();
  expect((await saved(page)).active.encounter).toBeNull();
});

test("cancelled preparation never scores and permits authored continuation", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/api/director", async (route) => {
    requests++;
    await sleep(350);
    await route.abort().catch(() => {});
  });
  await clockIn(page);
  await enable(page);
  const before = await saved(page);
  await page.locator(".encounter-card").first().click();
  await page.getByRole("button", { name: "Cancel preparation" }).click();
  await expect(
    page.getByText("AI preparation cancelled. No points or warnings changed."),
  ).toBeVisible();
  await sleep(450);
  expect((await saved(page)).phase).toBe("office");
  expect((await saved(page)).learning).toEqual(before.learning);
  await page.getByRole("button", { name: "Use authored scene" }).click();
  await expect(
    page.getByText("Authored situation", { exact: true }),
  ).toBeVisible();
  expect(requests).toBeLessThanOrEqual(1);
});

test("cross-tab conflict blocks a late response; preview AI never replaces the real save", async ({
  page,
  context,
}) => {
  await clockIn(page);
  const original = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  await page.goto("/test/3");
  await expect(page.locator(".encounter-card").first()).toBeEnabled();
  await enable(page);
  await page.locator(".encounter-card").first().click();
  await expect(
    page.getByRole("button", { name: "Use authored scene" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Use authored scene" }).click();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).toBe(original);
  await page.goto("/play");
  await expect(page.locator(".encounter-card").first()).toBeEnabled();
  await enable(page);
  await page.route("**/api/director", async (route) => {
    await sleep(500);
    await route.abort().catch(() => {});
  });
  await page.locator(".encounter-card").first().click();
  const other = await context.newPage();
  await other.goto("/");
  await other.evaluate((key) => {
    const value = JSON.parse(localStorage.getItem(key)!);
    value.settings.readable = !value.settings.readable;
    localStorage.setItem(key, JSON.stringify(value));
  }, SAVE_KEY);
  await expect(page.getByText(/Another tab changed the save/)).toBeVisible();
  await sleep(600);
  await expect(page.locator(".choices")).toHaveCount(0);
  await other.close();
});

test("API rejects foreign origins, illegal requests and oversized input before provider access", async ({
  request,
  baseURL,
}) => {
  const g = createCareer("api-guard");
  for (const payload of [
    { game: g, blueprintId: "unknown", requestId: crypto.randomUUID() },
    { game: {}, blueprintId: "kickoff", requestId: crypto.randomUUID() },
  ]) {
    const result = await request.post("/api/director", {
      headers: { Origin: baseURL! },
      data: payload,
    });
    expect([400, 409]).toContain(result.status());
  }
  const forbidden = await request.post("/api/director", {
    headers: { Origin: "https://example.com" },
    data: {
      game: g,
      blueprintId: offers(g)[0].id,
      requestId: crypto.randomUUID(),
    },
  });
  expect(forbidden.status()).toBe(403);
  const huge = await request.post("/api/director", {
    headers: { Origin: baseURL! },
    data: "x".repeat(64001),
  });
  expect(huge.status()).toBe(400);
});

import { test, expect } from "@playwright/test";
import { QUESTION_BY_ID } from "../../src/content/catalog.ts";
import { createPreview } from "../../src/core/preview.ts";
import {
  SAVE_KEY,
  DEFAULT_SETTINGS,
  writeSave,
  validGame,
} from "../../src/persistence/save.ts";
import {
  directEncounter,
  type DirectorProvider,
} from "../../src/server/director.ts";

test("VP gets an adaptive question with authored lingo replies, with checked feedback and practice evidence surviving reload", async ({
  page,
}, info) => {
  let raw = "";
  const game = createPreview(7, "adaptive-browser-vp");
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
  let requests = 0;
  await page.route("**/api/director", async (route) => {
    requests++;
    const { game, blueprintId, requestId } = route.request().postDataJSON();
    const q = QUESTION_BY_ID[blueprintId];
    const cue = `For this decision: ${q.cue}`;
    const provider: DirectorProvider = {
      name: "injected",
      model: "adaptive-browser-fixture",
      async call(input) {
        return {
          value:
            input.kind === "generate"
              ? {
                  scene: `The partner review is happening beside a prototype display in a borrowed training room. A handoff packet is on the table, and the guest screen shows a draft agenda while the team waits for a decision. ${cue}`,
                  cue,
                  angle: "A partner review with a new handoff setting",
                  replies: q.choices.map(({ id, text }) => ({
                    id,
                    text: `My approach: ${text}`,
                  })),
                }
              : {
                  verdict: "accept",
                  bestChoiceId: q.choices.find((c) => c.grade === 2)!.id,
                  requiredFactsPreserved: true,
                  difficultyAppropriate: true,
                  distractorsPlausible: true,
                  reasons: [],
                  assessments: q.choices.map(
                    ({ id, grade, reaction, explanation }) => ({
                      id,
                      grade,
                      reaction,
                      explanation: `For this decision, ${explanation[0].toLowerCase()}${explanation.slice(1)}`,
                    }),
                  ),
                },
          inputTokens: 300,
          outputTokens: 200,
        };
      },
    };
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
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/play");
  await page.getByText("Practice notes", { exact: true }).click();
  await expect(
    page.getByText(/Evaluate plausible executive tradeoffs/),
  ).toBeVisible();
  await page.getByLabel("Try AI situations", { exact: true }).check();
  await page.locator(".encounter-card").first().click();
  await expect(
    page.getByText("Injected-provider test situation / reviewed replies"),
  ).toBeVisible();
  let saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    SAVE_KEY,
  );
  const encounter = saved.game.active.encounter;
  expect(saved.schemaVersion).toBe(9);
  expect(encounter.adaptation.rank).toBe(7);
  expect(encounter.question.choices).toEqual(
    QUESTION_BY_ID[encounter.blueprintId].choices,
  );
  expect(encounter.question.cue).not.toBe(
    QUESTION_BY_ID[encounter.blueprintId].cue,
  );
  await expect(page.locator(".cue")).toContainText(encounter.question.cue);
  await expect(page.locator(".choices button")).toHaveCount(3);
  await page.screenshot({
    path: `outputs/adaptive-questions/${info.project.name}-vp-question.png`,
    fullPage: true,
  });
  await page.reload();
  await expect(page.locator(".scene-text")).toHaveText(
    encounter.question.scene,
  );
  expect(requests).toBe(1);
  const missed = encounter.question.choices.find(
    (c: { grade: number }) => c.grade === 1,
  );
  await page.getByRole("button", { name: missed.text, exact: true }).click();
  await expect(page.locator(".feedback")).toContainText(missed.explanation);
  saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    SAVE_KEY,
  );
  expect(saved.game.readiness).toBe(1);
  expect(saved.game.learning.recent.at(-1).choiceId).toBe(missed.id);
  expect(saved.game.learning.recent.at(-1).misconception).toBe(
    missed.explanation,
  );
  expect(saved.game.learning.recent.at(-1).practice.reframe).toBe(
    encounter.adaptation.reframe,
  );
  expect(validGame(saved.game)).toBe(true);
  await page.reload();
  await expect(page.locator(".feedback")).toContainText(missed.explanation);
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).game.learning.clock,
      SAVE_KEY,
    ),
  ).toBe(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `outputs/adaptive-questions/${info.project.name}-vp-feedback.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

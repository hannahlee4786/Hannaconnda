import { test, expect } from "@playwright/test";
import { DEMOS } from "../../src/content/demos.ts";
import { CHAPTERS, PHRASES } from "../../src/content/catalog.ts";
import { SAVE_KEY } from "../../src/persistence/save.ts";

test("every demo opens its activity without touching the career or calling AI", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  let calls = 0;
  await page.route("**/api/**", (route) => {
    calls++;
    return route.abort();
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const d of DEMOS) {
    await page.goto("/demo/" + d.id);
    await expect(
      page.getByRole("navigation", { name: "Feature demo" }),
    ).toContainText(d.title);
    if (["conversation", "inbox", "meeting", "review"].includes(d.id))
      await expect(page.locator(".choices button")).toHaveCount(3);
    if (d.id === "priority-board")
      await expect(page.locator(".board-tasks > li")).toHaveCount(4);
    if (["intern", "experienced-intern", "team", "portfolio"].includes(d.id))
      await expect(
        page
          .getByRole("dialog")
          .getByRole("button", { name: "Send Pip to work →", exact: true }),
      ).toBeVisible();
    if (d.id === "phrasebook")
      await expect(page.getByRole("dialog").locator("article")).toHaveCount(
        PHRASES.length,
      );
    if (d.id === "ai-situations")
      await expect(
        page.getByRole("checkbox", { name: "Try AI situations", exact: true }),
      ).toBeChecked();
    if (d.id === "ceo")
      await expect(page.locator(".id-role")).toContainText("CEO");
    expect(
      await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
    ).toBe(before);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  expect(calls).toBe(0);
  expect(errors).toEqual([]);
});

test("direct inbox demo completes a real packet and restarts on reload", async ({
  page,
}) => {
  await page.goto("/demo/inbox");
  await expect(page.locator(".inbox-queue li")).toHaveCount(3);
  for (const q of CHAPTERS[1].inbox) {
    await page
      .getByRole("button", {
        name: q.choices.find((c) => c.grade === 2)!.text,
        exact: true,
      })
      .click();
    await page.locator(".feedback").getByRole("button").click();
  }
  await expect(
    page.getByText("2 of 3 activities complete", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator(".inbox-queue li").first()).toHaveAttribute(
    "aria-current",
    "step",
  );
  await expect(
    page.getByText("1 of 3 activities complete", { exact: true }),
  ).toBeVisible();
});

test("demo shelf links all activities and levels and rejects unknown features", async ({
  page,
}) => {
  await page.goto("/demo");
  await expect(page.locator(".demo-grid article")).toHaveCount(DEMOS.length);
  await expect(page.locator(".demo-levels a")).toHaveCount(8);
  const response = await page.goto("/demo/not-a-feature");
  expect(response!.status()).toBe(404);
});

test("presentation captures show actual features on desktop and readable phone", async ({
  page,
}, info) => {
  if (info.project.name === "desktop")
    await page.setViewportSize({ width: 1280, height: 1250 });
  const shots = [
    ["conversation", "office"],
    ["intern", "intern"],
    ["priority-board", "priority-board"],
    ["phrasebook", "phrasebook"],
    ["ceo", "ceo"],
  ] as const;
  for (const [id, file] of shots) {
    await page.goto("/demo/" + id);
    await expect(
      page.getByRole("navigation", { name: "Feature demo" }),
    ).toBeVisible();
    if (id === "intern" || id === "phrasebook")
      await expect(page.getByRole("dialog")).toBeVisible();
    else if (id === "conversation")
      await expect(page.locator(".choices button")).toHaveCount(3);
    else if (id === "priority-board")
      await expect(page.locator(".board-tasks > li")).toHaveCount(4);
    else await expect(page.locator(".id-role")).toContainText("CEO");
    await page.screenshot({
      path: `docs/presentation/images/${info.project.name}-${file}.png`,
    });
  }
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/demo");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("long phrasebook keeps its Close control reachable", async ({ page }) => {
  await page.goto("/demo/phrasebook");
  const d = page.getByRole("dialog");
  await d
    .getByRole("heading", { name: "Push back", exact: true })
    .scrollIntoViewIfNeeded();
  await expect(
    d.getByRole("button", { name: "Close dialog", exact: true }),
  ).toBeInViewport();
  await d.getByRole("button", { name: "Close dialog", exact: true }).click();
  await expect(d).not.toBeVisible();
});

test("experienced crew demo shows recorded progress, supports undo and resets on reload", async ({
  page,
}) => {
  await page.goto("/demo/experienced-intern");
  const dialog = page.getByRole("dialog");
  await expect(page.locator(".id-role")).toContainText("Manager");
  await expect(dialog).toContainText("three live AI jobs");
  const notebook = dialog.locator(".team-notebook");
  await expect(notebook).toHaveAttribute("open", "");
  await expect(notebook).toContainText("3 jobs filed in this career");
  await expect(notebook).toContainText("Check the source");
  await expect(notebook).toContainText("Live test: habit saved");
  await notebook.getByText("Job history and evidence", { exact: true }).click();
  await expect(notebook).toContainText("First handoff: 10/12, live");
  await expect(notebook).toContainText("Release notes: 12/12, live");
  await expect(notebook).toContainText("A quiet exception: 11/12, live");
  await notebook
    .getByRole("button", { name: "Undo last saved habit", exact: true })
    .click();
  await expect(notebook).toContainText("No habits saved yet");
  await page.reload();
  await expect(
    page.getByRole("dialog").locator(".team-notebook"),
  ).toContainText("3 jobs filed");
  await expect(
    page.getByRole("dialog").locator(".team-notebook"),
  ).toContainText("Live test: habit saved");
});

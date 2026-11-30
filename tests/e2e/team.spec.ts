import { test, expect } from "@playwright/test";
import { SAVE_KEY } from "../../src/persistence/save.ts";
import {
  authoredProgram,
  execute,
  compareRuns,
  evaluationTasks,
} from "../../src/team/simulation.ts";
import { parseTask } from "../../src/team/tasks.ts";
const saved = (page: import("@playwright/test").Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).game, SAVE_KEY);
async function open(page: import("@playwright/test").Page, rank = 1) {
  await page.goto(rank === 1 ? "/" : "/test/" + rank);
  if (rank === 1)
    await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await page
    .getByRole("button", { name: "Open Team desk →", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Your goal:", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Assignment steps" }),
  ).toBeVisible();
  await expect(page.getByRole("dialog").locator("select")).toHaveCount(0);
}
test("authored intern review, specific coaching, reload and exactly one activity", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  await page.screenshot({
    path: `docs/verification/images/team-followup/${info.project.name}-instructions.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Save this brief", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Try practice (no AI)", exact: true })
    .click();
  await expect(
    page.getByText("2. Review the handoff", { exact: true }),
  ).toBeVisible();
  expect((await saved(page)).completed).toBe(0);
  await page.getByLabel("Check before promising", { exact: true }).check();
  await expect(page.getByText(/Candidate lesson:/)).toBeVisible();
  await page.screenshot({
    path: `docs/verification/images/team-followup/${info.project.name}-intern-review.png`,
    fullPage: true,
  });
  const before = await saved(page);
  await page.reload();
  await page
    .getByRole("button", { name: "Review team assignment", exact: true })
    .click();
  expect((await saved(page)).team).toEqual(before.team);
  await expect(
    page.getByLabel("Check before promising", { exact: true }),
  ).toBeChecked();
  await page
    .getByRole("button", {
      name: "Finish with corrections (+2)",
      exact: true,
    })
    .click();
  await expect(page.getByText("Handoff filed", { exact: true })).toBeVisible();
  let after = await saved(page);
  expect(after.completed).toBe(1);
  expect(after.readiness).toBe(2);
  expect(after.team.history[0].source).toBe("authored");
  expect(after.team.lessons).toEqual([]);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.reload();
  after = await saved(page);
  expect(after.team.finished).toBe(1);
  expect(after.completed).toBe(1);
  expect(errors).toEqual([]);
});
test("later ranks expose distinct bounded team, capacity and portfolio choices", async ({
  page,
}, info) => {
  for (const rank of [4, 5, 6, 7]) {
    await open(page, rank);
    const d = page.getByRole("dialog");
    if (rank >= 5)
      await expect(d.getByText(/^Choose up to 1 report\./)).toBeVisible();
    await expect(
      d.getByText(rank === 4 ? "Manage 2 colleagues" : "Manage 3 colleagues", {
        exact: true,
      }),
    ).toBeVisible();
    await page
      .getByRole("group", { name: "Assign C", exact: true })
      .getByRole("radio", { name: "Ada", exact: true })
      .check();
    await page
      .getByRole("group", { name: "Assign D", exact: true })
      .getByRole("radio", { name: rank === 4 ? "Ada" : "Ren", exact: true })
      .check();
    if (rank === 7) {
      await page
        .getByRole("group", { name: "First job", exact: true })
        .scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `docs/verification/images/team-followup/${info.project.name}-pixel-choices.png`,
        fullPage: true,
      });
    }
    await page
      .getByRole("group", { name: "Autonomy", exact: true })
      .getByRole("radio", { name: "Work independently", exact: true })
      .check();
    if (rank === 7)
      await page
        .getByRole("group", { name: "Protect this workstream", exact: true })
        .getByRole("radio", { name: "Research", exact: true })
        .check();
    await page
      .getByRole("button", { name: "Save this brief", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Try practice (no AI)", exact: true })
      .click();
    await expect(
      page.getByText("2. Review the handoff", { exact: true }),
    ).toBeVisible();
    if (rank === 7)
      await page.screenshot({
        path: `docs/verification/images/team-followup/${info.project.name}-portfolio.png`,
        fullPage: true,
      });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", {
        name: "Discard assignment without scoring",
        exact: true,
      })
      .click();
    await expect(
      page.getByRole("button", { name: "Save this brief", exact: true }),
    ).toBeVisible();
  }
});
test("provider failure and cancellation keep assignment reviewable and do not score", async ({
  page,
}) => {
  await page.route("**/api/team", (route) =>
    route.fulfill({ status: 503, json: { error: "unavailable" } }),
  );
  await open(page);
  await page
    .getByRole("button", { name: "Save this brief", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Run live assignment", exact: true })
    .click();
  await expect(page.getByText(/Live AI isn't available/)).toBeVisible();
  expect((await saved(page)).readiness).toBe(0);
  await page.unroute("**/api/team");
  await page.route("**/api/team", async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.fulfill({ json: { error: "late" } }).catch(() => {});
  });
  await page
    .getByRole("button", { name: "Run live assignment", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Cancel live preparation", exact: true })
    .click();
  await expect(page.getByText(/Preparation cancelled/)).toBeVisible();
  await page
    .getByRole("button", { name: "Try practice (no AI)", exact: true })
    .click();
  await expect(
    page.getByText("2. Review the handoff", { exact: true }),
  ).toBeVisible();
  expect((await saved(page)).completed).toBe(0);
});
test("fixture result and rejected comparison are honestly labeled and retained", async ({
  page,
}) => {
  await page.route("**/api/team", async (route) => {
    const { game, requestId, operation } = route.request().postDataJSON(),
      a = game.team.active,
      t = parseTask(a.taskId)!;
    let run = null,
      evaluation = null;
    if (operation === "assignment")
      run = execute(t, a.brief, authoredProgram(t, a.brief));
    else {
      const ts = evaluationTasks(t, game.team.finished),
        runs = ts.map((x) => execute(x, a.brief, authoredProgram(x, a.brief)));
      evaluation = compareRuns({
        id: requestId,
        parent: game.team.version,
        lesson: a.candidate,
        evidenceId: a.id,
        source: "fixture",
        before: runs,
        after: runs,
      });
    }
    await route.fulfill({
      json: {
        type: "team",
        requestId,
        taskId: t.id,
        source: "fixture",
        run,
        evaluation,
        error: null,
        calls: 2,
        model: "browser-fixture",
      },
    });
  });
  await open(page);
  await page
    .getByRole("button", { name: "Save this brief", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Run live assignment", exact: true })
    .click();
  await expect(page.getByText("Test fixture", { exact: true })).toBeVisible();
  await page.getByLabel("Check before promising", { exact: true }).check();
  await page
    .getByRole("button", {
      name: "Test lesson on unfamiliar work",
      exact: true,
    })
    .click();
  await expect(
    page.getByText(/No transfer gain without regression/).first(),
  ).toBeVisible();
  const g = await saved(page);
  expect(g.team.version).toBe(0);
  expect(g.team.lessons).toEqual([]);
  expect(g.team.evaluations[0].accepted).toBe(false);
  expect(g.team.evaluations[0].source).toBe("fixture");
  await page.reload();
  await page
    .getByRole("button", { name: "Review team assignment", exact: true })
    .click();
  await expect(
    page.getByText(/No transfer gain without regression/).first(),
  ).toBeVisible();
});
test("keyboard focus stays in dialog and returns to its office trigger", async ({
  page,
}) => {
  await open(page);
  const d = page.getByRole("dialog");
  const priority = d.getByRole("group", { name: "First job", exact: true });
  await priority
    .getByRole("radio", { name: "A. Verify packet", exact: true })
    .focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    priority.getByRole("radio", { name: "B. Release packet", exact: true }),
  ).toBeChecked();
  await page.keyboard.press("ArrowLeft");
  await expect(
    priority.getByRole("radio", { name: "A. Verify packet", exact: true }),
  ).toBeChecked();
  for (let i = 0; i < 22; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => !!document.activeElement?.closest("dialog")),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(d).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Open Team desk →", exact: true }),
  ).toBeFocused();
});
test("cross-tab conflict blocks team mutations and a CEO never invents team accomplishments", async ({
  page,
  context,
}) => {
  await open(page);
  await page
    .getByRole("button", { name: "Save this brief", exact: true })
    .click();
  const other = await context.newPage();
  await other.goto("/");
  await other.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify({
          ...JSON.parse(localStorage.getItem(key)!),
          savedAt: new Date(Date.now() + 1000).toISOString(),
        }),
      ),
    SAVE_KEY,
  );
  await expect(
    page.getByRole("button", { name: "Run live assignment", exact: true }),
  ).toBeDisabled();
  await page.goto("/test/8");
  await page.getByRole("button", { name: "Team desk", exact: true }).click();
  await expect(
    page.getByText("No team assignments recorded in this career.", {
      exact: true,
    }),
  ).toBeVisible();
});

test("team endpoint rejects illegal requests before provider access and fails honestly when disabled", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("button", { name: "Save this brief", exact: true })
    .click();
  const g = await saved(page),
    id = crypto.randomUUID();
  g.team.active.requestId = id;
  const body = { game: g, requestId: id, operation: "assignment" };
  const foreign = await page.request.post("/api/team", {
    headers: { origin: "https://foreign.example" },
    data: body,
  });
  expect(foreign.status()).toBe(403);
  const illegal = await page.request.post("/api/team", {
    headers: { origin: "http://127.0.0.1:3100" },
    data: { ...body, game: { ...g, team: { ...g.team, active: null } } },
  });
  expect(illegal.status()).toBe(409);
  const oversized = await page.request.post("/api/team", {
    headers: { origin: "http://127.0.0.1:3100" },
    data: "x".repeat(64001),
  });
  expect(oversized.status()).toBe(400);
  const response = await page.request.post("/api/team", {
    headers: { origin: "http://127.0.0.1:3100" },
    data: body,
  });
  expect(response.status()).toBe(200);
  const result = await response.json();
  expect(result.error).toBe("unavailable");
  expect(result.calls).toBe(0);
  expect(result.run).toBeNull();
  expect((await saved(page)).completed).toBe(0);
});
test("narrow readable delegation retains labels and stays inside its dialog", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await open(page, 7);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("checkbox", { name: /Readable text/ }).check();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page
    .getByRole("button", { name: "Open Team desk →", exact: true })
    .click();
  await expect(
    page.getByRole("group", { name: "Assign D", exact: true }),
  ).toBeVisible();
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.screenshot({
    path: `docs/verification/images/team-followup/${info.project.name}-readable-320.png`,
    fullPage: true,
  });
});

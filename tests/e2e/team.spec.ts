import { test, expect, type Page } from "@playwright/test";
import { SAVE_KEY } from "../../src/persistence/save.ts";
import {
  authoredProgram,
  execute,
  compareRuns,
  evaluationTasks,
} from "../../src/team/simulation.ts";
import { defaultBrief, parseTask } from "../../src/team/tasks.ts";
import { createCareer, reduceCareer } from "../../src/core/career.ts";
import { writeSave, DEFAULT_SETTINGS } from "../../src/persistence/save.ts";
const saved = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).game, SAVE_KEY);
async function open(page: Page, rank = 1) {
  await page.goto(rank === 1 ? "/" : "/test/" + rank);
  if (rank === 1)
    await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await page
    .getByRole("button", { name: "Open Team desk →", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").locator("select")).toHaveCount(0);
}
async function practice(page: Page) {
  await page.getByText("Try without live AI", { exact: true }).click();
  await page
    .getByRole("button", { name: "Play a practice job (no AI)", exact: true })
    .click();
}
async function mockTeam(page: Page, gain = false) {
  await page.route("**/api/team", async (route) => {
    const { game, requestId, operation } = route.request().postDataJSON(),
      a = game.team.active,
      t = parseTask(a.taskId)!;
    const source = gain ? "live" : "fixture";
    let run = null,
      evaluation = null;
    if (operation === "assignment")
      run = execute(t, a.brief, authoredProgram(t, a.brief));
    else {
      const ts = evaluationTasks(t, game.team.finished);
      const before = ts.map((x) =>
        execute(x, a.brief, authoredProgram(x, a.brief)),
      );
      evaluation = compareRuns({
        id: requestId,
        parent: game.team.version,
        lesson: a.candidate,
        evidenceId: a.id,
        source,
        before,
        after: gain
          ? ts.map((x) =>
              execute(x, a.brief, authoredProgram(x, a.brief, [a.candidate])),
            )
          : before,
      });
    }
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
        model: "browser-fixture",
      },
    });
  });
}
test("one-click practice, direct coaching, reload and one scored activity", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let calls = 0;
  await page.route("**/api/team", (r) => {
    calls++;
    return r.abort();
  });
  await open(page);
  await expect(page.getByText("Your AI intern", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Give Pip the job", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("radio")).toHaveCount(0);
  await page.screenshot({
    path: `docs/verification/images/team-simplified/${info.project.name}-job.png`,
  });
  await practice(page);
  await expect(
    page.getByText("Scripted practice — no live AI", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("The report didn’t match a checked source.").first(),
  ).toBeVisible();
  await page.getByText(/^Watch the agent’s moves/).click();
  await expect(
    page.getByText(
      "Wrote a report without the correct source: check the packet.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.screenshot({
    path: `docs/verification/images/team-simplified/${info.project.name}-handoff.png`,
  });
  expect((await saved(page)).completed).toBe(0);
  await page.getByRole("button", { name: /^Teach: Check the source/ }).click();
  await expect(
    page.getByText("Practice finished. No live habit saved.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Practice finished. No live habit saved.",
      exact: true,
    }),
  ).toBeFocused();
  let g = await saved(page);
  expect(g.team.lessons).toEqual([]);
  expect(g.team.evaluations[0].source).toBe("authored");
  await page.screenshot({
    path: `docs/verification/images/team-simplified/${info.project.name}-practice-test.png`,
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Review team assignment", exact: true })
    .click();
  expect((await saved(page)).team).toEqual(g.team);
  await expect(
    page.getByText("Practice finished. No live habit saved.", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "File handoff (+2)", exact: true })
    .click();
  await expect(page.getByText("Handoff filed", { exact: true })).toBeVisible();
  g = await saved(page);
  expect(g.completed).toBe(1);
  expect(g.readiness).toBe(2);
  expect(g.team.finished).toBe(1);
  expect(g.team.history[0].repaired).toBe(true);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.reload();
  expect((await saved(page)).completed).toBe(1);
  expect(calls).toBe(0);
  expect(errors).toEqual([]);
});
test("later ranks staff automatically and VP makes one understandable tradeoff", async ({
  page,
}, info) => {
  await mockTeam(page);
  for (const rank of [4, 5, 6, 7]) {
    await open(page, rank);
    const d = page.getByRole("dialog");
    await expect(
      d.getByRole("button", { name: "Give the crew the job", exact: true }),
    ).toBeVisible();
    if (rank === 7) {
      await page
        .getByRole("radio", { name: "Protect research", exact: true })
        .check();
      await page.screenshot({
        path: `docs/verification/images/team-simplified/${info.project.name}-vp.png`,
      });
    } else await expect(d.getByRole("radio")).toHaveCount(0);
    const request = page.waitForRequest("**/api/team");
    await page
      .getByRole("button", { name: "Give the crew the job", exact: true })
      .click();
    const g = (await request).postDataJSON().game;
    await expect(
      page.getByRole("region", { name: "Agent handoff" }),
    ).toBeVisible();
    expect(g.team.active.brief.owners[2]).toBe("ada");
    if (rank === 7) expect(g.team.active.brief.priority).toBe("research");
    expect(await d.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    await page.getByText("Leave this job", { exact: true }).click();
    await page
      .getByRole("button", { name: "Discard job", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Give the crew the job", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Your AI crew", { exact: true })).toBeVisible();
  }
});
test("failure and stop preserve the job, with practice recovery", async ({
  page,
}) => {
  await page.route("**/api/team", (route) =>
    route.fulfill({ status: 503, json: { error: "unavailable" } }),
  );
  await open(page);
  await page
    .getByRole("button", { name: "Give Pip the job", exact: true })
    .click();
  await expect(page.getByText(/Live AI isn't available/)).toBeVisible();
  const id = (await saved(page)).team.active.id;
  expect((await saved(page)).completed).toBe(0);
  await page.unroute("**/api/team");
  await page.route("**/api/team", async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.fulfill({ json: { error: "late" } }).catch(() => {});
  });
  await page
    .getByRole("button", { name: "Give Pip the job", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Stop and keep my progress", exact: true })
    .click();
  await expect(page.getByText(/Stopped. Your handoff/)).toBeVisible();
  expect((await saved(page)).team.active.id).toBe(id);
  await practice(page);
  await expect(
    page.getByRole("region", { name: "Agent handoff" }),
  ).toBeVisible();
});
test("fixture tie is retained as a rejected lesson, never evolution", async ({
  page,
}) => {
  await mockTeam(page);
  await open(page);
  await page
    .getByRole("button", { name: "Give Pip the job", exact: true })
    .click();
  await expect(page.getByText("Test fixture", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^Teach: Check the source/ }).click();
  await expect(
    page.getByText("That habit didn’t earn its place yet.", { exact: true }),
  ).toBeVisible();
  const g = await saved(page);
  expect(g.team.version).toBe(0);
  expect(g.team.lessons).toEqual([]);
  expect(g.team.evaluations[0].accepted).toBe(false);
});
test("mocked successful live comparison saves a habit and carries it to the next job", async ({
  page,
}, info) => {
  await mockTeam(page, true);
  await open(page);
  await page
    .getByRole("button", { name: "Give Pip the job", exact: true })
    .click();
  await page.getByRole("button", { name: /^Teach: Check the source/ }).click();
  await expect(
    page.getByText("Habit saved. Hello, v1.", { exact: true }),
  ).toBeVisible();
  let g = await saved(page);
  expect(g.team.lessons).toEqual(["verify"]);
  expect(g.team.memories).toHaveLength(1);
  expect(g.completed).toBe(0);
  await page.screenshot({
    path: `docs/verification/images/team-simplified/${info.project.name}-mocked-evolution.png`,
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Review team assignment", exact: true })
    .click();
  await expect(
    page.getByText("Habit saved. Hello, v1.", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "File handoff (+2)", exact: true })
    .click();
  g = await saved(page);
  expect(g.team.lessons).toEqual(["verify"]);
  expect(g.completed).toBe(1);
});
test("keyboard reaches the main action, traps focus and returns to office trigger", async ({
  page,
}) => {
  await open(page);
  const d = page.getByRole("dialog");
  await page
    .getByRole("button", { name: "Give Pip the job", exact: true })
    .focus();
  for (let i = 0; i < 14; i++) {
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
test("cross-tab conflict blocks delegation; CEO never invents accomplishments", async ({
  page,
  context,
}) => {
  await open(page);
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
    page.getByRole("button", { name: "Give Pip the job", exact: true }),
  ).toBeDisabled();
  await page.goto("/test/8");
  await page.getByRole("button", { name: "Team desk", exact: true }).click();
  await expect(
    page.getByText("No team assignments recorded in this career.", {
      exact: true,
    }),
  ).toBeVisible();
});
test("legacy saved brief resumes without changing staffing or review", async ({
  page,
}) => {
  const career = createCareer("legacy-brief");
  const ready = reduceCareer(career, {
    type: "team-start",
    brief: { ...defaultBrief(1), review: ["a"] },
    careerId: career.id,
    expectedRevision: career.revision,
  });
  expect(ready.ok).toBe(true);
  if (!ready.ok) return;
  let raw = "";
  writeSave(
    {
      setItem: (_, v) => {
        raw = v;
      },
      getItem: () => null,
      removeItem: () => {},
    },
    ready.state,
    DEFAULT_SETTINGS,
  );
  await page.goto("/");
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw,
  });
  await page.goto("/play");
  await page
    .getByRole("button", { name: "Review team assignment", exact: true })
    .click();
  await practice(page);
  expect((await saved(page)).team.active.brief.review).toEqual(["a"]);
});
test("team endpoint rejects foreign, illegal and oversized requests without provider access", async ({
  page,
}) => {
  await open(page);
  await practice(page);
  const g = await saved(page),
    id = crypto.randomUUID();
  g.team.active.requestId = id;
  const body = { game: g, requestId: id, operation: "assignment" };
  expect(
    (
      await page.request.post("/api/team", {
        headers: { origin: "https://foreign.example" },
        data: body,
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await page.request.post("/api/team", {
        headers: { origin: "http://127.0.0.1:3100" },
        data: { ...body, game: { ...g, team: { ...g.team, active: null } } },
      })
    ).status(),
  ).toBe(409);
  expect(
    (
      await page.request.post("/api/team", {
        headers: { origin: "http://127.0.0.1:3100" },
        data: "x".repeat(64001),
      })
    ).status(),
  ).toBe(400);
  const result = await (
    await page.request.post("/api/team", {
      headers: { origin: "http://127.0.0.1:3100" },
      data: body,
    })
  ).json();
  expect(result.error).toBe("unavailable");
  expect(result.calls).toBe(0);
  expect(result.run).toBeNull();
  expect((await saved(page)).completed).toBe(0);
});
test("320px readable text keeps job, coaching and comparison in bounds", async ({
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
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.screenshot({
    path: `docs/verification/images/team-simplified/${info.project.name}-readable-320.png`,
  });
  await practice(page);
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
});

test("a clean handoff can finish directly without inventing a lesson or repair", async ({
  page,
}) => {
  await page.route("**/api/team", async (route) => {
    const { game, requestId } = route.request().postDataJSON(),
      a = game.team.active,
      task = parseTask(a.taskId)!;
    const run = execute(
      task,
      a.brief,
      authoredProgram(task, a.brief, [
        "verify",
        "dependencies",
        "capacity",
        "escalate",
      ]),
    );
    await route.fulfill({
      json: {
        type: "team",
        requestId,
        taskId: task.id,
        source: "fixture",
        run,
        evaluation: null,
        error: null,
        calls: 0,
        model: "clean-browser-fixture",
      },
    });
  });
  await open(page);
  await page
    .getByRole("button", { name: "Give Pip the job", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "A clean handoff.", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^Teach:/ })).toHaveCount(0);
  await page
    .getByRole("button", { name: "File handoff (+2)", exact: true })
    .click();
  const g = await saved(page);
  expect(g.team.history[0].repaired).toBe(false);
  expect(g.team.lessons).toEqual([]);
  expect(g.readiness).toBe(2);
  expect(g.completed).toBe(1);
});

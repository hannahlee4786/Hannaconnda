import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { directorConfig } from "../src/server/budget.ts";
import { SAVE_KEY, readSave } from "../src/persistence/save.ts";

// Explicit operator action only; never imported by test:e2e or run in CI.
if (!process.argv.includes("--live"))
  throw Error(
    "Pass --live to authorize one bounded Groq Free encounter. No call made.",
  );
const config = directorConfig();
if (!config || config.provider !== "groq" || config.billingMode !== "free")
  throw Error("Configured, verified Groq Free plan is required. No call made.");
const url = new URL(
  process.argv.find((a) => a.startsWith("--url="))?.slice(6) ??
    "http://127.0.0.1:3200",
);
if (
  url.protocol !== "http:" ||
  !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
)
  throw Error("The live smoke target must be a local HTTP game server.");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.name));
const output = ".director-local/verification";
await mkdir(output, { recursive: true, mode: 0o700 });
let report;
try {
  await page.goto(url.href);
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await page.getByLabel("Try AI situations", { exact: true }).check();
  const before = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)).game,
    SAVE_KEY,
  );
  const responsePromise = page.waitForResponse(
    (r) => new URL(r.url()).pathname === "/api/director",
    { timeout: 25000 },
  );
  await page.locator(".encounter-card").first().click();
  const response = await responsePromise;
  const result = await response.json();
  if (!result.encounter) {
    report = {
      date: new Date().toISOString(),
      source: "live",
      provider: "groq",
      model: config.model,
      accepted: false,
      httpStatus: response.status(),
      trace: result.trace ?? null,
    };
    await writeFile(
      `${output}/groq-ui-latest.json`,
      JSON.stringify(report, null, 2),
      { mode: 0o600 },
    );
    throw Error(
      `No accepted live encounter: ${(result.trace?.codes ?? [result.error ?? "unknown"]).join(", ")}`,
    );
  }
  await page
    .getByText("Live AI situation / reviewed replies", { exact: true })
    .waitFor();
  const pending = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)).game,
    SAVE_KEY,
  );
  if (pending.active.encounter.provider !== "groq")
    throw Error("Encounter did not come from Groq.");
  await page.screenshot({
    path: `${output}/groq-live-desktop.png`,
    fullPage: true,
  });
  await page.reload();
  await page.locator(".choices").waitFor();
  const restored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)).game,
    SAVE_KEY,
  );
  if (JSON.stringify(restored.active) !== JSON.stringify(pending.active))
    throw Error("Pending encounter changed on reload.");
  const best = restored.active.encounter.question.choices.find(
    (c) => c.grade === 2,
  );
  await page.getByRole("button", { name: best.text, exact: true }).click();
  await page.locator(".feedback").waitFor();
  const graded = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)).game,
    SAVE_KEY,
  );
  if (
    graded.learning.clock !== before.learning.clock + 1 ||
    graded.readiness !== before.readiness + 2
  )
    throw Error(
      "Reply did not commit exactly one observation and reviewed grade.",
    );
  const persisted = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  if (
    readSave({
      getItem: () => persisted,
      setItem: () => {
        throw Error("read-only");
      },
      removeItem() {},
    }).kind !== "ok"
  )
    throw Error("Live save could not be validated.");
  await page.reload();
  await page.locator(".feedback").waitFor();
  const repeated = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)).game,
    SAVE_KEY,
  );
  if (JSON.stringify(repeated.learning) !== JSON.stringify(graded.learning))
    throw Error("Feedback reload changed learner memory.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: `${output}/groq-live-mobile-feedback.png`,
    fullPage: true,
  });
  if (
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  )
    throw Error("Mobile overflow");
  if (errors.length) throw Error("Browser errors occurred");
  report = {
    date: new Date().toISOString(),
    source: "live",
    provider: "groq",
    model: config.model,
    accepted: true,
    scene: pending.active.encounter.question.scene,
    blueprintId: pending.active.encounter.blueprintId,
    trace: result.trace,
    reloadStable: true,
    feedbackReloadStable: true,
    learningEventsAdded: 1,
    readinessAdded: 2,
    browserErrors: errors,
    isolatedBrowserContext: true,
  };
  await writeFile(
    `${output}/groq-ui-latest.json`,
    JSON.stringify(report, null, 2),
    { mode: 0o600 },
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}

import { test, expect, type Page } from "@playwright/test";
import { createCareer } from "../../src/core/career";
import { availableOffers, face, LOCATIONS } from "../../src/core/world";
import { QUESTION_BY_ID } from "../../src/content/catalog";
const KEY = "corporate-ladder:first-promotion:v1";
async function state(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).game,
    KEY,
  );
}
async function choose(page: Page, grade: number) {
  const game = await state(page);
  const q = QUESTION_BY_ID[game.active.questionIds[game.active.step]];
  await page
    .getByRole("button", {
      name: q.choices.find((c) => c.grade === grade)!.text,
      exact: true,
    })
    .click();
}
async function beginActivity(page: Page) {
  if (await page.getByRole("button", { name: "Open Inbox Triage" }).isVisible())
    await page.getByRole("button", { name: "Open Inbox Triage" }).click();
  else if (
    await page
      .getByRole("button", { name: "Enter promotion review" })
      .isVisible()
  )
    await page.getByRole("button", { name: "Enter promotion review" }).click();
  else await page.locator(".encounter-card").first().click();
}
async function clockIn(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Clock in" }).click();
  await expect(page).toHaveURL(/\/play$/);
}

test("complete a promotion with exact feedback/inbox reload and retained phrasebook", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await clockIn(page);
  for (let i = 0; i < 4; i++) {
    await beginActivity(page);
    let g = await state(page);
    const count = g.active.questionIds.length;
    for (let j = 0; j < count; j++) {
      await choose(page, 2);
      await expect(page.locator(".feedback")).toBeVisible();
      if (i === 1 && j === 0) {
        const before = await state(page);
        await page.reload();
        await expect(page.locator(".feedback")).toBeVisible();
        expect(await state(page)).toEqual(before);
      }
      await page.locator(".feedback").getByRole("button").click();
      g = await state(page);
    }
  }
  await expect(
    page.getByRole("heading", { name: "New title. Same coffee." }),
  ).toBeVisible();
  expect((await state(page)).rank).toBe(2);
  await page.getByRole("button", { name: "Open your phrasebook" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").locator("article")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "New title. Same coffee." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("two warnings lead to firing; restart keeps learning and clears warnings", async ({
  page,
}) => {
  await clockIn(page);
  await beginActivity(page);
  await choose(page, 0);
  await page.locator(".feedback").getByRole("button").click();
  await beginActivity(page);
  for (let i = 0; i < 3; i++) {
    await choose(page, 0);
    await page.locator(".feedback").getByRole("button").click();
  }
  await expect(
    page.getByRole("heading", { name: "A brief career. A strong exit." }),
  ).toBeVisible();
  const learned = (await state(page)).learning.discovered.length;
  await page.getByRole("button", { name: "Try another company" }).click();
  const fresh = await state(page);
  expect(fresh.warnings).toBe(0);
  expect(fresh.completed).toBe(0);
  expect(fresh.learning.discovered.length).toBe(learned);
});
test("invalid save stays untouched until explicit replacement or clear", async ({
  page,
}) => {
  await page.addInitScript((key) => localStorage.setItem(key, "{broken"), KEY);
  await page.goto("/");
  await expect(page.locator(".save-notice")).toContainText(
    "hasn’t been changed".replace("’", "'"),
  );
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe(
    "{broken",
  );
  await page.getByRole("button", { name: "Clock in" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Keep current career" }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe(
    "{broken",
  );
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Clear save and phrasebook" }).click();
  await page.getByRole("button", { name: "Clear everything" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), KEY),
  ).toBeNull();
});
test("settings persist, focus returns from dialog, and narrow layout does not overflow", async ({
  page,
}) => {
  await clockIn(page);
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  await page.getByRole("checkbox", { name: "Readable text" }).check();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await page.reload();
  await expect(page.locator(".game-shell")).toHaveClass(/readable/);
  await expect(page.locator(".game-shell")).toHaveClass(/still/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await beginActivity(page);
  const first = page.locator(".choices button").first();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".feedback")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});
test("save writes failing keep the playable session and show a recovery notice", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await clockIn(page);
  await expect(page.locator(".save-notice")).toContainText(
    "Progress isn't saving",
  );
  await page.locator(".encounter-card").first().click();
  await expect(page.locator(".choices button")).toHaveCount(3);
});
test("another tab changing progress pauses this tab until a deliberate choice", async ({
  page,
  context,
}) => {
  await clockIn(page);
  const second = await context.newPage();
  await second.goto("/");
  await second.getByRole("button", { name: "Settings", exact: true }).click();
  await second.getByRole("checkbox", { name: "Readable text" }).check();
  await expect(page.locator(".save-notice")).toContainText(
    "Another tab changed",
  );
  await expect(page.locator(".encounter-card").first()).toBeDisabled();
  await page.getByRole("button", { name: "Reload saved progress" }).click();
  await expect(page.locator(".encounter-card").first()).toBeEnabled();
  await second.close();
});

test("an unanswered scene restores and repeated clicks apply one reply", async ({
  page,
}) => {
  await clockIn(page);
  await beginActivity(page);
  const before = await state(page);
  await page.reload();
  await expect(page.locator(".choices button")).toHaveCount(3);
  expect(await state(page)).toEqual(before);
  await page
    .locator(".choices button")
    .first()
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect(page.locator(".feedback")).toBeVisible();
  const after = await state(page);
  expect(after.revision).toBe(before.revision + 1);
  expect(after.active.answers.length).toBe(1);
  expect(after.completed).toBe(1);
});

test("a low-readiness attempt retries at the same rank with learning retained", async ({
  page,
}) => {
  await clockIn(page);
  for (let activity = 0; activity < 3; activity++) {
    await beginActivity(page);
    const count = (await state(page)).active.questionIds.length;
    for (let item = 0; item < count; item++) {
      await choose(page, 1);
      await page.locator(".feedback").getByRole("button").click();
    }
  }
  const next = await state(page);
  expect(next.phase).toBe("office");
  expect(next.rank).toBe(1);
  expect(next.attempt).toBe(2);
  await expect(
    page.getByRole("heading", {
      name: "Passed over for promotion",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".assignment")).toContainText("Attempt 2");
  expect(next.readiness).toBe(0);
  expect(next.learning.discovered.length).toBeGreaterThan(0);
});

test("dialogue retains the player anchor and reduced motion freezes decorative actions", async ({
  page,
}) => {
  await clockIn(page);
  await beginActivity(page);
  await expect(page.locator(".world-player")).toHaveAttribute(
    "data-action",
    "idle",
  );
  expect(
    await page
      .locator(".scene-jules")
      .evaluate((el) => el.getAnimations().length),
  ).toBe(0);
  await page.keyboard.press("1");
  await expect(page.locator(".feedback")).toBeVisible();
  await expect(
    page.locator('.world-npc[data-speaker="true"] .pixel-actor'),
  ).toHaveAttribute("data-motion", /positive|thoughtful/);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.keyboard.press("Escape");
  expect(
    await page
      .locator(".office-art")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

test("walking, NPC round trip, plant persistence and menu pause", async ({
  page,
}, testInfo) => {
  await clockIn(page);
  const room = page.getByRole("region", { name: "Walkable office" });
  const original = (await state(page)).world;
  await room.focus();
  await page.keyboard.down("ArrowRight");
  await expect(page.locator(".world-player")).toHaveAttribute(
    "data-action",
    "walk",
  );
  await expect
    .poll(async () => (await state(page)).world.x)
    .toBeGreaterThan(original.x);
  await page.keyboard.up("ArrowRight");
  expect((await state(page)).world.facing).toBe("right");
  const careerBeforeWater = await state(page);
  const bounds = (await room.boundingBox())!;
  await room.click({
    position: { x: bounds.width * 0.45, y: bounds.height * 0.54 },
  });
  await expect(
    page.getByRole("button", { name: "Water plant", exact: true }),
  ).toBeEnabled({ timeout: 10000 });
  await page.getByRole("button", { name: "Walk up", exact: true }).click();
  await page.keyboard.press("e");
  await expect.poll(async () => (await state(page)).world.watered).toBe(true);
  await expect(page.locator(".plant-water-effect")).toHaveClass(/is-watering/);
  expect((await state(page)).totals).toEqual(careerBeforeWater.totals);
  expect((await state(page)).revision).toBe(careerBeforeWater.revision);
  await expect(page.locator(".watering-sprite")).toHaveCSS(
    "background-position-x",
    "50%",
  );
  await page.screenshot({
    path: `docs/verification/images/later-career/junior-regression/plant-watered-${testInfo.project.name}.png`,
    fullPage: true,
  });
  const before = await state(page);
  await page.reload();
  await expect(page.locator(".plant-water-effect")).toHaveClass(/is-watered/);
  await expect(page.locator(".plant-target")).toHaveCount(0);
  await page.keyboard.press("e");
  await expect(page.locator(".world-status")).toContainText("enough water");
  expect((await state(page)).world).toEqual(before.world);
  const npc = page.locator('.world-npc[data-eligible="true"]').first();
  await npc.click();
  const talk = page
    .locator(".world-actions")
    .getByRole("button", { name: /Talk to/ });
  await expect(talk).toBeEnabled({ timeout: 10000 });
  await talk.click();
  await expect(page.locator(".choices button")).toHaveCount(3);
  const atDialogue = (await state(page)).world;
  const speaker = page.locator('.world-npc[data-speaker="true"]');
  const person = (await speaker.getAttribute("data-person"))!;
  await expect(speaker).toHaveAttribute(
    "data-facing",
    face(LOCATIONS[person], atDialogue),
  );
  await expect(speaker).toHaveAttribute("data-speaking", "true");
  expect(atDialogue.facing).toBe(face(atDialogue, LOCATIONS[person]));
  await page.screenshot({
    path: `docs/verification/images/later-career/junior-regression/world-conversation-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await room.focus();
  await page.keyboard.press("ArrowDown");
  expect((await state(page)).world).toEqual(atDialogue);
  await choose(page, 2);
  await page.locator(".feedback").getByRole("button").click();
  await expect(room).toBeFocused();
  expect((await state(page)).world.x).toBe(atDialogue.x);
  expect((await state(page)).world.y).toBe(atDialogue.y);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(room).toHaveAttribute("data-paused", "true");
  const menuWorld = (await state(page)).world;
  await page.keyboard.press("ArrowLeft");
  expect((await state(page)).world).toEqual(menuWorld);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Walk down", exact: true }).click();
  expect((await state(page)).world.facing).toBe("down");
  await page.screenshot({
    path: `docs/verification/images/later-career/junior-regression/world-${testInfo.project.name}.png`,
    fullPage: true,
  });
});

test("scheduled review waits for a menu, starts once, and reload cannot repeat scoring", async ({
  page,
}, testInfo) => {
  await clockIn(page);
  for (let i = 0; i < 3; i++) {
    await beginActivity(page);
    const count = (await state(page)).active.questionIds.length;
    for (let j = 0; j < count; j++) {
      await choose(page, 2);
      await page.locator(".feedback").getByRole("button").click();
    }
  }
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.waitForTimeout(2700);
  expect((await state(page)).phase).toBe("office");
  await page.keyboard.press("Escape");
  await expect
    .poll(async () => (await state(page)).phase, { timeout: 15000 })
    .toBe("question");
  const review = await state(page);
  expect(review.world.review).toBe("delivered");
  expect(review.active.kind).toBe("review");
  await page.reload();
  expect(await state(page)).toEqual(review);
  for (let i = 0; i < 2; i++) {
    await choose(page, 2);
    await page.locator(".feedback").getByRole("button").click();
  }
  expect((await state(page)).rank).toBe(2);
  await page.screenshot({
    path: `docs/verification/images/later-career/junior-regression/world-promotion-${testInfo.project.name}.png`,
    fullPage: true,
  });
});

test("zero Fits recap has a complete visible numeral", async ({
  page,
}, testInfo) => {
  await clockIn(page);
  for (let i = 0; i < 4; i++) {
    await beginActivity(page);
    const count = (await state(page)).active.questionIds.length;
    for (let j = 0; j < count; j++) {
      await choose(page, 2);
      await page.locator(".feedback").getByRole("button").click();
    }
  }
  // Visual fixture: isolate zero in the FIRST recap slot, independent of scoring.
  await page.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key)!);
    save.game.totals.fits = 0;
    localStorage.setItem(key, JSON.stringify(save));
  }, KEY);
  await page.reload();
  const fits = page.locator(".recap strong").first();
  await expect(fits).toHaveText("0");
  const metrics = await fits.evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    line: parseFloat(getComputedStyle(el).lineHeight),
    overflow: getComputedStyle(el).overflow,
  }));
  expect(metrics.height).toBeGreaterThan(metrics.line);
  expect(metrics.overflow).toBe("visible");
  await page.screenshot({
    path: `docs/verification/images/later-career/junior-regression/zero-fits-${testInfo.project.name}.png`,
    fullPage: true,
  });
});

test("walls, furniture and people are solid for held keyboard input", async ({
  page,
}) => {
  await clockIn(page);
  const seed = Array.from({ length: 100 }, (_, i) => `collision-${i}`).find(
    (s) => availableOffers(createCareer(s))[0]?.npc === "robin",
  )!;
  for (const fixture of [
    { x: 104, y: 140, key: "ArrowLeft", expectedX: 104 },
    { x: 16, y: 96, key: "ArrowLeft", expectedX: 16 },
    { x: 136, y: 132, key: "ArrowLeft", expectedX: 136 },
  ]) {
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.evaluate(
      ({ key, fixture, seed }) => {
        const s = JSON.parse(localStorage.getItem(key)!);
        s.game.seed = seed;
        Object.assign(s.game.world, {
          x: fixture.x,
          y: fixture.y,
          cast:
            fixture.expectedX === 136
              ? [
                  {
                    person: "robin",
                    x: 112,
                    y: 132,
                    facing: "down",
                    state: "present",
                  },
                ]
              : [],
        });
        localStorage.setItem(key, JSON.stringify(s));
      },
      { key: KEY, fixture, seed },
    );
    await page.reload();
    await page.getByRole("region", { name: "Walkable office" }).focus();
    await page.keyboard.down(fixture.key);
    await page.waitForTimeout(800);
    await page.keyboard.up(fixture.key);
    expect((await state(page)).world.x).toBe(fixture.expectedX);
    expect((await state(page)).world.y).toBe(fixture.y);
  }
});

test("reduced motion preserves movement and facing without cycling frames", async ({
  page,
}) => {
  await clockIn(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.keyboard.press("Escape");
  await page.getByRole("region", { name: "Walkable office" }).focus();
  const before = (await state(page)).world.x;
  await page.keyboard.down("ArrowRight");
  await expect
    .poll(async () => (await state(page)).world.x)
    .toBeGreaterThan(before);
  expect(
    await page
      .locator(".locomotion-sprite")
      .evaluate((el) => el.getAnimations().length),
  ).toBe(0);
  await page.keyboard.up("ArrowRight");
  expect((await state(page)).world.facing).toBe("right");
});

test("coworkers leave and arrive with chapter flow, including a reload in transit", async ({
  page,
}, testInfo) => {
  await clockIn(page);
  await expect(page.locator(".world-npc")).toHaveCount(1);
  await beginActivity(page);
  await choose(page, 2);
  await page.locator(".feedback").getByRole("button").click();
  await expect(page.locator('.world-npc[data-state="leaving"]')).toBeVisible();
  const before = await state(page);
  const actor = before.world.cast[0];
  await expect
    .poll(async () => {
      const a = (await state(page)).world.cast[0];
      return !a || a.x !== actor.x || a.y !== actor.y;
    })
    .toBe(true);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const frozen = await state(page);
  await page.reload();
  expect((await state(page)).completed).toBe(frozen.completed);
  expect((await state(page)).revision).toBe(frozen.revision);
  const after = (await state(page)).world.cast[0];
  if (after) {
    expect(after.person).toBe(actor.person);
    expect(
      Math.abs(after.x - 296) + Math.abs(after.y - 88),
    ).toBeLessThanOrEqual(
      Math.abs(frozen.world.cast[0].x - 296) +
        Math.abs(frozen.world.cast[0].y - 88),
    );
  }
  await expect(page.locator(".world-npc")).toHaveCount(0, { timeout: 10000 });
  await expect(
    page.getByText("Synergia Systems is fictional.", { exact: false }),
  ).not.toBeVisible();
  await page.screenshot({
    path: `docs/verification/images/later-career/junior-regression/world-quiet-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await beginActivity(page);
  for (let i = 0; i < 3; i++) {
    await choose(page, 2);
    await page.locator(".feedback").getByRole("button").click();
  }
  await expect(page.locator('.world-npc[data-state="arriving"]')).toBeVisible();
  await expect(page.locator('.world-npc[data-state="present"]')).toBeVisible({
    timeout: 10000,
  });
  await expect(page.locator(".world-npc")).toHaveCount(1);
  expect((await state(page)).completed).toBe(2);
  expect((await state(page)).totals.fits).toBe(4);
});

test("plant E respects proximity, menus and cancelled alignment", async ({
  page,
}) => {
  await clockIn(page);
  await page.keyboard.press("e");
  expect((await state(page)).world.watered).toBe(false);
  const room = page.getByRole("region", { name: "Walkable office" });
  const box = (await room.boundingBox())!;
  await room.click({
    position: { x: box.width * 0.425, y: box.height * 0.6 },
  });
  await expect(
    page.getByRole("button", { name: "Water plant", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.keyboard.press("e");
  expect((await state(page)).world.watered).toBe(false);
  await page.keyboard.press("Escape");
  await page.keyboard.press("e");
  await page.getByRole("button", { name: "Walk down", exact: true }).click();
  await page.waitForTimeout(800);
  expect((await state(page)).world.watered).toBe(false);
});

import { test, expect } from "@playwright/test";
import { createPreview } from "../../src/core/preview";
import { desiredPerson, DOOR, walkable } from "../../src/core/world";
import { writeSave, DEFAULT_SETTINGS } from "../../src/persistence/save";
const KEY = "corporate-ladder:first-promotion:v1";
test("every working office keeps live NPC feet outside the full furniture edges", async ({
  page,
}, info) => {
  test.setTimeout(90000);
  for (let rank = 1; rank <= 7; rank++) {
    const g = createPreview(rank, `edge-browser-${rank}`);
    g.world = { ...g.world, x: 296, y: 140, cast: [] };
    g.world.cast = [
      { person: desiredPerson(g)!, ...DOOR, state: "arriving", facing: "down" },
    ];
    let raw = "";
    expect(
      writeSave(
        {
          getItem: () => raw,
          setItem: (_k, v) => {
            raw = v;
          },
          removeItem: () => {},
        },
        g,
        DEFAULT_SETTINGS,
      ),
    ).toBe(true);
    await page.goto("/");
    await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
      key: KEY,
      raw,
    });
    await page.goto("/play");
    const samples = await page.evaluate(async () => {
      const points: { x: number; y: number }[] = [];
      await new Promise<void>((resolve, reject) => {
        const start = Date.now();
        const timer = setInterval(() => {
          const actor = document.querySelector<HTMLElement>(".world-npc");
          if (actor) {
            points.push({
              x: Math.round(parseFloat(actor.style.left) * 3.2),
              y: Math.round(parseFloat(actor.style.top) * 1.8),
            });
            if (actor.dataset.state === "present") {
              clearInterval(timer);
              resolve();
            }
          }
          if (Date.now() - start > 15000) {
            clearInterval(timer);
            reject(Error("NPC did not finish arriving"));
          }
        }, 20);
      });
      return points;
    });
    expect(samples.length).toBeGreaterThan(5);
    for (const point of samples)
      expect(walkable(point), `rank ${rank}: ${JSON.stringify(point)}`).toBe(
        true,
      );
    if (rank === 7)
      await page.screenshot({
        path: `docs/verification/images/later-career/vp-furniture-route-${info.project.name}.png`,
        fullPage: true,
      });
  }
});

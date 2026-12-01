import recordedIntern from "../content/experienced-intern.json" with { type: "json" };
import { GameSchema } from "../contracts/first-promotion.ts";
import { DEMOS, type DemoId } from "../content/demos.ts";
import { PHRASES } from "../content/catalog.ts";
import { EXTRA_ORDINARY } from "../content/phrase-expansion.ts";
import { createPreview } from "./preview.ts";
import {
  currentQuestion,
  offers,
  reduceCareer,
  type ActionPayload,
} from "./career.ts";
import { EMPTY_ATTRIBUTES } from "../team/attributes.ts";
import { initialCast } from "./world.ts";
import type { GameState } from "../contracts/first-promotion.ts";

// Demo routes use the same transitions as normal play, in a temporary career.
// The experienced demo restores recorded live evidence; other demos start fresh.
// No request, score or saved habit is fabricated to showcase an AI result.
export function createDemo(id: DemoId, seed: string): GameState {
  const demo = DEMOS.find((d) => d.id === id);
  if (!demo) throw new RangeError("Unknown demo");
  if (id === "experienced-intern") return GameSchema.parse(recordedIntern);
  let game = createPreview(demo.rank, seed);
  const apply = (payload: ActionPayload) => {
    const result = reduceCareer(game, {
      ...payload,
      careerId: game.id,
      expectedRevision: game.revision,
    } as Parameters<typeof reduceCareer>[1]);
    if (!result.ok) throw new Error(`Invalid demo transition: ${payload.type}`);
    game = result.state;
  };
  const finishActivity = () => {
    apply({ type: "start", questionId: offers(game)[0]?.id });
    while (
      game.active &&
      (game.phase === "question" || game.phase === "feedback")
    ) {
      if (game.phase === "question") {
        const q = currentQuestion(game)!;
        apply({
          type: "reply",
          sessionId: game.active.id,
          questionId: q.id,
          choiceId: q.choices.find((c) => c.grade === 2)!.id,
        });
      } else apply({ type: "continue", sessionId: game.active.id });
    }
  };
  if (id === "inbox" || id === "meeting") {
    finishActivity();
    apply({ type: "start" });
  } else if (id === "review") {
    for (let i = 0; i < 7; i++) finishActivity();
    apply({ type: "start" });
  } else if (id === "priority-board") apply({ type: "board-start" });
  else if (id === "phrasebook")
    game.learning.discovered = PHRASES.map((p) => p.id);
  else if (id === "ai-situations") apply({ type: "director-mode", mode: "ai" });
  else if (id === "conversation") {
    // Pick a seed that exposes a new authored scenario through normal offer selection.
    const originalSeed = game.seed;
    for (let i = 0; i < 200; i++) {
      game.seed = `${originalSeed}:demo:${i}`;
      const q = offers(game).find((q) =>
        EXTRA_ORDINARY[1].some((x) => x.id === q.id),
      );
      if (q) {
        apply({ type: "start", questionId: q.id });
        break;
      }
    }
    if (!game.active) throw new Error("No new phrase demo available");
  }
  if (["intern", "team", "portfolio"].includes(id)) {
    // Explicit sample currency lets a presenter show training without editing a save.
    // Performance still comes from a real validated live or scripted task run.
    game.team.training = { earned: 3, spent: { ...EMPTY_ATTRIBUTES } };
  }
  game.world.cast = initialCast(game);
  return game;
}

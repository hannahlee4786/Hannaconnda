import { test } from "node:test";
import assert from "node:assert/strict";
import {
  INBOX,
  ORDINARY,
  QUESTIONS,
  REVIEWS,
  PHRASES,
  validateContent,
} from "../../src/content/catalog.ts";
test("catalog has complete first-chapter pools and valid references", () => {
  assert.deepEqual(validateContent(), []);
  assert.equal(ORDINARY.length, 6);
  assert.equal(INBOX.length, 3);
  assert.equal(REVIEWS.length, 4);
  assert.equal(new Set(PHRASES.map((p) => p.id)).size, PHRASES.length);
});
test("every choice has useful bounded text, a reaction, a cue and a reason", () => {
  for (const q of QUESTIONS) {
    assert.ok(q.cue.length > 10 && q.cue.length <= 200);
    assert.ok(q.scene.length <= 600);
    for (const c of q.choices) {
      assert.ok(c.text.length <= 180);
      assert.ok(c.reaction.length > 5 && c.reaction.length <= 200);
      assert.ok(c.explanation.length > 20 && c.explanation.length <= 300);
    }
  }
});

test("edited player-facing copy preserves published clues, reply IDs and grading", async () => {
  const { QUESTIONS: published } =
    await import("../../src/content/catalog-v4.ts");
  for (const original of published) {
    const current = QUESTIONS.find((q) => q.id === original.id)!;
    assert.equal(current.scene, original.scene);
    assert.equal(current.cue, original.cue);
    assert.deepEqual(
      current.choices.map(({ id, text, grade, phraseId }) => ({
        id,
        text,
        grade,
        phraseId,
      })),
      original.choices.map(({ id, text, grade, phraseId }) => ({
        id,
        text,
        grade,
        phraseId,
      })),
    );
  }
});

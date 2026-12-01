import { test } from "node:test";
import assert from "node:assert/strict";
import {
  minorReplyAllowed,
  applyMinorEdits,
} from "../../src/director/reply-policy.ts";
import { QUESTION_BY_ID, CHAPTERS } from "../../src/content/catalog.ts";
import { createCareer } from "../../src/core/career.ts";
import { createPreview } from "../../src/core/preview.ts";
import {
  directEncounter,
  type DirectorProvider,
} from "../../src/server/director.ts";
import { adaptationPlan } from "../../src/director/adaptation.ts";
import { observeReply, focusPhrase } from "../../src/director/practice.ts";
import { validEncounter } from "../../src/director/contracts.ts";

test("small reference edits preserve corporate lingo while actions, negation, owners and deadlines cannot change", () => {
  const b = QUESTION_BY_ID.handoff,
    c = b.choices[0];
  assert.ok(
    minorReplyAllowed(
      c.text,
      c.text.replace("the file", "this attachment"),
      c.phraseId,
    ),
  );
  for (const text of [
    c.text.replace("I'll send", "I won't send"),
    c.text.replace("now", "tomorrow"),
    c.text.replace("I dropped the ball. ", ""),
    c.text.replace("I'll", "Robin will"),
  ])
    assert.equal(minorReplyAllowed(c.text, text, c.phraseId), false, text);
  assert.deepEqual(applyMinorEdits(b, []), b.choices);
  assert.deepEqual(
    applyMinorEdits(b, [{ id: c.id, text: "I'll send it tomorrow." }]),
    b.choices,
  );
});

test("one generation/review pair adapts the scene, preserves authored feedback and applies only safe reference tweaks", async () => {
  const game = createPreview(2, "scene-first"),
    b = QUESTION_BY_ID.eng_challenge_ordinary_receipt;
  let calls = 0;
  const provider: DirectorProvider = {
    name: "injected",
    model: "scene-first-test",
    async call(input) {
      calls++;
      assert.equal(input.maxOutputTokens, 1000);
      if (input.kind === "generate") {
        const schema = input.schema as { properties: Record<string, unknown> };
        assert.ok(schema.properties.minorEdits);
        assert.ok(!schema.properties.replies);
        assert.match(JSON.stringify(input.data), /untestedLingo/);
        return {
          value: {
            scene:
              "A supplier rehearsal is starting in a borrowed training room. Robin has the old handoff note beside a cardboard prototype and needs the missing attachment before the next discussion.",
            cue: b.cue,
            angle: "A rehearsal handoff",
            minorEdits: [
              {
                id: b.choices[0].id,
                text: b.choices[0].text.replace("the file", "this attachment"),
              },
              { id: b.choices[1].id, text: "I'll send it tomorrow." },
            ],
          },
          inputTokens: 200,
          outputTokens: 100,
        };
      }
      const data = input.data as { choices: { id: string; text: string }[] };
      assert.equal(
        data.choices.find((c) => c.id === b.choices[1].id)!.text,
        b.choices[1].text,
      );
      assert.ok(!JSON.stringify(input.data).includes('"grade"'));
      assert.ok(!JSON.stringify(input.data).includes('"explanation"'));
      return {
        value: {
          verdict: "accept",
          bestChoiceId: b.choices[0].id,
          requiredFactsPreserved: true,
          reasons: [],
        },
        inputTokens: 100,
        outputTokens: 40,
      };
    },
  };
  const r = await directEncounter(
    game,
    b.id,
    crypto.randomUUID(),
    provider,
    new AbortController().signal,
  );
  assert.ok(r.encounter);
  assert.ok(validEncounter(r.encounter));
  assert.equal(calls, 2);
  assert.match(r.encounter.question.choices[0].text, /close the loop/);
  assert.match(r.encounter.question.choices[0].text, /this attachment/);
  for (let i = 0; i < 3; i++) {
    assert.equal(
      r.encounter.question.choices[i].reaction,
      b.choices[i].reaction,
    );
    assert.equal(
      r.encounter.question.choices[i].explanation,
      b.choices[i].explanation,
    );
    assert.equal(
      r.encounter.question.choices[i].phraseId,
      b.choices[i].phraseId,
    );
    assert.equal(r.encounter.question.choices[i].grade, b.choices[i].grade);
  }
});

test("scenario context includes rank, level, correct and incorrect results, and remaining untested lingo", () => {
  const g = createCareer("coverage"),
    q = CHAPTERS[1].ordinary[0],
    phrase = focusPhrase(q)!;
  const fresh = adaptationPlan(g, q);
  assert.equal(fresh.rank, 1);
  assert.equal(fresh.targetLingo!.status, "untested");
  assert.ok(fresh.untestedLingo.some((p) => p.id === phrase));
  observeReply(
    g.learning,
    q,
    q.choices.find((c) => c.grade === 0)!,
  );
  const missed = adaptationPlan(g, q);
  assert.equal(missed.mode, "revisit");
  assert.equal(missed.recentResults.incorrect, 1);
  assert.ok(!missed.untestedLingo.some((p) => p.id === phrase));
  for (let i = 0; i < 2; i++)
    observeReply(
      g.learning,
      q,
      q.choices.find((c) => c.grade === 2)!,
    );
  const learned = adaptationPlan(g, q);
  assert.equal(learned.mode, "transfer");
  assert.equal(learned.level, 2);
  assert.equal(learned.recentResults.correct, 2);
  assert.equal(learned.targetLingo!.status, "secure");
});

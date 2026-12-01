import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createCareer,
  currentQuestion,
  offers,
  reduceCareer,
  rankRules,
} from "../../src/core/career.ts";
import { createPreview } from "../../src/core/preview.ts";
import {
  CHAPTERS,
  QUESTION_BY_ID,
  QUESTIONS,
} from "../../src/content/catalog.ts";
import {
  CHALLENGE_QUESTIONS,
  isChallenge,
} from "../../src/content/challenges.ts";
import {
  ADVANCED_PHRASES,
  ADVANCED_QUESTIONS,
} from "../../src/content/advanced-lingo.ts";
import { adaptationPlan } from "../../src/director/adaptation.ts";
import {
  observeReply,
  focusPhrase,
  questionEstimate,
} from "../../src/director/practice.ts";
import {
  validEncounter,
  type Encounter,
} from "../../src/director/contracts.ts";
import {
  directEncounter,
  type DirectorProvider,
  type ProviderInput,
} from "../../src/server/director.ts";
import {
  DEFAULT_SETTINGS,
  readSave,
  writeSave,
  validGame,
} from "../../src/persistence/save.ts";
import { SaveSchema as FrozenV8 } from "../../src/contracts/career-v8.ts";
import { act, reply, advance } from "./helpers.ts";

const signal = () => new AbortController().signal;
const storage = () => ({
  raw: "",
  getItem() {
    return this.raw;
  },
  setItem(_key: string, value: string) {
    this.raw = value;
  },
  removeItem() {},
});
async function encounter(
  game = createCareer("adaptive"),
  change?: (i: ProviderInput) => unknown,
) {
  const q = QUESTION_BY_ID[offers(game)[0].id];
  const provider: DirectorProvider = {
    name: "injected",
    model: "adaptive-fixture-only",
    async call(input) {
      const value =
        change?.(input) ??
        (input.kind === "generate"
          ? {
              scene: `A supplier rehearsal has moved to the downstairs training room. The team has set a cardboard prototype beside the guest screen and is checking the handoff packet before visitors arrive. ${q.cue}`,
              angle: "A new handoff setting",
              cue: q.cue,
              replies: q.choices.map(({ id, text }) => ({
                id,
                text: `My approach: ${text}`,
              })),
            }
          : {
              verdict: "accept",
              bestChoiceId: q.choices.find((c) => c.grade === 2)!.id,
              requiredFactsPreserved: true,
              reasons: [],
              difficultyAppropriate: true,
              distractorsPlausible: true,
              assessments: q.choices.map(
                ({ id, grade, reaction, explanation }) => ({
                  id,
                  grade,
                  reaction,
                  explanation: `In this setting, ${explanation[0].toLowerCase()}${explanation.slice(1)}`,
                }),
              ),
            });
      return { value, inputTokens: 300, outputTokens: 200 };
    },
  };
  return directEncounter(game, q.id, crypto.randomUUID(), provider, signal());
}

test("rank challenges advance, professional authored alternatives are offered, and success unlocks transfer", () => {
  assert.equal(CHALLENGE_QUESTIONS.length, 24);
  const challenges = new Set<string>();
  for (let rank = 1; rank <= 7; rank++) {
    const game = createPreview(rank, "ranked"),
      q = offers(game)[0];
    const fresh = adaptationPlan(game, q);
    assert.equal(fresh.level, rank);
    challenges.add(fresh.challenge);
    if (rank >= 2) assert.ok(isChallenge(q));
    for (let i = 0; i < 2; i++)
      observeReply(
        game.learning,
        q,
        q.choices.find((c) => c.grade === 2)!,
      );
    const practiced = adaptationPlan(game, q);
    assert.equal(practiced.level, rank + 1);
    assert.equal(practiced.mode, "transfer");
    assert.equal(practiced.streak, 2);
  }
  assert.equal(challenges.size, 7);
});

test("advanced vocabulary enters in rank order with playable distinctions and discoverable phrase cards", () => {
  assert.equal(ADVANCED_PHRASES.length, 6);
  for (let rank = 2; rank <= 7; rank++) {
    const q = ADVANCED_QUESTIONS[rank - 2],
      phrase = ADVANCED_PHRASES[rank - 2];
    assert.ok(CHAPTERS[rank as 2].ordinary.some((c) => c.id === q.id));
    assert.equal(focusPhrase(q), phrase.id);
    assert.equal(
      adaptationPlan(createPreview(rank, "vocabulary"), q).rank,
      rank,
    );
    assert.ok(
      phrase.meaning.length > 30 &&
        phrase.fit.length > 30 &&
        phrase.misuse.length > 30,
    );
  }
});

test("missed questions without an idiom return after cooldown and retain their own teaching evidence", () => {
  const q = QUESTION_BY_ID.r4_ordinary_1;
  assert.equal(focusPhrase(q), null);
  let returns = 0;
  for (let i = 0; i < 100; i++) {
    const game = createPreview(4, `plain-language-${i}`);
    observeReply(
      game.learning,
      q,
      q.choices.find((c) => c.grade === 0)!,
    );
    assert.equal(game.learning.phrases.length, 0);
    assert.equal(game.learning.questions!.length, 1);
    game.learning.clock += 3;
    if (offers(game)[0].id === q.id) returns++;
    assert.equal(adaptationPlan(game, q).mode, "revisit");
  }
  assert.ok(returns > 60, `${returns}/100 returned`);
});

test("promotion reviews prioritize an earlier missed review question", () => {
  const game = createPreview(6, "missed-review");
  const rules = rankRules(6),
    q = CHAPTERS[6].reviews[0];
  game.completed = rules.outcomes;
  game.readiness = rules.readiness;
  game.world.review = "queued";
  observeReply(
    game.learning,
    q,
    q.choices.find((c) => c.grade === 0)!,
  );
  game.learning.clock += 3;
  const started = act(game, { type: "start" });
  assert.ok(started.active!.questionIds.includes(q.id));
  assert.ok(validGame(started));
});

test("question and phrase history for the full catalog fit the existing save limit and corrupt question estimates are rejected", () => {
  const game = createCareer("full-catalog-history");
  for (const q of QUESTIONS)
    observeReply(
      game.learning,
      q,
      q.choices.find((c) => c.grade === 0)!,
    );
  assert.equal(game.learning.questions!.length, QUESTIONS.length);
  const s = storage();
  assert.ok(writeSave(s, game, DEFAULT_SETTINGS));
  assert.ok(s.raw.length < 64000);
  const restored = readSave(s);
  assert.equal(restored.kind, "ok");
  if (restored.kind === "ok")
    assert.deepEqual(restored.save.game!.learning, game.learning);
  game.learning.questions![0].observations++;
  assert.equal(writeSave(s, game, DEFAULT_SETTINGS), false);
});

test("v8 recent outcomes keep a plain-language miss useful before a question table exists", () => {
  const game = createPreview(4, "older-plain-language"),
    q = QUESTION_BY_ID.r4_ordinary_1;
  observeReply(
    game.learning,
    q,
    q.choices.find((c) => c.grade === 0)!,
  );
  const filler = CHAPTERS[4].ordinary[0];
  for (let i = 0; i < 3; i++)
    observeReply(
      game.learning,
      filler,
      filler.choices.find((c) => c.grade === 2)!,
    );
  delete game.learning.questions;
  for (const e of game.learning.recent) {
    delete e.choiceId;
    delete e.practice;
    delete e.misconception;
  }
  const legacy = {
    schemaVersion: 8,
    contentVersion: game.contentVersion,
    savedAt: new Date().toISOString(),
    game,
    settings: DEFAULT_SETTINGS,
  };
  assert.ok(FrozenV8.safeParse(legacy).success);
  const s = storage();
  s.raw = JSON.stringify(legacy);
  const before = s.raw;
  const loaded = readSave(s);
  assert.equal(loaded.kind, "ok");
  assert.equal(s.raw, before);
  assert.equal(questionEstimate(game.learning, q.id)!.observations, 1);
  assert.equal(adaptationPlan(game, q).mode, "revisit");
  assert.equal(
    game.learning.questions,
    undefined,
    "Planning does not mutate a migrated save",
  );
  observeReply(
    game.learning,
    q,
    q.choices.find((c) => c.grade === 2)!,
  );
  assert.equal(questionEstimate(game.learning, q.id)!.observations, 2);
  assert.ok(writeSave(s, game, DEFAULT_SETTINGS));
});

test("a committed miss changes the teaching plan and framing, and a miss never becomes generator failure evidence", async () => {
  let game = createCareer("miss-reframe");
  const result = await encounter(game);
  assert.ok(result.encounter);
  const e = result.encounter,
    q = e.question;
  game = act(game, { type: "start", questionId: q.id, encounter: e });
  const before = structuredClone(game.learning);
  // Starting and restoring a question do not count as practice.
  const s = storage();
  assert.ok(writeSave(s, game, DEFAULT_SETTINGS));
  const pending = readSave(s);
  assert.equal(pending.kind, "ok");
  if (pending.kind === "ok")
    assert.deepEqual(pending.save.game!.learning, before);
  game = reply(game, 0);
  const plan = adaptationPlan(game, q);
  assert.equal(plan.mode, "revisit");
  assert.equal(plan.level, game.rank);
  assert.ok(plan.misconception);
  assert.equal(
    plan.misconception,
    q.choices.find((c) => c.grade === 0)!.explanation,
  );
  assert.notEqual(plan.reframe, e.adaptation!.reframe);
  assert.equal(
    plan.framingEvidence.reduce((n, f) => n + f.attempts, 0),
    1,
  );
  assert.equal(
    game.learning.recent[0].choiceId,
    q.choices.find((c) => c.grade === 0)!.id,
  );
  assert.deepEqual(game.learning.recent[0].practice, {
    level: e.adaptation!.level,
    mode: e.adaptation!.mode,
    reframe: e.adaptation!.reframe,
  });
  assert.deepEqual(game.director.critiques, []);
  assert.ok(writeSave(s, game, DEFAULT_SETTINGS));
  const restored = readSave(s);
  assert.equal(restored.kind, "ok");
  if (restored.kind === "ok")
    assert.deepEqual(adaptationPlan(restored.save.game!, q), plan);
  assert.equal(advance(game).learning.clock, 1);
});

test("review sees authored replies and challenge, but never the target grades, student error, or answer key", async () => {
  const game = createPreview(7, "blind-vp");
  let sawGenerate = false,
    sawReview = false;
  const result = await encounter(game, (input) => {
    const text = JSON.stringify(input.data);
    const schema = JSON.stringify(input.schema);
    assert.ok(
      !schema.includes("prefixItems"),
      "Provider schemas use homogeneous arrays, not tuple-only keywords",
    );
    if (input.kind === "generate") {
      sawGenerate = true;
      assert.match(text, /practicePlan/);
      assert.match(text, /executive tradeoffs/);
    } else {
      sawReview = true;
      assert.ok(!text.includes("My approach:"));
      for (const key of [
        '"grade"',
        '"explanation"',
        '"bestChoiceId"',
        '"misconception"',
        '"practicePlan"',
      ])
        assert.ok(!text.includes(key), key);
    }
  });
  assert.ok(sawGenerate && sawReview && result.encounter);
  assert.equal(result.trace.calls, 2);
});

test("authored lingo and feedback stay intact when a retired provider proposes full rewrites", async () => {
  const game = createPreview(7, "fixed-lingo");
  const result = await encounter(game);
  assert.ok(result.encounter);
  assert.deepEqual(
    result.encounter.question.choices,
    QUESTION_BY_ID[result.encounter.blueprintId].choices,
  );
  assert.equal(result.encounter.adaptation!.replyPolicy, "authored-minor");
  assert.equal(result.trace.calls, 2);
});

test("scene generation preserves deterministic scoring and cannot change IDs, phrase tags, or their checked grade mapping", async () => {
  let game = createPreview(4, "frozen-replies");
  const result = await encounter(game);
  assert.ok(result.encounter);
  const e = result.encounter,
    base = QUESTION_BY_ID[e.blueprintId];
  assert.deepEqual(
    e.question.choices.map((c) => c.text),
    base.choices.map((c) => c.text),
  );
  assert.ok(validEncounter(e));
  const wrongPlan = structuredClone(e);
  wrongPlan.adaptation!.level++;
  assert.equal(
    reduceCareer(game, {
      type: "start",
      questionId: e.blueprintId,
      encounter: wrongPlan,
      careerId: game.id,
      expectedRevision: game.revision,
    }).ok,
    false,
  );
  for (const mutate of [
    (x: Encounter) => {
      x.question.choices[0].grade = 0;
    },
    (x: Encounter) => {
      x.question.choices[0].id = "invented";
    },
    (x: Encounter) => {
      x.question.choices[0].phraseId = "invented";
    },
    (x: Encounter) => {
      x.adaptation!.assessments[0].grade = 0;
    },
    (x: Encounter) => {
      x.question.choices[0].text = "An altered response after the review.";
    },
    (x: Encounter) => {
      x.question.choices[0].explanation =
        "An altered explanation after the review.";
    },
  ]) {
    const invalid = structuredClone(e);
    mutate(invalid);
    assert.equal(validEncounter(invalid), false);
  }
  game = act(game, { type: "start", questionId: e.blueprintId, encounter: e });
  assert.deepEqual(currentQuestion(game), e.question);
  const s = storage();
  assert.ok(writeSave(s, game, DEFAULT_SETTINGS));
  let restored = readSave(s);
  assert.equal(restored.kind, "ok");
  if (restored.kind === "ok") game = restored.save.game!;
  game = reply(game, 2);
  assert.equal(game.readiness, 2);
  assert.equal(game.learning.recent.length, 1);
  assert.ok(validGame(game));
  assert.ok(writeSave(s, game, DEFAULT_SETTINGS));
  restored = readSave(s);
  assert.equal(restored.kind, "ok");
  assert.equal(
    reduceCareer(game, {
      type: "reply",
      careerId: game.id,
      expectedRevision: game.revision,
      questionId: e.blueprintId,
      sessionId: game.active!.id,
      choiceId: base.choices[0].id,
    }).ok,
    false,
  );
});

test("published v8 pending scenes migrate read-only, and corrupt grade evidence stays protected", () => {
  let game = createCareer("v8-pending");
  const q = offers(game)[0];
  game = act(game, { type: "start", questionId: q.id });
  const s = storage();
  const prior = {
    schemaVersion: 8,
    contentVersion: game.contentVersion,
    savedAt: new Date().toISOString(),
    game,
    settings: DEFAULT_SETTINGS,
  };
  assert.ok(FrozenV8.safeParse(prior).success);
  s.raw = JSON.stringify(prior);
  const before = s.raw;
  const restored = readSave(s);
  assert.equal(restored.kind, "ok");
  assert.equal(s.raw, before);
  if (restored.kind === "ok") {
    assert.equal(restored.save.schemaVersion, 9);
    assert.deepEqual(restored.save.game, game);
  }
  const corrupt = structuredClone(prior);
  corrupt.game.readiness = 2;
  s.raw = JSON.stringify(corrupt);
  assert.equal(readSave(s).kind, "invalid");
});

test("missed concepts beat new advanced material after cooldown at every rank", () => {
  for (let rank = 2; rank <= 7; rank++) {
    let prioritized = 0;
    for (let i = 0; i < 100; i++) {
      const game = createPreview(rank, `missed-${i}`);
      const q = CHAPTERS[rank as 2].ordinary[0];
      observeReply(
        game.learning,
        q,
        q.choices.find((c) => c.grade === 0)!,
      );
      game.learning.clock = 4;
      if (focusPhrase(offers(game)[0]) === focusPhrase(q)) prioritized++;
    }
    assert.ok(prioritized > 60, `${rank}: ${prioritized}/100`);
  }
});

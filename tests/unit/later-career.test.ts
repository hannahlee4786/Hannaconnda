import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createCareer,
  nextKind,
  rankRules,
  reduceCareer,
  normalizeMeeting,
  currentQuestion,
} from "../../src/core/career.ts";
import {
  CHAPTERS,
  QUESTION_BY_ID,
  type Grade,
} from "../../src/content/catalog.ts";
import { meetingFor } from "../../src/content/later-career.ts";
import {
  GameSchema,
  type GameState,
} from "../../src/contracts/first-promotion.ts";
import {
  DEFAULT_SETTINGS,
  readSave,
  writeSave,
  validGame,
} from "../../src/persistence/save.ts";
import {
  reviewDue,
  tickActors,
  present,
  canStart,
} from "../../src/core/world.ts";
import { officeForGame } from "../../src/content/offices.ts";
import { act, start, reply, advance } from "./helpers.ts";
function durable(g: GameState) {
  assert.ok(
    GameSchema.safeParse(g).success,
    JSON.stringify(GameSchema.safeParse(g)),
  );
  assert.ok(validGame(g), JSON.stringify(g));
  let raw = "";
  const storage = {
    getItem: () => raw,
    setItem: (_k: string, v: string) => {
      raw = v;
    },
    removeItem: () => {},
  };
  assert.ok(writeSave(storage, g, DEFAULT_SETTINGS));
  const r = readSave(storage);
  assert.equal(r.kind, "ok");
  if (r.kind === "ok") assert.deepEqual(r.save.game, g);
  return g;
}
function full(g: GameState, grade: Grade = 2) {
  g = durable(start(g));
  do {
    g = durable(reply(g, grade));
    g = durable(advance(g));
  } while (g.phase === "question");
  return g;
}
const careers: GameState[] = [];
let career = createCareer("all-ranks");
for (let rank = 1; rank <= 7; rank++) {
  if (career.phase === "promoted")
    career = act(career, { type: "enter-chapter" });
  careers[rank] = structuredClone(career);
  for (let n = 0; n < rankRules(rank).outcomes + 1; n++) career = full(career);
}
test("full Junior-to-CEO path persists every reply, feedback, promotion and new office", () => {
  assert.equal(career.rank, 8);
  assert.equal(career.phase, "promoted");
  assert.equal(officeForGame(career).rank, 8);
  assert.equal(career.active, null);
  assert.equal(career.attempt, 1);
  for (const type of ["start", "enter-chapter", "enter-engineer"] as const)
    assert.equal(
      reduceCareer(career, {
        type,
        careerId: career.id,
        expectedRevision: career.revision,
      }).ok,
      false,
    );
  for (let rank = 3; rank <= 7; rank++) {
    const g = careers[rank];
    assert.equal(g.rank, rank);
    assert.equal(g.attempt, 1);
    assert.equal(g.world.reviewRank, rank);
    const pool = CHAPTERS[rank as 3 | 4 | 5 | 6 | 7];
    assert.ok(pool.ordinary.length >= rankRules(rank).outcomes - 1);
    assert.ok(pool.reviews.length > rankRules(rank).reviewQuestions);
  }
});
test("all meeting branches keep first reply, persist, and commit only one aggregate outcome", () => {
  for (let rank = 3; rank <= 7; rank++)
    for (const a of [0, 1, 2] as Grade[])
      for (const b of [0, 1, 2] as Grade[]) {
        let g = full(careers[rank]);
        assert.equal(nextKind(g), "meeting");
        g = durable(start(g));
        const before = structuredClone(g),
          packet = meetingFor(g.active!.questionIds[0])!;
        g = durable(reply(g, a));
        assert.equal(g.completed, before.completed);
        assert.equal(g.warnings, before.warnings);
        assert.equal(g.outcomeGrade, null);
        assert.equal(g.active!.questionIds[1], packet.followups[a].id);
        const bad = structuredClone(g);
        bad.active!.questionIds[1] =
          packet.followups[((a + 1) % 3) as Grade].id;
        assert.equal(validGame(bad), false);
        g = durable(advance(g));
        assert.ok(
          currentQuestion(g)!.scene.includes(
            before.active
              ? QUESTION_BY_ID[before.active.questionIds[0]].choices.find(
                  (c) => c.grade === a,
                )!.text
              : "",
          ),
        );
        g = durable(reply(g, b));
        const score = normalizeMeeting([a, b]);
        assert.equal(g.completed, before.completed + 1);
        assert.equal(g.readiness, before.readiness + score);
        assert.equal(g.warnings, score === 0 ? 1 : 0);
        const duplicate = reduceCareer(g, {
          type: "reply",
          careerId: g.id,
          expectedRevision: g.revision - 1,
          sessionId: g.active!.id,
          questionId: currentQuestion(g)!.id,
          choiceId: currentQuestion(g)!.choices[0].id,
        });
        assert.equal(duplicate.ok, false);
        durable(advance(g));
      }
});
test("rank-specific review thresholds, one warning per failed review, retry mini-game alternation and single-rank demotion", () => {
  for (let rank = 3; rank <= 7; rank++) {
    let ready = careers[rank];
    for (let i = 0; i < rankRules(rank).outcomes; i++) ready = full(ready);
    const rules = rankRules(rank);
    for (let encoded = 0; encoded < 3 ** rules.reviewQuestions; encoded++) {
      let n = encoded;
      const grades: Grade[] = [];
      for (let j = 0; j < rules.reviewQuestions; j++) {
        grades.push((n % 3) as Grade);
        n = Math.floor(n / 3);
      }
      let g = durable(start(ready));
      for (const [i, grade] of grades.entries()) {
        g = durable(reply(g, grade));
        if (i < grades.length - 1) assert.equal(g.warnings, 0);
        g = durable(advance(g));
      }
      const pass =
        grades.reduce<number>((a, b) => a + b, 0) >= rules.reviewPoints;
      assert.equal(g.rank, pass ? rank + 1 : rank);
      assert.equal(g.phase, pass ? "promoted" : "office");
      assert.equal(g.warnings, pass ? 0 : 1);
      if (!pass) {
        assert.equal(g.attempt, 2);
        g = full(g);
        assert.equal(nextKind(g), "inbox");
        g = durable(start(g));
        assert.equal(g.active!.questionIds.length, 3);
        for (let i = 0; i < 3; i++) {
          g = durable(reply(g, 0));
          if (i < 2) assert.equal(g.rank, rank);
          g = durable(advance(g));
        }
        assert.equal(g.rank, rank - 1);
        assert.equal(g.warnings, 0);
        assert.equal(g.attempt, 1);
        assert.equal(g.world.reviewRank, rank - 1);
        assert.equal(officeForGame(g).rank, rank - 1);
      }
    }
  }
});
test("exact readiness threshold queues review; one point short retries and changes mini-game schedule", () => {
  for (let rank = 3; rank <= 7; rank++)
    for (const offset of [-1, 0]) {
      const rules = rankRules(rank);
      let g = careers[rank];
      let deficit = rules.outcomes * 2 - (rules.readiness + offset);
      for (let i = 0; i < rules.outcomes; i++) {
        const grade = i !== 1 && deficit > 0 ? 1 : 2;
        if (grade === 1) deficit--;
        g = full(g, grade);
      }
      assert.equal(deficit, 0);
      assert.equal(g.rank, rank);
      assert.equal(g.warnings, 0);
      if (offset === 0) {
        assert.equal(g.readiness, rules.readiness);
        assert.equal(g.completed, rules.outcomes);
        assert.equal(g.world.review, "queued");
      } else {
        assert.equal(g.completed, 0);
        assert.equal(g.attempt, 2);
        assert.equal(g.world.review, "waiting");
        g = full(g);
        assert.equal(nextKind(g), "inbox");
      }
    }
});
test("higher-rank review arrives only at safe idle and no pending review is redelivered", () => {
  for (let rank = 3; rank <= 7; rank++) {
    let g = careers[rank];
    for (let i = 0; i < rankRules(rank).outcomes; i++) g = full(g);
    for (
      let i = 0;
      i < 400 &&
      (!present(g, "mara") || g.world.cast.some((a) => a.state !== "present"));
      i++
    )
      g = { ...g, world: tickActors(g) };
    assert.equal(reviewDue(g, true), true);
    assert.equal(reviewDue(g, false), false);
    g = durable(start(g));
    assert.equal(reviewDue(g, true), false);
  }
});
test("published main v4 careers migrate read-only at every pending/feedback state and Senior can continue", () => {
  const fixture = JSON.parse(
    readFileSync(
      new URL("../fixtures/published-engineer-v4.json", import.meta.url),
      "utf8",
    ),
  );
  for (const save of fixture.saves) {
    const raw = JSON.stringify(save);
    let writes = 0;
    const storage = {
      getItem: () => raw,
      setItem: () => {
        writes++;
      },
      removeItem: () => {},
    };
    const result = readSave(storage);
    assert.equal(
      result.kind,
      "ok",
      `${save.game.rank} ${save.game.phase} ${save.game.active?.kind}`,
    );
    assert.equal(writes, 0);
    if (result.kind === "ok") {
      const g = result.save.game!;
      durable(g);
      assert.deepEqual(g.learning, {
        ...save.game.learning,
        clock: 0,
        phrases: [],
        recent: [],
      });
      assert.deepEqual(g.totals, save.game.totals);
      assert.equal(result.save.schemaVersion, 8);
      if (g.phase === "promoted" && g.rank === 3) {
        const continued = durable(act(g, { type: "enter-chapter" }));
        assert.equal(continued.rank, 3);
        assert.equal(continued.phase, "office");
        assert.equal(continued.attempt, 1);
      }
    }
  }
});
test("tampered rank, branch, review totals and v4 future-content IDs cannot migrate", () => {
  let g = full(careers[7]);
  g = start(g);
  const bad = structuredClone(g);
  bad.active!.questionIds[0] = "eng_scope";
  assert.equal(validGame(bad), false);
  const raw = JSON.parse(
    readFileSync(
      new URL("../fixtures/published-engineer-v4.json", import.meta.url),
      "utf8",
    ),
  ).saves[0];
  raw.game.seen = ["r7_ordinary_0"];
  const result = readSave({
    getItem: () => JSON.stringify(raw),
    setItem: () => {},
    removeItem: () => {},
  });
  assert.equal(result.kind, "invalid");
  const terminal = { ...career, phase: "office" as const, result: null };
  assert.equal(validGame(terminal), false);
});

test("Meeting Rescue waits for Dev and keeps the matching speaker present", () => {
  let g = full(careers[3]);
  assert.equal(nextKind(g), "meeting");
  g = { ...g, world: { ...g.world, cast: [] } };
  assert.equal(canStart(g), false);
  for (let i = 0; i < 400 && !present(g, "dev"); i++)
    g = { ...g, world: tickActors(g) };
  assert.equal(canStart(g), true);
  g = start(g);
  assert.equal(g.active!.kind, "meeting");
  assert.equal(present(g, "dev"), true);
  assert.deepEqual(tickActors(g), g.world);
});

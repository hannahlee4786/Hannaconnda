import { test } from "node:test";
import assert from "node:assert/strict";
import {
  reflection,
  assessExperiment,
  INCUMBENT,
  CANDIDATE,
  type TrialEvidence,
} from "../../src/director/strategy.ts";
import { createCareer } from "../../src/core/career.ts";
import { act } from "./helpers.ts";
import { STRATEGY_VERSION } from "../../src/director/contracts.ts";
test("reflection proposes one bounded context change only from repeated content failures", () => {
  assert.equal(
    reflection([
      { code: "provider_error", count: 100 },
      { code: "budget", count: 100 },
    ]),
    null,
  );
  assert.equal(reflection([{ code: "ambiguous_best", count: 1 }]), null);
  const proposal = reflection([{ code: "ambiguous_best", count: 2 }]);
  assert.equal(proposal?.status, "proposed");
  assert.equal(proposal?.id, CANDIDATE);
  let g = createCareer("reflection");
  for (let i = 0; i < 2; i++)
    g = act(g, {
      type: "director-result",
      trace: {
        requestId: `failure-${i}`,
        blueprintId: "kickoff",
        status: "unavailable",
        codes: ["ambiguous_best"],
        calls: 4,
        elapsedMs: 10,
        inputTokens: 10,
        outputTokens: 10,
        strategyVersion: STRATEGY_VERSION,
      },
    });
  assert.equal(g.director.proposals.length, 1);
  assert.equal(g.director.proposals[0].count, 2);
  assert.equal(g.learning.clock, 0);
  assert.equal(g.readiness, 0);
});
test("equal-budget held-out comparison rejects synthetic improvement, small gains, missing reviews and contradictions", () => {
  const cases = Array.from({ length: 6 }, (_, i) => ({
    id: `held-${i}`,
    split: "heldout" as const,
  }));
  const trials: TrialEvidence[] = cases.flatMap((c) =>
    [0, 1].flatMap((repeat) =>
      [INCUMBENT, CANDIDATE].map((strategy) => ({
        caseId: c.id,
        strategy,
        repeat,
        calls: 2,
        reservationUSD: 0.1,
        accepted: true,
        humanValid: strategy === CANDIDATE,
        contradiction: false,
        reviewers: ["reviewer-a", "reviewer-b"],
      })),
    ),
  );
  assert.equal(
    assessExperiment(cases, trials, "injected").recommendation,
    "retain_incumbent",
  );
  const result = assessExperiment(cases, trials, "live");
  assert.equal(result.recommendation, "human_approval_required");
  assert.equal(result.activated, false);
  const bad = structuredClone(trials);
  bad.find((t) => t.strategy === CANDIDATE)!.contradiction = true;
  assert.equal(
    assessExperiment(cases, bad, "live").recommendation,
    "retain_incumbent",
  );
  const missing = structuredClone(trials);
  missing.find((t) => t.strategy === CANDIDATE)!.reviewers = [];
  assert.equal(
    assessExperiment(cases, missing, "live").completeHumanReview,
    false,
  );
  const unfair = structuredClone(trials);
  unfair[0].reservationUSD = 3;
  assert.equal(
    assessExperiment(cases, unfair, "live").recommendation,
    "retain_incumbent",
  );
  assert.equal(
    assessExperiment(cases, trials.slice(0, 4), "live").recommendation,
    "retain_incumbent",
  );
  const tiny = structuredClone(trials);
  for (let i = 4; i < tiny.length; i++) tiny[i].humanValid = true;
  assert.equal(
    assessExperiment(cases, tiny, "live").recommendation,
    "retain_incumbent",
  );
});

import { developmentReady } from "../../src/director/strategy.ts";
test("held-out access needs a complete reviewed development comparison, not an empty approval", () => {
  const cases = Array.from({ length: 6 }, (_, i) => ({
    id: `dev-${i}`,
    split: "development" as const,
  }));
  assert.equal(developmentReady(cases, []), false);
  const trials: TrialEvidence[] = cases.flatMap((c) =>
    [0, 1].flatMap((repeat) =>
      [INCUMBENT, CANDIDATE].map((strategy) => ({
        caseId: c.id,
        strategy,
        repeat,
        calls: 2,
        reservationUSD: 0.1,
        accepted: true,
        humanValid: true,
        contradiction: false,
        reviewers: ["first", "second"],
      })),
    ),
  );
  assert.equal(developmentReady(cases, trials), true);
  trials[0].reviewers = [];
  assert.equal(developmentReady(cases, trials), false);
});

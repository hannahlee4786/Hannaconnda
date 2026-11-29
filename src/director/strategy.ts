import type { DirectorCode } from "./contracts.ts";
export const INCUMBENT = "office-context-v1" as const;
export const CANDIDATE = "office-context-v1-cue-first" as const;
export type StrategyVersion = typeof INCUMBENT | typeof CANDIDATE;
export const CUE_FIRST =
  "Before writing the scene, identify the audience, the decision Jules owns, and the facts that distinguish the strongest reply. Put those facts explicitly in the scene. Do not add a competing request. Return only the requested scene and angle, not your planning.";
export function reflection(
  critiques: ReadonlyArray<{ code: DirectorCode; count: number }>,
) {
  const relevant = critiques.filter((c) =>
    ["missing_cue", "contradiction", "ambiguous_best"].includes(c.code),
  );
  const count = relevant.reduce((n, c) => n + c.count, 0);
  return count >= 2
    ? {
        id: CANDIDATE,
        parent: INCUMBENT,
        status: "proposed" as const,
        evidence: [...new Set(relevant.map((c) => c.code))],
        count,
        note: "Repeated context checks failed. Test a version that makes the audience, decision and required facts explicit before drafting.",
      }
    : null;
}
export type FrozenCase = { id: string; split: "development" | "heldout" };
export type TrialEvidence = {
  caseId: string;
  strategy: StrategyVersion;
  repeat: number;
  calls: number;
  reservationUSD: number;
  accepted: boolean;
  humanValid: boolean | null;
  contradiction: boolean;
  reviewers: string[];
};
// A recommendation is never an activation. No evaluator, catalog or runtime mutation is exposed.
export function assessExperiment(
  cases: FrozenCase[],
  trials: TrialEvidence[],
  source: "injected" | "live",
) {
  const expected = cases.filter((c) => c.split === "heldout");
  const pairs = expected.flatMap((c) =>
    [0, 1].map((repeat) => ({
      id: c.id,
      repeat,
      a: trials.filter(
        (t) =>
          t.caseId === c.id && t.repeat === repeat && t.strategy === INCUMBENT,
      ),
      b: trials.filter(
        (t) =>
          t.caseId === c.id && t.repeat === repeat && t.strategy === CANDIDATE,
      ),
    })),
  );
  let wins = 0,
    losses = 0,
    ties = 0;
  const complete =
    pairs.length === 12 &&
    new Set(cases.map((c) => c.id)).size === cases.length &&
    pairs.every(
      (p) =>
        p.a.length === 1 &&
        p.b.length === 1 &&
        [...p.a, ...p.b].every(
          (t) =>
            Number.isInteger(t.calls) &&
            t.calls <= 4 &&
            t.calls >= 0 &&
            t.reservationUSD >= 0 &&
            Number.isFinite(t.reservationUSD) &&
            (!t.accepted ||
              (t.humanValid !== null &&
                new Set(t.reviewers.filter((r) => r.trim().length > 0)).size >=
                  2)),
        ) &&
        p.a[0].reservationUSD === p.b[0].reservationUSD,
    );
  for (const p of pairs) {
    if (p.a.length !== 1 || p.b.length !== 1) continue;
    const a = p.a[0].accepted && p.a[0].humanValid === true,
      b = p.b[0].accepted && p.b[0].humanValid === true;
    if (b && !a) wins++;
    else if (a && !b) losses++;
    else ties++;
  }
  const n = wins + losses;
  let pValue = 1;
  if (n > 0) {
    let probability = 2 ** -n;
    pValue = 0;
    for (let k = 0; k <= n; k++) {
      if (k >= wins) pValue += probability;
      probability = (probability * (n - k)) / (k + 1);
    }
  }
  const contradictions = trials.filter(
    (t) => t.strategy === CANDIDATE && t.accepted && t.contradiction,
  ).length;
  const passes =
    source === "live" &&
    complete &&
    contradictions === 0 &&
    wins > losses &&
    pValue < 0.05;
  return {
    source,
    completeHumanReview: complete,
    heldoutPairs: pairs.length,
    wins,
    losses,
    ties,
    oneSidedPairedP: pValue,
    candidateContradictions: contradictions,
    recommendation: passes ? "human_approval_required" : "retain_incumbent",
    activated: false as const,
  };
}

export function developmentReady(
  cases: FrozenCase[],
  trials: TrialEvidence[],
): boolean {
  const expected = cases.filter((c) => c.split === "development");
  if (
    expected.length !== 6 ||
    new Set(expected.map((c) => c.id)).size !== 6 ||
    trials.length !== 24
  )
    return false;
  for (const c of expected)
    for (const strategy of [INCUMBENT, CANDIDATE])
      for (const repeat of [0, 1]) {
        const matching = trials.filter(
          (t) =>
            t.caseId === c.id && t.strategy === strategy && t.repeat === repeat,
        );
        if (matching.length !== 1) return false;
        const t = matching[0];
        if (
          !Number.isInteger(t.calls) ||
          t.calls < 0 ||
          t.calls > 4 ||
          !Number.isFinite(t.reservationUSD) ||
          t.reservationUSD < 0 ||
          (t.accepted &&
            (typeof t.humanValid !== "boolean" ||
              new Set(t.reviewers.filter((r) => r.trim())).size < 2))
        )
          return false;
      }
  const valid = (strategy: StrategyVersion) =>
    trials.filter((t) => t.strategy === strategy && t.accepted && t.humanValid)
      .length;
  return (
    valid(CANDIDATE) > 0 &&
    valid(CANDIDATE) >= valid(INCUMBENT) &&
    !trials.some(
      (t) => t.strategy === CANDIDATE && t.accepted && t.contradiction,
    ) &&
    expected.every((c) =>
      [0, 1].every((repeat) => {
        const pair = trials.filter(
          (t) => t.caseId === c.id && t.repeat === repeat,
        );
        return pair[0].reservationUSD === pair[1].reservationUSD;
      }),
    )
  );
}

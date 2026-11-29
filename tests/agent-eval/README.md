# Director comparison foundation

`npm run eval:agent` makes **zero network calls**. It runs 12 frozen catalog cases, two structured strategies and two repeats (48 injected transactions). The candidate changes only a context-writing instruction. Both receive the same call and deadline bounds. Fixtures deliberately tie; this exercises the harness and rejects improvement claims.

The production route always uses `office-context-v1`. Finite context failures may create a saved **proposal** for `office-context-v1-cue-first`; neither the proposer nor evaluator can change runtime strategy, answer keys, tests or budgets. Provider errors and player mistakes do not motivate this proposal. The proposer receives only finite content-check codes/counts, never benchmark cases or answers.

## Later live verification

Live calls require all server variables in `.env.example`, authorized spend, and a separate `DIRECTOR_EVAL_LIVE_AUTHORIZED=true` in the process environment. The script does not load `.env.local` automatically. Do not run it until access, model prices and a budget have been approved.

1. `npm run eval:agent -- --live` runs development cases only (24 transactions, at most 96 calls). Progress is saved after every transaction under ignored `outputs/agent-live/`. The same durable ledger as gameplay reserves every transaction's worst-case allowance.
2. Have two independent reviewers grade accepted scenes while blinded to strategy and fixed grades. Record reviewed validity, contradictions and reviewer identifiers in a copy of the report's `trials`. Disagreements need adjudication before a final `humanValid` value. Preserve the unedited raw report. A reviewer name alone is not independent evidence; the team must actually perform the review.
3. If development supports testing the candidate, set `approvedForHeldout: true` and `approvedBy: ["reviewer-a", "reviewer-b"]` in that reviewed report. Use real review identifiers, not those example strings.
4. `npm run eval:agent -- --live --heldout --development-review=/absolute/path/to/reviewed-development.json` runs the separate held-out cases (24 transactions). Do not tune the candidate after seeing these outcomes. Repeated reuse will require independently reviewed new holdouts.
5. Complete the same blinded review for the held-out report. Call `assessExperiment(cases, reviewedTrials, "live")` from `src/director/strategy.ts`, or `npm run eval:agent:review -- /absolute/path/to/reviewed-heldout.json`. The gate requires twelve complete paired held-out trials, two reviewers for every accepted encounter, equal reserved budgets, at most four calls per transaction, no accepted candidate contradiction, and a positive paired yield difference with a one-sided exact test below .05. This small benchmark remains a release check, not evidence of educational gains or generalized superiority.
6. A passing comparison recommends **human approval**, and always reports `activated: false`. There is no automatic promotion endpoint. Review a code/config change separately before activating a strategy. Rollback is the pinned incumbent or authored mode.

Do not publish raw provider output or local ledger files. Report rejected candidates, repairs, provider/model, prompt/strategy/catalog versions, dates, dirty-revision provenance, usage, reserved allowance, latency and human-review uncertainty. A miss by Jules is learner evidence, never proof that the scene was invalid.

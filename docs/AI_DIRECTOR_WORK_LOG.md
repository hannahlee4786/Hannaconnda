# Adaptive director implementation

Branch: `codex/adaptive-ai-director`, from released main `f9743ef701d6813eb1c318879fe692716c76360a`.

## Execution plan

1. Completed: inspect released code, baseline 60 unit tests, Next route/env guides and official provider docs. Preserve `work/`, art, movement and scoring.
2. Completed implementation: ordinary vertical slice, server-only transport, generation and blinded review, finite repair, immutable payload, migration to save v6, UI opt-in and authored continuation.
3. Completed implementation: phrase/context observations on committed replies, cooldown, uncertainty/weakness/due priority, exploration, bounded callback evidence and finite critique memory.
4. Completed: verify real desktop/mobile entry points, adversarial responses, migration and regression behavior; repair issues found.
5. Completed: measured strategy-reflection foundation with frozen cases, equal budgets, held-out gating and no automatic production promotion.
6. Closeout: complete checks, inspect rendered states, export copy, document configuration/evidence and create matching repository/Downloads handoffs.

## Reconciliation with the older proposal

Actual seven-rank chapter membership is the eligibility boundary. The older band/new-phrase thresholds are proposals, not implemented rules to copy blindly. No rank, threshold, curated mini-game, review, collision or art changes are required. Ordinary catalog IDs stay authoritative. Only scenario context is generated; choices, reactions, explanations and grades remain reviewed and frozen. This is deliberately narrower than the old proposed reaction generator.

The visiting coworker flow stays intact. Two legal offers are computed where available; the UI exposes the offers belonging to the visiting coworker, as in the released game. A card never changes its NPC during generation.

The current profile had skill estimates and phrase discovery, but no phrase observation history. Migration starts new phrase/context history empty and does not infer mistakes from discovery or totals. Existing estimates and pending sessions are preserved.

Per-career scene fingerprints use normalized word-set Jaccard similarity. This catches many lexical near duplicates; it is not semantic equivalence detection or a global uniqueness guarantee. A model reviewer independently selects the best fixed reply without grades, reactions or explanations; agreement is fallible.

## Provider boundary

No `.env.local` or provider configuration was present at inspection. No key, enable flag, model or spend authorization was present in the execution environment. No live provider calls have been made. OpenAI Responses structured-output integration was checked against official documentation at https://developers.openai.com/api/docs/guides/structured-outputs . Documentation access does not verify account access.

## Early verification

- Released baseline: 60/60 unit tests.
- Integrated suite before reflection: 73/73 unit tests.
- Historical v5 snapshots were generated using an isolated `git archive f9743ef src`, linked only to installed dependencies, then exercised through all seven ranks. No user scratch directory was used.
- Synthetic selector comparison: 179/240 paired histories selected different first targets. Weak kickoff history: 190/240 kickoff; weak handoff history: 196/240 handoff. Both explored all six Junior ordinary targets. Five distinct fresh offer sequences observed across 240 seeds. These are synthetic selection measurements, not learning outcomes.
- Initial browser run: 6/10 passed. Two origin-guard cases exposed Next's internal `localhost` normalization; corrected to validate exact Origin against the incoming loopback Host. Two cross-tab fixtures wrote an identical storage value, which correctly emits no storage event; corrected the fixture to make a real settings change. Also cleared pending UI state on an actual conflict.

This log is interim. The final verification document and handoff supersede its test totals.

## Final implementation notes

The v5 world shape and ID-admission table are frozen separately from current contracts. Recent event IDs/NPC/skill/focus are semantically checked before use as callback evidence. The final `npm run check` passes 82 tests and a production build. Two full 66-case browser runs passed, including the compatibility-hardened build. After the isolated clue-exclusion validator change, the final build also passed all ten focused desktop/mobile director cases. The final verification document records exact build boundaries. All new functionality is local and uncommitted, with no live/provider/publication activity.

A final novelty review found that retaining the literal cue in similarity comparisons could let an unchanged authored scene plus its clue pass as new. The validator now removes the fixed cue before comparing context, requires sixty normalized context characters, checks fingerprints on admission, and provides recent context-word hints to the generator. A focused regression rejects cue-only content, unchanged authored content plus cue, and repeated context disguised by a different cue. This is lexical novelty protection, not a semantic uniqueness guarantee.

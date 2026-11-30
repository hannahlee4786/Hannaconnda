# Verification, playtests and competition demo

This is the release plan, not a record of passed game tests. W10 maintains it with every owner. [PRD section 11](../PRD.md#11-validation-and-traceability) maps all requirements to acceptance checks.

## 1. Evidence rules

Record date, commit, environment, command/action, expected result and observed result. Separate offline fixtures, real provider calls, rendered browser behavior, human feedback and the actual competition demonstration. Publish only sanitized evidence. A screenshot of a mock or design reference isn't a screenshot of the implemented game.

Proposed script names must be implemented by W01 before use:

```sh
npm ci
npm run typecheck
npm run lint
npm run validate:content
npm test
npm run build
npm run test:e2e
npm run eval:agent
```

Default evaluation is offline. A separate explicit live mode uses authorized credentials and a separate evaluation cap. CI shouldn't spend model credits on every PR. Retain lockfile and documented runtime version so a new teammate can reproduce the checks.

## 2. Test ownership and fixtures

| Area | Primary owner | Required cases |
| --- | --- | --- |
| Contracts | W01 | Unknown/extra fields, oversized body, unsupported version, request ID conflict, client/server schema equivalence. |
| Career | W02 | All seven promotion gates; precedence of second warning; rank 2 demotion; rank 1 firing; failed review counts once; insufficient readiness retries; terminal win; stale action. |
| Dialogue | W03 | Focus order, stable shuffled IDs, text reveal never submits accidentally, double click lock, feedback/report and return focus. |
| Office | W04 | Two legal cards/one-card shortage, loading/cancel/unavailable, every career result, phrasebook return, terminal state. |
| Content | W05 | Catalog IDs/references, grade distribution, required cues, band/pool coverage, no unreviewed entries, graph traversal, callback reachability. |
| Director | W06 | Weak/strong/boundary policies; repetition; critique memory; all provider failures; real 12-case quality benchmark; memory comparison. |
| Mini-games | W07 | 27 Inbox grade combinations, 9 Meeting grade pairs, each opening branch, reload each substep, one career commit, keyboard/touch. |
| Persistence | W08 | Missing/corrupt/future/catalog-mismatch saves, denied/full storage, stale tab, partial sessions, firing/new career/clear save semantics. |
| Art/audio | W09 | No missing manifest IDs, dimensions/licenses, all result scenes, long text, muted/no-audio state, reduced motion. |
| Integrated release | W10 | Clean clone, full winning route, demotion/firing/recovery, offline switch, reload, full keyboard rank and demo. |

Keep local core tests exhaustive for short grade combinations. For a rank with N outcomes, property tests or enumeration should establish readiness/warning boundaries independently of UI. Test the normalization tables as a specification, not by repeating the same production expression in a test helper.

## 3. Playtest for fun

At M1, ask one person who didn't build the slice to start from title without coaching. Watch where they pause, whether they understand the cue, and whether they care about the next reaction. Fix at least one concrete problem before M2 expansion.

At M2/M3, recruit five consenting club members. Use anonymous labels P1–P5, no real employer information, and don't collect account data. Let each play at least through the first promotion, then a prepared late-rank **test save** labeled as such. Don't count a seeded save as organically reaching that rank.

Ask these after play:

- Which moment would you tell a friend about?
- Which choice felt unfair, and what did you think it meant?
- Where did you get bored or want to skip ahead?
- Would you choose to play another rank?
- What do you think the director changed about your next encounter?

Record observed confusion separately from suggested solutions. Target at least 4 of 5 for first-encounter completion without coaching, willingness to play another rank, and ability to explain one failed reply after feedback. A small sample guides revision; it doesn't establish a general enjoyment percentage.

If players are bored, shorten setup, improve reactions/callbacks, and move variety earlier before adding a third mini-game. If scenes are unfair, repair clues and distractors before relaxing promotion gates. Rerun the affected scenes with fresh eyes after changes.

## 4. Accessibility and device pass

On the actual release build: complete one rank using keyboard only; inspect focus on dialogs and after feedback; try a screen reader; test 360px width, 200% zoom, long text, mute, instant text and reduced motion. Test the chosen demo browser on macOS and one other available desktop browser/OS combination, recording the versions actually tested. Unsupported combinations must be labeled rather than assumed.

Observe loading, missing-key, provider failure and save-failure screens too. Essential status must remain readable without sound or color. A timed cosmetic animation must not change the required response window.

## 5. Competition confirmation checklist

W10 obtains the actual rulebook or an organizer answer before M1 expansion. Record a public summary/link where possible, with no private organizer messages copied verbatim without permission.

- [ ] Submission date, time and timezone.
- [ ] Team-size and eligibility rules.
- [ ] Required AI agent behavior and accepted evidence of self-improvement.
- [ ] Evolution interpretation and actual judging criteria.
- [ ] Allowed pre-existing code, libraries, AI-generated assets and disclosure requirements.
- [ ] Required repository visibility/license, build URL/video/slide artifacts and submission method.
- [ ] Internet, model API and local-laptop availability during judging.

### Proposed proof map, pending the real rubric

| Stated project requirement | Visible proof | Implementation | Artifact |
| --- | --- | --- | --- |
| Evolution | Same-rank histories lead to different plans; rejected scene changes critique memory | W06/W08 | Short trace and sanitized evaluation summary. |
| AI agent | Live retrieval/generate/review/repair workflow produces a new context | W01/W06 | Real request with provider/model/prompt version. |
| Playable single-player game | Choose an encounter, play Inbox, see promotion and consequence | W02–W09 | Reproducible local build and gameplay recording. |
| Fun and clarity | Memorable reactions and playtest-driven repairs | W03/W05/W07/W09 | Anonymous observations and before/after issue fix. |

## 6. Three-minute demonstration proposal

Adapt duration to the confirmed rules.

1. **0:00–0:25:** Start at title and introduce the premise in one sentence. Pick a coworker and show a readable scene.
2. **0:25–1:00:** Choose a reply, show the reaction and explain why context mattered. Open the phrasebook briefly.
3. **1:00–1:30:** Play a short part of Inbox Triage, then show its single aggregate result. Don't spend the demo completing every rank.
4. **1:30–2:10:** Show a labeled prepared same-rank pair of learner histories and the different director plans. Generate one new live encounter, showing its source and short trace. If a candidate is rejected, explain the real result without forcing a successful retry on stage.
5. **2:10–2:40:** Load a clearly labeled late-rank test save, show the tighter executive decision, and show an ending/result screenshot or a short recording labeled prerecorded.
6. **2:40–3:00:** State what is live, what was prepared and what the evaluation actually found. Give the audience a clear way to play if distribution rules allow it.

A full CEO playthrough is a QA gate, not a sensible three-minute demo. Use labeled test saves for showcase jumps. Never hide a skip control in ordinary play or pretend those jumps demonstrate earned progression.

## 7. Release and outage procedure

W01 documents exact install/start commands, required runtime, environment names and authored/live setup after implementation. W10 builds from a fresh clone, tests with the actual laptop/network, packages an immutable release commit/tag when authorized, and checks credits/license. No deployment or submission is implied by this plan.

For an outage, say the director is unavailable and continue with labeled authored mode. Keep a locally stored recording of a real prior model interaction, labeled prerecorded with date/model, if permitted. No canned response should appear as live inference. Rehearse this path as well as the happy path.

A regression rollback restores the last known working code/catalog version together. Saves of an unsupported content version go through explicit recovery. Keep keys out of the release package. Shut down live mode when the event ends and retain only the operational totals needed to reconcile spend.

## 8. Release gate

All FR/AC rows have evidence or an explicit agreed scope change; no critical progression, fairness, secret-exposure or data-loss defect remains. The actual game reaches CEO and recovers from firing. At least one mini-game is polished; both are required unless the team has recorded the documented cut. Five playtests and agent evaluation are recorded honestly. Package, credits, demo and failure fallback are reproducible. Only then call M3 release-ready.

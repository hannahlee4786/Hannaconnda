# Corporate Ladder: the extra desk

> Historical implementation specification. The current player flow uses five attributes and earned training tokens, replacing Teach buttons and habit stars. See [current intern runtime](AI_INTERN_TEAM_RUNTIME.md) and [Pip design contract](PIP_TRAINING_DESIGN.md).

Implementation specification, November 29, 2026. Baseline `872a4b2`.
This refines the approved direction in `AI_INTERN_TEAM.md`; the verification
ledger, rather than this specification, determines what has actually passed.

## Product and completion boundary

Jules can hand fictional work to Pip, inspect actual executed operations,
coach an observed failure, and compare a proposed lesson on unfamiliar work.
At Team Lead, Ada joins. At Manager, Ren joins. Director coordinates two
workstreams; Vice President protects a selected portfolio. CEO remains terminal
and shows only recorded outcomes. Existing conversations and three minigames
remain available, with the same promotion thresholds.

The first slice is one intern assignment, but release requires all seven ranks,
team scheduling, safe migration, real provider integration, comparison, rollback,
recoverable failure, desktop/mobile verification, and final documentation.
No external work, code execution, model training, account system, paid service,
unlimited background agents, or GitHub ownership work is included.

## Evidence and decisions

| Question | Evidence reviewed November 29 | Decision and limit |
| --- | --- | --- |
| Can memory adapt without training weights? | [Reflexion](https://arxiv.org/abs/2303.11366) describes episodic linguistic feedback | Store finite, evidence-linked instructions. This does not establish game efficacy. |
| Can transport constrain actions? | [Groq structured outputs](https://console.groq.com/docs/structured-outputs) | Strict schema plus independent semantic validation; schema validity alone is insufficient. |
| Can Free capacity be assumed? | [Groq rate limits](https://console.groq.com/docs/rate-limits), existing budget/Redis implementation | Reserve four potential calls in the same namespace; normal assignment/comparison uses two; schema-only repair is bounded to four total calls. Fail honestly on exhaustion. |
| Replace current career architecture? | `career.ts`, `save.ts`, 104 passing baseline unit tests | Extend reducer and v8 envelope. Preserve historical schemas verbatim. |
| One call per teammate? | Bounded roster and shared quota constraint | One team program describes operations executed by assigned owners. Member capacity and specialty affect timings. |
| Automatic reflection vs coaching? | Need provenance and bounded instructions | Jules selects a lesson only when matching failed checks exist; live comparison may activate it. |

These are implementation decisions within the authorized direction. No user study,
market research, or measured model improvement has been assumed.

## Current player flow (November 30 revision)

The initial setup-heavy flow below is superseded by
[`verification/TEAM_DESK_SIMPLIFIED.md`](verification/TEAM_DESK_SIMPLIFIED.md).
The current interaction is one-click delegation, visible job results, direct
Teach buttons, and one File handoff action. Automatic staffing replaces the
owner/order/review form; VP retains one portfolio choice. Existing briefs remain
compatible. The agent, evaluator, evidence gate and quota contract are preserved.

## Original journey and state contract

1. In an ordinary activity slot, open Team desk. No autonomous API request occurs.
2. Read task durations, deadlines, dependencies, visible owners, and source labels.
   Choose owners (one/two/three unlocked), execution order, autonomy, review slots,
   and, at VP, delivery or research priority. A teammate cannot work two jobs at once.
3. Run live: mint the existing signed guest, reserve existing shared budget, let
   the model choose read/ask operations, return simulated receipts, then let it
   choose work/report/escalate/submit operations. Each operation changes available
   information, simulated time, concrete work, or outcome. Only allowed IDs exist.
4. Inspect receipts and objective checks before any career score changes.
5. Coach a matching failure. Candidate instructions are finite, readable and
   reference this assignment. They cannot change tools, evaluation or budgets.
6. Explicitly test the lesson: compare incumbent and candidate on the same original
   development task and new transfer/regression cases. A candidate requires strict
   transfer gain and no decrease on development or regression. Ties are rejected.
7. Accept sufficient work, revise with review help, or discard. A completed activity
   scores once. Corrections are recorded as Jules's repair, never agent improvement.
8. Close and reopen/reload without losing the assignment, feedback or evidence.
   Another tab's save blocks writes. Cancelled/stale responses cannot change the game.

Provider unavailable: show local error, offer explicit retry or authored practice.
Authored practice uses the same simulation but is visibly labeled; it cannot provide
live improvement evidence. Reload never retries a network operation. Discard never
scores or adds a warning. A review is always offered before accepting deficient work.

## Requirements and traceability

| ID | Observable requirement | Implementation packet | Acceptance |
| --- | --- | --- | --- |
| F1 | Persistent Pip, Ada, Ren; bounded history, policy and evidence | contracts/tasks | Reload identity and lessons; unlock 1/2/3 members at ranks 1/4/5; demotion restricts owners |
| F2 | Finite task tools with independent objective checks | simulation | Reject unknown jobs/facts as applicable, duplicate work, post-submit operations; catch missing owner/dependency/deadline/report |
| F3 | Real two-step model decisions | server/route | Injected provider protocol tests and separate bounded Groq smoke; no fixture marked live |
| F4 | Meaningful management decisions | tasks/UI | Concentrated workload misses deadlines; parallel allocation can improve; portfolio exceptions remain visible |
| F5 | Coaching grounded in failed checks | reducer | Unrelated lesson refused; duplicate lesson bounded; candidate survives reload |
| F6 | Paired independent comparison and rollback | comparison/reducer | Overfit candidate rejected; ties retained; valid transfer gain accepted; rollback restores prior instructions |
| F7 | Exactly-once activity with existing career | reducer | Stale revision/duplicate acceptance refused; no pre-review score; ordinary slot only; seven chapters still complete |
| F8 | Safe v1–v7 migration to v8 | persistence | Active old conversation/board/feedback preserved; malformed/future saves untouched; invalid team rejected |
| F9 | Resilient asynchronous lifecycle | store | Abort, reload, reset, cross-tab conflict, stale result and provider failure leave no duplicate score or invented lesson |
| F10 | Accessible pixel-office integration | UI/QA | 390/1280 layouts, keyboard dialog, visible labels/focus, no overflow, real control outcomes |
| F11 | Existing security/privacy/budget | server/docs | Same origin/session/BotID; same namespace/caps; durable result before response; fictional minimum data only |
| F12 | Honest CEO history and operational handoff | UI/docs | No invented accomplishments; verified evidence categories separate; identical Downloads handoff |

## Contracts and architecture

`team/contracts.ts` owns strict shapes. `tasks.ts` is authored task truth.
`simulation.ts` alone executes proposed operations and computes scores. The server
never accepts a model-provided grade. `career.ts` admits results and commits the
activity under career ID/revision guards. Browser saves are not tamper-proof.

The v8 game adds `team`: active assignment (ID/task/rank/brief/run/source/candidate/
evaluation/request ID), bounded eight-result history, four comparisons, current
and previous lesson lists, version and completed count. Agent evidence remains
separate from player phrase learning. No arbitrary feedback text is collected.
A prior policy is retained for explicit rollback; rollback advances version history.

POST `/api/team` accepts a current valid game, request UUID, and operation
`assignment` or `evaluate`. The server reconstructs tasks, checks unlocks and
candidate eligibility, then uses existing guest/origin/bot/reservation mechanisms.
Requests and responses are bounded. Cache identity includes operation and game;
a request UUID cannot be reused across scene and team payloads. Shared result
validation admits both scene and team envelopes without changing reservations.
No new quota namespace or daily allowance is introduced.

Task checks cover submitted work, unnecessary questions, source evidence, confirmed
owner, dependency order, realistic deadline and honest escalation/completion.
Simulated jobs have two workstreams, duration, deadline, prerequisite and blocked
status. Specialty reduces work duration relative to non-specialists. Per-owner
clocks provide genuine parallel execution. Asking costs one minute; direct review
can correct evidence/owner checks but cannot rewind missed deadlines.

Evaluation uses two bounded batched calls: incumbent on development/transfer/
regression, candidate on the identical cases with one added instruction. Each
case has a separate action program executed by the same deterministic evaluator.
Task IDs and facts differ across splits. Acting prompts receive supplied facts,
not check results, expected answers, acceptance thresholds or evaluator code.
The finite benchmark demonstrates only those paired cases; it cannot establish
population-level generalization. Live stochastic variation remains a limitation.

## Visual and behavior direction: The Extra Desk

Product thesis: teach through a coworker's concrete work, while keeping the office
as the game. Reuse the current cream paper, ink outlines, orange accents, pixel
headings, body fonts and hard offset shadows. No new assets or fonts are required.
The dominant rule is one short task on the office desk. The counter-rule is an
optional notebook for detailed provenance. The signature is a short receipt trail
beside a real marked handoff. The creative risk is management density: collapse
advanced evidence and stack job controls at mobile widths.

Hierarchy: task brief, delegation, then Run live. Show explicit source and the
fact that points change only after review. Use existing native dialog/focus behavior.
Labels describe actions; errors give a retry or authored path. Controls remain
native buttons/selects/checkboxes and keep minimum touch targets. No new motion,
sound, emoji, invented metrics or decorative dashboard charts. Team desk is an
existing-office entry; dialog opening pauses walking and scheduled encounters.

## Execution packets and gates

1. Contracts/simulation/migration: define task/action limits and state, preserve v7,
   implement pure executor, paired acceptance and validation. Gate: negative and
   boundary unit tests, old save fixtures, baseline preserved.
2. Live assignment: reuse shared reservations and transport, two-stage tools,
   typed route, guarded store, review and coaching UI. Gate: injected protocol,
   failure tests, one real Groq response through actual orchestrator.
3. Career/team/evaluation: unlock roster, allocation/order/review/portfolio,
   candidate comparisons/rollback, activity scoring and CEO retrospective.
   Gate: all seven ranks, accepted/rejected comparison, reload and duplicate checks.
4. Hardening/release evidence: full check/E2E, rendered desktop/mobile/keyboard,
   failure/reload/cross-tab, privacy/docs and identical final handoff. Gate: no known
   in-scope defect; real provider evidence reported separately from synthetic tests.

No release cut removes later-rank team management. If live Free capacity is unavailable,
complete all independent work and document the exact remaining smoke boundary.

## Operations and risks

All existing Free services and admission caps remain. Two calls per explicit action
fit the existing four-call reservation; six guest transactions/day still means a
limited amount of live play shared with scenes. Authored practice remains available.
There is no background polling, generation on render, usage reset or unbounded retry. Schema-only repairs are limited to one per stage and four total provider calls per transaction.
Provider errors are finite labels, never raw error text, secret data or reasoning.

Migration is read-only until the existing successful write path writes v8. Invalid
saves remain protected. A local reset starts a new team; player phrase retention
continues unchanged. Demotion retains history/policy but cannot retain an active
higher-rank assignment. CEO shows only bounded recorded evidence and total counts.

Validation runs: `npm run check`, `npm run test:e2e -- --workers=4`,
`npm run eval:agent`, plus the new intern comparison/smoke commands documented
when implemented. Do not rebuild `.next` under an active production test server.
Deployment uses existing release controls only after the complete feature passes.

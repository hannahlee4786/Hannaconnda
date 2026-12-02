> Historical snapshot. Use the [current documentation index](../README.md) for shipped behavior.

# Team desk: implementation and operations

Updated November 30, 2026. See `verification/TEAM_DESK_SIMPLIFIED.md`
for current verification and release state. The design specification is
[`AI_INTERN_TEAM_PRD.md`](../AI_INTERN_TEAM_PRD.md).

## Play

### Current attribute training game

Pip has Efficiency, Accuracy, Research, Deliverables and Communication levels
0–3. Each grade-2 reply earns one game training token; grades 0/1, board results,
Pip assignments, and Jules repairs do not. The wallet stores earned tokens and
five purchased level counts. Balance is earned minus purchases; purchases cost
one, reject overspending and cap at level 3. Old saves with no wallet start at
zero coins and retain levels derived from their saved habits.

The main screen shows a job report, five attribute rows, the balance and +1
buttons. Missing checks mark areas needing work. Spending is immediate and local;
it makes no provider request. Active assignments freeze their attribute profile,
so upgrades apply only to the next job. The executor and save validation replay
that frozen profile. Research expands source access (none, one, all; level 3 also
reduces question time); Efficiency adds planning and speed; Accuracy level 2 adds
a citation checker grounded only in read sources; Deliverables adds handoff
templates and a submit checklist; Communication adds clarification and escalation
guidance. Higher levels also add focused instructions. Errors remain possible.

`team-upgrade` is guarded by career revision, available balance, level cap and
pending-request state. Correct replies record their reward event for feedback.
Job history retains original performance and levels, excluding Jules repairs.
This replaces the star/tip/paired-test player flow below; legacy runs, lessons,
and comparisons remain readable for compatibility. More contains job evidence.

### Current simple game view

Open **Visit Pip**. The main view is one pixel character, one speech bubble, one
primary action, and six habit stars. **Send Pip to work** runs a live job. Pip
describes one observed mistake and offers one **Teach** button. A saved live rule
earns a star and a **New habit!** message. Stars count saved habits, not model
performance. A later job shows **Remembered: [habit]** only when that attempt
actually used the learned routine successfully.

**Finish job (+N)** commits the activity once, then **Back to office** returns
to normal play. Jules's corrections remain distinct from Pip's own work. Existing
scheduled activities and automatic staffing are preserved; VP still chooses a
priority. **More** holds alternative lessons, action/score details, comparisons,
history, undo/discard, and **Try a guided example**. The guided example is labeled,
scripted, and cannot save a live habit or star. This view replaces the detailed
player-facing checklist and skill-analysis panel described below.

### Earlier detailed presentation (historical)

During an ordinary activity, open **Team desk** beside the office. Pip is an
intern from rank 1; Ada joins at Team Lead (4), Ren at Manager (5). Senior work
adds missing owners and blocked work. Director connects two workstreams. Vice
President chooses which portfolio to protect; deferred work requires escalation.
The CEO screen opens the actual recorded team notebook.

The November 30 redesign removes the setup form. **Give Pip the job** (or
**Give the crew the job**) creates a valid staffing brief and starts the real
request in one action. New briefs use independent work and no automatic source
corrections. Pip handles delivery, Ada research, and Ren dependent research
handoffs after joining. The agent still chooses source reads, questions, work
order, reports and exceptions. At VP the player makes one explicit choice:
protect delivery or research. Exact timings and crew details are expandable.
Earlier saved briefs retain their owners, autonomy and review slots unchanged.

The desk guides the player through four steps: give the intern a job, spot one
mistake, teach a rule, and see its result on a different job. Other coachable
mistakes, the full handoff, moves and scorecard are available in expandable
details. The skill growth panel lists saved and tested rules and their recorded
before/after checks on the different job. It labels scripted practice and fixtures;
only an accepted live comparison saves a rule. When the rolling comparison history
no longer includes a saved rule's evidence, the panel says so rather than inventing
scores. No career points change while the agent works or a lesson is tested.

**Teach: [habit]** selects the lesson and runs its comparison in one action.
**File handoff (+N)** is the sole finish action: Jules corrects outstanding mistakes
and the deterministic repair score awards 1–2 points, once. Corrections are recorded
as Jules’s repair, separately from agent learning. A clean handoff is filed as-is.
Discarding awards nothing. Scheduled activities, warnings and promotion thresholds
are unchanged. A filed receipt confirms the reward and sends the player back to
the floor; there is no scheduling wizard or separate save-brief stage.

**Try without live AI** offers a scripted job and scripted lesson comparison with
no provider requests. Both are labeled. Even a successful practice comparison
cannot save a habit. This makes the whole loop playable when live AI is unavailable.

## Coaching and evidence

The workflow update adds six lessons across five stages: clarify the request,
verify sources, plan (including realistic promises), escalate blockers, and hand
off. New runs carry `workflow: true`; historical runs without it replay with their
original rules. `clarify`, `plan`, and `handoff` are explicit bounded actions. The
executor checks that confirmation and planning precede work, the plan respects
prerequisites and actual work order, and the handoff accurately accounts for all
jobs before submission. Blocker escalation is a coached routine in workflow runs.
The program limit is 24 actions; scores and checks allow up to 32. Six retained
lessons/memories are supported; the rolling comparison log remains four entries.
The remembered-habit message derives actual use from the current run's frozen
training profile and checks, never from a lesson saved after that attempt.

Beginner progression adds an optional `training` list to new live runs. Runs
without it retain their original execution semantics. In training runs, source
reads produce no evidence until `verify` is learned; guessed source IDs cannot
pass source checks. Teaching evaluates the combined game skill unlock and policy
instruction, rather than claiming an instruction-only model improvement. The
candidate receives source access when that skill is unlocked. Jobs filed after
this change record per-skill check totals for the recent-job growth panel. These
use the agent's original attempt and run version, never Jules's repaired score.

Select a preset lesson only if its category has a failed check. There is no free
text instruction field. The candidate refers to that assignment; it is not an
active memory yet. The same button makes a paired live
comparison on the original development case and distinct transfer/regression
cases. The jobs have the same underlying facts, but the beginner's source access
is unlocked for the candidate when teaching verify. Neither receives evaluator
checks, answer keys or acceptance thresholds. The application executes both
action programs and scores the skill being taught. Other job failures remain
visible and do not erase improvement in an unrelated skill.

Acceptance requires strict transfer gain, with no decrease on development or
regression. Ties and overfit candidates are rejected. Only a live accepted
comparison changes the active policy. Authored practice and injected fixtures
cannot activate lessons. Six bounded memory records preserve the observed
failure IDs, task, source, evaluation and version independently of the rolling
comparison log. The notebook shows provenance and paired scores; **Undo last saved habit** rolls back instructions and advances the strategy version.
No model weights change. A three-case comparison is limited evidence, subject to
model variability; it is not a population estimate or educational efficacy study.

The first real smoke produced an assignment scoring 13/23. Its candidate was
rejected: paired development 21→21/23, transfer 21→21/23, regression 18→18/23.
The independent development replay scoring above the original assignment does
not prove coaching worked: the candidate and incumbent tied. See
`outputs/team-live-verification.json` for actual provider programs and results.

## Components and contracts

| Module | Authority |
| --- | --- |
| `src/team/contracts.ts` | Strict program, brief, result, evaluation and browser team state |
| `src/team/tasks.ts` | Stable roster, rank unlocks, authored task facts, finite lessons |
| `src/team/simulation.ts` | Tool execution, per-owner clocks, deterministic checks, comparison/restore validation |
| `src/server/team.ts` | Two-step assignment and two-call paired comparison; minimal provider projection |
| `src/app/api/team/route.ts` | Same-origin/session/BotID, legal saved state, reservation/cache/durable completion |
| `src/server/transaction-result.ts` | Scene/team durable cache union and cooldown extraction |
| `src/core/career.ts` | Revision/identity guards, review/score once, candidate activation and rollback |
| `src/persistence/save.ts` | v8 writes, read-only v1–v7 migration, strict state admission |
| `src/ui/first-promotion/team-desk.tsx` | Actual delegation, review, coaching, notebook and retrospective |
| `src/ui/first-promotion/store.ts` | Cancellation, stale response protection, failure/retry, browser persistence |

Each program has at most 16 typed operations and only catalog job IDs. The
executor rejects duplicate work/questions/reports, operations after submission,
escalation without a read, unsupported IDs and invalid tool arguments. Unsupported
report citations remain visibly failed drafts; they cannot pass the source check.
Scheduling prerequisites, confirmed owners, deadlines, honest completion/escalation,
review capacity and unnecessary questions are scored independently of the model.
A question after work cannot retroactively confirm its owner.

The model is a single bounded team controller, not an unlimited swarm or a separate
call per actor. Its actions execute through persistent fictional colleagues with
fixed identities/specialties. The team's retained instructions are shared; there
is no account-wide learning or cross-player memory. The game does not advertise
invented trust scores or automatic confidence gains.

## Budget and privacy

`/api/team` uses the existing Groq Free configuration only. Assignment and comparison each normally use two calls. A Groq JSON-schema rejection can receive one bounded repair per stage, with a hard maximum of four calls for the whole transaction. Rate limits, timeouts and other provider errors do not trigger repairs. Each explicit request still
reserves the existing four potential calls. The same Redis namespace, lifetime
cap, global rate, guest/day and IP/day limits are used for both scenes and team
work. There is no quota reset/refund and no paid fallback. A request hash includes
the feature/operation; reusing a UUID cannot cross-load a scene into a team request.
Results must be durably completed before a successful response. Rate-limit results
apply the existing shared cooldown. The client BotID protection list includes
`/api/team`; public server checks remain mandatory.

Only fictional task facts, assigned roster, brief choices and finite selected
instructions enter the acting prompts. Player phrase history, career/save IDs,
cookies, IP digests and raw personal coaching text do not. Shared cache stores a
bounded completed result; browser saves hold the team history. The existing cache
TTL and aggregate usage policy are unchanged. Provider refusals, invalid output,
network failures and timeouts produce recoverable finite errors, no score or
learning. The privacy page describes this flow.

## Persistence and recovery

The browser key and 64,000-character limit remain. `career-v7.ts` freezes the released
v7 contract. Old saves are validated before the migration adds an empty team; old
questions, replies, feedback, board drafts, phrase history and settings survive.
Migrations do not write until the normal successful current-version write.
Malformed/future saves are not overwritten. Team run checks are recomputed on
restore. Current policy requires retained memory provenance, and comparisons must
agree with their paired scores.

An active assignment prevents competing activities and pauses office movement.
Saved pending request IDs survive reload without automatically issuing calls.
A deliberate retry obtains a new request ID; previously consumed quota is retained.
Abort/reset/reload/cross-tab conflict invalidate late responses. Another tab's
change blocks writes until the existing recovery choice. Promotion/demotion can
only occur after the team assignment is resolved, so higher-rank active work never
leaks into a lower-rank roster. Career reset starts a new team while preserving the
existing player phrase-learning behavior.

## Commands and evidence boundaries

```sh
npm run check
npm run test:e2e -- --workers=4
npm run eval:agent
npm run eval:team
```

`eval:agent` is the older scene evaluator. `eval:team` makes 63 deliberately designed
fixture comparisons across seven ranks and three variants: positive, overfit and
tie comparisons. It uses no provider and cannot establish live improvement.
Unit tests include a complete team-assisted career, old saves, stale/duplicate
transitions, aborts, overfitting, scope, time/capacity, portfolio and rollback.
Browser tests use clearly labeled authored/injected work and cover actual controls,
mobile provenance, reload, keyboard, cancellation, failures and cross-tab conflict.

```sh
npm run smoke:team -- --live
```

This operator-only script reads the existing ignored launch credentials, reserves
the **existing production shared budget**, invokes the actual server orchestrator
and Groq transport, durably completes results, and applies the real reducer.
It makes at most two transactions/eight calls, with at most four per transaction. It reports actual live programs and
comparison results, including rejection. It does not claim hosted BotID/browser
verification. It never prints credentials or creates a replacement quota namespace. Fresh runs write ignored `outputs/agent-live/team-latest.json`; the published `outputs/team-live-verification.json` capture stays frozen for regression replay.
Do not put this command in CI or routine tests. No need to rerun it merely for a
new timestamp. The existing dev server on port 3200 belongs to the user.

A runtime deployment must include v8 readers before exposing v8 writers. Rolling
back to a v7-only runtime protects rather than opens a new v8 save; roll forward
with the v8-compatible code to resume. Back up a browser save before manual downgrade.

## Historical November 29 usability follow-up

The November 30 player flow above supersedes the setup controls in this section.

Team desk now states the goal and readiness reward, shows Plan → Review → Coach, explains each control and action, and keeps saved choices in a compact summary with a Change the plan action. Radio choices replace native dropdowns; review choices and scrollbars use square pixel styling. Solo work names Pip without an unnecessary owner selector. Singular review capacity says “1 report.” Priority Board task cards show duration without the right-hand cumulative minute range.

A user-reported local failure was reproduced as Groq HTTP 400 `json_validate_failed` on the second call, not exhausted quota. The preparation schema and action-format instructions were tightened; one bounded schema repair per stage stays within the existing four-call reservation. Error copy now distinguishes invalid output, allowance/rate limit, timeout, unavailable configuration and stale/browser verification failures. A subsequent real POST to local `/api/team` succeeded with two Groq calls, grounded source citations and 12/12 objective checks. This is request reliability evidence, not learned improvement. See `outputs/team-ui-followup-live.json`.

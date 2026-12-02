# AI intern and crew runtime

Current player flow, December 1, 2026. The [older habit/coaching runtime](history/AI_INTERN_TEAM_RUNTIME_2026-11-30.md) is preserved for historical evidence and save compatibility. The current design is [Pip's five-attribute training game](PIP_TRAINING_DESIGN.md).

## Play and training

Open **Visit Pip**. New interns start at zero in **Efficiency, Research, Communication, Accuracy and Delivery**. Each fully correct office reply earns one training token. Partial or incorrect replies, Priority Board results, Pip jobs and Jules's repairs do not earn tokens.

One token buys +1 in a chosen attribute, capped at level 3. Tokens are game currency; spending makes no model request. Review a job's original checks and choose what to train for the next job. Training is blocked while a job is waiting or running; it becomes available when its report is ready. Each job freezes its starting attributes, so an upgrade never rewrites a previous result.

| Attribute | Concrete effects |
| --- | --- |
| Efficiency | Prerequisite planning, capacity guidance and faster simulated work |
| Research | Source access: none at 0, one source at 1, all sources at 2; owner questions cost no simulated time at 3 |
| Communication | Request clarification and blocker escalation guidance |
| Accuracy | Exact source-ID guidance; at level 2, a citation checker can correct only from sources actually read |
| Delivery | Handoff guidance, a receipt-based template and a final submit checklist |

These levels change instructions and simulated tools. They do not change model weights or guarantee a perfect plan. Existing saves preserve levels derived from earlier accepted habits as well as purchased levels.

## Crew and progression

Pip is the intern and antenna bot. Ada, the terminal-shaped analyst, joins at Team Lead (rank 4). Ren, the capsule-shaped coordinator, joins at Manager (rank 5). Later jobs introduce dependencies, missing owners, blockers and competing workstreams. At Vice President, the player chooses which portfolio to protect.

One bounded AI controller plans for the named crew. This is not three independently running language models. Staffing is prepared automatically; the model still chooses reads, questions, work order, reports and escalation.

## Live assignment

**Send Pip to work →** starts a live job. `/api/team` validates the request and reserves public usage before accessing the provider. The server supplies fictional task facts, the crew's brief and frozen training profile.

The assignment normally has two model steps: preparation chooses permitted clarification/read/ask operations; the executor returns actual simulated receipts; the next call plans the remaining work using those receipts. Strict schemas and the executor constrain operations. One repair allowance can handle invalid output within the existing bounded request budget.

The deterministic executor tracks sources read, owners, per-agent time, prerequisites, deadlines, blocked work, reports, handoffs and submission. It produces the score and receipts. The model cannot award its own score or act on real workplace systems.

## Reports, replay and finishing

The report shows passed and failed checks by attribute. **More** exposes original actions, receipts, history and the profile used. **Watch job replay** animates validated recorded operations; it is not live model telemetry. Replay supports pause, stepping and reduced motion and makes no AI request.

**Finish job (+N)** completes one ordinary activity once. Jules can repair outstanding errors before filing. The game distinguishes those repairs from Pip's original result; they do not count as agent improvement or award training tokens. Discarding a job awards nothing.

**Try a guided example** is scripted, makes no AI request and earns no training tokens. Isolated intern/team/portfolio demos include three explicitly labeled sample tokens. Opening any demo makes no AI call and does not change the normal saved career.

## Compatibility and reliability

The previous live paired-comparison lesson system remains in contracts, saved history and legacy evaluation paths. It is not the primary current training interaction. The experienced-crew demo includes labeled recorded live jobs and an accepted historical habit; prepared career progress is not a newly executed live result.

Career ID/revision guards reject stale or repeated actions. Cancellation and errors preserve the wallet; live unavailability offers the guided example. Browser v9 saves preserve supported older versions. Original results are validated against their frozen training and execution semantics.

| Code | Responsibility |
| --- | --- |
| `src/team/contracts.ts`, `attributes.ts` | Programs, state, levels, wallet and training policy |
| `src/team/tasks.ts`, `desk.ts` | Fictional jobs, roster and staffing |
| `src/team/simulation.ts` | Tool execution, timing, checks and replay validation |
| `src/server/team.ts` | Bounded preparation/receipt/work model flow |
| `src/app/api/team/route.ts` | Origin, guest, BotID, state, budget and cached completion |
| `src/core/career.ts` | Training purchases, token rewards and exactly-once career results |
| `src/ui/first-promotion/team-desk.tsx`, `store.ts` | Controls, loading, cancellation and browser state |
| `src/persistence/save.ts` | v9 save admission and supported historical migration |

Tests and historical live observations are documented in [Pip verification](verification/PIP_TRAINING.md) and [presentation readiness](verification/PRESENTATION_READINESS.md). A better score on a later fictional job is not a controlled measurement of general model improvement.

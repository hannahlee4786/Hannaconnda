# Priority Board

Priority Board is an authored planning minigame available from any **ordinary conversation slot** at ranks 1–7. It is an alternative way to complete that activity, alongside authored or optional AI conversation. Inbox Triage, Meeting Rescue, review timing and rank thresholds are unchanged.

## Play

Choose **Open Priority Board**. Four requests each have a duration. Read the three constraints, then use **Move up** and **Move down** to arrange the requests. Each card shows its duration; the right-hand cumulative minute range has been removed to avoid confusing duration with schedule. There is no countdown. All tasks are done sequentially, starting at minute 0. A task meets its deadline when it finishes at or before the stated minute. “Before” means the whole first task finishes before the second begins.

**Submit plan** checks all three constraints at once. Three met gives a Fit (+2 readiness); two gives Awkward (+1); zero or one gives a Misfire (one warning). This is one activity and one result, regardless of how many tasks miss. The debrief preserves the submitted order, labels each constraint Met/Missed and explains its consequence. Existing second-warning rules still fire Junior or demote higher ranks once. Boards can unlock review or trigger the existing insufficient-readiness retry.

Draft moves persist in a normal career and survive reload. **Cancel plan** returns to the office without awarding points, warnings, totals or practice. Submitted plans cannot be edited or cancelled. Reload, duplicate submission, stale session IDs and stale revisions cannot score again. Preview `/test/1`–`/test/7` careers remain isolated and intentionally restart when reloaded.

Planning is a separate activity from phrase practice. It changes the existing outcome totals, readiness and activity count; it does not fabricate a phrase observation, change skill estimates, discover idioms, or contact an AI provider.

## Variety

Fourteen packets cover printer preparation, onboarding, build handoff, release notes, incident handoff, design review, coverage, demos, staffing, customer updates, funding, roadmap dependencies, partner commitments and board briefings. There are two per working rank. Selection alternates with ordinary activity position and attempt number; initial ordering is deterministic for the career seed and revision. Some packets have multiple valid orders. All valid orders receive the same grade because the evaluator checks constraints, not a stored answer sequence.

Packet IDs end in `-v1` and are save contracts. Published packet text, durations and constraints must be preserved; use a new versioned ID when changing their meaning. Existing scenarios remain authored examples and need independent team review for pacing and interest. They are not evidence of real workplace competence.

## Architecture and persistence

- `src/content/priority-board.ts`: packets, task durations and deadline/dependency constraints.
- `src/core/priority-board.ts`: strict draft schema, packet selection, timeline and pure constraint evaluator.
- `src/core/career.ts`: revision/session-guarded start, move, cancel, submit and continue actions; submission uses existing `finishRegular` progression rules.
- `src/contracts/first-promotion.ts`: nullable `board`, `planning` / `plan-feedback` phases and envelopev7.
- `src/contracts/career-v6.ts`: frozen pre-board v6 shape. Migration adds only `board:null`; accepted AI contexts, replies, learning, scores and settings stay unchanged.
- `src/persistence/save.ts`: schema plus semantic checks recompute the board result against its saved pre-activity snapshot. The original save slot and 64,000-character cap remain. Reads never write, and invalid/future saves remain untouched.
- `src/ui/first-promotion/priority-board.tsx`: native buttons, ordered list, duration labels, position announcement, per-constraint feedback and a deliberate submission.

The office store persists every accepted action through the existing validated save path. Cross-tab conflict blocks mutations; storage failure retains the current tab and offers the existing recovery controls. Actors and walking pause during planning, as with other activities. A board has no provider configuration or server API.

## Accessibility and presentation

The board reuses existing paper, green ink, inset borders, local pixel typography and readable-text settings. Up/down buttons provide pointer, touch and keyboard operation without dragging. Moving a task focuses its heading and announces its new position. Submission focuses the result; continuing or cancelling returns focus to the office. Edge moves are disabled. All four tasks and submission remain in document flow at narrow widths.

See [verification](verification/PRIORITY_BOARD.md) for exact test and rendered coverage; no screen-reader certification is claimed.

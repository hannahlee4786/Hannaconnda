# Pip learns on the job

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 30, 2026. This is the current interaction design, superseding the
November 29 setup-heavy Team desk flow. Existing API, save and scoring contracts
remain compatible.

## Problem and chosen direction

The player had to configure owners, priority, autonomy, review slots, save a brief,
choose a run mode, select a candidate, test it, and choose between two finish
controls. More instructions explained the mechanics but left the AI’s purpose
buried. The user asked for fewer steps and a clearer Evolve/AI-agent game.

Direction: an office apprentice. Delegate office chores to Pip, see the agent’s
actual decisions, and choose a habit worth keeping. Three structures were
considered: a guided setup wizard, a chat-only intern, and a job-ticket/coaching
loop. The ticket loop keeps concrete outcomes and real tool use while removing
the setup. The visible order is agent identity, current job, one send action.

The primary technical reference is Anthropic’s
[Building effective agents](https://www.anthropic.com/research/building-effective-agents):
model-directed tools, environment feedback, and bounded execution. This is a
reference for the agency boundary, not evidence that this game improves learning.
The actual product/screens and user feedback determine the design.

## Design contract

- Platform: existing Next/React browser game; 1280×1000 desktop, 390×844 phone,
  320×740 readable text; pointer and keyboard.
- Dominant rule: one current job and one next action. Secondary timing, raw checks,
  crew details and evidence stay expandable.
- Counter-rule: VP has one unavoidable resource decision, protect delivery or
  research. The unprotected stream needs an exception.
- Signature: the agent’s work becomes a handoff with concrete mistakes; a successful
  live lesson comparison increments the displayed version and notebook habits.
- Visual grammar: retain the existing pixel font, green ink, paper, square borders
  and scrollbars. A simple employee badge identifies Pip/the crew. No new assets,
  external fonts, decorative animation or dependencies.
- Typography and spacing: existing body and readable fonts; 1.4rem identity heading,
  1.25rem job heading, 12–13px supporting labels, 10/14/18px spacing; fluid height.
- States: idle, real request loading/stop, failure/retry/practice, handoff, lesson
  test, accepted/rejected/scripted test, filed receipt, discard, conflict, CEO.
- Voice: office language with real verbs. Teach, File handoff, Discard job.
- Creative risk: automatic staffing removes planning puzzles from this activity.
  This is intentional: Priority Board already covers planning. Team desk now puts
  the player’s attention on identifying and testing habits.

## Behavior contract

| Visible action | Real outcome and durable boundary |
| --- | --- |
| Give Pip/the crew the job | Creates a legal independent brief, persists it, and runs existing `/api/team`. Model still selects tools and reports; no answer program is sent. |
| Protect delivery/research (VP) | Persists chosen priority into the actual brief/prompt; simulator scores the portfolio rule. |
| Play a practice job (no AI) | Executes authored actions, labels the source, and makes zero provider requests. |
| Teach: habit | Reducer validates an observed matching failure, then runs the comparison. No separate candidate confirmation step. |
| Teach during practice | Compares authored programs on the same three cases. Source remains authored and the reducer never retains the habit. |
| File handoff | Uses the existing reducer once. Jules corrects deficiencies, reward derives from deterministic corrections, and agent improvement is recorded separately. |
| Stop | Aborts the pending client request and ignores late responses; any reservation remains consumed. |
| Discard job | Clears only the active job and awards no points. |
| Agent notebook / undo | Shows retained instructions and original evidence. Rollback uses existing reducer/version rules. |

No save migration, production credential, quota namespace or paid fallback was
introduced. Earlier saved briefs are resumed unchanged. Only finite task data and
saved lesson instructions reach the same provider. New jobs do not mask source
mistakes with automatic review slots. This is one bounded controller acting through
fictional colleagues, not separate live models for every named colleague.

## Verification record

- Initial `npm run check`: 129 unit tests, format, lint, types and build passed.
- First revised browser run exposed a real dialog focus issue: nested summaries in
  closed details were counted as tabbable by a geometry-only check. Switched the
  existing focus loop to browser `checkVisibility()`. Keyboard wrapping passes.
- Two initial fixture errors were corrected: isolated rank previews deliberately
  do not write career storage, so staffing is asserted from the actual mocked
  request; resuming an existing save navigates to `/play` rather than reception.
- Focused Team desk suite: 20 passed on desktop/mobile after these repairs.
- Final full regression, native walkthrough and live request results are recorded
  below before delivery. Browser fixtures, including the screenshot labeled
  `mocked-evolution`, are synthetic and are not live improvement evidence.

Screenshots live under `images/team-simplified/`. Historical screenshots are
preserved. No physical-device or screen-reader certification is claimed.

## Evidence boundaries

A retained lesson changes future prompt instructions, not model weights. The
acceptance rule still requires a strict transfer gain with no loss on the original
or regression job. A good initial handoff does not imply learned improvement.
Practice never promotes an instruction into live memory. The original published
provider capture remains frozen for regression replay.

## Native walkthrough and actual live result

The native in-app browser was exercised against the user’s existing local dev
server on port 3200 in isolated `/test/1` and `/test/5` previews. The normal career
save was not altered. Confirmed one-click delegation, real pending status,
plain-language source failures, direct Teach, before/after table, one File action,
+2 readiness/one activity, practice-only comparison, discard, and return to a fresh
job. Final lesson headings receive focus and scroll into view instead of returning
to the original handoff heading.

`outputs/team-simplified-live.json` is a finite capture from the existing private
local ledger after the actual browser requests. The assignment used two Groq calls
and passed 10/12 checks; both reports missed the exact source citation. Teaching
Check the source used two more calls. Original: 12→12/12; different: 12→12/12;
regression: 8→8/12. The comparison tied, was rejected and retained no habit. No
learned gain is claimed. The existing 24/96 local limits and ledger were retained;
no production limits, credentials or quota records were changed.

The desktop job view, mobile job view, and narrow readable view were visually
inspected. The native practice comparison confirmed readable score rows, visible
finish control and sticky Close action. Static UI heuristic: zero errors/warnings.

## Final checks and release boundary

- `npm run check` on the final source: 129 unit tests passed, plus formatting,
  ESLint, TypeScript and production build. Log:
  `/tmp/hannaconnda-simplified-check-final.log`.
- Full browser regression: 94 passed in 4.4 minutes. Log:
  `/tmp/hannaconnda-simplified-full-e2e.log`.
- After the result-heading focus refinement and added clean-handoff case, the
  final Team desk suite passed 22/22 in 8.3 seconds, both desktop and mobile.
  Log: `/tmp/hannaconnda-simplified-final-team-e2e.log`.
- Historical screenshots regenerated by regression tests were restored; this
  change adds only the new `team-simplified/` screenshot set.
- Private environment-value scan found no credentials in public tracked/untracked
  project files. No live provider calls occur in automated tests.
- Delivery remains on `codex/ai-intern-team`. Production follows `main`; this
  revision does not merge or release the feature to production. The final response
  records the automatic preview result after the feature push.

## Rerun score clarification

The comparison now says **Same job (rerun)**, **New job**, and **Another test job**.
Columns read **Without lesson** and **With lesson**. The first handoff’s actual
score is shown separately, with an explanation that fresh model attempts may
score differently. Notebook case labels use the same terms. No evaluation or
score logic changed. Production build and 22 focused browser checks passed;
final desktop/mobile comparison screenshots were refreshed and inspected.

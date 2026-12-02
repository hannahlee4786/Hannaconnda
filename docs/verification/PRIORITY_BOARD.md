# Priority Board verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 29, 2026. Local changes on `codex/adaptive-ai-director`, based on the pushed Groq checkpoint `83a3f8dda56c247df12bf7dc711598159eca3b67`. This record was captured before the feature commit. See [the final checkpoint record](CONCISE_AI.md) and `git log -1` for subsequent commit state. No public deployment is claimed.

## Passed evidence

| Check | Observed result | Evidence |
| --- | --- | --- |
| Before edits | 90/90 unit tests | `/tmp/hannaconnda-board-baseline.log` |
| Complete implementation check | Format, ESLint, TypeScript, 97/97 unit tests, production build passed | `/tmp/hannaconnda-board-check.log` |
| Complete browser regression | **74/74 passed (4.4 minutes)**, including both full Senior-to-CEO journeys | `/tmp/hannaconnda-board-all-e2e.log` |
| Focused browser suite | 8/8 passed, desktop and mobile Chromium | `/tmp/hannaconnda-board-focused-e2e.log` |
| Pure content grading | All 24 permutations of all 14 packets checked; each has feasible Fit/Awkward/Misfire orders; second packet per rank has multiple valid Fits | `tests/unit/priority-board.test.ts` |
| Save compatibility | Published v1–v6 snapshots migrate read-only; pending authored/AI behavior covered by existing director/save tests; new draft/feedback roundtrips validated | Frozen `career-v6.ts`, published-v6 fixture, existing >100 v5 snapshots |
| Offline AI evaluation regression | 48 injected transactions,112 fixture calls,32 accepted; twelve paired ties, retain incumbent, no activation | `outputs/agent-offline-evaluation.json`, `/tmp/hannaconnda-board-eval.log` |
| UI static heuristic | One new component, zero errors/warnings | `/tmp/hannaconnda-board-static.log`; supplementary only |

## Browser journeys

The focused tests use fresh Chromium contexts and the real production UI/reducer/local storage. The board's requests are local game actions; they assert **zero `/api/director` requests** during the main journey.

- Enter with keyboard, move a task with Enter, check focus follows the task and order changes.
- Reload an unfinished normal career and compare the exact saved draft.
- Submit a valid plan; check exactly one activity and+2 readiness with no fabricated phrase learning.
- Reload feedback; confirm totals and learning remain identical and submission is no longer offered.
- Continue to the scheduled Inbox Triage.
- Cancel without points or totals; open boards in all seven temporary preview ranks and confirm the real save is untouched.
- Submit a failed Team Lead plan with a prior warning; confirm exactly one-rank demotion, preserved source board on reload, fresh attempt on Continue.
- Use readable mode at 320px with reduced motion; verify no horizontal overflow, then send a storage-conflict event and confirm submission is disabled.

Reducer tests additionally cover all three grades at all seven ranks, second-warning firing/demotion at every rank, review unlock, insufficient-readiness retry, invalid moves, forged IDs, duplicate/stale actions and corrupt restored state. A test that previously called version 7 “future” was moved to version 8 because7 is now the current shape in this working tree; the unsupported-save assertion remains.

## Rendered inspection

The pre-change office was captured at `/tmp/hannaconnda-board-baseline.png`. Final desktop1280×1000 and mobile390×844 captures are under [images/priority-board](images/priority-board/). The desktop draft and mobile Fit feedback were visually inspected: task order, minute ranges, constraints, focus, controls and feedback remain readable without clipping. More vertical scrolling is intentional for the four-task board.

The implementation preserves original artwork, world geometry, authored conversation answers/grades, AI transport, provider secrets and career thresholds. Copy is included in `outputs/game-copy.md`; existing names, labels, scoring terms and relevant authored strings were retained.

## Defect ledger

| ID | Finding | Resolution | Status |
| --- | --- | --- | --- |
| PB1 | Drafts require an explicit durable shape without loosening older saves | Frozen v6 contract, v7 migration and snapshot/result checks | Fixed; unit/save checks pass |
| PB2 | Reordering could lose keyboard position when the edge button becomes disabled | Focus moved task heading and announce position | Fixed; browser keyboard assertions pass |
| PB3 | Submitting a long board could return focus above the result | Focus result heading | Fixed; desktop/mobile assertion passes |
| PB4 | Two ordinary Junior slots originally selected the same packet | Selection skips the scheduled minigame slot when alternating | Fixed; rank selection and content checks pass |

No known in-scope functional defect remains after these checks. Human team playtesting for fun, difficulty and scenario clarity is still needed. Browser coverage is Chromium desktop/mobile emulation, not physical-device or screen-reader testing. No new live provider calls were needed or made for this feature. Historical Groq smoke evidence remains a separate record.

A supplemental production-rendered layout pass checked widths 320,390,768,1280 and 1600: all four tasks remained in flow, every new button measured at least44px high, and no horizontal overflow or browser error occurred. At 320px, readable mode with board body text enlarged to 200% also kept its width. Forced-colors/reduced-motion mode retained keyboard focus on Submit. See `outputs/priority-board-ui-audit.json` and `images/priority-board/enlarged-320.png`. This is a body-text enlargement check, not a claim of native browser zoom or assistive-technology testing.

A secret-byte scan found no local Groq key in changed deliverables or production browser assets. The key and durable budget ledger remain ignored and private.

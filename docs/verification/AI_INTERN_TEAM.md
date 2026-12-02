# AI intern and managed team verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

Historical feature-completion ledger. The later [usability/provider/Git follow-up](TEAM_DESK_USABILITY.md) records the current UI and bounded schema-repair behavior.

Verified November 29, 2026, America/Los_Angeles. Implementation branch
`codex/ai-intern-team`, based on `872a4b2`. This is a local, reviewable feature;
the existing public deployment was not replaced.

## Release checks

| Check | Result | Evidence |
| --- | --- | --- |
| Baseline unit tests | 104 passed before edits | `/tmp/hannaconnda-intern-baseline.log` |
| Final `npm run check` | Formatting, lint, types, 124 unit tests and production build passed | `/tmp/hannaconnda-intern-check-final.log` |
| Full desktop/mobile E2E | 90 passed, 4.4 minutes | `/tmp/hannaconnda-intern-e2e-final.log` |
| Final team E2E after provenance fixes | 16 passed, 7.9 seconds | `/tmp/hannaconnda-team-e2e-final.log` |
| Existing scene evaluator | 48 fixture transactions, 112 injected calls, 32 accepted, 12 paired ties; incumbent retained | `outputs/agent-offline-evaluation.json` |
| Team evaluator | 63 designed fixture comparisons; 21 positive accepted, 21 overfit rejected, 21 ties rejected | `outputs/team-offline-evaluation.json` |
| Real Groq/server/shared-store smoke | Two successful transactions, four real calls; candidate rejected | `outputs/team-live-verification.json` |
| Durable real-result readback | Both results matched their Redis cache exactly | Same live report, `durableCacheVerified` |
| UI static heuristic | Zero errors/warnings in team component | Installed UI QA static checker; supplemented by rendered inspection |
| Private credential byte scan | No matches across 400 public source/artifact files and 13 built browser assets | Exact production/session/store credentials and dev Groq key checked without printing values |

The full E2E run preceded the final small run-version/rollback provenance changes.
The complete check and all 16 team browser cases passed again on that final build.
No required runtime change followed those final checks.

## Real provider evidence

The operator smoke uses the actual `directTeam` orchestrator, Groq transport,
application tools, reducer, and the existing production shared quota namespace.
It is a CLI integration check, **not** a hosted BotID/browser end-to-end result.
The browser regression uses labeled fixtures or authored practice and no real quota.

The live assignment read four sources, asked one owner question, worked the four
jobs, attempted reports and submitted. The application scored 13/23; the model
left report fact citations empty and overloaded Pip. These errors were retained.
No points or lessons were fabricated.

The player-selected candidate lesson was “Check before promising.” In the separate
paired comparison:

| Case | Incumbent | Candidate | Total |
| --- | --- | --- | --- |
| Development replay | 21 | 21 | 23 |
| Unfamiliar transfer | 21 | 21 | 23 |
| Regression | 18 | 18 | 23 |

The candidate failed the strict transfer-gain gate. Strategy stayed at v0 with no
active lessons. The stronger development replay than the initial assignment is
not attributed to coaching: the incumbent also achieved that score. A unit test
replays all captured live programs under the final evaluator without further
provider calls and confirms every recorded score.

Shared lifetime usage changed from 5 to 7 transactions, with four actual provider
calls and eight potential calls conservatively reserved. No namespace, cap, plan,
reservation, or daily usage was reset. Both completed result bodies were read back
from existing Redis records and matched, including nulls.

## Functional and rendered coverage

Desktop 1280×1000 and mobile Chromium emulation 390×844 cover real controls, saved
brief, authored execution, coaching candidate, failed comparison, accept/repair,
discard, reload/idempotency, cancellation, failure, cross-tab conflict, keyboard
focus and return, CEO history and all later-rank unlocks. Additional 320×740
readable-text checks verify dialog width and usable labels. This is not physical
iOS hardware or assistive-technology certification.

A native Chrome inspection exercised Manager delegation and authored work through
the actual office dialog. Final Playwright screenshots were visually inspected:

- `images/team/desktop-intern-review.png`
- `images/team/mobile-intern-review.png`
- `images/team/desktop-portfolio.png`
- `images/team/mobile-portfolio.png`
- `images/team/desktop-readable-320.png`
- `images/team/mobile-readable-320.png`

The modal retains the office's pixel type, cream paper, green ink and hard edges.
Long traces and full checks are optional disclosures. The close header stays
visible while scrolling. Provenance stays visible on mobile. All shown controls
use actual handlers and persisted state.

## Defects found and repaired

| ID | Severity | Finding | Resolution and verification |
| --- | --- | --- | --- |
| T1 | P1 | Exact select labels included option text in browser locators | Explicit select names; all-rank desktop/mobile selection tests pass |
| T2 | P1 | Keyboard traversal could leave dialog focus | Explicit wrap at first/last visible control; Escape and trigger return pass |
| T3 | P1 | Existing mobile CSS hid the new provenance label | Team-scoped display override; fixture label test passes on mobile |
| T4 | P2 | Review trace/checks overwhelmed the short handoff | Optional trace/all-check disclosures, failed checks remain visible |
| T5 | P1 | Suggested repair initially awarded a fixed perfect result | Repair executes through deterministic checks; overloaded repair yields 1 point in unit test |
| T6 | P1 | VP selected stream's deadline was impossible after useful clarification | Deadline allows a feasible expert plan; full team-assisted career reaches CEO |
| T7 | P1 | Rolling comparison log could remove rollback eligibility | Eligibility uses retained provenance memory; eviction regression test passes |
| T8 | P1 | Original work could be labeled with a newly activated strategy version | Saved `runVersion` retained into history; regression test passes |
| T9 | P2 | Long dialog scrolled the close control away | Sticky team dialog header and 44px close target; rendered checks pass |

Two initial test defects were also fixed: the cross-tab case wrote an identical
value (which produces no storage event), and mobile targeted a hidden desktop
retrospective control instead of the visible Team desk entry. No assertions were
removed: each now targets the actual browser contract.

The first broad run was 79 passed / 7 failed. After repairs, a focused run was
11 passed / 1 failed (the mobile test target); the full rerun was 90/90 and the
final provenance-focused run was 16/16. No known in-scope defect remains.

## Remaining verification boundaries

The feature has not been deployed or tested with a real hosted `/api/team` BotID
request. Its route reuses the existing public admission controls and includes the
new client BotID path. A release can follow the existing staged deploy/smoke/promote
procedure. No upgrade, token creation, ownership transfer, GitHub integration
change, payment or real office action was performed. Actual model improvement was
not demonstrated by this smoke; the rejected candidate is the correct result.

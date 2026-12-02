# Engineer chapter verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

State snapshot: November 29, 2026. Local implementation over published office commit `d300932493187b8ad70327f4ff875e990a61f9d2`, branch `feat/first-promotion-slice`. This chapter is uncommitted and unpublished.

## Passed checks

- `npm run check`: Prettier, ESLint, Next.js/TypeScript type generation, **41 unit tests**, and production build with Node 24.16.0 / npm 11.13.0. The unchanged published baseline also passed its 30 tests and build before editing.
- `npm run test:e2e`: final integrated run passed **40 Chromium checks**, 20 journeys at desktop 1280×1000 and mobile 390×844/iPhone 13 emulation. All 40 passed after the click-route repair.
- Focused post-repair plant check: `npx playwright test tests/e2e/engineer.spec.ts -g 'label-free E'`, **2 passed** (desktop/mobile).
- UI static heuristic: four source files, zero errors/warnings. It is a heuristic, not accessibility certification.
- Manual visible Chrome playthrough through real controls: Junior ordinary → Inbox → ordinary → review → earned first-promotion recap → explicit Engineer continuation → ordinary → three-message Engineer Inbox → two further ordinary outcomes → Engineer review → Senior Engineer milestone. Numeric shortcut, click controls, coworker departures/arrivals, pending Inbox/review reload and earned recap were exercised. The manual ending showed 15 Fits / 0 Awkward / 8 discovered phrases.

## Rules and persistence coverage

Unit tests traverse every first-attempt grade branch for the selected Junior and Engineer offers and validate durable state shapes/relationships. They cover four Engineer outcomes, six readiness, Inbox normalization once per packet, two-question 3/4 review, warning retention on insufficient readiness, one warning per failed review, immediate second-warning demotion from ordinary/Inbox/review, subsequent Junior firing, retained learning/history, terminal rank-3 guard, stale/duplicate continuation and rank-local review scheduling after retry. Current save validation checks scheduled session kind, source rank, aggregate grade/review points and rank/attempt scheduler relationships.

Read-only migrations cover the published v1/v2/v3 family, settings-only saves, pending questions, feedback, Inbox/review, completed first promotion and the published delivered-after-retry flag. The actual v3 promotion fixture was generated using `d300932`'s unmodified reducer/modules, rather than by inventing a rank-2 object. Frozen legacy schemas/relationships validate before defaults are derived. Invalid/future saves stay protected. Existing quota-recovery, temporary play and cross-tab conflict tests remain.

Browser journeys cover earned two-chapter progression, the published promotion fixture, retry with warning retained followed by demotion, pending/reply reloads, keyboard reply choices, actor transit reloads, menu-safe scheduled review, rank/attempt delivery deduplication, reduced motion, modal focus and narrow reflow. All 32 original Junior/world/plant checks remain in the suite. The extra Engineer plant check exercises a moving coworker crossing the initial click route, E after step controls and ordinary page focus, menu exclusion, persistence and no career score.

## Evidence and visual review

| Evidence | Provenance and meaning |
| --- | --- |
| `images/engineer-review-desktop.png`, `engineer-review-mobile.png` | Actual rank-2 review after four earned outcomes; reduced motion and queued/delivered reload path |
| `images/engineer-senior-desktop.png`, `engineer-senior-mobile.png` | Earned two-chapter browser journey, including a 3/4 Engineer review; 14 Fits / 1 Awkward in this automated path |
| `images/engineer-demotion-desktop.png`, `engineer-demotion-mobile.png` | Published first-promotion restore, Engineer retry and failed-review second-warning demotion |
| `images/engineer-regression/` | Current-build original Junior/world/plant screenshots, including zero-Fits display fixture |
| `../../tests/fixtures/published-first-promotion-v3.json` | Save generated with the pinned published implementation; see fixture README |

The original published office captures remain intact. Current regression tests write to a separate directory. New chapter captures come from real journeys, not seeded ending screens. The zero-Fits regression remains a deliberately labeled visual fixture from the original test.

Inspect the latest desktop/mobile captures at full size for long replies, heading wraps, bitmap digits, quiet floor, native text, one-person staging and clear focus. No room/character master, font, palette, atlas export or CSS animation was replaced. The direction and behavior contract is `ENGINEER_DESIGN.md`. Design critique: concept, hierarchy, typography, composition, imagery, craft and content fit each 2/2; accessibility 1/2 (browser keyboard/focus/reflow checks, no assistive-technology certification), total 15/16.

## Defects found and resolved

| Finding | Repair and evidence |
| --- | --- |
| Once-per-career review flag suppresses review after an old failed attempt | Derive this validated attempt's schedule in migration; persist review rank/attempt/status; legacy retry and rank-local deduplication tests |
| Rank-1-only selection, bounds, outcome/review eligibility and ending | Shared bounded rank rules/catalog, explicit continuation, strict session relationships and rank-3 terminal guard; branch and browser journeys |
| Existing tests expected the delivered Junior schedule to survive promotion | Update the assertion to retain cast/position while requiring a fresh rank-2 schedule; preserve the original collision/flow checks |
| Review cue read “an Senior Engineer” | Correct article and inspect the current rendered copy |
| New chapter inherited the generic “fresh attempt” line after every activity | Restrict it to the start of an attempt and use rank-aware task labels |
| A departing coworker can block a clicked route and consume its waypoints | Replan from Jules's actual feet when a waypoint becomes blocked/nonadjacent, consume only reached waypoints; new Engineer plant test passes in both browser projects |

No open in-scope defect is known at delivery. The final handoff records the exact full-suite result after the route repair.

## Boundaries

No independent team playtest or proof of educational value/fun. Authored answer fairness and humor still need teammates' review. No Safari/Firefox, physical device, screen-reader certification, deployment, live AI, paid provider, Meeting Rescue, extra room or playable rank 3+ is claimed. The office's optional plant awards no career points. Existing art remains AI-assisted and credited; no new assets were generated, so credits/provenance needed no asset additions.

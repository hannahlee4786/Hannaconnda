# Full-project playthrough

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 30, 2026. This follows the presentation update and uses the expanded
32-card, 137-question catalog.

## What passed

- `npm run check`: formatting, lint, types, 132 unit tests and production build.
- `npm run test:project -- --workers=4`: 318 browser tests in 4.1 minutes.
- Every authored question exercised with all three replies on desktop and mobile:
  137 questions × 3 replies × 2 viewports = 822 reply branches. Each branch checks
  feedback, save validity, reload persistence and the Continue transition.
- Two fresh careers played from Clock in through every working rank to CEO using
  visible controls, with reloads along the way. These careers weren't preloaded.
- All 14 Priority Board packets solved and submitted on both viewports, including
  each mover direction, scoring and continuation.
- All four coaching choices, scripted-practice filing, notebook undo/version
  persistence, settings, Escape dismissal, demo navigation and save confirmations.
  The notebook comparison fixture is synthetic and isn't live-provider evidence.
- All 137 question panels captured at both viewport sizes and reviewed in paired
  contact sheets. No clipped replies, horizontal overflow or overlapping content
  found in that review.

The earlier presentation release also passed 104 browser regression tests and a
final 10-case demo/phrasebook check. Those cover additional failure, recovery and
navigation paths. Native browser play on the public deployment reached Senior
Engineer, including Inbox packets, reviews, promotions and Meeting Rescue. Native
review also checked the public README, demo shelf and the bottom of the phrasebook.
All 23 unique README navigation links returned HTTP 200 after publication.

## Fixed during the walkthrough

Recently successful phrases could outrank unseen material even before they were
due for another practice. That made the expanded deck feel smaller than it was.
Unseen phrases now rank above successful, not-yet-due material. Missed and overdue
phrases still receive targeted practice.

A synthetic 200-seed policy check repeated the successful target in 150 cases
before the change and zero afterward. The missed target still returned in 150 of
200 cases. A unit regression protects the priority ordering. These counts describe
a controlled policy check, not learning results from human players.

The presentation update also fixed the phrasebook Close control so it stays
reachable when viewing the longer card list.

## Repeating the audit

```sh
npm run check
npm run test:project -- --workers=4
```

The extended suite is separate from the routine browser suite. Reports and raw
screenshots go under ignored `test-results/`. It uses isolated browser contexts
and makes no provider requests. Authored scenario fixtures enter legal reducer
states so every reply can be reached without replaying a whole career each time.

No unresolved failures remained in these tested paths. This audit doesn't cover
every possible generated AI scene, physical devices or an independent screen-reader
review. Real public AI was verified separately in the linked
[public intern release](PUBLIC_INTERN_RELEASE.md); this sweep spent no live calls.

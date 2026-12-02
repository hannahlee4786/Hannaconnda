# First-promotion verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

This ledger covers the authored first chapter on `feat/first-promotion-slice`. It does not establish that the full competition game or live AI director is complete.

## Automated checks

- `npm run check`: formatting, ESLint, TypeScript, 19 unit tests and a production Next.js build.
- `npm run test:e2e`: nine journeys on desktop and mobile Chromium, 18 checks total, against the production build.
- Native sprite checks verify atlas dimensions, a maximum of 16 visible colors, binary transparency and the preserved approved master hash.

The reducer tests cover promotion, failed review, warnings and firing, retries, deterministic offers, stale actions and all 27 possible Inbox grade combinations. A traversal of more than 1,000 reachable states checks that valid transitions keep valid state. Save checks cover schema/version/relationship errors and settings saved before a career exists.

Browser journeys cover a complete promotion, reload during feedback, Inbox progression, learned phrases, firing and restart, protected invalid saves, explicit clearing, persisted settings, modal focus restoration, narrow layout, failed storage writes, cross-tab conflicts, restoring an unanswered scene, duplicate clicks, low-readiness retries, event-driven character animation and reduced motion. Browser mobile emulation is not a physical iPhone test.

## Rendered review

The title, office conversation, reply feedback, Inbox, review, phrasebook, settings and endings were rendered during implementation. The final sprite pass was inspected both enlarged and in the actual office conversation at a 1440-pixel desktop viewport. The last pass changes sprites only: the office background, floor, furniture, interface layout and game rules remain as previously reviewed.

Final action frames use 40×50 native cells, hard transparency, 16 palette colors and nearest-neighbor display. This removes soft edges and fine shading rather than applying a blur or a pixel overlay. Character rows retain separate identities and poses. The approved generated master remains untouched.

Earlier repairs included a missing local Chromium installation, dialog focus not returning to its opener, literal apostrophe entities in dialogue and neighboring sprites appearing at atlas crop boundaries. Regression checks cover the affected behavior.

## Limits

No live model is connected. Local skill-based encounter selection is deterministic practice logic, not an AI agent. No provider, latency, cancellation, budget or hostile generated-content behavior was tested.

Independent question review and observed club playtests remain necessary. Automated grading checks cannot establish that an answer feels fair or a joke lands. Audio, free roaming, collision, pathfinding, plant watering and post-it interactions are future work. No Safari, Firefox, physical-device, screen-reader or external deployment verification is claimed.

Run the commands above after changes; this document describes the checked implementation, not every future revision.

# Furniture boundaries and promotion retries

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

All eight approved rooms share furniture anchors. The common collision rectangles now include the widest desk, sideboard, bookshelf and lounge furniture in the series, plus room for character feet. Jules uses these bounds for held keys, step buttons and click routes; arriving and departing coworkers use the same bounds. Background images are unchanged. CEO remains a terminal ending with no new activities.

Published saves are validated using their original footprint and full career rules before relocating newly blocked characters to the nearest legal floor position. Current geometry is validated afterward. This changes positions only, preserves grades, progress, settings and phrasebook, and performs no storage writes while reading. Frozen v1–v4 validators retain the old footprint. Corrupt scoring remains rejected.

A failed review or insufficient readiness now explicitly says “Passed over for promotion” and gives the reason. The retry button says “Start another attempt.” The restarted office shows a prominent notice with the retained title, attempt number, reset readiness, warning status and retained phrasebook. It survives reload until the first new activity is completed. The assignment also displays the attempt number. Demotion and firing retain their distinct outcomes.

## Evidence

- `npm run check`: formatting, lint, TypeScript, 60 unit tests and production build passed.
- Unit coverage checks the newly blocked table edges, every working rank from four player positions, legal plant/desk/door access, old-save relocation, idempotence and corrupt-score rejection. CEO geometry is validated too.
- Browser run: 54 of 56 passed initially; both keyboard cases started at the obsolete x=96 furniture edge. Updating that fixture to the new x=104 open edge produced 2/2 passing desktop/mobile reruns on the unchanged production build. All 56 cases now pass, including the full Senior-to-CEO journeys.
- Browser coverage samples live arriving NPC feet in all seven working ranks on desktop and mobile, verifies keyboard collisions, and exercises review and readiness retries with reload.
- `images/later-career/furniture-boundaries-all-ranks.png`: diagnostic overlay on all eight backgrounds.
- `images/later-career/vp-furniture-route-desktop.png` and `vp-furniture-route-mobile.png`: rendered VP arrival after routing around the expanded furniture.
- `images/later-career/passed-over-desktop.png` and `passed-over-mobile.png`: persisted Director retry notice.

The desktop retry and mobile VP route captures were visually inspected. New work stays on `codex/remaining-career-levels`; this follow-up does not publish to main.

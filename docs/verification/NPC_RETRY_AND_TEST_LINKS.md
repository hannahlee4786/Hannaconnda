# Retry NPC movement and direct level tests

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 29, 2026. Follow-up to the local authored career branch. The user reported that NPCs walked toward an old meeting position after repeating a level, then requested direct links to each level.

## Movement repair

Incoming actors previously targeted fixed `LOCATIONS` room markers, and a same-rank retry could retain a cast member as already present. Arriving actors now recalculate their route toward Jules's current coordinates on each tick, keeping player/furniture collision margins. They prefer a clear spot beside Jules, with legal alternatives where furniture blocks the side, and face Jules when settled; they do not chase a player who walks away after arrival. Departures still use the door. Same-rank retries reopen arrival state so an actor does not reuse a settled position from the previous attempt.

NPC interaction prompts, review targets and player facing now use the actual actor position, rather than the former fixed marker. This keeps E and clicking aligned with the moved actor. Fixed room coordinates remain fallback anchors for legacy/nonspatial paths and unchanged prop locations. No score, career threshold, save field or approved artwork changed in this repair.

## Temporary test careers

`/test` lists all eight direct entries:

| Path | Starts at |
| --- | --- |
| `/test/1` | Junior Engineer |
| `/test/2` | Engineer |
| `/test/3` | Senior Engineer |
| `/test/4` | Team Lead |
| `/test/5` | Manager |
| `/test/6` | Director |
| `/test/7` | Vice President |
| `/test/8` | CEO ending |

Each starts a fresh, explicitly labeled temporary career at the chosen rank with normal scoring and progression. These are unearned test starts, not changes to the user's real career. Reload restarts the selected test level. CEO is a terminal ending, not another working chapter. Invalid ranks are rejected. Testing settings and actions stay in memory, and returning to `/play` restores the actual browser save. The test UI hides save-retry and clear-save controls; external storage events do not replace or block temporary play. Original storage bytes remain untouched throughout test-level navigation and graded replies.

## Verification

- `npm run check`: formatting, lint, TypeScript, 56 unit tests and production build passed.
- Unit regression: retry marks a fresh arrival, Jules changes position during approach, actor arrives near current Jules instead of the earlier location, interaction uses actual feet, and settled actors remain stationary.
- Browser regression: move after retry using the actual room, wait for live approach, then press E and open the current coworker's dialogue. The test checks actor proximity to actual player coordinates; click-to-grid rounding is allowed independently of the NPC assertions.
- Direct-link integration: all eight entries, settings/save-control isolation, a graded reply, reload resetting the test and return to the original career. Both desktop and mobile projects exercise these paths.
- Local development endpoints `/test/1` through `/test/8` returned HTTP 200.
- Full desktop/mobile regression suite: 54 checks passed (6.9 minutes). After the final side-by-side arrival spacing refinement, the affected NPC, retry, review, plant and test-link flows were rerun against the final production build; results are recorded below. Evidence is under `images/later-career/retry-live-position-*.png` and `test-level-vp-*.png`.

The changes remain on `codex/remaining-career-levels`. No additional main push is implied by these follow-ups.

Final refinement verification: all 12 affected desktop/mobile checks passed in 29.8 seconds against the final production build (four workers), covering retry retargeting/E, all eight temporary links, review timing, actor transit, walking/collision and plant/menu behavior. The final `npm run check` passed 56 unit tests plus format/lint/types/build. Enlarged final retry and mobile preview captures were inspected: actors stand side by side without merging, and the single test banner and links fit. No known in-scope defect remains.

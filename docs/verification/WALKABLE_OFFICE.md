# Walkable office verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

Verified November 29, 2026, including the final plant follow-up over `719df1a` in `feat/first-promotion-slice`.

## Passed

- `npm run check`: Prettier, ESLint, TypeScript, **30 unit tests**, and a production Next.js build.
- `npm run test:e2e`: **32 passing browser checks**, 16 journeys in each Chromium project. Desktop 1280×1000; mobile 390×844 with the iPhone 13 browser profile. These are browser emulations, not physical devices.
- UI static heuristic: four UI source files, zero errors/warnings. `git diff --check` clean.
- Manual in-app browser journey: keyboard movement and facing, plant watering/reload, walking to a coworker, facing/talking, feedback and position return, inbox, a visible incoming coworker, departure, automatic Mara review and promotion. Inspected the new full-body NPC stride in the running room and the ending's complete 7/0 counters.

## Behavior coverage

Unit coverage includes terrain bounds and desk collision, coworker footprints, reachable click routes, cardinal facing, offer eligibility, a safe/deduplicated review, read-only v1 migration, v3 roundtrips, malformed migration protection, saved actor flow, actor/player clearance, and dialogue freeze. Asset checks cover four directions, binary alpha, bounded palettes, anchored feet, changed arm-region pixels between strides, and the unchanged approved master.

Browser coverage retains promotion, firing, retries, pending/feedback reload, duplicate replies, corrupted/future saves, quota failure, cross-tab pause, settings and modal focus. World additions cover held movement, tap/button controls, NPC approach/round trip, reciprocal facing and speaking, room focus return, paused inputs, plant persistence, nearby/global E, menu/proximity/cancelled-alignment guards, full watering animation, automatic review delayed by menus, reload without duplicate rewards, collision with walls/desks/people, reduced-motion movement, outgoing/incoming coworkers, and reload during transit. The removed fictional-office footer is checked in the flow journey.

## Rendered evidence

| Capture | What it demonstrates |
| --- | --- |
| `images/plant-watered-desktop.png`, `plant-watered-mobile.png` | Label-free nearby-E watering, anchored lift/pour/lower pose and saved feedback |
| `images/world-conversation-desktop.png`, `world-conversation-mobile.png` | One active coworker facing Jules, conversation UI and preserved quiet room |
| `images/world-desktop.png`, `world-mobile.png` | Return to the same player anchor, plant state and departing coworker |
| `images/world-quiet-desktop.png`, `world-quiet-mobile.png` | Empty floor during inbox time and removed footer sentence |
| `images/world-promotion-desktop.png`, `world-promotion-mobile.png` | Promotion delivered through the original scoring engine |
| `images/zero-fits-desktop.png`, `zero-fits-mobile.png` | Complete zero in the FIRST recap slot above Fits; an explicit visual fixture |

The zero-Fits fixture changes the saved display total after completing a real promotion, solely to inspect the glyph. It is not an achievable zero-Fits scoring claim. The manual earned ending displayed 7 Fits, 0 Awkward and 6 phrases. Recap digits now use authored bitmap SVGs with accessible number text; the source crop alone did not reproduce a CSS overflow cause.

## Defects found and resolved

| Finding | Resolution | Verification |
| --- | --- | --- |
| New world status made old global status selectors ambiguous | Scope storage assertions to the save notice | Storage/cross-tab browser checks pass |
| Conversation approach stopped behind a coworker | Stop beside their anchor and face one another | Reciprocal-facing round trip and rendered conversation |
| Disabled NPC buttons ghosted the cast during dialogue | Keep actor opacity while disabling input | Rendered conversation inspection |
| Fixed four-person room contradicted requested office flow | Saved chapter-based arrivals/departures, one present coworker | Transit/reload browser and unit journeys |
| NPC transit moved legs under a fixed torso | Separate full-body direction/stride masters; arms and legs move together | Native frame checks and live stride inspection |
| Mobile passing distance looked too tight | Widen actor clearance to 24×16 axis margins | Collision and flow suites plus final captures |
| Recap's stepped font glyph looked damaged | Complete bitmap numerals and vertical spacing | Real 7 and isolated first-slot 0 inspected |
| Collision test seed search assumed Dev could be the fresh account's first offer | Use a valid Robin seed for that fixture | Desktop/mobile held-collision checks |
| Test save edits raced the NPC persistence clock | Open Settings before writing collision fixtures | Stable collision checks without changing the runtime guard |

## Final plant follow-up

The user reported that watering did not work naturally, requested no floating plant label and specified nearby E. A guarded global E handler now works outside room focus without stealing typing/menu/reply input. Step buttons return focus to the room. A pending watering intent aligns Jules through collision-aware movement to the correct stance; movement, a menu or focus loss cancels pending alignment. The saved flag is accepted only by the store, and repeated E adds no reward. The old CSS can/droplet experiment was replaced with a separate three-pose full-body pixel sheet, stable feet/body scale, a real handle/spout/stream and a 2.6-second reach/pour/lower cycle. Reduced-motion users receive a still pouring pose. The strengthened browser journey checks E after step buttons, E after reload with ordinary page focus, persistence, no floating label, no scoring change and cancellation/menu guards.

The initial mobile cancellation fixture clicked exactly on the interaction boundary and could stop one grid cell outside it after pointer rounding. Moving the fixture one cell inside the range made the intended near/menu/cancel contract deterministic; the runtime range was not loosened.

## Boundaries

No known blocking in-scope defect remains. Art cohesion and walking feel were inspected, but no independent club playtest or user approval of this art pass is claimed. No Safari, Firefox, physical-device, screen-reader certification, live AI, deployment, extra floor, autonomous NPC simulation or post-it editor was tested or implemented. NPC transit is deterministic chapter flow. The optional plant awards no score.

The user authorized the office commit/push on November 29; the publication commit contains this ledger. No deployment occurred. The original room and approved cast masters remain unchanged. The development preview runs locally on port 3200; production browser tests use port 3100.

# Handoff: Corporate Ladder walkable office

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

This feature extends `719df1a` on `feat/first-promotion-slice`. The user approved its publication on November 29, 2026, including the final plant correction. The commit containing this document publishes the office feature; no deployment occurred. Use [the Engineer continuation](NEXT_ENGINEER_IMPLEMENTATION.md) for the next implementation queue.


## Continuation Brief

- **Original task:** Continue the authored corporate-lingo game from the published first-chapter commit and turn its fixed illustration into a playable room.
- **Desired outcome:** Move Jules, approach coworkers, choose eligible replies and return to the room, with appropriate game-initiated scenes and optional office touches.
- **Why it matters:** The prior scene had canned gestures but no player-controlled exploration. The office needs to feel inhabited without replacing the quiet retro desktop aesthetic.
- **Current phase:** Office implementation and verification complete; commit/push authorized November 29. The next Engineer feature is authorized for implementation, with publication requiring separate approval.
- **Scope:** One bounded room, keyboard/click/touch movement, solid furniture/people/walls, directional full-body strides, NPC-facing conversations, chapter-based arrivals/departures, one safe scheduled review, a saved plant interaction, recap and shadow fixes, and removal of the fictional-office footer sentence.
- **Definition of done:** Full exploration-to-conversation-to-promotion flow works, original chapter regressions pass, saves survive migration/reload, and rendered desktop/narrow evidence is inspected.
- **State snapshot:** November 29, 2026, after the plant interaction and animation follow-up.

## What to Do Next

**Instruction to the next chat:** Start by verifying the existing checkout and reading this handoff and the verification ledger. Do not rebuild the app or repeat the original implementation brief. The office feature is complete; the user requested a new chat implementing the bounded Engineer chapter in the linked continuation.

### Immediate next action

In the existing `Hannaconnda` checkout, run `git status --short` and `git log -1 --oneline`. Expect the published office feature on `feat/first-promotion-slice`, extending baseline `719df1a`. The next-chat launch prompt pins its publication SHA. If the user has supplied a new concrete issue, inspect that issue in the running game and proceed within that request. Otherwise, leave the code ready for review.

### Already completed

Movement/collision, NPC and prop interactions, scheduled review, saved actor flow, full-body arm/leg animation, recap numerals, pixel shadows, public docs and browser verification are complete.

### Remaining work

No required work remains for this bounded feature. Independent team playtesting, post-it choices, autonomous NPC routines and additional floors are separate future scope.

### Completion check

`npm run check` passes with 30 unit tests and a production build. `npm run test:e2e` passes 32 checks across desktop and mobile Chromium projects. The original approved character master and office master remain unchanged. See the verification ledger for coverage and limits.

### Blockers / decisions needed

No implementation blocker. The office commit/push is authorized; further authorization is required before publishing the NEXT feature or deploying anything. A live AI director/provider and budget remain separate team decisions.

## Project / Task Context

Scope's team is building a retro single-player corporate-lingo game for an evolution-themed competition. The career engine currently ends at the first promotion from junior engineer to engineer. It uses authored content and deterministic local adaptation, not a live AI agent. The team scaffold remains Next.js/React/TypeScript with the existing pinned dependencies. The user moved related Codex chats into the **scope f26** project; that chat organization does not authorize moving or replacing this checkout.

The user clarified during implementation that the reported recap number is the first counter, above **Fits**; asked explicitly for collisions with desks, people and walls; required NPCs to face Jules during conversations; asked for arrivals/departures rather than having the whole cast available together; removed the fictional-office footer sentence; and required arms to swing naturally with walking legs. These requirements supersede the initial fixed cast and lower-body-only NPC transit experiments.

## Workstream Status & Roadmap

| Workstream | Final state | Evidence / next boundary |
| --- | --- | --- |
| Original chapter and scoring | Preserved | Full promotion/firing/retry and save regression suite |
| Walkable office | Complete | Grid, route, collisions, focus and reduced-motion checks |
| NPC interactions and presence | Complete | One present coworker, saved door transit, reciprocal facing |
| Major encounter | Complete | Mara arrives before a safe, once-per-career automatic review |
| Plant | Complete | Visible watering action and persisted flag; no score |
| Art and recap | Complete for this pass | New full-body directional exports, stepped shadows, clear bitmap digits |
| Live AI, upper ranks, post-it board | Deferred | Separate product/team decision |

## Work Completed

Jules walks with arrows/WASD while the room has focus. Clicking or tapping the floor routes around obstacles; coworker buttons route to a conversation stop beside that person. E, Enter, Space or the nearby action button interacts. Touch users also have four step buttons. The existing conversation list remains a nonspatial alternative.

Walls, desks, bookshelf, copier and each present coworker’s footprint block both held movement and click routes. Coworkers rotate with chapter progress. One coworker is present for an ordinary activity, then walks to the door and leaves. Inbox time keeps the floor quiet. The next coworker enters through the door after Inbox Triage, and Mara arrives for the review. Only a present coworker’s current offers can start a scene; incoming coworkers finish their approach first. The active speaker turns toward Jules and uses conversation animation. Player position survives dialogue and reload. Closing conversation feedback returns keyboard focus to the room; reply focus and modal focus protection remain intact. Movement stops during dialogue, endings, menus, focus loss and save conflicts. NPC transit also pauses under dialogue/menus and while the page is hidden. NPCs route around the player and wait if an arrival or exit is blocked. Player focus loss cancels the player’s route; the quiet office can keep moving while its window remains visible.

The shelf plant has no floating label. Approach it and press E; the guarded E shortcut works from ordinary page focus and after touch/step buttons. Jules follows a legal short alignment to the watering stance, then performs a 2.6-second full-body lift/pour/lower cycle with a proper small can and stream. The watered state persists and a small new leaf gives a quiet visible change. Repeating it gives a short response without a reward. The noticeboard is still scenery; authored post-it choices remain future work.

Mara's promotion review is the scheduled major encounter. Readiness queues it; once Mara has arrived and the previous coworker has left, 2.4 seconds of safe idle office time starts it through the career reducer. Moving or opening a menu cancels the pending timer; the durable queue remains. It cannot interrupt a reply. Starting the review marks it delivered in the same saved transition, so reload cannot deliver it twice. A later failed-review retry can still enter through the existing review control; the automatic interruption is once per career.

## Design contract

Direction: **A desk on the floor**. Keep the beige retro desktop windows, existing quiet olive floor and readable furniture. Movement should make the existing room useful. Use one 320×180 logical room, four-pixel steps every 80ms, foot anchors and depth order by foot Y. Characters use hard alpha, nearest-neighbor rendering and 50px native frame height. Shadows are stepped contact shapes, with no smooth ovals. Preserve the room and approved cast masters. Generated directional extensions are AI-assisted; provenance and reproducible exports ship with the code.

The reported recap counter is the FIRST number, above Fits, per the user's correction. All recap counters now use complete, authored bitmap SVG numerals through `RecapNumber`, with accessible DOM number text, explicit line height and vertical padding. Both 0 and 7 were inspected. The previous font’s stepped 7 could read as a damaged digit; spacing alone did not change that shape. Verification includes the real promotion ending and a clearly separate zero-Fits visual fixture. A zero-Fits promotion is not claimed as an achievable scoring outcome. The supplied crop did not establish a reproducible overflow mechanism; don't describe a confirmed root cause from it.

## Work Organization

- `src/core/world.ts`: schemas, positions, foot collision, cardinal steps, route search, eligible interactions and scheduler predicate.
- `src/ui/first-promotion/office-world.tsx`: input/focus, ephemeral route/timers, actors and controls. No scoring.
- `src/core/career.ts`: authoritative scene starts, scoring and progression; review queue/delivery and conversation orientation.
- `src/ui/first-promotion/store.ts`: validated movement/plant operations and saved transitions; cross-tab conflicts retain the prior protection.
- `src/persistence/save.ts`: envelope v1/v2 → v3 adapters, preserving the original storage key. Version 1 career/content identity remains unchanged. Migration is read-only until the next successful save. Invalid/future saves are protected.
- `scripts/export-world-sprites.mjs`: generated directional masters to hard-alpha game atlases. Animation clocks and route queues are never saved. Nearby interaction focus is derived from validated position and current eligibility. Actor position, facing and arriving/present/leaving state persist; routes and clocks are rebuilt after reload.

## Verification Ledger

See `docs/verification/WALKABLE_OFFICE.md` for final commands, evidence and boundaries. Existing chapter tests must remain passing, including exact promotion/firing/retry outcomes, interrupted scenes, duplicate replies, storage failures, invalid saves and cross-tab pause. New world tests cover collisions, routing, orientation, paused inputs, prop persistence, migration and safe scheduler delivery.

## Constraints, Risks & Gotchas

No second room, eight-direction animation, autonomous NPC wandering, audio, live AI/provider choice, upper ranks, post-it editor or deployment. The current NPC flow is a deterministic chapter schedule, not a general office simulator. The footer’s fictional-office sentence was removed at the user’s request. No independent fun/playtest claim or physical-device, Safari, Firefox or screen-reader certification. The next contributor should playtest feel and pacing with the team before expanding scope. The office publication was authorized; ask before committing, pushing or deploying its next implementation.

## Current State

Repository: `https://github.com/hannahlee4786/Hannaconnda`. Branch: `feat/first-promotion-slice`. The office publication extends `719df1a`; the commit containing this document includes the final plant correction and next-chapter handoff. The checkout was clean on entry. No deployment occurred. Use the same existing checkout, with development preview `http://127.0.0.1:3200/play` and production browser tests on port 3100. The next chat should read `NEXT_ENGINEER_IMPLEMENTATION.md` and preserve the approved world behavior.

## System Design & Interfaces

`Game → OfficeWorld → gameStore → world helpers / career reducer → validated save` is the control path. The career reducer still owns every score, warning, learning update and promotion. World steps, plant watering and NPC transit never add readiness. `canStart` gates UI/store scene starts to the present coworker’s eligible offers; Inbox Triage is a computer interaction with remote message senders.

`WorldSchema` stores room ID, player X/Y and facing, watered state, review state, and a small `cast` of actors with stable person IDs, coordinates, facing and arriving/present/leaving status. Nearby focus is derived. `tickActors` runs only in a safe visible office; it sends outgoing coworkers to `DOOR`, removes them only at that position, then admits the next person. `route` and `walkable` use current actor positions and the player as dynamic blockers. The actor controller recomputes routes instead of persisting frame clocks or queued waypoints. User movement always validates its next step against the latest saved cast.

The chapter schedule uses one ordinary coworker, an empty room for inbox time, the next ordinary coworker, then Mara. This is a deterministic authored flow. It isn't a general autonomous office simulator. A blocked doorway can delay arrivals; the interface asks the player to keep it clear. NPC transit stops during dialogue, menus, hidden-page states and save conflicts. Player key/route state also clears on focus loss. A single JS store serializes both controllers so they cannot simultaneously step through each other.

Save envelopes migrate from v1/v2 to v3 under `corporate-ladder:first-promotion:v1`. Career schema/content identity stays at the existing first-promotion version. Migration validates before deriving actors and remains read-only until the next successful write. Invalid/future saves stay protected; quota failures, temporary sessions and cross-tab recovery retain the original behavior.

## Decisions & Rationale

Keep the original room and quiet floor; resolve cohesion through consistent 40×50 directional assets, restrained palettes, hard alpha and grounded stepped shadows. Do not lower the room resolution or add texture. Jules and coworkers use complete stride frames so arms, legs and torso belong to the same pose, with an idle passing pose between strides. The first NPC transit experiment animated only legs; it was replaced after the user's arm-motion feedback. A fixed four-person room was replaced by saved chapter-based presence after the user's flow correction.

Use the existing promotion review as the major scheduled encounter. It already has eligibility, authored questions and reducer-owned scoring. Adding another graded activity would change chapter balance without a requirement. The plant is optional and gives no career points. The noticeboard remains scenery.

The pixel font’s stepped recap glyph remained ambiguous after spacing adjustments, so recap numerals are now clear code-native bitmap SVGs with accessible number text. The zero-Fits screenshot is an explicit visual fixture, separate from an earned promotion. No confirmed CSS-overflow root cause is claimed from the original crop.

## Implementation Details

Use Node 24 and npm 11, preserving the pinned stack and lockfile. From the repository root:

```sh
npm ci
npx playwright install chromium
npm run assets:sprites
npm run check
npm run test:e2e
npm run dev -- --hostname 127.0.0.1 --port 3200
```

Only run `npm ci` or browser installation when missing; neither was necessary in this continuation. Browser tests need a current production build, which `npm run check` supplies. The asset command rebuilds both legacy and world exports.

Jules moves four logical pixels per 80ms. NPC transit ticks every 50ms. Feet use the same native row-47 baseline in 40×50 cells. Jules's atlas is 160×150. Coworkers use `coworker-walk-game.png` at 160×600: Dev/Robin/Mara/Jo groups, each with idle/stride A/stride B rows; columns are down/up/left/right. CSS walks through stride A, idle passing, stride B, idle passing. Generated Dev profiles needed orientation normalization in the exporter. New actor masters, old directional references and the approved original masters are retained with hashes in provenance.

The world uses foot collision rather than the full upright sprite bounding box, as appropriate for the room perspective. Horizontal clearance is 24 logical pixels and vertical clearance 16 between actor anchors, plus explicit terrain margins. Neighboring heads may occlude by depth when characters are at different Y positions; their feet cannot cross. The final mobile QA pass widened this clearance to reduce tight body overlap.

The authoritative scheduler predicate and delivery transition are in `reviewDue`, `gameStore.scheduledReview` and `reduceCareer`. `reviewDue` requires office phase, review eligibility, a queued flag, Mara present, no actor in transit and a safe idle controller. Starting review marks delivery in the same career transition. Career ID/revision and session/question/choice checks still reject stale grading actions.

### Core contract excerpts

These are current TypeScript excerpts from `src/core/world.ts`; types and the other helpers live in the source map above.

```ts
export function step(world: World, facing: Facing): World {
  const delta = { up: [0, -4], down: [0, 4], left: [-4, 0], right: [4, 0] }[
    facing
  ];
  const p = { x: world.x + delta[0], y: world.y + delta[1] };
  return { ...world, ...(walkable(p, world.cast) ? p : {}), facing };
}

export function reviewDue(game: GameState, safe: boolean) {
  return (
    safe &&
    game.phase === "office" &&
    nextKind(game) === "review" &&
    game.world.review === "queued" &&
    present(game, "mara") &&
    game.world.cast.every((a) => a.state === "present")
  );
}
```

## Documents & Artifacts Produced

- `docs/handoffs/WALKABLE_OFFICE.md`: current continuation context; supersedes the old next-world brief.
- `docs/verification/WALKABLE_OFFICE.md`: final verification commands, coverage, defect resolutions and evidence.
- `docs/IMPLEMENTATION_STATUS.md` and `docs/FUTURE_WORLD_INTERACTIONS.md`: updated implemented/future boundaries.
- `CREDITS.md`, `public/art/provenance.json`, `scripts/export-world-sprites.mjs`: art production and reproducible runtime exports.
- `docs/verification/images/world-*.png`: desktop/mobile conversation, return, promotion and quiet-room captures.
- `docs/verification/images/zero-fits-*.png`: first recap slot with zero, clearly marked as a visual fixture.

## Attachments & References

The earlier user screenshots remain `docs/verification/images/reported-clipped-zero.png` and `reported-office-style-and-shadows.png`. They document the reported prior build and are not target mockups. `docs/handoffs/FIRST_PROMOTION.md` and `docs/verification/FIRST_PROMOTION.md` preserve the earlier scoring implementation and historical checks. `AGENTS.md` requires reading relevant locally installed Next.js guides before framework changes; the use-client guide was read for this work.

## Output & Working Style

Work autonomously on routine implementation and verify the exact browser result. The user dislikes repeated permission questions and plan-only responses. Apply Humanize and UI Design skills to copy and rendered quality; preserve the charming pixel desktop, quiet floor, readable furniture and existing career engine. Keep progress reports brief and factual, and don't claim generated art is hand drawn or local tests establish fun, field validation or live AI. Ask only for major scope, provider/budget or publication decisions while continuing independent authorized work. This is implementation work, not a user-typed teaching session.

Do not publish the next feature, deploy, replace the stack or create another app copy without further authorization. Public docs must not include private local paths, credentials or real workplace data.

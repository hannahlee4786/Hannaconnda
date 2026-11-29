> Historical implementation brief. The working-tree continuation is documented in [WALKABLE_OFFICE.md](WALKABLE_OFFICE.md). Do not restart from this brief or treat its original open findings as current verification.

# Handoff: make the office playable

> Continuation context from the first-chapter implementation and the user's latest playtest. Read this document, verify the checkout, and begin the next feature. The issues below are open; this handoff does not claim they were fixed by publishing the first chapter.

## Continuation Brief

- **Original task:** Build Scope's corporate-lingo game for an evolution-themed competition, preserving the team's Next.js scaffold and producing practical team documentation.
- **Desired outcome:** A charming single-player office game where players move through the room, approach people, interact with props, and choose context-appropriate replies to advance their career. Some important scenarios should be initiated by the game.
- **Why it matters:** The current choice loop works, but the office still feels like a static illustration beside a quiz. The next feature should make it feel like a place the player inhabits.
- **Current phase:** Publish the authored first chapter, then start a new Codex chat on office exploration and interactions. The user explicitly requested that new chat to begin working.
- **Scope:** A bounded, walkable version of the current office; meaningful NPC/prop interactions; real movement/facing/action animation; one scheduled major encounter; reported visual fixes.
- **Out of scope:** A full office simulator, extra floors, multiplayer, eight-direction animation, audio production, or a provider choice made without team input.
- **Definition of done:** A player can walk to a coworker, interact, complete an eligible scene and return to the same room; a major scene can be initiated once by the game; one optional prop interaction persists; existing progression remains correct; the clipped digit, shadows and character/background cohesion are verified in the actual game.
- **State snapshot:** November 28, 2026. First-chapter changes are being committed and pushed to `feat/first-promotion-slice` with this handoff. Confirm the exact tip via Git before editing.

## What to Do Next

**Instruction to the next chat:** Begin implementing the bounded office exploration feature. Do not ask the user to repeat the goal. Ask only about major decisions; make routine choices and carry the feature through integration and verification.

### Immediate next action

1. Inspect `AGENTS.md`, current source and this handoff. Confirm branch, remote state and clean/dirty files. Read installed UI design, Humanize and implementation/QA skills before substantive design work. Preserve teammate changes.
2. Reproduce the ending recap zero issue and capture the existing office at desktop and narrow viewports. Establish a small style/animation contract before editing assets.
3. Add one walkable room with collision and interaction zones; wire one coworker to the existing scenario engine. Replace fixed-stage movement with actual controllable movement and facing.
4. Add a simple scheduled major encounter at an explicit safe progression point, plus one saved optional prop action. Keep all scoring in the career reducer.
5. Resolve the visual issues below, verify the full exploration-to-promotion path, update docs and supply a rendered preview.

### Already completed

The authored first chapter has ordinary conversations, Inbox Triage, a review and promotion to engineer, warnings/firing/retries, learning estimates, phrasebook, settings and validated local saves. The interface uses warm beige old-desktop windows, muted teal framing and pixel text. Active sprites have a coarse grid and hard transparency. Existing canned gestures are implemented, but they do not satisfy the requested world interaction.

### Remaining work

- [ ] Actual movement, collision, facing and walk cycles in the office.
- [ ] Approaching and interacting with NPCs to launch eligible scenarios.
- [ ] Game-initiated major scenes through a small deterministic scheduler.
- [ ] At least one optional prop with visible interaction feedback and persisted state; plant watering and a post-it board are the user's examples.
- [ ] Reproduce and fix ending recap zero clipping.
- [ ] Bring character and background style into closer agreement.
- [ ] Replace smooth oval shadows with grounded pixel shapes.

### Completion check

Demonstrate keyboard movement and a usable click/tap alternative, a full NPC conversation round trip, a major scene delivered once, prop persistence across reload, pause/resume under dialogue, reduced-motion support and no duplicate scoring. Existing unit/browser suites must remain passing. Add behavior tests for the new world contracts and scheduler, then inspect real rendered gameplay rather than relying only on screenshots or a sprite sheet.

### Blockers / decisions needed

No blocker to a single-room exploration slice. Use a modest keyboard plus click/tap movement model as a reasonable default. Ask before major scope changes, choosing a paid/live model provider, replacing the stack or redesigning the room wholesale. The user authorized this publication; do not assume that authorization automatically covers later feature commits, pushes or deployment.

## Project / Task Context

Scope's team of roughly ten people is making a retro single-player corporate-lingo game. The long-term career runs from junior engineer to CEO. The theme of evolution applies both to player learning and an eventual adaptive AI director. The current implementation ends at the first promotion and uses local deterministic adaptation; it is not a live AI agent.

The user liked the newer pixel characters and quiet office, but continued play revealed unresolved cohesion. They want charming, authored retro simulation/arcade art, not crude vector shapes or realistic shaded illustrations. They repeatedly asked not to overcorrect: preserve the quiet floor and simple readable furniture rather than adding detail everywhere.

### Latest feedback, preserved accurately

1. **Ending recap:** The user reports that the zero under “Awkward” looks cut off in the first supplied screenshot. Treat this as a real reported bug even if it is not immediately reproducible. Inspect `.recap strong`, font metrics, line height, overflow and scaling. Do not assume a CSS cause before reproducing. The crop shows `7 Fits`, `0 Awkward`, and `6 phrases discovered`.
2. **World behavior:** The user sees the characters staying in the same position/orientation and doing nothing meaningful. Current event-driven gestures and a canned approach do not meet the goal. Players must walk around and interact with people/objects, with suitable directional animation and facing.
3. **Scenario delivery:** Some scenes should follow a player approaching/interacting with a coworker. Other major scenarios should be pushed onto the player by the game at an appropriate moment. Both should feed the same progression engine.
4. **Visual cohesion:** The character style and background still do not quite look like the same game. Investigate apparent pixel scale, outlines, palette, body proportions, perspective and shadow treatment together. Do not merely lower resolution again or reintroduce noisy carpet.
5. **Shadows:** Current character shadows look smooth and wrong. They need a pixelated silhouette, grounding under the feet and consistent placement while moving/facing.

## Workstream Status & Roadmap

| Area | Status | Next step |
| --- | --- | --- |
| Authored first-promotion chapter | Implemented and tested | Preserve through world integration. |
| Retro desktop UI and office | Implemented; visual findings remain | Fix recap and validate cohesion without wholesale redesign. |
| Character actions | Small finite pose set | Add locomotion/facing/interaction states that visibly work in the room. |
| World movement/interactions | Not implemented | Main next feature. |
| Major-scene scheduler | Not implemented | Add a bounded deterministic trigger queue. |
| AI director and upper ranks | Proposed only | Separate later work; choose provider/budget with team. |

## Work Completed

Joyce's reviewed scaffold commit is `483e30f88522cf9e95c868a099e2d4f253d70e3a`. It supplied Next.js/React/TypeScript and CI; no competing game systems needed merging. Earlier planning docs were published in `609994133a07a1e92fea9c865cf5f1dd66855461`. The first-chapter implementation preserves Joyce's pinned stack and adds the playable authored loop. Historical proposal docs now point to the current status rather than pretending the full design is implemented.

The latest sprite export uses an idle atlas of 150×50 and an action atlas of 160×250, with five character rows and four 40×50 action cells per row. Both use nearest-neighbor sampling, at most 16 colors, no dithering and binary transparency. The original approved master is preserved; generated masters and provenance remain in the repository. These exports reduced softness, but the user's latest feedback means overall art cohesion is still an open issue.

## Current State

Repository: `https://github.com/hannahlee4786/Hannaconnda`. Publication branch: `feat/first-promotion-slice`. The current local preview was running at `http://127.0.0.1:3200/`; confirm it before using it. Nothing has been deployed. Inspect Git to verify publication and any changes made after this handoff.

The user explicitly asked to create a new Codex chat, provide the handoff plus an implementation prompt, and start the next work there. This document is that continuation context. Use the existing checkout; do not create a second unrelated app or discard the current chapter.

## Work Organization

| Source | Responsibility |
| --- | --- |
| `src/contracts/first-promotion.ts` | Runtime game/learning/save contracts. |
| `src/core/career.ts` | Pure scoring, transitions, seeded offers and shuffled choices. |
| `src/content/junior.ts` | Six ordinary questions, three Inbox items, four review questions and twelve phrase cards. |
| `src/persistence/save.ts` | Versioned save validation and relationship checks. |
| `src/ui/first-promotion/store.ts` | Browser state, persistence, storage failure and cross-tab recovery. |
| `src/ui/first-promotion/game.tsx` | Choice flow, activities, dialogs, endings and recap. |
| `src/ui/first-promotion/office-art.tsx` | Fixed current composition, character rows and motion events. |
| `src/app/globals.css` | Retro UI, responsive layout, sprite rendering and shadows. |
| `public/art/`, `public/fonts/`, `scripts/export-sprites.mjs` | Art masters/exports, provenance, font license and generation pipeline. |
| `tests/unit/`, `tests/e2e/` | Career/save/content and browser regression coverage. |
| `docs/IMPLEMENTATION_STATUS.md`, `FUTURE_WORLD_INTERACTIONS.md` | Current source boundaries and world extension plan. |
| `docs/handoffs/FIRST_PROMOTION.md` | More first-chapter technical detail. |

Core owns outcomes; world owns movement, collision and interaction routing; content owns scenes and triggers; art owns directional/action frames and visual consistency; UI owns presentation. Share contracts before parallel work. Do not implement scoring inside an NPC component.

## System Design & Interfaces

The reducer is authoritative. Actions include career ID, expected revision and session/question/choice IDs; stale actions are rejected without mutation. Browser side effects live in the store. Save key is `corporate-ladder:first-promotion:v1`, version `first-promotion-1`. Invalid/future saves are protected until explicit replacement. Settings may exist without a game; failed writes retain a temporary playable session; cross-tab conflicts pause play.

A chapter has three regular activity outcomes, with Inbox second. Grades are 0/1/2, zero adds a warning and two warnings fire the player. The three Inbox replies total 0–6 and convert once into a career grade: <=2 becomes 0, <=4 becomes 1, otherwise 2. Four readiness points open a two-question review; at least three review points promote. Review failure adds one warning. Retries retain warnings; a new career clears progress/warnings but keeps learning and discovered phrases.

Add validated world state alongside career state: room/entity IDs, position, facing, focused interaction and saved prop/story flags. Plan an explicit save-version migration. Do not persist animation frame timers. Stable IDs such as `npc:dev` and `prop:desk_plant` should resolve into existing scenario starts or prop changes, not directly award points.

Pause movement under dialogue/menus, avoid moving through desks, and restore position/focus on close. Keep an accessible nonspatial interaction alternative. Scheduler triggers must check eligibility and a legal idle/safe state, queue rather than interrupt an unanswered reply, and survive reload without duplicating scenes/rewards. A simple scheduled meeting or manager interruption is sufficient; no live model is required for this feature.

Optional props should be pleasant touches, not a readiness grind. Start with a plant's dry/watered state and a visible watering action. A post-it board can use a few authored note choices. If choosing only one prop for the first slice, document the second as remaining work rather than claiming both exist.

## Decisions & Rationale

Preserve the working career loop and current office layout. Build one coherent exploration-to-dialogue round trip before adding more rooms. Keep native DOM text and existing keyboard/modal protections. Keep reduced-motion support without suppressing necessary movement state/facing changes. Generated art is AI-assisted; do not call it entirely hand drawn.

Rejected directions include the very crude vector room, overly realistic furniture, busy checker carpet and fine soft character shading. Existing animation rows are not a directional walking set. Source code currently has smooth shadows in `.scene-person:before` using `border-radius: 50%`; that is a concrete starting point for the shadow issue, not a complete diagnosis of style mismatch.

## Implementation Details

Use Node 24 and npm 11. Runtime dependencies include Next 16.4.6, React 19.3.1 and Zod 4.6.7. Read the locally installed Next.js docs as required by generated `AGENTS.md`. Use npm and preserve pinned versions/lockfile unless a change is necessary.

```sh
npm ci
npx playwright install chromium
npm run check
npm run test:e2e
npm run dev -- --hostname 127.0.0.1 --port 3200
```

`npm run check` includes format, lint, type checking, unit tests and production build. Browser tests run against a production server on port 3100, so build first. `npm run assets:sprites` rebuilds low-resolution game exports. Repeated CSS overrides exist from design iterations; inspect the effective cascade before adjusting shadows or recap metrics.

## Verification Ledger

Before publication, `npm run check` passed with 19 unit tests and a production build; nine browser journeys ran at desktop and mobile Chromium sizes, 18 checks total. They cover promotion, firing, retry, saves/reload/corruption, quota failure, cross-tab pause, duplicate actions, modal focus, settings and finite gesture/reduced-motion behavior. They do not verify free roaming because none exists.

Earlier fixes addressed missing Chromium installation, dialog focus return, literal apostrophe entities and atlas crop bleed. The newly reported zero clipping, shadows, static-world behavior and style mismatch remain unresolved. The user's two screenshots are retained as in-repo evidence below.

No independent club playtest, Safari/Firefox, physical-device or screen-reader certification is claimed. Existing test success does not override the user's visual findings or establish that the game is fun. Add targeted regression evidence after reproducing the zero, and behavior tests for collision, facing, interaction eligibility, scheduler deduplication, save migration and dialogue return.

## Constraints, Risks & Gotchas

Do not overwrite teammates' changes or hide unfinished work behind a static mockup. Do not substitute another art-only sheet for working exploration. Smooth CSS transforms alone are not character walking animation. Align feet/anchors/shadows through pose changes; avoid sprite scale jumping between idle/walk/talk. New input must not interfere with numeric reply shortcuts or modal focus. Avoid adding a major scene while another one is active. Never duplicate career rewards on reload or prop interaction.

No credentials or external game service are needed for this chapter. Do not include secrets, private local paths or real workplace data in public docs. A live AI director needs a separate provider/budget and bounded-content decision. Distribution license and competition disclosure rules remain team decisions.

## Documents & Artifacts Produced

This handoff and `FIRST_PROMOTION.md` preserve the continuation context. `docs/verification/FIRST_PROMOTION.md` records prior checks. `docs/IMPLEMENTATION_STATUS.md` and `docs/FUTURE_WORLD_INTERACTIONS.md` now acknowledge the user's latest findings. Public art credits and hashes are in `CREDITS.md` and `public/art/provenance.json`.

## Attachments & References

- [Reported clipped zero](../verification/images/reported-clipped-zero.png)
- [Office, characters and shadow mismatch](../verification/images/reported-office-style-and-shadows.png)

These screenshots are user-supplied evidence of the existing build, not target mockups. Their task-relevant content is described above so this document remains useful when uploaded alone.

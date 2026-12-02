# Corporate Ladder: first-chapter handoff

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

## Goal and current result

Scope is building a single-player corporate-lingo game for an evolution-themed competition. The player starts as a junior engineer and eventually aims for CEO by reading social situations and choosing useful language. The competition also calls for an AI agent that adapts to the player. The team has roughly ten contributors and limited development time.

The implemented starting chunk is a complete authored first-promotion loop. It includes encounters, a three-message Inbox Triage activity, a promotion review, firing and retries, a retained phrasebook, learning estimates, local saves and a playable retro desktop interface. It ends at engineer. The live AI director, upper ranks and free-roaming office are not implemented.

## Repository and consolidation review

Repository: `https://github.com/hannahlee4786/Hannaconnda`. Local implementation branch: `feat/first-promotion-slice`. The starting point is Joyce's scaffold commit `483e30f88522cf9e95c868a099e2d4f253d70e3a`, authored by J0yceNg. The reviewed push introduced Next.js, React, TypeScript and CI rather than a competing game implementation. No game systems needed merging. The implementation preserves that stack. The earlier planning commit is `609994133a07a1e92fea9c865cf5f1dd66855461`.

The earlier full-game proposals describe a broader design and a historical README-only baseline. Banners in PRD, contracts, game design and the old handoff point to current implementation status. Keep the proposal/runtime distinction explicit. The user authorized committing and pushing this implementation on November 28, 2026. This handoff is included in that publication on `feat/first-promotion-slice`; verify the remote branch and `git status` before continuing. Nothing has been deployed.

## Run and verify

Use Node 24 and npm 11, matching the pinned package engines:

```sh
npm ci
npx playwright install chromium
npm run check
npm run test:e2e
npm run dev
```

`npm run check` runs format checks, lint, type checking, 19 unit tests and a production build. Browser tests need that build and run nine journeys each at desktop and mobile Chromium sizes. `npm run assets:sprites` reproduces the native game sprite exports. CI installs Chromium and Linux dependencies, runs checks and browser journeys, and retains failure artifacts. Existing ESLint-plugin peer warnings do not justify replacing the pinned stack or hiding warnings with a legacy flag.

Read `docs/verification/FIRST_PROMOTION.md` for evidence and limits. No real model or external game service is required to play this chapter.

## Architecture and ownership boundaries

| Files | Responsibility |
| --- | --- |
| `src/contracts/first-promotion.ts` | Strict Zod runtime contracts, game/learning/save types. |
| `src/core/career.ts` | Pure authoritative transitions, scoring, offer selection and shuffled choices. |
| `src/content/junior.ts` | Six ordinary questions, three Inbox messages, four review questions, twelve phrase cards. |
| `src/persistence/save.ts` | Save parsing, schema/version validation and state relationship checks. |
| `src/ui/first-promotion/store.ts` | Browser state, persistence effects, recovery and cross-tab handling. |
| `src/ui/first-promotion/game.tsx` | Title/play screens, dialogue, activities, endings, settings and phrasebook. |
| `src/ui/first-promotion/office-art.tsx` | Office composition, character identities and finite action states. |
| `src/app/globals.css` | Desktop styling, responsive layout, atlas display, animation and reduced motion. |
| `src/app/layout.tsx`, `page.tsx`, `play/page.tsx` | Metadata and real entry routes. |
| `public/art/`, `public/fonts/`, `scripts/export-sprites.mjs` | Art, font license, provenance and reproducible sprite exports. |
| `tests/unit/`, `tests/e2e/`, `playwright.config.ts` | Deterministic behavior and production browser verification. |
| `package.json`, `package-lock.json`, `tsconfig.json`, `.github/workflows/ci.yml` | Pinned runtime, scripts, type settings and CI. |
| `README.md`, `CONTRIBUTING.md`, `CREDITS.md`, `AGENTS.md` | Setup, contribution guidance, credits and Next-generated agent guidance. |
| `docs/IMPLEMENTATION_STATUS.md`, `FUTURE_WORLD_INTERACTIONS.md`, `verification/FIRST_PROMOTION.md`, this file | Current state, next interaction scope, evidence and continuation. |
| `docs/PRD.md`, `CONTRACTS.md`, `GAME_DESIGN.md`, `HANDOFF.md` | Historical planning retained with current-state notices. |

The slice uses browser key `corporate-ladder:first-promotion:v1` and save version `first-promotion-1`. It deliberately does not save a partial object under the proposed full-game key. A settings-only save can have a null game. A future full-game migration needs an explicit adapter and version decision.

Actions carry career ID, expected revision and relevant session/question/choice IDs. The reducer rejects stale or invalid actions without mutation. UI code never awards scores. Invalid or future saves stay protected until the player explicitly replaces or clears them. Storage failure preserves a playable temporary session. A changed save in another tab pauses this tab until a deliberate recovery choice.

## Current rules

A chapter attempt has three ordinary activity outcomes; the second is Inbox Triage. Ordinary grades are 0, 1 or 2. A zero adds one warning; two warnings end the career. The Inbox packet contains three replies totaling 0–6, converted once to a career grade: 0–2 becomes 0, 3–4 becomes 1, 5–6 becomes 2. Its individual replies update learning without separately awarding readiness or warnings.

Four readiness points open a two-question review. Three of four review points promote the player. A failed review adds one warning. An insufficient-readiness retry retains warnings. A fresh career clears career progress and warnings while keeping discovered phrases and skill estimates. Skill updates use alpha += grade/2 and beta += 1-grade/2. Offers are seeded, prefer unseen material and consider weaker skills. This is local adaptation; do not label it a live AI agent.

## Visual direction and corrections to preserve

The desired style is a charming old desktop simulation with retro pixel characters, warm beige beveled windows, muted teal framing and readable pixel text. The office should feel composed rather than crude or overly rendered. The quiet carpet supports the actors; do not restore the distracting checker pattern or repeated bright flecks. Do not add realistic furniture shading or rework the room while adjusting characters.

The original crude vector office was rejected. A highly rendered background was also rejected. The current room refines the previously preferred illustrated office, retaining simple furniture and wall composition with a subdued floor. The last request concerns characters only: match the office/UI pixel density, reduce realism and leave everything else alone.

Active atlases are `office-cast-idle-game.png` (150×50) and `office-cast-actions-game.png` (160×250, four columns and five rows of 40×50 cells). They use nearest-neighbor sampling, at most 16 palette colors, no dithering and binary transparency. Preserve the generated masters, including `office-cast-approved.png`. Its SHA-256 is `34b8a832985d3b58181092410be10463dfa072dccba90a68d132389b9b3f933e`. Provenance and font license live in the repo. AI-assisted art must not be described as entirely hand drawn.

Rows represent Jules, Dev, Robin, Mara and Jo. Columns provide two walking poses, a speaking gesture and an individual reaction. Character-specific timing, finite approach movement, speaking/reply events and occasional waiting gestures are wired into the UI. They do not delay scoring. Both app and OS reduced-motion preferences freeze animation. Number keys 1–3 choose replies with modal/input/held-key guards. Free movement is still future work; four action poses are not a complete directional locomotion set.

Use the Humanize skill for all new prose and interface text. Keep coworkers recognizable through their behavior; avoid filling every feedback line with a second corporate joke. Retain clear game instructions and honest recovery notices.

## Team work that can begin next

1. A teammate can review the thirteen questions for context, ambiguity and whether the strongest answer is defensible. Then observe a few players without coaching to measure confusion, pacing and retry frustration.
2. A director contributor can design bounded generation around the ordinary-encounter seam. Choose provider, budget and competition requirements with the team first. Generated content must pass schemas and content rules; the reducer keeps grading authority. Add explicit authored/live labeling, timeout, cancellation and fallback behavior before calling this an AI milestone.
3. A world contributor can start from `docs/FUTURE_WORLD_INTERACTIONS.md`: walkable bounds, collision, stable NPC/prop IDs and interaction prompts. NPC interactions may launch existing encounters. Optional plant watering and post-it placement should be small pleasant actions, not promotion chores. Coordinate state/save migrations with the core owner and character sheets with the art owner.
4. Content and game-design contributors can expand later ranks once the first chapter is playtested. Meeting Rescue and upper-rank progression remain separate work.

Share contracts before parallel implementation. Core owns outcomes, world owns movement/interaction routing, UI owns presentation, content owns reviewed scenes, and the director owns bounded scenario selection/generation. Do not create a second scoring system inside NPC or prop components.

## Remaining limits and immediate next action

No provider credentials, live inference, multiplayer, audio, free roaming, pathfinding, physical-device test, Safari/Firefox check or screen-reader certification is included. There is no independent claim that the chapter is fun or fair yet. Distribution license and competition disclosure rules still need team decisions.

Immediate next action: read [the next implementation handoff](NEXT_WORLD_IMPLEMENTATION.md) and build its bounded office exploration feature. It records the latest user playtest, clipped zero, missing controllable movement and interactions, art mismatch and incorrect smooth shadows. The user requested a new Codex chat to begin that work after publication. Preserve the existing career reducer and save protections.


## Latest player feedback supersedes earlier visual approval

The user tested the preview and reported that characters feel static: current canned gestures do not provide walking around, changing orientation or interacting with the world. The next feature must let players approach coworkers to trigger eligible scenes, while a scheduler pushes some major scenarios onto the player. The user also reported a clipped zero in the ending recap, a remaining mismatch between character and background style, and smooth character shadows that do not look pixelated. These are open issues, not fixes shipped in this commit. See `NEXT_WORLD_IMPLEMENTATION.md` for evidence, acceptance criteria and implementation order.

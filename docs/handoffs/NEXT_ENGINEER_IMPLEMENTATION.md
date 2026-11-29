# Handoff: Engineer chapter after the walkable office

> Historical launch brief. The Engineer chapter is now implemented locally. Use [the current Engineer handoff](ENGINEER_CHAPTER.md) for verification, review and publication boundaries.

> Read this document and the linked current source once, verify the existing checkout, then begin implementation. The user explicitly asked to publish the approved office feature, create a new handoff and start a new chat on the next major implementation. Do not stop at a plan.

## Continuation Brief

- **Original task:** Build Scope's retro corporate-lingo game while preserving the team's Next.js scaffold and practical team documentation.
- **Desired outcome:** A playable career that continues beyond the first promotion, with harder context-sensitive replies, office continuity and consequences.
- **Why it matters:** The first chapter and walkable office now work. The game currently ends just as Jules becomes an Engineer; extending that earned career is the next bounded gameplay milestone without needing a paid/live provider decision.
- **Current phase:** Approved office feature plus the user's final plant interaction/animation corrections are being published on `feat/first-promotion-slice`. The receiving chat implements the Engineer chapter.
- **Scope:** Engineer rank 2, its authored activity/review content, continued progression to a Senior Engineer rank-3 milestone ending, rank-2 demotion/retry, compatible saves, rank-aware office flow and scheduler, full browser QA.
- **Out of scope:** Playable ranks 3–8, Meeting Rescue at rank 2, additional rooms, a live AI/provider choice, audio, wholesale visual redesign, deployment.
- **Definition of done:** An earned or restored first promotion can enter rank 2; its complete attempt/review works; success reaches Senior Engineer, failure can retry/demote correctly; the original Junior chapter and world contracts remain passing.
- **State snapshot:** November 29, 2026. Read Git for the exact office publication commit; the launch prompt supplies its verified SHA.

## What to Do Next

**Instruction to the next chat:** Begin now in the existing `Hannaconnda` checkout named in the launch prompt. Load the explicitly requested skills and inspect `AGENTS.md`, Git, current source and the local Next.js guides before editing. Do not create a second app or work in the empty repository used only to group the Scope F26 chats.

### Immediate next action

Run `git status --short`, `git branch --show-current`, `git log -1 --oneline` and inspect `src/contracts/first-promotion.ts`, `src/core/career.ts`, `src/core/world.ts` and `src/persistence/save.ts`. Confirm the clean published office state. Map the rank-1-only assumptions before implementing a compatible rank-2 continuation action.

### Already completed

- Authored Junior chapter: ordinary conversations, three-message Inbox Triage, two-question review, first promotion, warnings/firing/retries, phrasebook and local learning.
- Walkable room: keyboard and click/tap movement, touch step controls, solid desks/walls/present people, full-body arm/leg strides and four-direction facing.
- Chapter-based NPC arrivals/departures, conversations facing Jules, safe scheduled review, pause/focus behavior and persisted actor transit.
- Stepped shadows, complete bitmap recap numerals and removal of the fictional-office footer sentence.
- Plant interaction: no floating label. Approach it and press E; E also works after step-button use or when the nearby player has ordinary page focus. Jules aligns through legal movement, lifts a real pixel watering can, pours and lowers it. The saved flag gives no score. Repeated E does not water again. Menus, cancellation and typing guards are covered.
- Public source map, credits, reproducible sprite exports and desktop/mobile verification evidence.

### Remaining work

1. Add a guarded, once-only continuation from the existing rank-2 promotion ending into the Engineer chapter, preserving the completed Junior recap and learning.
2. Make core/contracts, content selection, validations, scheduler and visible progress rank-aware for playable ranks 1–2 and terminal milestone rank 3. Avoid unrelated renames or a rewrite of the working engine.
3. Author a complete Engineer pool: at least six ordinary scenes, a three-message rank-2 Inbox packet and four curated review questions. Context must make the strongest reply fair and clear. Keep review items separate from practice.
4. Implement rank-2 attempts, review success, insufficient-readiness retries and two-warning demotion to Junior. Retain the original Junior firing behavior.
5. Preserve office actors, movement, water state, pose anchors, input guards and review delivery across both chapters and migrations.
6. Verify full career paths, migration/reload/duplicate inputs and actual rendered desktop/mobile flows. Update status and handoff, then leave tested code ready for review.

### Completion check

Complete Junior → Engineer → Senior Engineer through visible controls; restore a published first-promotion save and continue it; reload mid-rank-2 ordinary/inbox/review/transit; retry rank 2 with warnings retained; demote from rank 2 on the second warning; confirm no double scoring or duplicate review delivery. Existing office, plant and accessibility/input checks must still pass.

### Blockers / decisions needed

No blocker for the authored Engineer chapter. A live provider/budget remains a separate team choice. Do not commit, push or deploy the NEXT feature without fresh authorization; the current publication authorization covers the office and its plant correction only.

## Project / Task Context

Scope's roughly ten-person team is making a single-player corporate comedy for an evolution-themed competition. Jules starts as a junior engineer at Synergia Systems. The eventual ladder runs to CEO, but the actual implementation currently ends at the first promotion. Local deterministic practice adaptation is not a live AI agent. Do not claim the full M1 live-AI acceptance gate is complete.

The user approved the office's appearance, then explicitly authorized commit/push and this continuation. Their final corrections were that plant watering did not work naturally, the plant should have no floating label, nearby E should water it, and the animation should visibly lift/pour/lower a believable can. Preserve these fixes rather than resurrecting the earlier CSS box/droplet effect.

Related chats are now grouped in the Codex project **scope f26**. The project directory and the actual app checkout are different. The private launch prompt identifies the existing checkout. Use it; don't clone, initialize, move or replace the app merely to match the project sidebar.

## Workstream Status & Roadmap

| Area | State | Next action |
| --- | --- | --- |
| Team scaffold and pinned stack | Implemented | Preserve |
| Junior chapter | Implemented and verified | Preserve during rank generalization |
| Walkable office | Approved; publication includes final plant correction | Keep existing visual/behavior contracts |
| Engineer chapter | Not implemented | Main next feature |
| Senior Engineer and higher gameplay | Proposed | Rank 3 is only the next milestone ending in this slice |
| Meeting Rescue | Proposed; eligible at rank 3+ | Do not add it to Engineer |
| Live director | Proposed | No provider selection/spending without team input |

## Work Completed

The prior chat published the first chapter at `719df1a`, after preserving Joyce's scaffold `483e30f`. This chat added the world layer without replacing the career reducer: real input, collision/pathfinding, actor presence, a safe major-scene trigger and a saved optional plant. Fixed-position cast staging was replaced after the user's flow feedback. A lower-body-only NPC walk experiment was replaced by full-body strides after the user's arm-motion feedback.

The supplied recap screenshot initially prompted spacing work. The user clarified that the first counter above Fits was the concern. That counter now uses complete bitmap SVG numerals with accessible text; both zero and seven were visually checked. Do not assert that the screenshot proved a CSS overflow cause.

The approved cast and room masters are unchanged. New directional, stride and watering masters are separate AI-assisted extensions with native exports and provenance. No noisy carpet or realistic furniture was introduced.

## Current State

Repository: `https://github.com/hannahlee4786/Hannaconnda`. Publication branch: `feat/first-promotion-slice`. The office publication commit is the starting point, pinned in the launch prompt. Refresh remote/local state before editing and preserve teammate changes. No app deployment has occurred.

The existing development preview is `http://127.0.0.1:3200/play`; confirm it before use. Browser tests use a production server on port 3100. Both current UI and scoring use the isolated first-promotion contracts, not the older proposed full-game contracts.

## Work Organization

| Source | Responsibility |
| --- | --- |
| `src/contracts/first-promotion.ts` | Zod runtime career, session, settings and save contracts |
| `src/core/career.ts` | Authoritative transitions, scores, seeded offers and shuffled choices |
| `src/content/junior.ts` | Current question/phrase/NPC catalog |
| `src/core/world.ts` | `WorldSchema`, `ActorSchema`, collision, routing, eligibility, actor flow, review predicate |
| `src/persistence/save.ts` | Versioned envelope adapters and relationship validation |
| `src/ui/first-promotion/store.ts` | Store, guarded world/scene actions, persistence and cross-tab conflict recovery |
| `src/ui/first-promotion/game.tsx` | Visible chapter flow, modals, reply controls, endings and bitmap recap numbers |
| `src/ui/first-promotion/office-world.tsx` | Input, derived nearby focus, ephemeral paths/timers and actor/prop rendering |
| `src/ui/first-promotion/office-art.tsx` | Existing portrait/action components and reception illustration |
| `src/app/globals.css` | Desktop window style, responsive layout and sprite animations |
| `scripts/export-world-sprites.mjs` | World atlases and anchored watering export |
| `tests/unit/`, `tests/e2e/` | Scoring/save/content/world/asset and browser behavior coverage |
| `docs/GAME_DESIGN.md` | Proposed rank balance and mode scheduling authority |

## System Design & Interfaces

The control path is `Game/OfficeWorld → gameStore → pure career/world helpers → validated save`. UI never awards points. Every career action includes career ID and expected revision; replies include session/question/choice IDs. Repeated/stale actions cannot grade twice. World movement and the plant do not change career revision or learning totals.

Save key stays `corporate-ladder:first-promotion:v1`. Current envelope version is 3; career/content identity remains at the existing first-promotion version. Read-only v1/v2 adapters add validated world/cast state, and later successful saves write v3. Invalid/future saves remain protected until explicit replacement; settings-only saves can have a null game; storage failures retain a temporary playable session.

`WorldSchema` includes player position/facing, watered flag, review enum and a small cast with person ID, X/Y, facing and arriving/present/leaving status. Path queues and animation clocks are not saved. `tickActors` only progresses in a visible safe office. Outgoing NPCs reach the door before removal, then incoming NPCs enter and follow a legal route. Actor/player clearance uses 24 horizontal and 16 vertical logical pixels. Furniture and room bounds are separate terrain colliders. `canStart` exposes only current offers for a present coworker. Inbox messages can be remote; the room stays quiet for inbox time.

The current review flag is once per career and rank-1-specific. It MUST become rank/attempt-aware for the Engineer chapter, with an explicit migration. A delivered Junior review cannot suppress the Engineer review, and reloading a queued/delivered review cannot duplicate its start or score.

## Decisions & Rationale

Continue one rank before implementing the whole ladder. This creates a complete playable consequence of the first promotion and keeps the next feature verifiable. The proposed design table already defines rank 2, so don't invent new thresholds.

Meeting Rescue is explicitly eligible starting at rank 3. Ranks 1–2 always use Inbox Triage as their second regular outcome. Keep that rule intact. A live director requires a separate provider/budget decision; an authored chapter can proceed independently.

Keep the current room, cast identities, quiet floor, beveled desktop windows and bitmap voice. Reuse the UI design system. The user does not want added realism, noisy texture, static mockups, art-only sheets in place of behavior, or the entire cast standing around simultaneously.

## Implementation Details

### Rank-2 rules from `docs/GAME_DESIGN.md`

```ts
// Required behavior, not a new implementation already present in the repository.
const ENGINEER = {
  rank: 2,
  outcomesPerAttempt: 4,
  readinessRequired: 6, // out of 8
  reviewQuestions: 2,
  reviewPointsRequired: 3, // out of 4
  legalChallengeBands: [1, 2],
  miniGameOutcomeIndex: 2, // Inbox, exactly once per attempt
};
```

A second warning at rank 2 immediately demotes to Junior before evaluating readiness/review eligibility. Promotion/demotion resets current-rank attempt counters/readiness/warnings and pending activity, retaining learning, phrasebook, settings and historical totals. Insufficient readiness retries at the same rank while preserving warnings. A failed review adds one warning, not one per subquestion. Rank 1 still fires at two warnings. Senior Engineer is a milestone ending for this bounded slice; don't expose unsupported rank-3 play.

Existing terminal `promoted` saves must retain their recap and offer an explicit continuation into Engineer; don't silently replay the promotion reward or overwrite learning on load. Generalize bounded schema maxima and `validGame` relationships, not just the visible rank label. Catalog additions may require a version adapter and expanded phrase validation; don't make valid old saves unsupported by accident.

Current world geometry is 320×180 with 4-pixel player steps every 80ms and actor transit every 50ms. Runtime actor frames share a 40×50 grid and row-47 feet. Coworker full-body atlas is 160×600. Jules's watering sheet uses three 64×80 cells, a foot row of 76 and separate body-height normalization so the raised can doesn't shrink Jules. A legal short alignment to the watering stance precedes a 2.6-second reach/pour/lower cycle. Preserve the label-free plant and E behavior.

### Commands

Use Node 24 / npm 11 and preserve pinned versions and lockfile. From the actual app checkout:

```sh
npm run check
npm run test:e2e
npm run dev -- --hostname 127.0.0.1 --port 3200
npm run assets:sprites
```

`check` includes formatting, lint, types, unit tests and production build; browser tests need that build. Install dependencies/Chromium only if missing. Read relevant `node_modules/next/dist/docs/` before framework edits, per `AGENTS.md`.

## Verification Ledger

Use `docs/verification/WALKABLE_OFFICE.md` for the published office results and exact evidence. The final office publication passes 30 unit tests and 32 desktop/mobile Chromium browser checks, including animation/proximity/cancellation coverage for the label-free E watering interaction. See the publication ledger for exact evidence and limits.

Required next checks include Junior regressions, every new rank-2 success/failure branch, migration from the published v1/v2/v3 save family, explicit first-promotion continuation, mid-inbox/review reload, stale/duplicate submissions, demotion and rank-local scheduler delivery. Inspect the actual rendered game at desktop and narrow widths, exercise keyboard/click/touch alternatives, check focus return and reduced motion, and keep plant watering label-free and score-free.

No independent club playtest, physical-device, Safari/Firefox, screen-reader certification, live AI or deployment is claimed. Automated checks don't establish fun or semantic fairness; authored replies still need team playtesting.

## Constraints, Risks & Gotchas

- The Scope F26 sidebar directory is not the app checkout. Use the explicit existing path in the launch prompt.
- Legacy proposal documents predate this runtime. Use them for rank rules/intent while adapting current contracts deliberately; don't replace working source with their older scaffolding assumptions.
- Current `schemaVersion`, rank union, completed/readiness bounds, `nextKind`, review flag and ending copy encode rank-1 assumptions in multiple files.
- Keep all scoring in the reducer and all saves validated. World optional actions never become readiness chores.
- Preserve movement/dialogue/menu/hidden-page guards, native DOM text, numeric reply shortcuts, global E typing guard and focus return.
- Source art is AI-assisted. Don't call it entirely hand drawn, erase provenance, replace approved masters, or fake live AI with authored content.
- No commit, push, deployment or paid/provider use for the next feature without new authorization.

## Documents & Artifacts Produced

- This handoff: `docs/handoffs/NEXT_ENGINEER_IMPLEMENTATION.md` (authoritative next implementation queue).
- Completed office reference: `docs/handoffs/WALKABLE_OFFICE.md`.
- Office verification/evidence: `docs/verification/WALKABLE_OFFICE.md`, `docs/verification/images/`.
- Existing broader references: `docs/PRD.md`, `docs/GAME_DESIGN.md`, `docs/AGENT_SPEC.md`, `docs/CONTRACTS.md`, `docs/workstreams/`.
- Credits/provenance: `CREDITS.md`, `public/art/provenance.json` and preserved generated masters.

## Attachments & References

User screenshots remain `reported-clipped-zero.png` and `reported-office-style-and-shadows.png` under the verification images folder. They are prior-build bug evidence, not target mockups. Current captures cover conversations, quiet office flow, promotion, zero-Fits display fixture and plant watering. The zero-Fits promotion image is a visual fixture, not an earned scoring path.

## Output & Working Style

The user expects autonomous implementation, not plan-only replies. Make routine decisions; ask only when a genuine major decision blocks work, and continue independent authorized work. Keep updates brief and candid. Use plain humanized game copy, preserve comic specificity, and avoid generic AI marketing or implementation details in player-facing text. The user approved the current look and wants functional continuity and natural animation.

The next launch prompt explicitly invokes Prompt, Churn, Humanize, Master Design Studio and UI Design Studio, with art-direction, implementation, QA, image and handoff specialists as appropriate. Read their actual SKILL.md files, apply required references and announce use per runtime instructions. Churn means create/continue a concrete goal and finish the whole Engineer slice, not invent more scope or infer publication authority. No token budget was requested. Do not use subagents unless the user or applicable skill explicitly authorizes them.

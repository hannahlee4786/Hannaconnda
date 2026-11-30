# Implementation status and consolidation

This file distinguishes implemented behavior from earlier proposals. The repository README is the setup entry point. Source and tests define the current build; the PRD and workstream documents describe the broader proposed product.

## Current local continuation: full authored career

Main publication of the approved offices and Engineer build is `8a549a53fb619ff7953cc11e578ef3f3694a1130`. Subsequent work on `codex/remaining-career-levels` adds Senior Engineer, Team Lead, Manager, Director and VP, plus the terminal CEO suite. Rank thresholds are data-driven; later attempts alternate two-decision Meeting Rescue packets with Inbox. One-rank demotion, local attempt reset, explicit continuation and frozen v4-to-v5 save migration are implemented. There are 85 new authored reply items and seven new phrase cards (nineteen total). See [current verification](../verification/LATER_CAREER.md).

This is the authored progression, with four existing cast sprites. Live generation, phrase-specific adaptive practice, an evolving agent, a fifth NPC, the historical full content-volume targets and independent content/playtest review remain open. The dated sections below describe earlier slices and retain their original evidence boundaries.

## Joyce's foundation review

Reviewed `483e30f` (`chore: bootstrap minimal Next.js app and team workflow`, J0yceNg). It adds a pinned Next.js/React/TypeScript app, Node 24/npm 11 setup, formatting/lint/type/build checks, CI and a contribution workflow. The clean baseline passed `npm ci` and `npm run check`. npm emitted the documented ESLint plugin peer-range warnings; the baseline had no audit vulnerabilities.

There was no competing scoring, save, content, AI or UI implementation to merge. No dependency-stack replacement was needed. The main consolidation issue was authority/status: older documents describe their README-only inspection baseline, while Joyce's README describes the later app scaffold. Keep both as dated evidence. The new first-promotion work builds directly on her scaffold and follows the feature-branch/PR workflow.

## First playable promotion

The career engine supplies two ordinary offers; the current room exposes offers for its present coworker. The authored first chapter includes title/continue, three-choice dialogue and feedback, a three-message Inbox Triage mini-game, two-question promotion review, promotion to engineer, firing/restart, a discovered phrasebook, local save/recovery, reduced-motion/readable settings and a refined illustrated pixel office and user-approved cast.

The first chapter uses the proposed junior rules: three regular outcomes, four readiness required, a two-question review needing three of four points, and two warnings causing firing. The inbox commits one career outcome; its individual replies update learning without separate readiness/warnings. A failed review adds one warning. Retries preserve warnings; a fresh career clears warnings and retains discovered phrases and skill estimates.

The Junior chapter originally ended at the first promotion. The Engineer continuation below now extends it to a Senior Engineer milestone. It isn't the complete M1 milestone from the old PRD because no live AI encounter is connected. It isn't a complete eight-rank game. Upper-rank rules, Meeting Rescue, live generation, model/provider, public hosting and playable higher chapters remain separate work; the eight-office art series below is prepared.

## Concrete source map

| Area | Current home |
| --- | --- |
| Slice runtime schema | `src/contracts/first-promotion.ts` |
| Pure transitions, selection, stable choice order | `src/core/career.ts` |
| Six ordinary scenes, three inbox messages, four review items, twelve phrase cards | `src/content/junior.ts` |
| Validated save and corruption/version handling | `src/persistence/save.ts` |
| Browser store, persistence side effects and cross-tab pause | `src/ui/first-promotion/store.ts` |
| Playable screens, modal settings and phrasebook | `src/ui/first-promotion/game.tsx` |
| Collision, routes and world contracts | `src/core/world.ts` |
| Walkable office, inputs and NPC/prop presentation | `src/ui/first-promotion/office-world.tsx` |
| Original pixel scene and portraits | `src/ui/first-promotion/office-art.tsx` |
| Root and play routes | `src/app/page.tsx`, `src/app/play/page.tsx` |
| Tests | `tests/unit/`, `tests/e2e/` |

## Contract boundary for the next contributor

The old `docs/CONTRACTS.md` describes a proposed full-game schema. This slice deliberately uses the isolated runtime name `GameState` from `first-promotion.ts` and browser key `corporate-ladder:first-promotion:v1`. It doesn't write a partial object under the proposed full-game save key. This avoids claiming that every future field/phase has already been agreed and implemented.

Actions use career ID, expected revision, and session/question/choice IDs. The reducer rejects stale/invalid input without mutation; UI components never award their own scores. Side effects live in the browser store. Schemas validate loaded data, and relationship checks reject impossible active sessions. A settings-only save can have a null game. No player text, key, prompt or real workplace data is sent anywhere; the slice has no network game service.

The office offer selection is deterministic local practice logic using observed skill estimates. It is not an AI agent and must not be presented as one. This supplies a real interaction/profile seam for the later director. Add provider authority, cancellation and budget controls before live inference rather than introducing a simulated live label.

A later full-game contract migration needs review and an explicit versioned adapter. Keep the explicit v1/v2/v3 → v4 adapters and the bounded rank-3 milestone; neither represents an eight-rank career. Until then, expand via typed interfaces and keep the first chapter passing.

## Design and content status

The first chapter follows the supplied pixel references, with readable DOM text, a locally bundled OFL pixel display font, a quieter illustrated office background, user-approved generated idle character master and separate action atlas. The interface uses a compact old-desktop simulation layout with beveled controls and side-by-side office/conversation windows on desktop. Credits and asset hashes are recorded in CREDITS.md and public/art/provenance.json. No external art/font requests are made at runtime. The simplified code-drawn office was rejected for insufficient detail; the final asset refines the previously preferred illustrated room. The approved idle master is byte-for-byte unchanged. Runtime uses coarser native exports: 150×50 idle atlas and 160×250 action atlas (40×50 cells), each limited to 16 palette colors with hard transparency. Run `npm run assets:sprites` to reproduce them. This last sprite-only pass leaves the office and UI unchanged. Character-specific atlas rows and timing drive finite movement into conversations, speech gestures, reply reactions and occasional waiting gestures. These are cosmetic, never delay grading, and are disabled by reduced-motion settings or the OS preference. The published office adds bounded movement, pathfinding, solid furniture/people/walls and saved office interactions; see the walkable-office handoff. Number keys 1–3 select replies, with held-key, input-field and modal guards. Art remains replaceable through the scene component. No sound control is displayed because this chapter has no audio. None of the new dialogue has received independent team content review yet; automated checks establish structure, not fairness or humor. Club playtesting remains required before claiming the game is fun.

## Integration queue

1. Review/merge the first-promotion slice through the normal team workflow.
2. Have a second teammate review the thirteen questions for a clearly strongest answer, and playtest pacing without coaching.
3. Confirm competition rules and the intended full-game contract. Decide the live provider/budget with the team.
4. Connect a bounded director to the ordinary encounter seam while preserving deterministic scoring and an explicit authored/live source.
5. Expand upper-rank content and Meeting Rescue after the first loop remains stable.

See [verification](../verification/FIRST_PROMOTION.md) for checks actually run and remaining limits. Historical planning files are not completion evidence.


## Walkable office continuation

The approved office feature addresses the earlier fixed-world report with real keyboard/click movement, directional player frames, solid furniture/people/walls, NPC-facing conversations, chapter-based arrivals/departures, a saved plant interaction and a scheduled promotion review. Recap counters have complete bitmap numerals and explicit vertical metrics, including the corrected first counter above Fits. The approved room stays intact; stepped shadows and matched directional exports improve grounding. See [current handoff](../handoffs/WALKABLE_OFFICE.md) and [verification](../verification/WALKABLE_OFFICE.md). Earlier first-chapter evidence remains historical and does not prove the world feature.

The November 29 plant follow-up removes the floating label, makes nearby E work with ordinary page/step-button focus and adds a foot-anchored full-body lift/pour/lower animation. The user authorized publishing this office feature. The Engineer chapter below was subsequently committed and pushed to `feat/first-promotion-slice` as `9d1659c1200f8fe85a3173c058c52c82cd4af2d0` with explicit user authorization. This does not mean it was merged to main.


## Engineer continuation

Rank 2 now continues explicitly from the earned or migrated first-promotion recap. The reducer selects from a separate Engineer pool of six ordinary scenes, three ordered Inbox messages and four curated review questions. The shared catalog retains all Junior IDs and twelve phrase cards; Engineer deliberately revisits those phrases under stronger audience, timing and accountability constraints. Challenge bands are 1–2. Meeting Rescue is excluded.

Engineer attempts require four regular outcomes and six readiness from eight, with Inbox replacing outcome two exactly once. Two review items require three of four points. Insufficient readiness retries with warnings intact; a failed review adds one warning. The second warning immediately demotes to Junior before readiness/review eligibility. Promotion collection and demotion clear current-rank counters and pending activity after its feedback is acknowledged; totals, seen IDs, phrasebook, skill estimates, settings, plant and office position survive. Rank 3 is a terminal Senior Engineer milestone with no playable rank-3 controls.

Save envelope 4 (`engineer-2`) keeps the original key. Frozen published contracts and relationship validation protect v1/v2/v3 before migration. A once-per-career delivered flag from an old retry becomes the current validated attempt's waiting/queued schedule. Pending reviews remain delivered. `reviewRank`, `reviewAttempt` and `review` persist the rank-local schedule, so reload or a prior Junior review cannot duplicate or suppress Engineer review delivery.

New source: `src/content/catalog.ts`, `src/content/engineer.ts`, `src/contracts/legacy-first-promotion.ts`, `src/persistence/legacy.ts`. Core, save and UI extensions use the existing reducer/store and approved room assets. See [Engineer verification](../verification/ENGINEER.md), [design contract](../verification/ENGINEER_DESIGN.md), and [current handoff](../handoffs/ENGINEER_CHAPTER.md). The earlier next-Engineer brief is now historical. Team review of the authored choices and pacing remains open; no live AI or full M1 completion is claimed.

## Rank office series (local review)

All eight rank backgrounds are prepared with shared pixel style, increasingly modern furniture, more glazing and better views. The CEO entrance is an enclosed interior doorway, with a compact executive phone; the VP drinks tray is retained. `src/content/offices.ts` selects the settled rank without save changes, preserving the previous office during unacknowledged promotion/demotion feedback. Only ranks 1–2 are playable and rank 3 is the ending. Ranks 4–8 remain art for future chapters. A failed background request reveals the approved Junior office, and watering plays the full 2.6-second sprite cycle. See [verification](../verification/OFFICE_PROGRESSION.md), [art direction](../art-direction/OFFICE_PROGRESSION.md) and [future AI ideas](../art-direction/AI_EVOLUTION_IDEAS.md). The user approved the office series on November 29, 2026 and explicitly authorized committing and pushing it to main.

# W04: Office shell, navigation and career scenes

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

A coherent game from title to office, promotion, setback and CEO ending.

Requirements/checks: FR-01, FR-02, FR-11, FR-12, FR-13, FR-15; AC-01, AC-02, AC-11, AC-12, AC-13, AC-15.

## Ownership boundary

src/ui/office/, src/app/page.tsx, src/app/play/, title/credits/settings composition and application state wiring. W01 keeps root layout/build configuration.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

W01 app shell/contracts, W02 reducer/selectors, W06 offer API, W08 save API and W09 asset dimensions. Compose against canonical fixtures until dependencies merge.

## Ordered implementation

1. Create title, New/Continue, office and settings/credits entry points. Confirm replacement of existing progress. Initialize state from W08 exactly once.
2. Render legal encounter cards from W06 planOffers and show readiness/warnings with text labels. Route fixed mini-game/review slots to their own starts.
3. Connect selected ordinary card to loading/request/cancel/load actions. Handle matching request IDs, explicit unavailable state and deliberate authored-mode switch.
4. Compose W03 conversation, W07 mini-game and W08 phrasebook views without duplicating their data or career logic.
5. Show retry, promotion/elevator, demotion, firing/recovery and CEO states from CareerResult. Use three room tiers across the ladder and match the new rank only after result acknowledgment.
6. Add source-mode labels, director notes entry, save-failure notice and narrow-screen layout. Keep debug/test-save controls out of ordinary player UI.

## First slice and full scope

M1 ends in the engineer office and also supports firing/restart. M2 reaches CEO with all outcomes and recap. M3 polishes transitions and keyboard/focus recovery. Free walking is outside scope.

## Validation and evidence

Run integrated title-to-promotion and firing routes. Cancel a live request and confirm its late response cannot load. Switch to authored without losing readiness. Inspect every outcome and the one-card shortage state on desktop/narrow widths. Verify new-career confirmation and modal focus.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

A player can navigate the whole integrated app with one state source. All controls have real outcomes and live/fixture/authored states are honest.

## Handoff and next dependency

Give W10 route-level smoke steps and screenshots. Coordinate root conflicts with W01 and keep journal/minigame components under their owners.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W04 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.

# W09: Pixel art, audio and visual system

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

A cohesive retro office with expressive characters and readable controls.

Requirements/checks: FR-12, FR-13, FR-16; AC-12, AC-13, AC-16.

## Ownership boundary

public/art/, public/audio/, assets/source/ where appropriate, src/ui/theme/, typed asset manifest and asset credit entries.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

Read Design Brief fully. Freeze portrait/room dimensions and token names with W03/W04/W07/W08 at M0. Use original or properly licensed assets; no copied reference-game art.

## Ordered implementation

1. Create a small style sheet: palette, outlines, text styles, control focus, room/portrait grids and one desktop/narrow composition example.
2. Deliver the junior room, Jules/Dev/Robin portraits, dialogue/choice pieces, plant/badge stage and promotion/exit treatment for M1.
3. Expand to five NPC portraits with three expressions, three room bases, rank prop swaps, mini-game chrome and distinct promotion/firing/CEO illustrations within the inventory budget.
4. Create up to eight optional short effects and at most two music loops. Audio starts off; visual feedback must remain sufficient.
5. Provide typed manifest IDs, paths, dimensions, sources, licenses and credits. Coordinate with screen owners instead of rewriting their event handlers.
6. Inspect actual rendered screens with owners: long dialogue, narrow layout, focus, contrast, motion off and missing-asset fallbacks. Remove placeholders before release.

## First slice and full scope

M1 is a coherent small slice, not an unfinished pile of every asset. M2 completes inventory. M3 repairs rendering/audio issues. No full character animation set, walk-cycle map system or voice acting.

## Validation and evidence

Validate manifest references/dimensions/licenses; inspect all screen/outcome states at desktop/360px/200% zoom. Test sound-off, blocked audio playback and reduced motion. Measure initial asset payload against the proposed 5 MB target.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

All needed assets render, exported dimensions are consistent, credits are complete, reading is comfortable and the game works with audio/motion disabled.

## Handoff and next dependency

Give UI owners stable manifest/tokens and W10 rendered evidence/credits. Keep public artifacts free of private images and unnecessary source-file metadata.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W09 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.

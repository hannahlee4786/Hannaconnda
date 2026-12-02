# W03: Dialogue, choices and feedback

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

A readable, funny conversation loop that works by mouse, touch and keyboard.

Requirements/checks: FR-02, FR-04, FR-05, FR-13; AC-02, AC-04, AC-05, AC-13.

## Ownership boundary

src/ui/dialogue/, dialogue component stories/fixtures and interaction tests.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

W01 Question/Encounter fixtures, W02 reducer actions, W05 copy and W09 tokens/portrait manifest. Initial layout can use clearly labeled placeholders.

## Ordered implementation

1. Build a speaker/portrait, scene, visible cue and three-choice renderer. Accept a frozen question and choice order; emit choice IDs, not text or calculated grades.
2. Implement optional text reveal with a separate complete-reveal action. Focusing/confirming a choice must require deliberate input after reveal.
3. Lock replies after submission and show reaction, explanation, grade label and career delta. Keep feedback until Continue. Support partial mini/review feedback without pretending a career result already occurred.
4. Add confusing-scene reporting once per encounter through the shared action. It excludes the variant without silently regrading it.
5. Make the question renderer reusable by W07. Keep mini-game-specific layout/progress outside this component.
6. Handle long copy, portrait fallback, visible focus, screen-reader announcements and dialog return focus. Integrate save warnings supplied by W08 without inventing storage logic.

## First slice and full scope

M1 is one complete ordinary loop used by the office and Inbox. M2/M3 refine NPC reactions, callbacks, review framing and accessibility. No chatbot input or generated speech.

## Validation and evidence

Render short/long scenes and all result types. Verify one commit on double click, shuffled stable IDs, keyboard-only play, touch targets, reduced motion and 200% zoom. Capture actual rendered screenshots and ask an uninvolved teammate whether feedback explains one failure.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

The integrated player can choose, understand the result and continue without stuck focus or duplicate scoring. W07 can reuse the renderer with the same event contract.

## Handoff and next dependency

Hand W07 a minimal renderer example, W04 its callbacks, W09 rendered art needs, and W10 keyboard/feedback evidence. Career rules stay with W02.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W03 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.

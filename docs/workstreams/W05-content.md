# W05: Narrative, phrase catalog and reviewed content

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

A complete, funny and fair content catalog that supports every rank and mini-game.

Requirements/checks: FR-04, FR-05, FR-06, FR-07, FR-08, FR-10, FR-16; AC-04, AC-05, AC-06, AC-07, AC-08, AC-10, AC-16.

## Ownership boundary

src/content/, content validator implementation/tests and content review records. Work with W09 on canon/credits copy.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

Game Design catalog counts, Contracts schemas and band definitions. W01 merges schema first. Recruit at least one other teammate for content review; W05 cannot self-certify every key.

## Ordered implementation

1. Write six junior ordinary blueprints, four separate junior review questions and one Inbox packet for M1. Include exact choices, required facts/cues, grade explanations and authored fallback.
2. Create the 32 phrase cards and five NPC voice sheets/arcs. Some idioms are deliberately poor professional choices; do not make every phrase something to imitate.
3. Expand to 12 ordinary blueprints and eight review items per band, eight Inbox packets and three Meeting packets. Use a coverage matrix to prevent holes and duplicate IDs.
4. Write bounded callback flags and all Meeting follow-ups. Every relevant clue must be visible now, even when a prior optional scene was skipped.
5. Build catalog validation for references, grade distribution, pools, graph traversal, text limits, required cues and reviewed status. Review metadata includes reviewer labels/dates and decision, without private contact details.
6. Have a second teammate grade each item independently. Revise disagreements. Run actual model variants with W06 and repair semantic constraints when generated context makes the key unfair.

## First slice and full scope

M1 ships a small reviewed set. M2 completes the specified pools and NPC payoffs. M3 rewrites tedious/unfair scenes using playtest evidence. More content writers may contribute separate band files, but one catalog owner merges them.

## Validation and evidence

Run content validation and coverage checks. Walk every mini-game branch. Verify one clearly strongest reply per question with two reviewers. Check phrase meaning/tone, plain-text length and no hidden demographic rules. Label specimen fixtures as authored, not model output.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

Every required band/mode has enough reviewed items, no broken references, no unreviewed runtime entries, useful feedback and at least one reachable callback per NPC.

## Handoff and next dependency

Give W03 exact copy, W06 immutable constraints, W07 packet graphs, W08 phrase cards and W10 review/coverage evidence. Do not change grades in generated responses or UI branches.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W05 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.

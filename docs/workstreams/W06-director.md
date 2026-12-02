# W06: Adaptive AI narrative director

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

A bounded director that changes its next challenge from player history and its own critique memory.

Requirements/checks: FR-08, FR-09, FR-10, FR-11; AC-08, AC-09, AC-10, AC-11.

## Ownership boundary

src/director/ shared pure planning, src/server/director/, versioned prompts, policy tests and agent-evaluation harness with W10.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

Read Agent Spec fully. W01 schemas/provider and W05 blueprints are dependencies. Policy fixtures and generation/review failure handling can be built offline while account access is resolved.

## Ordered implementation

1. Implement deterministic planOffers, mastery-based skill/band selection, familiar/new/repetition policy and catalog-limited behavior. Use W02 profile updates rather than creating a second learner model.
2. Expose bounded tool functions for catalog retrieval and recent outcomes. Keep the selected card blueprint fixed through generation.
3. Implement candidate generation, structural checks, separate semantic review, one critique-informed repair and complete encounter assembly from authored keys.
4. Merge bounded critique patches and short reason-code traces. Store no chain-of-thought. Return unavailable when limits or validation fail; never disguise authored content as live.
5. Add optional director notes presentation data for W04. Show observed adaptation without exposing future correct answers.
6. Implement the 12-history policy suite, failure fixtures, real quality benchmark and memory-disabled/enabled comparison. Publish only claims supported by measured results.

## First slice and full scope

M1 needs one integrated live variant plus a demonstrated same-rank policy change. M2/M3 finish catalog-wide behavior and evaluation. Weight training, open-ended tools and a multi-agent platform are outside scope.

## Validation and evidence

Test all Agent Spec cases. Confirm the plan stays within rank limits and the model cannot alter keys/thresholds. With authorized access, record model/prompt/catalog versions, timing, usage, rejection/repair and human review. A mock does not satisfy live acceptance.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

Live accepted content reaches the app, failures recover without penalty, memory survives reload and produces observable changes. Quality/evolution claims match the recorded comparison.

## Handoff and next dependency

Give W04 offer/loading/trace fixtures, W08 memory patches, W05 semantic failure examples and W10 evaluation output. Provider credentials/accounting remain with W01.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W06 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.

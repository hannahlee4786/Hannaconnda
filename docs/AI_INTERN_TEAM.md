# AI intern to managed team

Status: released publicly on November 30, 2026. The approved original brief below is preserved as design history. The setup-heavy flow was simplified after user feedback. Use the [runtime guide](AI_INTERN_TEAM_RUNTIME.md), [current status](IMPLEMENTATION_STATUS.md), and [public verification](verification/PUBLIC_INTERN_RELEASE.md) for the shipped behavior.

The user approved: “i like the ai intern, and we could even extend it to a team you manage as you get more senior.” They requested a new implementation chat using the relevant skills to build the complete feature. This document supplies proposed implementation defaults; it does not describe shipped behavior.

## Product goal

Make AI agency a central, playable part of Corporate Ladder. Jules starts by mentoring one AI intern and gradually manages a small team. Agents make bounded decisions, perform simulated office tasks, ask useful questions, remember verified lessons, and improve their approach based on results. The player learns communication and management by assigning, reviewing, coaching, and delegating work.

The core loop is **brief → agent plan or clarification → simulated work → inspect result → coach → retry or accept → later transfer task**. Advancement should increase responsibility and coordination, not merely paragraph length or difficulty. Keep dialogue brief and the existing pixel office style.

## Progression

Proposed defaults, to refine after auditing current chapter pacing:

| Existing rank | Agent responsibility unlocked | Playable change |
| --- | --- | --- |
| Junior Engineer | Meet and coach one intern | One short guided assignment; inspect a concrete handoff and teach a lesson. |
| Engineer | Repeat assignments with the same intern | Delegate a bounded task; see a lesson transferred to a different task. |
| Senior Engineer | Own the intern's work | Choose autonomy, clarify incomplete briefs, review exceptions. |
| Team Lead | Coordinate two agents | Allocate tasks around workload and dependencies. |
| Manager | Manage a team of three | Balance complementary skills, deadlines, delegation and review capacity. |
| Director | Coordinate workstreams | Manage dependencies across two small workstreams using the same bounded roster. |
| Vice President | Make portfolio tradeoffs | Set priorities and escalation policies; inspect team outcomes. |
| CEO | End-of-career retrospective | Show actual team and learning history without inventing accomplishments. Preserve terminal ending. |

Do not create an unlimited agent swarm. Reuse a small persistent roster with distinct voices and strengths. Names and onboarding timing are routine design choices. Unlocking more agents must create different decisions, not duplicate chat panels.

## Required behavior

1. **Persistent identity:** an intern has a stable identity, concise personality, capabilities, bounded memory and strategy version. Trust and confidence are derived from observed outcomes, not automatic increases per click. Distinguish character trust from measured task performance.
2. **Executable assignments:** model office work as finite tasks with verifiable deliverables: handoffs with owner/deadline, dependency plans, status reports grounded in supplied facts, appropriate escalation, meeting action lists. Nothing sends real email, edits external accounts, or executes generated code.
3. **Real decisions:** the live model chooses a typed action such as ask a question, propose a plan, perform an allowed operation, submit a work product, or escalate. These choices must affect simulated execution, time, information, or output—not only flavor text.
4. **Grounded task tools:** the game exposes only authorized reads and mutations within that assignment. Reject unknown IDs, invented facts, impossible schedules and tool calls outside the task. The model proposes; the application validates and commits.
5. **Review and feedback:** the player can inspect what the agent actually did, compare it with the brief, accept it or coach a specific failure. Include accessible preset feedback and optionally a bounded text field if it adds useful agency. Feedback is evidence to examine, not permission to rewrite rules or blindly store arbitrary instructions.
6. **Observable consequences:** missed deadlines, unnecessary questions, unsupported promises and useful clarification have concrete outcomes. A deficient intern output must not silently punish the player before an advertised review opportunity. Avoid forcing the player to approve a bad result to advance.
7. **Memory with provenance:** each retained lesson references a real assignment, observed failure and applicable task category. Bound and deduplicate memory. Keep player skill observations separate from agent learning. Display an optional notebook with concise evidence, not hidden reasoning.
8. **Measured improvement:** separate an incumbent strategy, a proposed revision and evaluation results. Replay a failure during development, then test transfer on unfamiliar tasks with separate IDs/facts. Retain a candidate only if predefined task checks improve and required regressions pass. Support rejection and rollback.
9. **Honest claims:** a stored lesson, longer prompt, training-task retry, or displayed “level up” does not prove improvement. A finite offline result is not live provider evidence or educational efficacy. Describe this as strategy/memory adaptation, not model-weight training.
10. **Real career integration:** wire the feature into normal `/play` and isolated `/test/[rank]`, not a separate demo. Reconcile the intern/team with the office, task entry points, promotion/demotion, retry, career reset and CEO ending. Decide and document exactly how an assignment counts toward activities; score once with existing reducer authority. Preserve current rank thresholds unless a justified pacing change is explicitly documented and tested.
11. **Safe saves:** migrate released saves read-only until a successful current-version write; preserve active conversations, Priority Board drafts, feedback, settings, progress and existing scene provenance. Handle missing legacy team state, malformed/future saves, duplicate/stale actions, reload and cross-tab conflicts. Never overwrite an invalid save to introduce the feature.
12. **Resilient play:** provider failure, timeout, refusal, invalid action, cancelled preparation and exhausted budget produce recoverable states with no duplicate score or false learning. Provide a clearly labeled authored practice path; never present fixtures or scripted behavior as live agent activity.

## Self-improvement design

Use a bounded policy/memory approach on the existing Groq integration. No model fine-tuning, automatic source rewriting, arbitrary tools or internet access is needed.

Proposed learning lifecycle:

```text
Task facts + brief + current agent memory
  → typed agent action → validated simulated execution
  → deterministic task checks + player coaching
  → evidence-linked candidate lesson/strategy
  → development retry → separate transfer/regression cases
  → retain incumbent OR activate a measured revision
  → record provenance and expose rollback
```

Keep evaluation answer keys away from the acting model. Deterministic task checks should judge deadlines, ownership, dependency validity, supported claims and allowed operations. If semantic review needs a model, distinguish it from objective checks and do not let the same agent simply grade itself successful. Human feedback remains useful but does not replace transfer evaluation.

For each revision, store parent version, evidence IDs, changed instructions or selected lesson IDs, evaluation source (`fixture` or `live`), case IDs and scores, acceptance/rejection reason, and active status. UI must allow “not enough evidence” or “candidate rejected.” Tests should include a candidate that overfits its corrected example and fails a new case. Do not guarantee that every playthrough produces a successful upgrade.

The gameplay learning loop can evaluate a small case set at chapter boundaries or through an explicit practice action. An offline development harness supplies broader comparisons. Do not launch uncontrolled background self-play or consume provider calls on every render, walk step, reorder or reload.

## Architecture and integration homes

Existing implementation remains authoritative. Inspect before adding modules:

- `src/core/career.ts`: career reducer and single-commit outcomes.
- `src/core/priority-board.ts`, `src/content/priority-board.ts`: deterministic planning mechanics worth extending or composing.
- `src/contracts/first-promotion.ts`, `src/persistence/save.ts`: strict game/save schemas, current envelope v7 and legacy migrations.
- `src/content/ranks.ts`: seven playable chapters and CEO rank 8.
- `src/core/world.ts`, `src/ui/first-promotion/office-world.tsx`: actor identity, office interaction, collision and rank reconciliation.
- `src/ui/first-promotion/store.ts`, `game.tsx`: request lifecycle, persistence and real UI entry points.
- `src/director/contracts.ts`, `practice.ts`, `strategy.ts`: existing scene/provenance and learner policy; do not conflate these with new agent skill.
- `src/server/provider.ts`, `budget.ts`, `redis.ts`, `public-access.ts`, `bot-check.ts`: existing provider transport, reservations, signed guests and bot/origin protection.
- `tests/agent-eval/`, `scripts/eval-agent.mjs`: existing scene-strategy benchmark, not proof of intern improvement.

Proposed modules: dedicated team/task contracts and pure simulation/evaluation helpers; a bounded server agent orchestrator; an agent activity UI and notebook; versioned task fixtures and transfer evaluation. Choose names after auditing imports. Keep the task evaluator independently testable and shared where appropriate; the browser is not a security boundary against cheating.

## Budget, privacy and deployment

The public game already uses Vercel Hobby, Groq Free and Upstash Free. Reuse the same admission/budget service, guest identity and durable cache; never create a fresh quota namespace to evade consumed allowance. Existing limits reserve at most four calls per transaction, six transactions per guest/day, twelve per IP/day and two globally per minute. These are current scene-transaction limits, not permission to multiply them by the number of agents. Design a short, explicit per-action call budget and bounded team scheduling; surface unavailable states honestly. If product-complete live play exceeds current limits, document the conflict and resolve deliberately rather than hiding or bypassing it.

Keep credentials server-only. Do not upload production secrets to GitHub or previews. Do not persist raw IPs or arbitrary personal feedback in shared quota records. Saves are browser-local today; no account system or cross-user learning collection is part of this feature. Update privacy disclosure for the actual additional fictional facts/feedback sent to Groq. Preserve signed cookies, BotID, exact origins, fail-closed reservations and durable completion before serving live results.

## Build order and acceptance

1. Audit existing state and refine this brief into an implementation-ready PRD; select a coherent short gameplay loop, task catalog, scoring contract and call budget.
2. Implement pure task simulation, strict contracts, agent memory/evaluation and save migration with meaningful tests.
3. Complete one live intern assignment end to end: brief, genuine action, execution, inspect, coach, next-task transfer, persistence and recovery.
4. Extend into the full rank progression and bounded managed team, with workload/dependency decisions and persistent learning. The first slice is a milestone, not the final scope.
5. Integrate office entry, promotion/demotion/retry, existing minigames, settings and CEO retrospective.
6. Verify desktop/mobile, keyboard access, reload/idempotency, migrations, invalid actions, failed provider and negative improvement cases. Run all appropriate checks and full existing career regression.
7. Run bounded real Groq smoke and independently report agent actions and measured learning; preserve budget and secret boundaries. Record uncertainty if no live revision improves.
8. Update docs and a comprehensive continuation handoff. Prepare a reviewable release; existing public launch authority is described in the handoff, but do not infer permission to purchase, transfer ownership or weaken security.

Done means the player can train a persistent intern, later manage multiple agents with meaningful delegation decisions, see evidence-backed strategy changes or honest rejected candidates, and complete the existing career without regressions. A notebook mockup, agent biography, scenario generator, test-only implementation or fixed success animation does not satisfy this feature.

## Research references

These motivate design, not proof of our game's results:

- [Generative Agents](https://arxiv.org/abs/2304.03442): memory, reflection and planning for simulated characters.
- [Reflexion](https://arxiv.org/abs/2303.11366): feedback and episodic reflection without updating model weights.
- [TextGrad](https://arxiv.org/abs/2406.07496): textual feedback for optimizing system components; do not assume automatic improvement here.

## Skills for the implementation chat

The user requested all relevant skills. Read and apply the smallest coherent set: `churn` for the sustained end-to-end build; `prd` for refining this feature brief into executable requirements; `ui-art-direction`, `ui-implementation` and `ui-qa` for integration with the existing visual language and rendered behavior; `handoff` for completion/continuation. Apply relevant provider/deployment capabilities when needed, but no unrelated document, image or OpenAI skill merely because the app uses AI. Read local `AGENTS.md` and installed Next.js guides before framework changes. Skill use does not expand external authority.

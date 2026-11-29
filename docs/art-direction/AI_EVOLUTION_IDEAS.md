# Evolving AI after the career chapters

These are design ideas, not implemented AI behavior. Finish and review the career chapters first. Existing `docs/AGENT_SPEC.md` already proposes a bounded adaptive director; keep its deterministic scoring, accepted-scene validation, cost/cancellation controls and honest authored/live labels as the foundation. No model/provider is selected or paid for by this document.

## 1. Office director that learns how you handle people (recommended core)

The agent observes Jules's committed decisions, builds a bounded behavioral profile, chooses a learning goal, retrieves legal scenario blueprints and relevant phrase cards, plans the next encounter, generates its context, validates it and remembers what happened. It should change the situation a player faces, not merely substitute synonyms in the same prompt.

Example: Jules knows what “circle back” means but keeps using it to avoid owning a missed handoff. The director records that pattern and schedules a scenario where Mara needs a specific owner and deadline. After several successful repairs, it tries a harder client-facing handoff with the same underlying accountability problem. If a generated scenario makes two answers equally defensible, the agent records that failure and changes its future generation constraints.

Evolution: persistent memory, changing challenge-selection policy, tested scenario strategies and a growing library of accepted scenario patterns. The base model's weights do not have to change. The game must describe this truthfully as memory/policy adaptation, not model training.

Why it is core: almost every ordinary encounter passes through the agent's plan → generate → evaluate → adapt loop. Authored mini-games and reviews stay fixed to protect grading. The existing local skill estimates are useful input, but those estimates alone aren't a live agent.

## 2. Coworkers who remember (best player-visible companion)

Robin, Dev, Mara and Jo share one bounded story-memory service, with distinct authored voices and allowed goals. After a missed handoff, Robin asks Jules for explicit delivery times. After repeated clear updates, Jo delegates a more consequential task. A later conversation can refer to a specific earlier decision, making the adaptation visible without a debug panel.

Evolution: NPC expectations and trust summaries update from verified events, then guide callbacks, requests and scene selection. Consequences must remain legible and avoid surprise changes to answer keys. This can be driven by one director choosing an NPC perspective; a costly autonomous model per person is unnecessary.

## 3. A recurring AI rival who learns alongside you (most game-like stretch)

A fictional employee competes for the same next promotion. The rival initially overuses impressive phrases and makes plausible mistakes. Between rounds it reviews its own outcomes, stores a strategy and tries a revised approach in a separate comparable scenario. Jules sees its short office update or promotion-board result, then plays their own encounter.

Evolution: the rival's actual decisions and reusable strategies change after feedback. It must operate under visible rules and a separate bounded budget, with no privileged answer-key access. Compare its early and later decisions on held-out scenarios before claiming improvement. Do not secretly make it lose to keep the player happy or let it manipulate Jules's scoring.

## 4. A company that evolves because of the player

Across ranks, a few bounded culture variables track patterns such as clarity, trust, meeting load and willingness to own mistakes. If Jules rewards empty jargon, later team updates get vaguer and meetings proliferate; if Jules gives useful commitments, handoffs improve. The director proposes the next culture event from those verified patterns.

Evolution: persistent organizational state drives different event chains and NPC requests. Keep the simulation small and explicit; avoid a general office simulator. The nicer offices can show a few earned story objects or memos, but shouldn't become a clutter generator or hide grading clues.

## 5. The director improves its own scenario craft (strongest technical evidence)

Maintain a reviewed library of successful scene strategies plus finite critique codes for failed candidates: missing cue, contradiction, ambiguous strongest reply, wrong audience or repetitive setup. The agent retrieves strategies that worked for this skill/rank and avoids known failure patterns. It can propose a revised strategy, test it against frozen cases and retain it only if the measured result is better.

Evolution: better accepted content under the same rubric and budget, with an auditable before/after benchmark. This is more convincing than merely showing that a prompt got longer. Start with supervised promotion of strategies into the library; don't let the model silently rewrite its grading rules, spend limits or safety checks.

## Recommended first combination

Build **the adaptive director + coworker memory + scenario-quality reflection** as one agent system. It gives the AI an ongoing goal, bounded tools, persistent memory, useful autonomy and a feedback loop, while NPC callbacks let the player feel it working. Add the rival only if the main loop is stable and there is time to evaluate it properly.

The minimum visible demo should show:

1. Two saved histories at the same rank: one struggles with audience, the other with accountability.
2. The agent retrieves different legal blueprints and prepares different justified encounter plans.
3. One candidate is rejected for ambiguity and repaired or replaced; the player isn't penalized.
4. A reply commits, the memory changes once, and a later scene responds to that new evidence.
5. The optional director notes show concise facts: what changed, which tool was used, selected challenge, accepted/rejected status and cost/latency. Do not expose hidden reasoning transcripts.
6. A frozen memory-on versus memory-off comparison reports whether content validity or adaptation quality actually improved. If the result is a tie, say so.

Career points, warnings, promotion thresholds and review answer keys remain authoritative application code. Live AI may plan and generate within the approved envelope; it may not decide that the player deserves a promotion. No free-form real workplace data is needed.

## Research pointers

These recommendations adapt established mechanisms to this game; they are not claims that this implementation already has them.

- [Generative Agents (Park et al.)](https://arxiv.org/abs/2304.03442): persistent experience memory, reflection and planning support believable social behavior. Relevant to coworker memory and callbacks.
- [Voyager (Wang et al.)](https://arxiv.org/abs/2305.16291): automatic curriculum, reusable skill library and iterative feedback/self-verification. Relevant to an evolving scenario strategy library and the rival concept. Voyager's implemented domain is Minecraft; the office design here is our proposed adaptation.

## Next implementation order

Finish/review the current backgrounds and remaining authored career chapters. Then establish provider access, a team-approved budget and the exact competition definition of “evolving.” Implement one ordinary-encounter live transaction with validation/fallback, persistent memory and a visible trace. Verify that small loop before expanding AI across the whole career. The earlier provider name in proposal documents is not a current access or quality guarantee.

## Self-improvement implementation (user priority)

Personalizing to Jules and improving the agent itself are separate loops. Per-player memory chooses better practice for that history. A versioned strategy library improves encounter generation/selection across evaluated trials. Neither requires changing model weights. This is a proposal for after the authored chapters, not implemented behavior.

### Persistent artifacts

- `Experience`: committed outcome ID, skill/rank, strategy version, candidate, validation codes, player outcome, optional ambiguity feedback, latency/tokens. Idempotent writes; optional aggregate use requires an explicit product data policy.
- `StrategyVersion`: parent, structured generation constraints, retrieval policy, bounded selection parameters, concise change rationale, evaluation report and lifecycle status. Start with configuration/data rather than executable code.
- `BenchmarkCase`: frozen legal blueprint, expected clue/rubric properties, rank/audience constraints and reviewed validity checks. Separate development cases from held-out promotion tests; never give held-out answers to the proposer.
- `Experiment`: incumbent/candidate IDs, fixed budget and model setup, paired cases and seeds where supported, failures and metrics, promote/reject decision, rollback target.

### Improvement cycle

1. Observe independently verified failures: missing required cue, contradictions, two plausible best replies, repetitive scenes or a budget overrun. A player losing points alone is not evidence the director failed.
2. Retrieve related outcomes and successful strategy versions. Propose one small structured change: e.g. make audience explicit before writing choices, require a concrete deadline cue, diversify selected blueprints or improve the retrieval query.
3. Run candidate and incumbent against comparable development cases under the same budget. App checks validate schema, allowed content, scoring consistency, state side effects and budgets. A separate reviewer assesses ambiguity/tone against an authored rubric; that model's opinion remains fallible, so calibrate against human-reviewed cases and audit samples.
4. Only evaluate selected candidates on held-out promotion cases. Require no hard-rule failures, demonstrably better reviewed validity/relevance, no unacceptable regression in another rank, and acceptable cost/latency. Report paired outcomes and uncertainty; a tiny noisy gain isn't proof. Periodically rotate independently reviewed cases to reduce benchmark overfitting.
5. Promote a passing strategy version; retain the previous one for rollback. Rejected mutations remain in the experiment archive with failure codes. Start with human approval of promotions, then automate bounded config promotion after the evaluator earns trust.
6. Watch accepted-content quality and regressions; revert to the incumbent/authored fallback when a new strategy fails. The proposer cannot edit the evaluator, answer keys, promotion thresholds or cost limits.

Example: strategy v1 repeatedly produces a manager scenario where both “give a deadline” and “ask for context” fit. A validator flags ambiguity; the agent proposes v2 adding an explicit commitment already made to the client. It tests both strategies on reviewed audience/accountability cases. Only if v2 reduces ambiguity without harming other cases does it become the next version. A log can show the actual trial counts, outcomes and retained change. Any example numbers shown before experiments must be labeled illustrative.

### Visible proof in the game/demo

An optional “Director development” view shows strategy version, a short factual lesson learned, tested/rejected changes, measured validation results and recent selected challenges. It shows actual recorded evidence, not a scripted intelligence bar. Two same-rank histories demonstrate adaptation; incumbent-versus-candidate held-out results demonstrate self-improvement. A recurring rival could use the same experiment machinery for its own decision strategies later.

### Scope ladder

1. Memory and retrieval for individual careers.
2. Automatic reflection into a growing strategy library; compare to a frozen baseline.
3. Automatic proposal and sandbox testing of structured strategy changes, followed by gated promotion.
4. Optional later sandbox code patches to the agent harness, evaluated through isolated branches and fixed external tests. Never patch the running game or evaluator automatically.
5. Weight fine-tuning only if enough independently reviewed examples exist and experiments justify it. Training a new checkpoint is a distinct engineering effort, not something that happens merely because a player chooses replies.

Research basis: [Reflexion](https://arxiv.org/abs/2303.11366) uses feedback and episodic verbal memory without weight updates. [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954) explores self-modifying coding agents with empirical benchmark validation; adapting its experiment/archive pattern to this game's structured strategies is our proposal, not a demonstrated result here. [Huang et al.](https://arxiv.org/abs/2310.01798) found limitations of intrinsic self-correction on reasoning tasks, supporting the choice to require external checks rather than accepting an agent's claim that its new version is better.

### Application pieces and scheduling

The future live system needs a server-side provider adapter (no browser API key), an encounter orchestration service, persistent experience/strategy/experiment storage, a validator/evaluation harness and a bounded improvement worker. Keep the current reducer authoritative: only accepted scenario payloads enter the normal reply flow. Run experiments between sessions or on a small explicit budget after a chapter, rather than blocking a player's reply. The active career pins an accepted strategy version, so an experiment cannot silently change the meaning of a pending question. Store new experience idempotently using committed event IDs; proposed versions stay inactive until the promotion gate passes. The UI can expose a compact factual evolution log, while provider access and the budget are selected at implementation time.

## Adaptive phrase practice and unique situations (user requirement)

The user explicitly wants missed phrases to reappear more often through similar but newly invented situations, and different players/playthroughs to receive varied situations and phrase selections within established guardrails. This is part of the future live director's core loop, not implemented by the current authored catalog.

### What the learner model tracks

Track per-phrase performance by context: phrase ID, relevant skill (meaning/timing/audience/accountability), graded observations, recent misses, exposure count, last practice, next due opportunity and uncertainty. Reuse the existing partial-credit semantics rather than treating every outcome as correct/incorrect. A single miss raises practice priority but is not a permanent label. Update once per committed reply; reloads and duplicate events cannot create extra learning. Keep rank eligibility authoritative.

### How the director chooses practice

Create an eligible pool from authored rank/skill/phrase constraints. Prioritize weak or uncertain phrases, scheduled revisits and under-practiced phrases, with a deliberate exploration share so a career cannot become an endless loop of one weakness. Recent repeats get a cooldown. Readiness points and promotion thresholds do not change because the director wants more practice. Exact selection weights are tunable proposals, to be measured rather than presented as established pedagogy.

After a miss, offer an explanation, then revisit the same phrase after intervening content. Change the setting, stakes, speaker, audience or decision while preserving the specific concept that caused difficulty. After repeated success, lengthen the revisit interval and test transfer in a different appropriate context. Continue occasional checks on strengths. Do not simply repeat the same three choices or reveal the correct answer through reused wording.

Example: Jules misuses “circle back” when a teammate needs an owner and deadline. Later, the phrase returns during a blocked release handoff with new dialogue and choices. Once that is handled well, it may appear in a client update where audience/timing matters. The phrase is familiar; the situation and decision are new.

### How generated situations stay unique and fair

1. Director selects target phrase, specific learning objective, legal rank/challenge band, NPC perspective and scene blueprint BEFORE generating dialogue.
2. Generator invents setting details, conflict and natural dialogue within that contract. Per-career random selection, the current history and a recent-scene fingerprint library reduce duplication. Stochastic generation alone is not a uniqueness guarantee; compare candidates for semantic repetition and retry within budget.
3. Stable guardrails govern phrase meaning, fictional office setting, character voices, necessary context clues, reply count, grade categories and intended best-response rationale. Generated variation cannot contradict existing memories or expose advanced-rank concepts prematurely. Ordinary encounters may vary; curated reviews remain authored for now.
4. Runtime schema and content checks run first. A calibrated independent reviewer checks that the selected phrase is actually tested, required cues are present, the strongest reply is defensible and distractors aren't accidentally equally good. Generation and review do not establish objective fairness by themselves; retain human-reviewed benchmarks, audit samples and player ambiguity reports.
5. Reject or repair candidates that violate the contract. Fall back to an eligible reviewed authored scene if the bounded generation/review budget runs out. Label fallback honestly and never penalize the player for a generation failure.
6. Freeze the accepted encounter's complete text, choices, grade mapping and strategy version in the pending activity before display. Refresh, model updates or retries cannot regenerate its answer key. Commit grading through authoritative app rules.

Target phrase IDs remain reviewed catalog entries initially. The AI can invent situations, not silently introduce new phrase definitions or scoring rules. If we later add AI-proposed phrases, they need their own reviewed catalog admission flow.

### What counts as evidence

- Histories with different missed phrases lead to measurably different legal target distributions.
- Missed phrases receive more later practice, with cooldown and exploration intact; several successes reduce that priority.
- Same-rank fresh careers produce varied eligible phrase/scene sequences; measure near-duplicate rate instead of promising every generated scene is globally unique.
- New wording preserves the tested concept and reviewed rubric; accepted payloads survive reload unchanged.
- Compare delayed success on independently reviewed transfer cases against a fixed-selection baseline before claiming learning gains. A higher immediate win rate alone is not proof of retention or director improvement.

The player-practice loop and self-improvement loop connect: observed content validity and practice-selection failures can motivate strategy experiments. Player mistakes alone never justify making the agent's questions easier or altering grading to increase its own success metric.

## November 29 implementation status

The feature-branch local integration now implements ordinary context generation, phrase/context scheduling, finite critique memory, verified-practice callback context and a bounded strategy-proposal/comparison foundation. See [AI_DIRECTOR.md](../AI_DIRECTOR.md) and its verification ledger for exact scope. These replace earlier statements that those pieces are entirely unimplemented. No live-provider access, educational gain or evaluated agent improvement has been established. Approved art remains unchanged; automatic strategy promotion and broader simulated coworkers remain outside this slice.

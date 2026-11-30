# Adaptive narrative director

This is the original director proposal. The shipped director is described in [AI_DIRECTOR.md](AI_DIRECTOR.md); the separate evolving intern is described in [AI_INTERN_TEAM_RUNTIME.md](AI_INTERN_TEAM_RUNTIME.md). See [current status](IMPLEMENTATION_STATUS.md) for release scope.

Read [PRD](PRD.md), [Game Design](GAME_DESIGN.md), and [Contracts](CONTRACTS.md) first. W06 owns this behavior; W01 owns provider transport and cost controls. Everything here is proposed until M0/M1 produce evidence.

## 1. What the agent actually does

The director uses a player's recent decisions to choose what to practice, retrieves reviewed game content, creates a fresh encounter context, checks whether that context still supports the answer key, and revises a failed candidate using stored critique. This is a bounded agent workflow with memory and feedback. It doesn't need a general-purpose agent framework or multiple deployed agents.

The director has a goal, a persistent memory, tool-like game-data operations, a generation/review loop, and a next-action policy. The orchestration is application code. It doesn't claim the model independently invented every step. The evolution claim is adaptation of memory, challenge selection and generation instructions. Weight training and verified educational gains are outside the release.

## 2. Plan the next encounter

1. Ask the core for the next session kind. If it's a mini-game or review, select a curated compatible packet; don't generate it.
2. Read rank band limits and the four skill estimates. Compute the primary weak skill using Game Design section 4. Recent skill counts come from the last 12 item events, regardless of encounter format.
3. Choose the legal band from estimate and observation count. Use the last 12 supplied item events to compute recent skill counts. Critique memory cannot increase difficulty. Repeated `ambiguous_best` or `contradiction` codes add explicit context constraints to the next prompt.
4. Determine new/familiar phrase eligibility. A familiar phrase has at least one observation; new has none. For the struggling-player limit, count the last four ordinary encounter focuses; if any focused a new phrase, the next ordinary focus must be familiar. If no familiar phrase is eligible, offer reviewed new content with an explicit cue and `catalog_limited`.
5. Retrieve legal blueprints. Filter to the chosen band first, then favor the target skill. If none fit, try another legal skill in stable order, then another legal band; record `catalog_limited`. Never leave the rank's band range.
6. Produce two distinct cards. The first practices the primary skill. The second prefers the next weakest different skill, using that skill's own legal-band calculation. Prefer unplayed blueprint IDs, then least recently played, then lexical order. Avoid the last ordinary blueprint when any other eligible choice exists.
7. Let the player choose a card. Recompute that offer on the server from the same summary. Generate inside the selected blueprint. A cosmetic selected NPC doesn't change between card and encounter.

For the normal new/familiar alternation, ordinary focus index is memory.ordinaryFocusCount plus one. Increment that counter and append whether its focus phrase was new only when the ordinary reply commits; capture newness from the pre-reply profile. Keep the last four booleans in recentNewPhraseFocus. Odd focuses prefer familiar, even focuses prefer new. The stricter struggling-player cap takes precedence. Catalog shortages are explicit in the trace, never solved by inventing an unreviewed answer key. A blueprint's focus phrase is its grade-2 choice's phrase ID, or the first non-null phrase ID in choice-ID order if grade 2 is plain language.

## 3. Bounded tool operations

| Operation | Input | Output / restriction |
| --- | --- | --- |
| `getEligibleBlueprints` | Rank, band, skill, approved exclusion/history IDs | Reviewed catalog entries only. Pure filter, no model-supplied query execution. |
| `getPhraseCards` | At most three known phrase IDs | Exact meanings, tone notes, examples. No user web content. |
| `getRecentOutcomes` | Bounded summary | Last 12 grades/skill IDs, mastery estimates and critique codes. No player name. |
| `validateCandidate` | Candidate + immutable blueprint | Structural result and reviewer verdict. Never promotes a player. |
| `recordCritique` | Finite reason codes and blueprint ID | Bounded memory patch, no arbitrary executable instruction. |

These can be ordinary typed functions. Model output may propose a short context angle, but the application controls allowed IDs and calls. Don't add web search, filesystem tools, shell, or an agents framework just to make the architecture sound more agentic.

## 4. Generate, review, repair

One ordinary encounter transaction has at most two candidate generations and two review calls, four calls total. Stop when accepted, cancelled, out of budget or at the 20-second transaction deadline. Each call times out at five seconds. The deadline can prevent repair; it never extends itself to finish the loop.

**Generation prompt input:** prompt version, selected immutable blueprint, exact choices, required clue and facts, allowed NPC voice, target skill/band, concise critique codes, and optional approved callback. Keep total input ≤3,000 tokens. Summarize content before exceeding that limit; don't truncate away constraints.

**Instruction substance:** write one short fictional office scene that makes the existing best reply strongest; include the required clue verbatim; respect required facts; don't add a competing urgent need, hidden information or a new authority relationship; keep choice text untouched; supply short NPC reactions for each fixed choice; write no HTML, threats toward real people, or personal information. A reaction may be funny, but must match the selected reply.

The generated candidate has exactly:

```ts
type Candidate = {
  scene: string;               // 1–600 characters
  reactions: Array<{ choiceId: string; text: string }>; // exactly 3
  angle: string;               // 1–100 chars, concise descriptive summary
};
type Review = {
  verdict: 'accept' | 'reject';
  bestChoiceId: string | null;
  requiredFactsPreserved: boolean;
  reasons: Array<'missing_cue' | 'contradiction' | 'ambiguous_best' | 'bad_tone'>;
};
```

**Structural validation:** schema, lengths, plain text, known choice IDs exactly once, required literal clue present, catalog version, no forbidden generated fields. Reject unexpected keys. Never silently trim a generated answer into a different meaning. Structural failure records `bad_schema` or `missing_cue` and may consume the one repair generation.

**Independent review input:** candidate scene, cue, three choices and blueprint required facts. Hide the intended grades during the review prompt so the reviewer chooses the strongest reply on its own; include the constraints it must check. Ask whether multiple choices are equally strong. The server compares `bestChoiceId` with the authored grade-2 choice after the review returns. Accept only `verdict=accept`, an exact best-ID match, true fact preservation and an empty reason list. A structurally invalid reviewer response is rejection.

The separate review call can use the same provider/model initially; it isn't guaranteed independent in a statistical sense. Model agreement doesn't prove correctness. Human content review and held-out checks remain necessary. Gemini's [structured-output guidance](https://aistudio.google.com/docs/structured-output) explicitly distinguishes valid structure from valid meaning.

**Repair:** turn finite critique codes into fixed extra instructions, regenerate once, and review again if time and reservation permit. If no candidate passes, return unavailable. Do not secretly substitute the fallback and call it live. An explicit authored continuation uses the blueprint's reviewed fallback without model modifications.

**Assemble:** attach fixed choices, grades, explanations, phrase IDs and flags from the server catalog; attach accepted scene/reactions and provenance; validate the complete Encounter; send response. Keep candidate angle only as a short optional debug detail in local evaluation, not as a hidden reasoning transcript.

## 5. Memory updates

After a committed item reply, update the primary skill and selected phrase's beta-style estimate using Game Design's exact equation. Minigame/review subitems count as learning observations, but rejected candidates don't. Plain replies update a skill without inventing a phrase.

After generation, merge critique code counts for the selected blueprint and append a short DirectorTrace. Keep the latest eight unique code/blueprint pairs, cap each count at 100, and trim traces/recent blueprints to 12. Keep catalog-bounded seenBlueprintIds plus the ordinary focus counter and last four new-phrase booleans. An authored or live ordinary load marks its blueprint seen; failed candidates do not. The browser persists the patch only for its matching request. Deduplicate request IDs so retrying a response can't duplicate critique counts. Reset director memory on a new career, preserve profile/discovered journal entries. Clearing the save removes both.

Examples of observable adaptation:

- A player gets phrase meanings right but uses them to evade direct requests. `accountability` becomes the weak skill, so the next eligible card focuses on a concrete commitment.
- A strong band-2 player within a 2–3 rank gets band 3 after four relevant observations and a skill estimate ≥0.70.
- Two generated scenes fail because extra context makes “circle back” equally defensible. The next generation includes the fixed `ambiguous_best` repair instruction; the trace shows the rejection and a later accepted candidate.

These are expected behaviors to test, not results already observed.

## 6. Evaluation before calling it improved

W06 and W10 create a frozen `tests/agent-eval/` suite. Use synthetic histories and authored ground truth; don't invent playtester data.

| Layer | Minimum set | Pass gate |
| --- | --- | --- |
| Policy fixtures, offline | 12 histories: new, strong, weak, uneven skills, low-sample high estimate, exhausted catalog, blocked variant, repeated blueprint, rejection memory, mode switch, reset, at-band-boundary | Exact expected legal band/skill and stable offer selection; no out-of-band result. |
| Failure injection, offline | Invalid JSON, unknown IDs, extra fields, missing clue, contradictory context, reviewer mismatch, ambiguous best, timeout, cancellation, duplicate response, 429, spend cap | Zero invalid encounters load; no career penalty or unbounded retry. |
| Generation benchmark, real provider | 12 fixed blueprint/history pairs, stratified three per band | At least 10 of 12 accepted encounters pass blinded human review, and zero accepted encounters contradict required facts. Otherwise repair prompts or change model before release. |
| Evolution comparison, real provider | The same 12 cases under memory disabled and enabled, two repeats each: 48 transactions maximum | Report acceptance, human agreement, repairs, latency and spend for both. Improvement claim needs higher human-valid encounter yield without worse contradiction count. A tie proves no improvement; disclose it. |
| Gameplay observation | Five consenting club playtesters, anonymized notes | Fairness/fun gates from PRD. Separate content quality from whether players enjoyed the game. |

Two teammates independently grade accepted benchmark scenes while blinded to memory condition and authored grades. Record best-choice agreement and ambiguous scenes. If they disagree, a third teammate adjudicates or excludes the scene from live rotation. Retain aggregate counts and redacted fictional examples, not personal participant data.

This small benchmark is a release check. It doesn't establish generalized learning, statistically significant superiority, or real-world workplace competence. The local director notes panel should say “adapted to recent choices.” Use “improved encounter quality” in a demo only if the comparison actually supports it.

The proposed `npm run eval:agent` should default to offline fixtures. Require an explicit `--live` flag and budget confirmation through maintainer configuration for real calls, then emit date, commit, provider/model, prompt/catalog versions, condition, case ID, verdict, latency, token usage and cost. Save results with provenance under ignored local output; publish only sanitized summaries selected by the team.

## 7. Live readiness and fallback

M0 proves the chosen model is accessible to the team's account, accepts the selected schema transport, reports usable token accounting, and can produce/review a scene within the configured bounds. Documentation availability isn't account access. If the proposed model fails, record the error and compare a replacement against the same 12 cases before changing the default.

Missing key, missing authorization to spend, quota exhaustion and network failure are legitimate authored-development states. The competition demo must label them honestly. A recording of a real earlier run can illustrate the agent during an outage only when labeled with its date and conditions; it cannot be presented as current live generation.

## November 29 implementation update

The local review implementation is now documented in [AI_DIRECTOR.md](AI_DIRECTOR.md). It supersedes the proposed two-rank/band assumptions above with actual seven-rank chapter eligibility, save v6, phrase/context practice and a real bounded server transaction. Only scene context is generated; reactions and the complete reply/rubric remain reviewed. Production strategy stays pinned; reflection creates proposals and external comparisons, not automatic improvement. See the verification ledger before making any live-quality claim.

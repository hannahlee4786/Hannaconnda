> Historical snapshot. Use the [current documentation index](../README.md) for shipped behavior.

# Corporate Ladder: bounded adaptive director

**Current protocol update:** [Adaptive questions](../ADAPTIVE_QUESTIONS.md) supersedes
the scene-only generation and v7 save description below.
It adapts scenes from learner history, preserves authored lingo replies with checked
reference edits, and writes v9 saves.
The remainder records the earlier protocol for historical context.

Released on `main` and available in the public game. The original implementation began on `codex/adaptive-ai-director` from `f9743ef`. This document supersedes implementation assumptions in the older proposed `AGENT_SPEC.md`; the reviewed catalog and reducer remain authoritative.

## Playing

Authored play is the default and requires no credentials. In an ordinary office encounter, check **Try AI situations**, then choose the visiting coworker's card. The server prepares and checks a new fictional scene. Accepted text is saved before display. The source label distinguishes **Live AI**, **Injected-provider test**, and **Authored** situations. Inbox Triage, Meeting Rescue and promotion reviews remain authored.

If AI is unavailable or a candidate is rejected, the office stays open without changing readiness, warnings or learning. Choose **Use authored scene**, cancel preparation, or turn AI situations off. Loading disables further cards. Reloading an accepted question or feedback restores the same scene and answer key. Reloading during preparation does not resume or silently regenerate a request; the server's reservation remains consumed.

`/test/1`–`/test/8` remain temporary, isolated careers. Using AI there never writes the real `/play` career. No tests in this change operate on the user's normal browser profile or save.

## Transaction

1. Application policy chooses eligible reviewed blueprints from the actual rank's ordinary pool. The current visiting coworker determines which cards are visible; a card's NPC never changes. The older proposed numeric challenge bands are not current catalog contracts.
2. Browser commits a request reservation count and sends the legal game snapshot, selected blueprint and fresh request UUID. The Node route checks exact origin against an incoming loopback Host, validates the full snapshot and legal/present coworker, then checks configuration.
3. A durable ledger (local filesystem for loopback development, shared Upstash for public hosting) reserves the worst-case transaction allowance **before** any provider call. Reusing a request ID with identical input returns its cached completed result without more calls. A pending, conflicting or exhausted reservation fails closed.
4. Server retrieves the target and all phrase cards referenced by fixed replies. It supplies reviewed context, the literal cue, fixed choices, NPC voice, rank, finite critique instructions, career-specific variation seed and an optional verified practice callback to the generator.
5. Strict schema/plain-text checks reject unexpected fields, missing literal cues, scripted player answers or copied fixed replies, obvious injection/links and lexical near duplicates. A separate reviewer call sees scene, cue, reviewed facts, phrase cards, allowed callback and ungraded fixed replies. It sees no intended grades, explanations or reactions. The app compares its selected best reply with the catalog grade-2 ID. A rejection allows one bounded repair, then another review if time remains.
6. Accepted context is assembled with the complete reviewed question/choices/reactions/explanations/phrase IDs/grades, request/catalog/strategy/provider/model provenance and a recomputable fingerprint. The reducer revalidates it and stores it in `active.encounter`. Catalog question IDs remain the scoring references.
7. A committed reply alone updates readiness/warnings under the existing rules, the skill estimate and phrase/context observations. Continue/reload/duplicate/stale actions do not add observations.

New AI scenes target **60–85 words total**, capped at 100 words including the literal cue. Overlong candidates use the same bounded schema repair; accepted older saved scenes remain intact.

At most two generations and two reviews, five seconds per call, twenty seconds overall. Abort signals and a racing deadline bound even an injected provider that ignores cancellation. Browser preparation has a twenty-one-second bound. No automatic transport retries. Refusal, malformed/incomplete JSON, unknown IDs, review disagreement, 429, timeout, cancellation and exhausted budgets never become player outcomes.

The current default configuration uses Groq Free with strict Chat Completions JSON Schema; see [Groq setup and live verification](../GROQ.md). The optional paid OpenAI integration uses OpenAI's Responses endpoint and strict JSON Schema with `store: false`, per [official structured-output guidance](https://developers.openai.com/api/docs/guides/structured-outputs). No SDK dependency, browser API key, arbitrary provider URL, model tools, web access or code execution is exposed. Schema adherence and reviewer agreement do not establish semantic fairness.

## Configuration and budget

Use `.env.example` as a variable-name reference. Put secrets only in the server environment or ignored `.env.local`. **Bind the server to loopback**, for example `npm run dev -- --hostname 127.0.0.1 --port 3200`. For public hosting, follow [Public deployment](../PUBLIC_DEPLOYMENT.md): the implementation requires signed guest sessions, Vercel BotID, exact HTTPS origins and atomic shared Upstash reservations. Host/origin checks alone are not authentication.

For the verified Groq Free configuration, follow [GROQ.md](../GROQ.md) and `.env.example`. The following table describes the optional **paid OpenAI** path, which also requires `DIRECTOR_PROVIDER=openai` and `DIRECTOR_BILLING_MODE=paid`:

| Variable | Meaning |
| --- | --- |
| `DIRECTOR_ENABLED=true` | Enable the server integration. |
| `DIRECTOR_SPEND_AUTHORIZED=true` | Maintainer has authorized this provider spending scope. Defaults off. |
| `OPENAI_API_KEY` | Server-only provider credential. |
| `DIRECTOR_MODEL` | Exact accessible structured-output model; there is no implicit model choice. |
| `DIRECTOR_STATE_DIR` | Absolute path on a durable local filesystem, outside source control. |
| `DIRECTOR_MAX_USD` | Total reserved allowance for this ledger; must be positive. |
| `DIRECTOR_MAX_TRANSACTIONS` | Global transaction count cap for this ledger, at most 10,000. |
| `DIRECTOR_INPUT_USD_PER_MILLION` | Conservative ceiling for uncached input token price of the configured model. |
| `DIRECTOR_OUTPUT_USD_PER_MILLION` | Conservative ceiling for output token price, including billed reasoning if applicable. |

The initial director checkpoint had no credentials or live calls. The subsequent [Groq verification](../verification/GROQ_LIVE.md) records real Free-plan calls. No paid OpenAI calls were attempted.

The ledger reserves `4 × (24,000 × input ceiling + 1,500 × output ceiling) / 1,000,000` USD per transaction. Each request's UTF-8 serialized body is limited to 22,000 bytes to conservatively bound input tokens with framing headroom; `max_output_tokens` is 1,500. This intentionally over-reserves. Prices must be verified for the exact model/account and kept conservative. The cap bounds configured allowance, not an independently verified provider invoice.

Reservations are never refunded, including failure, cancellation or crash, because incomplete calls may still be billed. Confirmed successful response usage is recorded; missing/error response usage is unknown, not zero spend. Ledger allowance is the safe operational measure. The client cannot override limits or set a model. No call occurs when configuration, durable storage or reservation is unavailable.

`reservation.lock` uses atomic directory creation; ledger replacement is atomic, with private directory/file permissions. Corrupt ledger, lock contention and interrupted completion fail closed. Do not delete/reset a ledger to bypass its cap. After a crash, stop all relevant servers, preserve the ledger and confirm no request is in flight before removing a stale lock. These local-ledger rules apply only to loopback development. Public serverless instances use the shared Upstash store instead; public mode refuses a local ledger. A pending reservation has no automatic retry/refund. Keep the ledger to honor the already consumed allowance.

## Practice memory and policy

Save envelope **v7** (the [Priority Board](../PRIORITY_BOARD.md) follow-up adds a nullable planning session; published v6 scenes migrate unchanged). The original director introduced envelope **v6**, content `career-3`, existing browser key unchanged. A frozen `career-v5.ts` world/save contract and `catalog-v5.ts` ID-admission table validate prior v5 shapes before read-only migration. Published v1–v4 schema/semantic checks remain in place. New v6 memory starts empty because old discovery/skill totals cannot identify prior phrase mistakes. Pending authored questions and feedback are preserved exactly, with an added null encounter field. Invalid/future saves remain untouched. Writes and reads retain the 64,000-character bound and cross-tab conflict protection.

Each phrase/context row stores fractional alpha/beta, graded observation count, last graded opportunity, next due opportunity and success streak. The target concept is the grade-2 phrase, or the first catalog phrase by choice-ID order when the best reply is plain language. Target observations measure the tested concept; they do not claim Jules used an idiom. A selected different idiom gets a separate observation only when that reply actually contains it. `learning.recent` retains twelve event IDs/blueprints/skills/grades/NPCs. Event IDs derive from committed session/question identity.

A miss/partial reply resets the streak and schedules a revisit after three graded opportunities. At least two intervening graded items are required where another legal target exists; cooldown applies across skills for the same phrase. Success extends due spacing up to twenty opportunities and reduces priority. Priority combines weakness, uncertainty and due status. A deterministic career-seeded one-in-four hash branch explores; it is not a guaranteed exact 25% share in every short career. The empty new profile keeps the released skill/unseen ordering. Catalog shortages can reduce visible options. No grade, threshold, review or promotion rule changes to make this policy look effective.

The director retains twelve scene fingerprints/traces and eight unique blueprint/code critique pairs, counts capped at 100. Finite failures become fixed repair instructions. A learner's wrong answer never becomes generation critique. New careers preserve learner memory and discovery but reset director mode, requests, scenes, traces, critiques and proposals. Clearing the save removes both. No cross-user collection, telemetry or aggregated self-improvement service is introduced.

After removing the fixed literal cue, at least sixty normalized context characters are required. Word-set Jaccard similarity at 0.72 rejects lexical near duplicates against the selected authored context and twelve recent accepted generated scenes. It does not prove semantic novelty or globally unique content. Broad setting variation and fairness need live/human review.

## Strategy-reflection foundation

After two relevant content-check failures, saved memory can propose the fixed `office-context-v1-cue-first` instruction variant. The proposal uses finite missing-cue/contradiction/ambiguity evidence only. It cannot rewrite prompts freely, code, graders, costs, tests or the catalog. The runtime stays pinned to `office-context-v1`.

See [evaluation instructions](../../tests/agent-eval/README.md). `npm run eval:agent` runs injected fixtures without network access. Live development and held-out phases are separate, reserve the same budgets, retain progress artifacts, require explicitly authorized live evaluation and complete human review before a held-out run. Even a passing comparison recommends human approval and returns `activated: false`. Rollback is the incumbent or authored mode. The initial offline experiment is a synthetic tie and does not establish agent improvement, weight training, educational efficacy or workplace competence.

## Source map

- `src/director/contracts.ts`: strict candidate/review/encounter/trace/memory contracts and frozen-key validation.
- `src/director/practice.ts`: eligibility, target concept, bounded priority/cooldown/exploration and observations.
- `src/director/text.ts`, `validation.ts`: plain-text/cue/duplicate validation.
- `src/director/strategy.ts`: finite proposal and external comparison gates; no activation mutation.
- `src/server/director.ts`: retrieval, planning context, bounded generate/review/repair/assembly.
- `src/server/provider.ts`: server transport, refusal/usage parsing and bounded response reads.
- `src/server/budget.ts`: explicit configuration, durable reservation/cache and fail-closed storage.
- `src/app/api/director/route.ts`: guarded real application endpoint.
- `src/core/career.ts`, `src/persistence/save.ts`, `src/ui/first-promotion/store.ts`: authoritative integration and migration.
- `src/ui/first-promotion/director-controls.tsx`: opt-in, preparation/cancel, authored continuation and factual notes.
- `tests/unit/director*.test.ts`, `strategy.test.ts`, `tests/e2e/director.spec.ts`: focused checks.
- `tests/fixtures/published-career-v5.json`: snapshots generated from the actual released commit, not constructed future-shaped legacy saves.
- `docs/verification/AI_DIRECTOR.md`: final check ledger and boundaries.

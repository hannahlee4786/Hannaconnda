# AI situation runtime

The optional director creates new fictional situations for ordinary conversations. [Adaptive questions](ADAPTIVE_QUESTIONS.md) describes the current scene-first protocol. The [earlier runtime guide](history/AI_DIRECTOR_2026-11-29.md) is preserved as history.

## Player flow

Authored play is the default. Enable **Try AI situations**, then choose a scenario. The server generates and reviews context for the selected question using the rank, recent answers, target phrase and any recorded misconception. Inbox Triage, Meeting Rescue and promotion reviews use authored content.

A generated scene must preserve the question's meaning and authored best reply. Default reply edits are zero; bounded reference edits may be accepted, but actions, negations, promises, deadlines, owners, corporate idioms and answer keys remain protected. Reactions and explanations are authored. No model-generated grades are used.

## Request and validation

1. Local policy selects eligible questions and the visiting coworker. Practice scheduling makes no model call.
2. `/api/director` validates origin, guest access, saved state, selected question and request identity. Public access includes BotID and shared usage checks.
3. The server reserves the worst-case allowance before provider access. Normal success uses one generation call and one review call; one repair is permitted, up to four calls total.
4. Runtime schemas, required facts, reference-edit policy and independent semantic review check the result. A review failure leaves the authored fallback available.
5. The browser commits an accepted encounter against the career ID and revision. Reload restores the exact accepted scene; it does not generate a replacement. Only a committed answer updates learning and scores.

The current model adapter supports the pinned Groq Free configuration. Credentials remain server-side. Public reservations and completed-result caches use Upstash; local development uses a private ledger. Reusing an identical completed request returns its cached result. Pending, conflicting or exhausted requests fail closed.

## Failure and saves

Cancel, timeout, provider failure and a rejected candidate do not award points or penalize the player. **Use authored scene** continues without AI. Temporary demos and rank previews preserve the normal saved career.

The writer uses save envelope v9, with supported v1–v8 migration. Older accepted encounters retain the text and policy they were accepted under. Source authorities are `src/server/director.ts`, `src/director/`, `src/app/api/director/route.ts`, `src/persistence/save.ts` and the career reducer.

Automated provider fixtures validate contracts and failure handling. They do not establish the quality of every live-generated scene. Historical real-provider observations are labeled with their build and date in verification records.

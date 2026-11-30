# Shared implementation contracts

> This is a historical design proposal. The full career and optional AI features are now live. See [current implementation status](IMPLEMENTATION_STATUS.md) and [development instructions](DEVELOPMENT.md) for shipped behavior and runtime contracts. Historical targets below are not a completion checklist.

Status: proposed v1 contracts, November 28, 2026. These are specifications to implement in M0, not existing code. [PRD](PRD.md) controls scope; [Game Design](GAME_DESIGN.md) controls balance. W01 maintains shared schemas, W02 owns career semantics, W05 owns content semantics, and W06 owns the director contract. Changes require the affected owners' review in the same PR.

## 1. Conventions

Use TypeScript with runtime schema validation at file, browser storage and network boundaries. Use Zod or an equivalent chosen once in M0. Derive types from runtime schemas where possible. IDs are ASCII strings matching `[a-z][a-z0-9_:-]{0,79}`; generated entity IDs use prefixes such as `career:`, `attempt:`, `enc:` and `action:` followed by a lowercase UUID. Timestamps are UTC ISO 8601 strings for diagnosis; monotonic state revisions determine ordering. Scores and counters are integers except mastery alpha/beta values, which advance in exact halves.

Use `schemaVersion: 1` and `contentVersion: "1.0.0"` initially. A content version identifies the whole immutable catalog and answer keys. Bundle the catalog with the app. Unknown enum values, IDs, extra fields and oversized strings are errors at external boundaries. Use `null` only where explicitly allowed; don't use missing and null interchangeably.

No code should import server modules into the browser. Core tests don't require React, a model key, a server or browser storage. UI branches import reference fixtures from `src/contracts/fixtures/` rather than maintaining private mock schemas.

## 2. Domain records

The shapes below name every required persisted field. Implement explicit schemas and refinements for the prose invariants too.

```ts
type Grade = 0 | 1 | 2;
type Skill = 'meaning' | 'timing' | 'audience' | 'accountability';
type Mode = 'authored' | 'live';
type Phase = 'office' | 'loading' | 'encounter' | 'feedback' |
  'review' | 'career_result' | 'fired' | 'won';
type Estimate = { alpha: number; beta: number; observations: number }; // positive finite alpha/beta; integer observations >= 0
type Profile = {
  skills: Record<Skill, Estimate>;
  phrases: Record<string, Estimate>;
};
type Choice = {
  id: string;
  text: string;                 // 1–180 characters, plain text
  phraseId: string | null;
  grade: Grade;
  reaction: string;             // 1–200 characters
  explanation: string;         // 1–300 characters
  setFlag: string | null;       // approved story flag only
};
type Question = {
  id: string;
  npcId: string;
  scene: string;                // 1–600 characters
  cue: string;                  // 1–200 characters, always visible
  primarySkill: Skill;
  choices: [Choice, Choice, Choice];
};
type Encounter = {
  id: string;
  blueprintId: string;
  contentVersion: string;
  band: 1 | 2 | 3 | 4;
  source: Mode;
  question: Question;
  generationId: string | null;   // non-null only for accepted live content
};
type MiniPacket = {
  id: string;
  band: 1 | 2 | 3 | 4;
  kind: 'inbox' | 'meeting';
  entryQuestionId: string;
  questions: Record<string, Question>;
  nextByChoice: Record<string, string | null>;
};
```

Question choices have distinct IDs, exactly one of each grade, and distinct reply text. Item-level IDs are unique throughout the catalog. `nextByChoice` uses globally unique choice IDs as keys. An Inbox packet has three questions in a linear path; all choices at a step lead to the next question, with null at step three. A Meeting packet has one opening and three follow-ups; each opening choice selects one follow-up; all follow-up choices end with null. Reject cycles, unreachable nodes, a wrong number of steps, and dangling references at content validation. Partial mini-game grades are derived from committed item events, never accepted from a component prop as authority.

Offer cards use the NPC from the blueprint fallback; generation cannot silently change that person. A `Blueprint` additionally has `id`, `allowedNpcIds`, `band`, `primarySkill`, `phraseIds`, `requiredFacts` (1–4 strings), `requiredCue` (literal nonempty text), `forbiddenChanges` (1–4 strings), and `fallback: Question`. Choice text, grades, phrase IDs, primary skill, flags and required clue are authored. Model output can only supply a scene and three reactions. A generated scene must include `requiredCue` verbatim. The UI presents the cue separately too. Semantic review must verify that the surrounding context doesn't contradict it.

### State and save envelope

```ts
type ItemEvent = {
  actionId: string;
  encounterId: string;
  questionId: string;
  choiceId: string;
  grade: Grade;
  phraseId: string | null;
  primarySkill: Skill;
};
type Career = {
  id: string;
  revision: number;
  rank: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  attemptId: string;
  attemptNumber: number;
  phase: Phase;
  readiness: number;
  completedOutcomes: number;
  warnings: 0 | 1;
  mode: Mode;
  seed: string;
  flags: Record<string, boolean>;
  reviewHistory: string[];       // ordered unique review IDs, catalog-bounded
  miniHistory: string[];         // ordered unique packet IDs, catalog-bounded
  active: ActiveSession | null;
  lastResult: CareerResult | null;
  recap: { fits: number; awkward: number; misfires: number;
    promotions: number; demotions: number; live: number; authored: number };
};
type ActiveSession = {
  id: string;
  kind: 'ordinary' | 'inbox' | 'meeting' | 'review';
  encounters: Encounter[];       // ordinary/review questions frozen at entry
  packet: MiniPacket | null;    // mini-game only
  currentQuestionId: string;
  itemEvents: ItemEvent[];
  committed: boolean;
  choiceOrder: Record<string, string[]>;
};
type CareerResult = {
  kind: 'continue' | 'retry' | 'promoted' | 'demoted' | 'fired' | 'won';
  fromRank: number;
  toRank: number;
  grade: Grade | null;          // null for review aggregate
  reviewPoints: number | null;
  messageKey: string;
};
type SaveV1 = {
  schemaVersion: 1;
  contentVersion: string;
  savedAt: string;
  career: Career;
  profile: Profile;
  journal: { discoveredPhraseIds: string[]; recentItems: ItemEvent[] };
  director: DirectorMemory;
  settings: { audioEnabled: boolean; volume: number; reducedMotion: boolean;
    instantText: boolean; readableText: boolean; playerName: string };
};
```

`DirectorMemory` is defined in section 5. The initial active session is null. Review `encounters` length equals rank Q; ordinary length is one; mini-games use an empty encounters array and a non-null packet. Review current question follows the array order. Choice order contains each question's three IDs exactly once and is frozen on entry. Feedback retains `active` and its chosen item events until Continue. `committed` means the whole session has already affected the career. Applying item events updates mastery and journal once, even before a mini-game's aggregate result. `warnings` never persists as 2: the second warning atomically triggers a transition and resets it to 0. In fired state rank remains 1, and in won state rank is 8.

Bounds: readiness ≤ 2N; completedOutcomes ≤ N; attemptNumber ≥ 1; volume 0–1; playerName ≤ 20 visible characters. Keep the last 100 journal items, 12 traces, 12 recent blueprint IDs, eight critique codes, up to 100 blocked encounter IDs, and catalog-sized mastery/discovery/seen-ID maps. Review and mini histories are ordered unique IDs: select unseen first, then least recently used with seeded tie-breaks; move a selected ID to the end. Retain them through promotion/demotion, reset them on a new career. Recap counters retain career totals even as recent items are trimmed. `live`/`authored` count committed ordinary encounters and mini-game/review sessions, not provider attempts; curated sessions count as authored. `fits`/`awkward`/`misfires` count item replies. Don't derive whole-career totals from the bounded journal.

## 3. Core API and transition ownership

```ts
createCareer(seed: string, retainedProfile?: Profile): GameState
reduceGame(state: GameState, action: GameAction): Result<GameState, GameError>
getNextSessionKind(career: Career): 'ordinary' | 'inbox' | 'meeting' | 'review'
getEligibleBlueprints(catalog: Catalog, request: Eligibility): Blueprint[]
normalizeMiniGrade(kind: 'inbox' | 'meeting', grades: Grade[]): Grade
```

`GameState` contains all SaveV1 fields except `savedAt`. Every reducer action has `actionId`, `careerId`, `expectedRevision`. New-career creation and Clear Save are application-level commands that construct/replace state after confirmation rather than passing a nonexistent prior career ID; all other listed actions use the revision envelope. Mutating accepted actions increase revision by one. Validation errors, repeats and stale actions leave the entire state unchanged. When a duplicate request carries the previous expected revision, return `STALE_REVISION`; UI treats it as already handled, not another result. Active-session item events additionally reject duplicate action/question IDs.

The discriminated `GameAction` union contains:

| Action | Additional inputs | Guard and effect |
| --- | --- | --- |
| `REQUEST_ENCOUNTER` | `requestId`, selected `blueprintId` | Office only; legal ordinary slot and eligible card. Create loading state, remember request ID in an ordinary ActiveSession shell with empty encounters and currentQuestionId set to requestId. |
| `LOAD_ENCOUNTER` | `requestId`, `encounter` | Matching loading request and catalog version; freeze scene/order, enter encounter. A late or mismatched response is ignored without increment. |
| `CANCEL_REQUEST` | `requestId` | Matching loading request; clear active and return to office. Mode changes require separate action. |
| `START_CURATED` | `sessionId`, `kind`, `packetId` or review IDs | Office only; match next session kind, legal band and unseen-first policy. Freeze content and enter encounter or review. No arbitrary UI-provided questions. |
| `SUBMIT_REPLY` | `sessionId`, `questionId`, `choiceId` | Active unanswered question only. Look up grade from frozen content; append ItemEvent, update mastery/journal/flags. An ordinary reply also updates director ordinaryFocusCount and recentNewPhraseFocus using the profile before this reply; keep the last four focus booleans. For ordinary/final mini item/final review, commit result once. Enter feedback. |
| `CONTINUE` | `sessionId` | Feedback only; if session unfinished, advance to next question; if committed, route to office, review-ready office, career_result, fired or won as the stored result specifies. |
| `ACK_CAREER_RESULT` | none | career_result only; clear active/result and enter new-rank office. Rank/reset was applied at result commit, not here. |
| `SET_MODE` | `mode` | Office only, no active session. No career reset. |
| `REPORT_CONFUSING` | `encounterId` | Current feedback only; add exclusion and caution code once. Grade unchanged. |
| `NEW_CAREER` | `seed` | Title/outcome command via application wrapper after confirmation if progress exists; retain profile/discovered phrase entries/settings, clear recent item events, reset career and director memory. |
| `SET_SETTINGS` | validated partial settings | Any phase; changes settings, never grade or active content. |

W01 implements these actions as a discriminated runtime schema.

`GameError` codes: `STALE_REVISION`, `WRONG_PHASE`, `INVALID_ID`, `DUPLICATE_REPLY`, `CONTENT_MISMATCH`, `INVALID_ACTION`. No state changes on error. `LOAD_ENCOUNTER` during loading is the only way generated text enters the game. Loading states aren't durable work: on reload restore office with a retry notice, clear the pending request, keep all previous results, and don't regenerate silently. Active played content is durable.

### State path

`office → loading → encounter → feedback → office` for ordinary dialogue. A mini-game repeats `encounter → feedback` for its items before one aggregate commit. A review uses `review → feedback` per question. A final result's feedback continues into `career_result`, `fired` or `won`. Insufficient readiness or a failed review below two warnings produces `retry`, resets the attempt, and returns through feedback to office. Grade/warning precedence is in Game Design section 2.

Never put promotion logic inside a UI component, model response or save adapter. Core produces a `CareerResult` for presentation. A final result may update rank immediately while feedback still shows the old speaker; use `fromRank` for that feedback label.

## 4. Browser persistence API

Proposed key: `corporate-ladder:save:v1`. API:

- `readSave(): { kind: 'ok', save } | { kind: 'missing' } | { kind: 'invalid' | 'unsupported' | 'unavailable', reasonCode }`
- `writeSave(validatedSave): { ok: true } | { ok: false, reasonCode }`
- `clearSave(): Result<void, SaveError>`

Serialize a complete validated envelope after each accepted action. A single storage key write replaces the envelope. Before write, validate the derived state. Never save provider credentials, raw prompts, raw HTTP requests, IPs or unreleased keys. On storage failure, keep playing in memory and keep a visible “Progress isn't saving” notice with a retry action. Don't repeatedly open modal errors.

Reject future schema versions without modifying the stored string. V1 has no automatic migration from an older game schema because none exists. A future migration must copy/validate before replacing. On a catalog-version mismatch, offer to start a new career and preserve only validated settings and phrase entries still present in the new catalog. Explain that the active career can't be resumed. A user must confirm replacement. Multi-tab support is limited: a storage change from another tab pauses this tab and offers Reload saved progress or Start separate temporary session; don't auto-merge two careers.

## 5. Director planning and memory

```ts
type DirectorMemory = {
  policyVersion: '1';
  ordinaryFocusCount: number;
  recentNewPhraseFocus: boolean[]; // last 4 committed ordinary focuses
  seenBlueprintIds: string[];      // unique, catalog-bounded, career-local
  recentBlueprintIds: string[];
  blockedEncounterIds: string[];
  critiques: Array<{ code: 'missing_cue' | 'contradiction' | 'ambiguous_best' |
    'bad_tone' | 'bad_schema' | 'player_confusion'; blueprintId: string; count: number }>;
  traces: DirectorTrace[];
};
type DirectorTrace = {
  requestId: string;
  targetSkill: Skill;
  band: 1 | 2 | 3 | 4;
  blueprintId: string;
  reason: 'practice_weak_skill' | 'raise_challenge' | 'review_familiar' | 'catalog_limited';
  attempts: number;             // 0–2 generation candidates
  rejected: number;             // 0–2
  outcome: 'accepted' | 'unavailable' | 'authored';
  critiqueCodes: string[];
  model: string | null;
  promptVersion: string;
};
```

`planOffers(profile, career, memory, catalog, recentItems)` is a pure shared W06 function returning two distinct legal blueprint card IDs, target skill/band per card and reason codes. Pick one primary weak-skill card and one alternate skill card if possible; otherwise two different blueprints for the same target. If only one exists, show one card and `catalog_limited`. Use the last 12 recentItems for recent skill counts and recent grades. Prioritize blueprints absent from seenBlueprintIds, then least recently played, then lexical blueprint ID. Mark a blueprint seen and append recentBlueprintIds when an ordinary encounter loads, in either mode; update focus counters only when its reply commits. Never offer the last ordinary blueprint if another legal one exists. `getEligibleBlueprints` filters band, catalog, NPC availability, and current session kind; reports exclude encounter variants, while caution memory influences prompt/repair constraints without permanently deleting a blueprint.

## 6. Encounter HTTP API

Proposed endpoint: `POST /api/encounter`, JSON only, same origin. This is local-demo infrastructure. It does not store career progress or verify legitimate rank advancement.

Request fields: `schemaVersion: 1`, `contentVersion`, `requestId`, `careerId`, `revision`, `rank` (1–7), `attemptNumber`, `selectedBlueprintId`, `profile` (bounded finite catalog counts), `memory` (bounded codes/IDs, omit trace prose), and `recentItems` (last 12 ItemEvent records, including skill and grade). Maximum body size 32 KiB. Request memory contains only policyVersion, ordinaryFocusCount, recentNewPhraseFocus, seenBlueprintIds, recentBlueprintIds and critique records; omit traces and blockedEncounterIds. The server generates new variant IDs and never selects a previously reported variant. Never accept arbitrary prompts or direct provider options. `revision` identifies the requesting client snapshot, not server authority over its career.

Server validates input, recomputes `planOffers` against its bundled catalog, checks the chosen ID is one of the offers, resolves all authored keys, reserves spend, executes director generation/review, and returns a validated object. Unknown profile phrase IDs or unbounded counters are rejected. Reject requests above 100,000 observations per estimate or alpha/beta above 100,001; reject non-finite/nonpositive alpha/beta. These generous catalog-sized limits bound input without client-controlled token growth. Legitimate saves exceeding the cap can continue authored mode until a versioned rescaling policy is added. Requests cannot reset server-held budget limits.

Successful response:

```json
{
  "schemaVersion": 1,
  "requestId": "request:demo",
  "status": "accepted",
  "encounter": {
    "id": "enc:demo",
    "blueprintId": "kickoff_start_01",
    "contentVersion": "1.0.0",
    "band": 1,
    "source": "live",
    "generationId": "generation:demo",
    "question": {
      "id": "q:kickoff_01",
      "npcId": "dev",
      "scene": "The kickoff has finally ended. We have the requirements and everyone's here. Dev puts down a stack of blank planning sheets.",
      "cue": "We have the requirements and everyone's here.",
      "primarySkill": "meaning",
      "choices": [
        {"id":"c:kickoff_fit","text":"Let's get the ball rolling.","phraseId":"ball_rolling","grade":2,"reaction":"Great. I'll cancel the second kickoff.","explanation":"The team is ready, so starting is the useful next step.","setFlag":null},
        {"id":"c:kickoff_partial","text":"Let's circle back after we've started.","phraseId":"circle_back","grade":1,"reaction":"All right, but can we start first?","explanation":"A later check-in could help, but this doesn't clearly start the work.","setFlag":null},
        {"id":"c:kickoff_misfire","text":"Hold your horses, this ain't my first rodeo.","phraseId":"horses","grade":0,"reaction":"Nobody asked about the rodeo.","explanation":"There's no blocker to justify slowing down, and the reply sounds dismissive.","setFlag":null}
      ]
    }
  },
  "trace": {
    "requestId":"request:demo","targetSkill":"meaning","band":1,
    "blueprintId":"kickoff_start_01","reason":"practice_weak_skill",
    "attempts":1,"rejected":0,"outcome":"accepted","critiqueCodes":[],
    "model":"gemini-3.5-flash-lite","promptVersion":"1.0.0"
  },
  "memoryPatch": {"critiques":[]}
}
```

This response is a hand-written fixture illustrating the proposed contract; it isn't output from a real provider. Grade keys and explanations appear in browser data by design. The server, not the model, attaches them from its catalog. The model emits only candidate text and planning summary. `memoryPatch.critiques` is a list of `{code, blueprintId, countDelta}` with nonnegative deltas; the client merges, caps counts at 100, keeps the latest eight unique code/blueprint pairs, and appends the trace on accepted LOAD. LOAD also marks the blueprint seen/recent; an authored load does the same. Never count rejected candidates as played focuses. The unavailable response below can also carry critique patches and trace; merge them only for the matching outstanding request, once.

| HTTP | Code / body | Client behavior |
| --- | --- | --- |
| 200 | `status: accepted` as above | Validate, load matching encounter, save. |
| 200 | `status: unavailable`, `reasonCode`, `trace`, `memoryPatch`; no encounter | Return to office without penalty; offer explicit authored switch/retry. |
| 400 | `INVALID_REQUEST` | Keep previous career state; explain bad request, no automatic retry. |
| 409 | `CONTENT_MISMATCH` or `REQUEST_ID_CONFLICT` | Ask to refresh app safely or create a new request; don't spend again. |
| 413 | `BODY_TOO_LARGE` | No provider call; show recoverable error. |
| 429 | `RATE_LIMITED`, `retryAfterSeconds` | Show wait or authored option; no auto-loop. |
| 503 | `LIVE_DISABLED` or `LEDGER_UNAVAILABLE` | Show unavailable with authored option. |

Error envelope: `{schemaVersion:1, requestId: string|null, error:{code:string, message:string, retryAfterSeconds?:number}}`. Messages are fixed public text. Unavailable reason codes: `PROVIDER_TIMEOUT`, `PROVIDER_ERROR`, `REVIEW_REJECTED`, `INVALID_OUTPUT`, `BUDGET_EXHAUSTED`. No stack traces or raw provider bodies in client responses. Responses use `Cache-Control: no-store`.

A request ID maps to a canonical request hash. Identical duplicates reuse the completed response or in-flight promise; different bodies under the same ID return 409. Retain the last 100 responses for 30 minutes in the local server process. Restarting the process may lose that cache, but budget reservations persist. On an explicit retry after a resolved failure, create a new request ID. A request never silently switches to authored content.

## 7. Provider and budget boundary

W01 exports `generateStructured(schema, approvedPrompt, limits)` and a ledger `reserve`, `reconcile`, `readTotals`. W06 owns what the prompt means; W01 owns credentials, schema transport, cancellation, token measurement and accounting. Keep provider implementation behind this interface.

Environment names, never values: `GEMINI_API_KEY`, `AI_MODEL`, `LIVE_AI_ENABLED`, `AI_SESSION_CAP_USD`, `AI_EVENT_CAP_USD`, `AI_EVAL_CAP_USD`, `AI_LEDGER_PATH`. Defaults are proposed in the PRD. `.env.local` and `data/` must be ignored. No `NEXT_PUBLIC_` secret. Production builds can run authored mode without any key.

For the local single-process server, serialize reservation operations and atomically replace an ignored JSON ledger via temporary file + rename before sending the provider request. Keep a dedicated server-generated session cookie for a browser's spend bucket, HttpOnly/SameSite=Strict. A career restart doesn't reset the bucket. Session caps mitigate accidents; clearing cookies can evade them, so the durable global event cap is the hard boundary. If ledger parse/write fails, fail closed for live calls. Never reset the event total automatically at restart.

Reserve worst-case token cost per call. Reconcile down only when authoritative usage is returned; otherwise keep the full reservation. Charge separate evaluation runs to the evaluation bucket. No more than 12 encounter requests per minute per session and one in flight per career. This local limiter isn't sufficient for a public service. Public operation requires a shared atomic ledger/rate store and deployment gate; refuse unsupported public live configuration.

## 8. Fixture and change checklist

M0 creates fixtures for fresh career, ordinary Fit/Misfire, completed Inbox, each Meeting opening branch, passed/failed review, rank 2 demotion, rank 1 firing, rank 7 promotion, corrupt/future saves, weak/strong director profiles, accepted response and each unavailable/error response. Use explicit synthetic labels in evidence.

A contract PR must update runtime schemas, example fixtures, relevant docs and consumer checks together. The shared owner merges it before feature work depends on the new fields. A consumer may stub an interface behind those fixtures; it must remove private stubs at integration and report which live checks remain.

# Adaptive AI director verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

Historical initial-checkpoint record. This work was subsequently pushed as `776f57c`; current provider evidence is in [Groq live verification](GROQ_LIVE.md).

November 29, 2026, America/Los_Angeles. Local feature branch `codex/adaptive-ai-director`, released base `f9743ef701d6813eb1c318879fe692716c76360a`. Changes are uncommitted; this is not published/live-provider evidence.

## Passed checks

| Check | Result | Evidence |
| --- | --- | --- |
| Released baseline | 60/60 unit tests | Run before implementation |
| `npm run check` | Passed formatting, lint, TypeScript, **82/82 unit tests**, production build | `/tmp/hannaconnda-director-check.log` |
| Full desktop/mobile browser regression | **66/66 passed** | `/tmp/hannaconnda-director-all-e2e.log`; complete Senior-to-CEO journeys both passed |
| Compatibility-hardened build browser repeat | **66/66 passed** | `/tmp/hannaconnda-director-final-e2e.log`; both complete Senior-to-CEO journeys passed again |
| Final clue-exclusion build / focused browser pass | **10/10 director cases passed** after final `npm run check` | `/tmp/hannaconnda-director-closeout-e2e.log` |
| Live evaluation disabled-spend gate | Expected exit 1 before any call | `/tmp/hannaconnda-director-live-gate.log`; explicitly forced enable/spend flags false |
| `npm run eval:agent` | 48 injected transactions, 112 calls, 32 accepted, no human review, incumbent retained | `outputs/agent-offline-evaluation.json` and `/tmp/hannaconnda-director-eval.log` |
| Offline report review command | Retain incumbent; no activation | `npm run eval:agent:review -- outputs/agent-offline-evaluation.json` |
| Static UI heuristic | 5 files, zero findings | `/tmp/hannaconnda-director-static.json`; supplementary only |
| Browser bundle boundary | No provider key variable, spend flag or provider endpoint in `.next/static` search | Server modules remain outside browser graph |
| Tracked changes whitespace | `git diff --check` clean | Rerun during closeout |

## Coverage and observations

### Ordinary vertical slice

All 42 ordinary blueprints across seven ranks assemble accepted injected payloads preserving NPC, cue, skill and every reviewed reply/reaction/explanation/grade. Only scene context changes. The accepted payload includes full frozen question, catalog/strategy/provider/model/request provenance and a recomputable fingerprint. The reducer validates admission and the save layer validates semantic consistency.

Browser tests on desktop 1280×1000 and mobile 390×844 use an explicitly labeled injected provider routed through the actual server orchestration, then deliver its result to the real client/reducer/save UI. Accepted text and answer keys survive unanswered and graded reloads; one reply changes learning once and readiness by the authored grade. Continuing does not add an observation. The UI never calls injected scenes live AI.

The actual unconfigured `/api/director` route is tested without interception: zero-call `unavailable` trace, office remains playable, points/warnings/learning unchanged, and **Use authored scene** starts the reviewed blueprint with null generated payload. Preview AI/fallback never replaces the real career save.

### Failure controls

Tests cover malformed/unexpected JSON fields, unknown IDs, missing cue, obvious prompt injection, lexical duplicate scenes, review mismatch/ambiguity/contradiction/malformed verdict, 429, refusal, incomplete provider response, timeout, cancellation, stale/duplicate actions, repeated trace, prior-scene reuse, oversized request, foreign origin, illegal offer, and cross-tab response rejection. Provider behavior is injected for error paths; no real quota/auth failures were induced.

A final novelty regression excludes fixed cue text from fingerprints and rejects cue-only payloads, unchanged authored scenes plus the cue, and repeated surrounding context disguised by a different cue. At least sixty normalized context characters are required. Recent context-word hints are provided to the generator. These are lexical checks, not a semantic novelty guarantee.

A bounded one-repair test confirms finite critique enters fixed generation instructions. The independent reviewer sees no grades, explanations or reactions. A failed candidate does not become player evidence. A player miss creates learning evidence and no generation critique.

Budget tests exercise persisted reservations across a new config instance, no duplicate spending for pending/completed request IDs, identical-input result cache, conflicting request rejection, global count/allowance exhaustion, corrupt ledger and lock contention. Corrupt or contested storage never resets allowance. Missing authorization/configuration denies provider access. The real Responses request shape is tested through injected HTTP transport; it uses strict schema, `store:false`, bounded output and server-only Authorization.

### Practice and durable memory

Synthetic tests exercise fractional partial credit, miss priority, spacing after success, cross-skill phrase cooldown, plain-language concept evidence, twelve legal history variations, deterministic selection and fresh-career variation. The paired comparison used 240 fixed seed pairs:

| Synthetic history | Selected weak target | Other targets |
| --- | --- | --- |
| Missed kickoff concept | Kickoff 190/240 | All five other Junior targets reached |
| Missed handoff concept | Handoff 196/240 | All five other Junior targets reached |

179/240 paired histories chose different first targets. Five distinct fresh offer pairs appeared across 240 new seeds. These numbers measure this policy's local synthetic selection behavior. They do not measure retention, educational benefit or model generation diversity.

Durable updates use committed session/question IDs. Recent events are checked against catalog NPC/skill/focus, duplicate event IDs are rejected, and row counts/estimates are bounded. Callback context is absent without a matching recent event; when present, it permits only a brief prior-practice mention, with no invented promises. Corrupt callback evidence cannot load.

The v5 fixture was generated directly from released main using isolated `git archive f9743ef src`, following a successful career through all seven ranks. No user `work/` files were used. Every unanswered/graded/review/promotion snapshot migrates read-only to v6 with unchanged old state and empty new phrase/director history. Frozen v5 world and catalog ID-admission shapes prevent future extensions from broadening old save admission. Score corruption remains invalid. Existing v1–v4 migration, scheduling, geometry reconciliation and invalid/future-save tests remain green.

### Reflection and evaluation

Repeated finite content-check failures can persist a single inactive `cue-first` proposal. Learner mistakes, infrastructure errors and spending limits do not create a proposal. The production route stays pinned to `office-context-v1`.

The offline benchmark has six development and six held-out cases, two strategies and two repeats. It makes no network requests and intentionally gives both strategies equivalent fixture behavior. It reports 48 transactions, 112 injected call attempts, 32 accepted payloads and no completed human review. The comparison reports twelve ties, zero wins/losses, retain incumbent and `activated:false`. These fixtures prove harness behavior only, not equal live quality or agent improvement.

Gate tests reject synthetic improvement, missing reviews, incomplete/unequal-budget comparisons, tiny favorable differences and accepted candidate contradictions. Live held-out calls require a complete reviewed development comparison plus two explicit approvals. Even an eligible final recommendation requires human approval and never activates a strategy. No live benchmark or human review was performed.

## Rendered UI QA

Inspected full-page desktop/mobile accepted-injected and unavailable-provider screenshots in `docs/verification/images/director/`. Text wraps, reviewed choices remain usable, controls stay in the existing pixel-art layout, and no horizontal page overflow was observed in tested mobile flows. The original approved images/sprites and room geometry code were unchanged. Generated regression screenshots are restored to prior tracked evidence after testing to keep the feature diff focused.

| Interaction | Verified visible/durable outcome |
| --- | --- |
| Try AI situations | Persists current-career mode; authored is default/new-career reset |
| Select card | Preparation status, cards disabled, one request path |
| Cancel preparation | No score/learning changes; authored continuation remains available |
| Accepted injected result | Explicit source label, stable NPC/fixed replies, reload-safe payload |
| Unavailable real endpoint | Honest local error state and authored continuation |
| Use authored scene | Reviewed catalog scene, no generated payload |
| Practice notes | Real history/check trace, no intelligence meter or improvement claim |
| Other tab changes save | Preparation cancelled, tab blocked, late result ignored |
| Isolated test route | No writes to the real saved career |

No screen-reader certification, real mobile hardware test, human content fairness review or educational study is claimed. Keyboard/hotkey/modal/reduced-motion behavior is covered by the existing desktop/mobile regression suite; native checkbox/details/buttons retain keyboard semantics.

## Failures found and repaired

- Early legacy fixture tests accidentally constructed historical versions with future memory fields. Fixed helpers to build authentic old shapes; added real released v5 snapshots and retained strict old-schema rejection.
- An initial UI run passed 6/10: Next's normalized internal request URL caused the exact-origin check to reject legitimate 127.0.0.1 requests. Compare Origin to the incoming loopback Host instead; the real route now returns the tested unavailable trace.
- The same run had two cross-tab fixture failures because setting an identical storage value emits no storage event. Changed the fixture to perform a real settings mutation and verified blocked/stale behavior. Also cleared preparation state on conflict.
- Fixed historical TypeScript narrowing, environment-input typing, JSON formatting and a JSX apostrophe lint issue. Subsequent full checks passed. No grading assertions or gameplay thresholds were weakened.

## Not run / dependency

No configured provider credential/model/spend authorization was present; **zero live provider calls were made**. An authorized live pass must establish actual model/account access, transport/schema compatibility, time-to-completion under bounds, human validity/ambiguity, true diversity, failure recovery and real usage/allowance behavior. See `docs/AI_DIRECTOR.md` and `tests/agent-eval/README.md` before enabling it. Do not claim fixture acceptance proves live content quality or agent self-improvement.

## Final closeout

The final source passes `npm run check`: formatting, lint, TypeScript, 82 unit tests and the production build. Two full 66-case browser invocations passed on the earlier and compatibility-hardened builds. The final isolated clue-exclusion change was then covered by the complete 82-test unit suite, another production build and a fresh 10/10 desktop/mobile director browser run. No claim is made that the second full 66-case invocation occurred after that last isolated validator change. No application source changed after the final focused run.

The final desktop unavailable-provider and mobile accepted-injected screenshots were inspected after this focused run. All prior tracked regression screenshots regenerated by the full suites were restored to their released versions; new director evidence remains. `public/` assets, room/world code, curated content and old frozen migrations were not edited. Whitespace and final diff checks remain clean. No commits, pushes, deployments or live paid calls.

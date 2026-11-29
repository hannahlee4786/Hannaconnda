# Priority Board execution plan

Status: complete locally. All 74 desktop/mobile regression cases passed, alongside the97-unit check, focused8-case suite, production build, rendered QA, docs and handoff.

Completed: fourteen packets, strict v7 contract and read-only migration, persistent reducer actions, responsive keyboard/touch UI,97 passing unit tests,8 focused browser tests, production build, copy export and rendered layout pass.

Done means: a visible office entry alternative at ordinary activity slots; two reviewed planning packets per working rank; four reorderable tasks with explicit constraints; saved drafts, cancellation without score, one atomic submission with per-constraint explanations; existing readiness/warning/demotion behavior; v1–v6 read-only migration to v7; keyboard/touch/reflow support; meaningful reducer/save/browser coverage; full checks and handoff.

Behavior contract: `/play` or isolated `/test/1`–`/test/7` → Open Priority Board → `board-start` → persistent plan; Move up/down → revision-guarded `board-move` → saved order and position announcement; Submit plan → `board-submit` → deterministic constraint score, one regular outcome and no phrase-learning evidence; Continue → `board-continue` → office/retry/demotion/fired state. Cancel draft → `board-cancel` → office, no score. No provider calls, telemetry, timer or drag-only gesture.

Preserve the existing authored/live conversation paths, minigame schedule, reviewed grading, world/art and published save contracts. Use existing pixel UI tokens, native buttons, an ordered task list, explicit text status and the same feedback treatment. No new assets or dependencies are needed. The new activity is authored local gameplay, not generated task planning.

Verification: baseline 90 unit tests; content checks across every permutation of every packet; reducer/save roundtrips for draft, cancel, grade0/1/2, stale/duplicate actions and rank transitions; desktop/mobile browser journeys including reload and keyboard; complete regression, production build, rendered screenshots, copy export and handoff. Keep original untracked files intact. Do not rebuild under a running production server.

# Current implementation status

Updated November 30, 2026. The game is deployed at
[corporate-ladder-scope.vercel.app](https://corporate-ladder-scope.vercel.app).
The public [demo shelf](https://corporate-ladder-scope.vercel.app/demo) opens every
major activity directly. Production follows `main`.

## Implemented

| Area | Current behavior |
| --- | --- |
| Career | Seven playable ranks, Junior through VP; promotions, failed reviews, demotions, firing and terminal CEO ending |
| Office | Eight rank-specific rooms, four recurring coworkers, keyboard/click movement, collision, arrivals and saved plant watering |
| Dialogue | Three graded replies, immediate reactions and explanations, independent deterministic scoring |
| Content | 32 phrase cards and 137 authored reply items; ordinary pools now contain 9–10 scenes per rank |
| Practice | Phrase-specific observations, cooldown and targeted future offers; optional live fictional scene generation |
| Minigames | Inbox Triage, branching Meeting Rescue and Priority Board |
| AI intern | Pip from rank 1, Ada at rank 4, Ren at rank 5; real source/work/report/exception tools, visible handoffs and tested instruction memory |
| Evolution | Paired live comparisons; save only a transfer gain with no loss elsewhere; ties/rejections and rollback remain visible |
| Persistence | Normal browser save/resume, guarded v1–v7 migration to v8, stale-tab protection and explicit invalid-save recovery |
| Access | Keyboard controls, readable text, reduced motion, responsive screens; no sound or timed questions |
| Demos | Twelve direct feature routes and eight rank previews; temporary state protects the normal career |
| Hosting | Public Vercel deployment, linked GitHub main, Groq Free configuration, shared Upstash limits, signed guests and BotID |

The intern's planning form was deliberately replaced with automatic staffing and
direct Teach/File actions after user feedback. VP retains an explicit workstream
choice. This is the current approved interaction, rather than unfinished setup UI.

## Verification and limits

The public release completed a real AI assignment, an accepted lesson comparison,
habit retention and one scored handoff. See
[public intern verification](verification/PUBLIC_INTERN_RELEASE.md). Broader checks
cover all ranks, career recovery, save migration, desktop/mobile controls and
provider failures. The presentation/content update has its own
[verification record](verification/PRESENTATION_UPDATE.md). The subsequent
[full-project playthrough](verification/PROJECT_PLAYTHROUGH.md) passed 318 browser
tests, including all 822 authored reply branches and fresh desktop/mobile careers
to CEO. It also fixed unnecessary repetition of recently successful phrases.

One accepted comparison is evidence about those cases. It does not establish
broad agent improvement or educational effectiveness. Current scenes are authored
and checked structurally, but have not had independent content or playtest review.

## Still outside the delivered scope

- A fifth recurring office coworker and larger narrative arcs.
- A player-facing confusing-scene report/exclusion control.
- Audio and sound settings; the game is intentionally silent today.
- The original proposal's full per-band question and review volume. The deck now
  reaches its 32-card target, but that isn't a claim that every content target is met.
- Independent playtests, screen-reader/physical-device review, competition-rubric
  confirmation and a project license selected by the owner.
- Cloud saves, save export/import, multiplayer and free-text dialogue.

## Historical records

The [original implementation log](history/IMPLEMENTATION_STATUS_2026-11-29.md)
records earlier slices and their checks. Statements there about no AI, only two
playable ranks, or unpublished work describe those older builds. The PRD and
workstream documents remain useful design history, not the current feature list.

# Remaining authored career chapters

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 29, 2026. Approved offices, Engineer chapter and watering fixes were merged and pushed to main at `8a549a53fb619ff7953cc11e578ef3f3694a1130` after explicit user approval. This next implementation is on `codex/remaining-career-levels`; it is a separate reviewable change. No new main publication is implied.

## Result and scope

Senior Engineer, Team Lead, Manager, Director and Vice President are playable authored chapters, followed by a terminal CEO ending in the approved glass suite. Explicit promotion continuation remains between chapters. There are 85 new authored reply items: 30 ordinary scenes, 15 Inbox messages, 20 review questions, five Meeting Rescue openings and their 15 follow-ups. Seven new phrase cards extend the unchanged twelve-card catalog to nineteen. All four established cast members are reused with their approved sprites; no new executive portrait or fifth NPC is claimed.

This completes the authored rank progression, not the live AI phase or every content-volume target in the historical M2 proposal. Adaptive phrase practice, unique AI-generated encounters and evaluated self-improvement remain the next planned work in `art-direction/AI_EVOLUTION_IDEAS.md`. The game makes no provider requests and needs no key. Authored scenes still need independent team review for ambiguity, humor and pacing; passing structure tests is not proof of fairness or educational benefit.

## Rules

`src/content/ranks.ts` is the authoritative rank table, matching the proposed game design:

| Rank | Outcomes | Readiness | Review |
| --- | --- | --- | --- |
| Junior | 3 | 4 / 6 | 3 / 4 across 2 questions |
| Engineer | 4 | 6 / 8 | 3 / 4 across 2 questions |
| Senior | 4 | 7 / 8 | 4 / 4 across 2 questions |
| Team Lead | 5 | 8 / 10 | 4 / 4 across 2 questions |
| Manager | 5 | 9 / 10 | 5 / 6 across 3 questions |
| Director | 6 | 10 / 12 | 5 / 6 across 3 questions |
| VP | 7 | 13 / 14 | 6 / 6 across 3 questions |
| CEO | Terminal | None | None |

One mini-game replaces outcome two. Ranks 1–2 use Inbox; later ranks alternate Meeting Rescue on odd attempts and Inbox on even attempts. Attempt numbers reset to one on new promotion/demotion; same-rank retries increment and preserve warnings. Two warnings demote exactly one rank, or fire at Junior. Failed reviews add one warning for the packet, not one per wrong reply. Promotion/demotion reset local readiness/outcomes/warnings while retaining phrasebook, heuristic skill estimates, historical counters, plant and position. Warning consequences resolve before review eligibility.

Meeting Rescue is two decisions, not a cosmetic pair of questions. The opening grade chooses one of three authored follow-ups, which quotes the exact first reply and acknowledges its consequence. Every branch is finishable. Two item grades sum to 0–4; 0–1 yields career grade 0, 2–3 yields 1, and 4 yields 2. Only the completed packet updates readiness/outcome/warnings. Items still update skill estimates and historical reply counters. A poor opening followed by a successful repair earns an Awkward packet without a warning.

## Behavior contract

| Surface | User action | State and visible result | Persistence / failure |
| --- | --- | --- | --- |
| Promotion recap | Begin named chapter | `enter-chapter` opens the earned rank with cleared pending result; legacy `enter-engineer` remains valid only for rank 2 | Reload retains earned title; duplicate/stale action is rejected |
| Office | Choose a coworker card | Existing authored offer and actor-presence gates start one scene | Existing collision, arrival, pause and keyboard contracts remain |
| Meeting Rescue | Opening then consequence | Three distinct follow-ups; current one quotes selected reply; one final activity result | Pending branch and choice IDs persist; foreign/wrong-branch restored IDs are invalid |
| Review | Answer Q questions | Rank-specific Q/R, no readiness awarded, one failed-review warning | Safe idle scheduler and rank/attempt deduplication preserved |
| Second warning | Acknowledge feedback | Old room remains during feedback, then destination room follows the one-rank demotion | Correct room/title restore; no score replay |
| CEO ending | Collect final promotion | Glass suite, ending/cast callback, recap and phrasebook/new-career actions | No further chapter or review; terminal play actions rejected |

## Save compatibility

Same storage key; new envelope 5 and catalog `career-3`. Frozen `catalog-v4.ts`, `contracts/engineer-v4.ts` and `persistence/engineer-v4.ts` validate the published Engineer shapes and relationships before migration. Existing v1–v3 migrations remain chained through frozen contracts; v4 migration preserves pending replies, outcomes, learning, plant, position and settings. An acknowledged old promotion becomes a rank-local first attempt and clears its obsolete review schedule. Migration reads never write or delete the source. Unsupported/corrupt saves retain the existing recovery UI.

The v4 fixture was generated by executing the unmodified source archived from main `8a549a5`, not by reshaping a new-career object. It contains all pending/feedback states along the winning Junior-to-Senior path. Test code also tampers future IDs and meeting branches to verify rejection. No user browser career was replaced for these checks.

## Verification ledger

- `npm run check`: format, lint, TypeScript, 53 unit tests and production build passed before browser QA.
- `ui_static_check.py` across the game UI directory: four files scanned, zero errors/warnings; heuristic only.
- Final `npm run test:e2e`: all 50 desktop/mobile Chromium checks passed (4.9 minutes) after the integrated copy and speaker fixes. Fresh Junior → Engineer → Senior and published-v4 Senior → CEO flows cover the entire authored ladder; the reducer suite also runs a fresh Junior → CEO path.
- New browser captures are under `images/later-career/`; earlier approved office/Engineer evidence is preserved in its historical directories.
- Native device hardware, screen-reader certification, public deployment, team content review and measured learning outcomes are not claimed.

## Player-facing copy pass

Applied the user-invoked humanize skill across the current dialogue, choices, reactions, explanations, phrasebook, promotion/ending copy, controls, hints, save/recovery notices, accessible room description and page metadata. Kept the approved idiom wording, cast names, existing jokes and clear labels where they already worked. Rephrased formal feedback and repetitive reaction lines; gave later promotions distinct copy. New review distractors have more plausible wording, and strongest replies are not consistently the longest. Phrase-tagged ordinary/inbox/review scenes now make the relevant language visible rather than merely assigning an invisible tag. Two credit scenes remain plain-language audience questions without a forced idiom tag.

Historical Junior/Engineer content stays intact for migration. Current-only explanation edits live in `src/content/feedback-copy.ts`; reply text, clues, IDs and grading in those published pools remain unchanged, covered by a regression check. Later-copy edits preserve scene constraints and scoring. `scripts/export-game-copy.mjs` exports the full current catalog, phrasebook, cast and UI wording to `outputs/game-copy.md`; `outputs/later-career-copy.md` provides the new scene subset. These are editorial review copies, not independent human grading evidence.

The rendered QA pass caught and fixed Dev's missing physical presence at Meeting Rescue and a missing space in demotion feedback. The meeting now waits for Dev using the normal arrival gate. A final production browser run verifies the integrated text and these fixes at desktop/mobile sizes, including VP readable text and reduced motion.

Final rendered inspection: Senior Meeting Rescue (normal and repaired branch), VP on mobile with readable text/reduced motion, and CEO ending on desktop/mobile. No clipping or horizontal overflow was observed in these captures. Actor, save/recovery and keyboard/modal regression flows passed. No known in-scope implementation defect remains; independent human content review and playtest balance remain open. The detached preview returned HTTP 200 at `/play`.

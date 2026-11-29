# Feature list and release scope

The [PRD](PRD.md) defines requirements. This is the pick-up list for planning and review. All runtime features are unbuilt at the inspected baseline. “M1” is the first promotion; “M2” completes the career; “M3” verifies and finishes it.

| Feature | Release | Owner | Dependencies | Done when |
| --- | --- | --- | --- | --- |
| Typed contracts and shared fixtures | M0 | W01 with W02/W05/W06 | None | Consumers use the same validated shapes. |
| Browser app and server provider boundary | M0–M1 | W01 | Contracts | Clean boot; key stays server-side; no-key authored mode works. |
| Career reducer and rank rules | M0–M2 | W02 | Contracts | Every promotion/demotion/firing boundary passes fixtures. |
| Office encounter cards | M1 | W04 | W02/W06 offers | Player chooses among legal coworkers/topics. |
| Three-choice dialogue and reactions | M1 | W03 | W02/W05 | Stable IDs, one result, useful feedback. |
| Inbox Triage mini-game | M1 | W07 | W02/W03/W05 | Three items, one aggregate outcome, reload safe. |
| Adaptive live director | M1–M3 | W06 | W01/W05 | New valid scenes respond to history; failures are explicit. |
| Local save and recovery | M1 | W08 | W02/contracts | Exact scene/result restore; invalid saves handled. |
| First room, portraits, UI skin | M1 | W09/W04 | Art manifest | Cohesive scene with readable text and licensed assets. |
| Promotion review and elevator | M1–M2 | W02/W04/W05 | Review catalog | Correct review gate and a clear upward transition. |
| Five recurring coworker arcs | M2 | W05 | Content contracts | Current clues and reachable callbacks for all five. |
| Full eight-rank content ladder | M2 | W05/W02 | Band catalog | Successful route reaches CEO; rank 7 is materially harder. |
| Meeting Rescue mini-game | M2 | W07 | W05 branch data | Two connected choices, one outcome, all branches tested. |
| Phrasebook | M1–M2 | W08 | Phrase catalog and events | Discovered meaning, fit/misuse examples and history visible. |
| Warning, demotion and firing scenes | M1–M2 | W04/W09 | W02 results | Clear consequences and a funny recovery action. |
| CEO ending and recap | M2 | W04/W08/W09 | W02 totals | Ending once; truthful whole-career counts. |
| Audio and accessibility settings | M1–M3 | W09/W03/W08 | UI and save | Full keyboard/mute/motion/readability checks pass. |
| Confusing-scene report | M1–M2 | W03/W06/W08 | Feedback/memory | Current run excludes reported variant; grade unchanged. |
| Director notes | M1–M3 | W06/W04 | Traces | Inspect adaptation without revealing future answers. |
| Content validator and coverage checks | M0–M3 | W05/W10 | Catalog | Bad references, ambiguous/unreviewed content and missing pool coverage block release. |
| Clean-clone release and demo | M3 | W10/W01 | Integrated M2 | Reproducible local play and rehearsed honest fallback. |

## Next, after the competition release

| Candidate | Why it might help | Gate before scheduling |
| --- | --- | --- |
| Public hosted build | Easier sharing | Shared durable budget/rate store, host plan review, access controls, updated cost estimate. |
| Additional narrative arcs | Replay value | Existing five arcs get good playtest feedback. |
| Save export/import | Protect progress and move devices | Versioned validated file format, size limits and migration tests. |
| More mini-game packets | Variety without new mechanics | Current packet repetition is a measured playtest complaint. |
| More room/portrait variants | Stronger sense of advancement | Existing assets are complete and readable. |

## Optional experiments

Free-text replies need a separate fairness/evaluation design. Avatar editing needs a defined asset budget. Multiplayer, combat, real-time office simulation, voice generation, complex pathfinding and a fully procedural map don't belong in the initial release. Add one only when the team deliberately trades away other scope.

## Design work to claim

The asset and screen checklist is in [Design Brief](DESIGN_BRIEF.md). W09 owns the visual system; W03, W04, W07 and W08 implement their respective screens against it. The art owner shouldn't become the sole person building every UI component.

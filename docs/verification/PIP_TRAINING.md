# AI intern and crew demo verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

## Delivered behavior

Pip uses the approved antenna bot, Ada the little terminal, and Ren the capsule. The inline SVG geometry uses the approved 32px grid. CSS animations follow task state rather than decorative, continuous working loops.

While a live request is pending, Pip shows a thinking pose and the team waits for the plan. The server returns a completed validated program, so the interface does not invent live tool progress. Watch job replay shows that recorded program, credits job actions to their assigned owners, and reserves global planning and submission for Pip. Pausing freezes the robots; manual stepping advances one recorded action. Replay is read-only and never calls AI, awards points, or changes the saved report. Missed checks show a review pose rather than a celebration. Training produces Pip's upgrade reaction and applies to the next task.

Sample training currency is confined to the isolated intern, team, and portfolio demos. All five skills still start at zero. A visible notice labels the three sample tokens; real careers continue to earn one token per fully correct office reply. Guided jobs work without provider credentials and never award training tokens. Reloading a demo resets it and leaves the saved career untouched.

## Presenting the feature

1. Open `/demo/intern` for Pip, `/demo/team` for the full crew, or `/demo/portfolio` for the VP priority choice.
2. Choose Try a guided example, the primary action on demo routes, for a deterministic presentation without credentials or quota. Send Pip to work remains available for a live job when the existing free allowance permits.
3. Review the original check count and missed skills. Watch job replay to see each assigned agent's recorded actions. Pause or step through the log as needed.
4. Spend the sample tokens on Research twice and Efficiency once. The old result remains unchanged.
5. Finish the reviewed job, return to the office, and answer the inbox questions. Fully correct replies award additional tokens through normal gameplay.
6. Visit Pip for the next job. Research level 2 can check every source; Efficiency level 1 adds prerequisite planning. The new result records the training used.
7. Reload the demo to reset the temporary example. Opening or reloading a demo does not call AI.

## Compatibility repair

The shared local AI budget ledger contained valid historical reservation metadata with cached payloads from a newer game schema. Reading every payload as this branch's result schema blocked all new reservations. The reader now preserves cached object payloads unchanged and validates one only when that exact request is reused. Unreadable cached results are denied; every historical entry still counts against transaction and rolling-day limits. New result writes remain schema-validated. Corrupt ledger metadata still fails closed. No quota, reservation, spend cap, or provider configuration was increased or reset.

## Checks

- `npm run check`: formatting, lint, route types, TypeScript, 146 unit tests, and production build.
- Full browser suite: 102/104 passed initially. Both failures were the new higher-rank replay fixture supplying an extra reply after a two-question meeting. The fixture was corrected without changing game rules.
- Final focused browser run: all 30 intern/demo tests passed across desktop and mobile, including both corrected failures. All 104 distinct browser cases therefore have passing coverage across the full run and focused rerun.
- The final source passed the complete formatting, lint, types, 146-unit-test and production-build gate before the focused run. Unrelated career cases were not repeated after the final small intern copy and spacing changes.
- Captures: `docs/verification/images/pip-crew/desktop.png` and `mobile.png` show the integrated, explicitly scripted crew example.
- Browser visual and interaction checks include the actual local production build, 390px mobile layout, recorded owner-specific animations, training, error recovery, and reduced motion.
- Live testing uses the existing Groq Free configuration and existing ledger. Paid calls and provider fallback remain disabled.

Local implementation on `codex/pip-workflow-game`; deployment is separate.

## Observed live journey

Two actual Groq Free requests completed through the local production browser UI. The first untrained assignment returned 10/17 checks with 0/2 checked sources. The presenter spent the three sample tokens on Research level 2 and Efficiency level 1, finished the reviewed job, then answered all three inbox questions correctly and saw one token awarded for each reply. A new live assignment returned 15/17 checks with 2/2 sources checked and 6/6 Efficiency checks. Delivery and Communication still needed work, and Pip retained its review pose. The first report remained unchanged.

These were two different assignments in the fictional game, not a controlled claim about general model improvement. No paid calls, fallback provider, quota reset, or cap increase was used. Cached reservations from other app versions were retained.

## Release integration

Before publication, merged the latest main (`4f205da`) into the robot crew branch. The merge preserves adaptive-question generation, the v9 save reader and older save migrations, dynamic phrasebook size, and the experienced Manager demo with its recorded live notebook and undo action. Legacy instruction history remains inspectable beside the token-funded attributes.

The integrated release passed `npm run check` with 161 unit tests and the production build. All 34 desktop/mobile intern, demo, experienced-crew and adaptive-question browser tests passed. These checks ran with AI disabled or request fixtures; the earlier two actual local Groq Free runs are documented separately above. Production uses the existing server-side configuration and shared quota namespace.

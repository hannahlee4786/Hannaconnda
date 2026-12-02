# Rank-specific office backgrounds

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

Approved for main publication by the user, November 29, 2026. Engineer chapter was committed and pushed as `9d1659c1200f8fe85a3173c058c52c82cd4af2d0` before this work began. The background series and E-watering fixes are a separate local change.

## Requested direction

Keep the original game's pixel aesthetic while giving each promotion a visibly nicer office. Later user direction adds progressively modern equipment, more windows, higher/better views, and a mostly-glass fancy CEO suite. Preserve cozy details: paintings, cushions, blinds, wall accents, lamps, phones and chairs. The CEO entry must lead to an enclosed interior, not into the exterior skyline.

## Implemented contract

Eight authored background identities are mapped in `src/content/offices.ts`. Junior keeps the unchanged approved master. Engineer, Senior, Team Lead, Manager, Director, VP and CEO have sibling images using the same camera, thick stepped outlines, quiet olive floor and warm wood/cream/dusty-blue materials. Upper ranks progressively replace wall with glazing and older machines with thin screens/laptops. The plant, entry and useful furniture footprints remain the shared spatial anchors.

Only Junior and Engineer have playable chapters; Senior is the current ending. Ranks 4–8 are art prepared for later chapters, with no unsupported gameplay unlocked. Background is derived from rank, without a new save field. A completed promotion/demotion feedback line stays in the old office until acknowledged; the room then follows the settled rank. Reload and demotion cannot keep a higher-rank office by accident.

## Reported plant bug and repair

The live preview briefly referenced the new Engineer asset before its file was copied, producing the blank room in the user's screenshot. The file is now installed. CSS draws the unchanged approved room behind the selected background, so loading or a failed request cannot expose an empty room. Asset-existence tests and an intentional failed-request browser check cover this failure.

The watering interaction also had a one-second React timeout despite a 2.6-second CSS sprite sequence. Its duration now matches the full cycle, preserving lift/pour/lower. A browser check verifies the player is still watering after 1.5 seconds, then returns to idle, persists watering and adds no career score. Manual visible E verification used a separate localhost test career; the user's live 127.0.0.1 save was left intact.

## Evidence

- `images/offices/reported-blank-background.png`: supplied bug screenshot, when available from the temporary attachment path.
- `images/offices/engineer-watering-desktop.png` and `engineer-watering-mobile.png`: actual rank-2 room and full-duration watering.
- `images/offices/background-fallback-desktop.png` and `background-fallback-mobile.png`: real browser rendering with selected-image request intentionally aborted; original furnished office remains visible.
- `docs/art-direction/office-progression-contact-sheet.png`: all eight selected backgrounds for art review, not gameplay-completion proof.
- `docs/art-direction/office-generation-prompts.json`: built-in generation prompts, sources, initial candidates and permitted changes.
- `docs/art-direction/OFFICE_PROGRESSION.md`: direction and behavior contract.

## Verification ledger

`npm run check` passed formatting, lint, TypeScript, 44 unit tests and production build. `npm run test:e2e` passed all 44 checks across desktop and mobile (2.2 minutes). Rendered Engineer watering and Senior milestone screenshots and the eight-office contact sheet were visually inspected. CEO door/phone, VP decanter/backing and Director table repairs use localized compositing; see the zero-outside-region preservation ledger. Future-rank art repairs receive decoding/preservation checks; no future-rank gameplay is claimed. No new gameplay, live provider, deployment or future-rank playtesting is claimed. The original Junior room and cast masters remain unchanged. A concurrent watering-hand atlas/export update in this checkout belongs to another workstream and is preserved; background work does not overwrite it.

## Bookshelf/window occlusion audit

Inspected the shelf interiors across all eight rank backgrounds at enlarged scale. The VP had exposed skyline and a residual gray window mullion in the upper-right shelf compartment. The other seven shelves have opaque backing without a visible window bar passing through their interiors. Repair is localized to the VP shelf backing; Junior remains unchanged. An audit contact sheet is recorded with the review images.

Final VP backing repair was inspected enlarged and in the full room; both the sky patches and mullion are occluded. A repeated office asset/unit check passed after the final pixel repair, with no code changes following the full 44-browser run.

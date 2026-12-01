# Art and type credits

## Office and characters

The first chapter uses original, AI-assisted pixel assets made with the built-in image-generation tool. The character sheet was approved during design review and is preserved unchanged as `public/art/office-cast-approved.png`. The final office is `public/art/office-room-refined.png`, a refinement of the previous illustrated room preferred during review. The final floor-only revision retains the simpler furniture and wall detail while lowering carpet contrast and removing repeated flecks. A separate five-row action atlas adds walking, speaking and reaction poses; the approved idle master remains unchanged. Earlier rejected backgrounds and the simplified vector reconstruction aren't shipped.

The fictional cast was developed from supplied pixel-art style references. The supplied reference characters and their identities are not included as game assets. Source asset hashes, sizes and provenance are recorded in `public/art/provenance.json`. The approved master is preserved unchanged. A later requested character-only pixel pass produced separate simplified sheets. The runtime uses nearest-neighbor, 16-color exports: `office-cast-idle-game.png` (150×50) and `office-cast-actions-game.png` (160×250, with 40×50 action cells). Generated masters remain alongside the derivatives, and `npm run assets:sprites` reproduces the native exports. The office and interface were left unchanged during this sprite-only pass.

AI assistance describes the production process, not an assertion that the art was drawn entirely by a human. The repository owner still needs to select the project's distribution license and confirm competition disclosure requirements.

## Pixelify Sans

Copyright 2021 The Pixelify Sans Project Authors. Licensed under the SIL Open Font License 1.1. The full license is bundled in `public/fonts/OFL-PixelifySans.txt`.

Source: [Google Fonts repository](https://github.com/google/fonts/tree/8b0a1d0f5983c89bc2b93f1b5fb55f9e252744b5/ofl/pixelifysans). Local font file: `public/fonts/PixelifySans.ttf`. The game uses the bundled pixel font for its interface. The app doesn't request remote fonts or artwork at runtime.

## Walkable office extension

`jules-directions-master.png` and `coworker-directions-master.png` are separate AI-assisted directional extensions generated from the unchanged approved cast. Jules has four directions with idle and two stride frames. The coworker atlas adds front, back and side poses so the active speaker can face the player. The original action sheet supplies speaking/reaction gestures. `scripts/export-world-sprites.mjs` aligns foot anchors and exports native 40×50 cells with nearest-neighbor sampling, at most 16 colors and binary alpha. The exporter also normalizes the generated Dev profile order. Source and runtime hashes are in `public/art/provenance.json`. The room master remains unchanged.

The walkable-office follow-up adds separate `dev-walk-master.png`, `robin-walk-master.png`, `mara-walk-master.png` and `jo-walk-master.png` sheets. Their full-body poses animate arms opposite legs, with a neutral passing pose between strides. `coworker-walk-game.png` is the 160×600 runtime export (four directions, three poses per character), using the same 40×50 foot anchors. The original action sheet remains responsible for conversation gestures. The exporter corrects reversed Dev profiles in the generated source. All four masters and the combined runtime atlas are recorded in provenance.

`jules-watering-master.png` is a separate AI-assisted three-pose extension of approved Jules, facing the shelf plant and lifting, pouring from and lowering a small watering can. The 192×80 runtime sheet uses 64×80 cells to include the raised arms and can. Its exporter preserves body scale and foot anchor independently of the prop's height. The source master stays intact, with hashes in provenance.

The watering preparation pose received a separate hand-anatomy correction in `jules-watering-master-v2.png`: one hand grips the handle and the free arm rests at the hip. Both original pouring poses are retained unchanged. The exporter keeps their native pixels and palette through `jules-watering-game-v1.png`; the published original master remains preserved.

A further localized grip correction in `jules-watering-master-v3.png` replaces the splayed holding fingers with a compact closed hand around the handle and a neutral wrist. Generated with the built-in image tool, then composited only into the raised-arm and can region. The remaining character and pouring poses are preserved.

## Promotion office series

Seven original AI-assisted sibling backgrounds in `public/art/offices/` progressively improve furnishings, technology, windows and skyline views while retaining the approved Junior room style. Junior remains unchanged. All eight rank settings are reachable in the current game: seven working ranks and the CEO ending. The CEO interior entry and telephone and VP decanter use localized generated edits with deterministic compositing. Accepted bases and generated detail candidates are preserved in `offices/masters/`. Prompts, hashes and a zero-outside-region pixel preservation ledger document the process. See `docs/art-direction/OFFICE_PROGRESSION.md`.

Further localized office repairs correct the Director sofa-side cabinet and add closed walnut backing behind the VP bookshelves. Generated edit candidates and accepted prior bases are retained; deterministic compositing and the regional preservation ledger document the changes.

## AI robot crew

Pip (antenna bot), Ada (little terminal), and Ren (capsule) are original grid-drawn 32×32 vector characters, approved together in the design preview. `src/ui/first-promotion/agent-bot.tsx` preserves those shapes and the office palette. State-driven CSS animates their eyes, arms, screen, keys, and feet. No external character asset is used. The approved office cast and backgrounds remain unchanged.

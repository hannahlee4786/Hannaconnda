# Art and type credits

## Office and characters

The first chapter uses original, AI-assisted pixel assets made with the built-in image-generation tool. The character sheet was approved during design review and is preserved unchanged as `public/art/office-cast-approved.png`. The final office is `public/art/office-room-refined.png`, a refinement of the previous illustrated room preferred during review. The final floor-only revision retains the simpler furniture and wall detail while lowering carpet contrast and removing repeated flecks. A separate five-row action atlas adds walking, speaking and reaction poses; the approved idle master remains unchanged. Earlier rejected backgrounds and the simplified vector reconstruction aren't shipped.

The fictional cast was developed from supplied pixel-art style references. The supplied reference characters and their identities are not included as game assets. Source asset hashes, sizes and provenance are recorded in `public/art/provenance.json`. The approved master is preserved unchanged. A later requested character-only pixel pass produced separate simplified sheets. The runtime uses nearest-neighbor, 16-color exports: `office-cast-idle-game.png` (150×50) and `office-cast-actions-game.png` (160×250, with 40×50 action cells). Generated masters remain alongside the derivatives, and `npm run assets:sprites` reproduces the native exports. The office and interface were left unchanged during this sprite-only pass.

AI assistance describes the production process, not an assertion that the art was drawn entirely by a human. The repository owner still needs to select the project's distribution license and confirm competition disclosure requirements.

## Pixelify Sans

Copyright 2021 The Pixelify Sans Project Authors. Licensed under the SIL Open Font License 1.1. The full license is bundled in `public/fonts/OFL-PixelifySans.txt`.

Source: [Google Fonts repository](https://github.com/google/fonts/tree/8b0a1d0f5983c89bc2b93f1b5fb55f9e252744b5/ofl/pixelifysans). Local font file: `public/fonts/PixelifySans.ttf`. The game uses the bundled pixel font for its interface. The app doesn't request remote fonts or artwork at runtime.

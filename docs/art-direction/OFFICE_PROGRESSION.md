# Office progression: Better Title, Better Desk

User direction (November 29, 2026): offices should look different and get nicer with promotions while retaining the same aesthetic and belonging to one game. Engineer chapter publication: `9d1659c1200f8fe85a3173c058c52c82cd4af2d0` on `feat/first-promotion-slice`. New art work is separate from that published feature.

## Series contract

Additional user direction: modernize equipment and increase glazing/view quality progressively. The CEO office should be mostly glass and fancy.

The approved Junior room (`office-room-refined.png`, SHA-256 `3cc55b972c413437a084d0547e23e0861716ee9f73af08355c5d83040534a71f`) is the anchor and remains unchanged. It supplies the composition, eye-level cutaway camera, chunky dark stepped outlines, cream/olive/warm-wood/dusty-blue palette, flat two-to-three tone materials, quiet flooring and soft upper-left daylight. Existing cast supplies sprite scale. No external reference is needed to replace this game-specific evidence.

New sibling images may change the room's furnishing, wall treatment, window design/view and material quality. Retain its 16:9 boundary, rear-right door, bottom-center entrance, traversable lower floor, plant shelf and plant position, upper-right work-surface footprint and lower-left work-surface footprint. These functional anchors keep feet, collision, NPC routes and the existing watering animation honest. Nicer means more considered furniture, better equipment, light, privacy and personal space; it doesn't mean glossy photorealism, a neon palette or decorative clutter.

All eight ranks get distinct art identities. Only Junior and Engineer are playable; Senior Engineer is the current ending. Art for ranks 4–8 is prepared for future chapters and doesn't unlock those chapters.

| Rank | Room identity | Visible step up |
| --- | --- | --- |
| 1 Junior Engineer | Shared starter floor (approved original) | Two old desktops, basic furniture, shared copier |
| 2 Engineer | A desk worth keeping | Better work desk/chair, two modest screens, organized references and wider daylight |
| 3 Senior Engineer | The quiet project room | Warm walnut surfaces, matching bookcase, broad window, small collaboration table |
| 4 Team Lead | The team studio | Planning board, coordinated team furniture, generous glazing and useful meeting corner |
| 5 Manager | A door that closes | Private-office feel, upholstered visitor seating, framed prints and rich wood storage |
| 6 Director | The corner office | Two-wall skyline, long low credenza, restrained brass details and better furniture |
| 7 Vice President | The executive floor | Broad city panorama, substantial desk, carefully chosen art and lounge corner |
| 8 CEO | The top-floor suite | Mostly floor-to-ceiling glass, sweeping penthouse skyline, contemporary equipment, finest matching furniture and ample quiet space |

## Behavior contract

Derive background selection from career rank, with no new saved field or scoring side effect. Reload and demotion select the correct room automatically. Preserve Junior fallback for reception/unknown rank. Keep all current world coordinates, props, collision and movement controls. Review rank changes apply after feedback is acknowledged, preventing a room swap in the middle of a spoken line.

## Production and QA

Use built-in image generation with the approved room as the series reference, save each as a new sibling master, and preserve generation prompts/provenance. Inspect raw image, native runtime export and exact game placement. Check room edges, plant-can contact, NPC feet, solid furniture alignment, mobile crop and quiet floor. Do not accept fake generated characters, lettering, enlarged pixel scale, carpet noise, warped furniture or a different camera. Existing typography/UI and cast are outside this art change.

## Final detail corrections

The CEO suite keeps its mostly-glass panorama, cream sofa, teal cushions, mushroom lamp and walnut desk. Its narrow right wall now contains a solid walnut interior door with a frosted privacy panel and a small landscape painting; there is no skyline through the doorway. A refined desk phone sits beside the pen holder. The VP retains a discreet amber decanter, tumbler and tray on the credenza. These generated edits were composited into explicit rectangles only, with zero changed pixels outside those regions; the script, prior bases, generated candidates and preservation ledger are retained.

The Director sofa-side lamp table was repaired into a compact closed walnut side cabinet with a connected top, readable door and grounded feet. Only the lower table region changes; the original sofa and lamp remain intact.

The VP bookcase now has opaque dark walnut backing in both open shelf compartments. Exposed skyline pixels inside the shelf gaps were replaced from a generated correction, preserving the outer cabinet, plant, books and surrounding room. Candidate/base and repair masks remain documented.

An all-rank bookshelf occlusion audit found a remaining VP window mullion inside the upper shelf. Local native compositing of adjacent generated backing removes its entire interior footprint. Other seven shelf interiors were inspected and required no such correction.

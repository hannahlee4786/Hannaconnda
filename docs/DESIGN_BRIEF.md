# Visual, interaction and audio brief

Corporate Ladder should look like a small office adventure somebody cared about drawing. The setting is beige corporate life slowly overwhelmed by the player's personality. Keep the game charming when it punishes a bad choice.

This is a production brief and asset checklist, not a rendered or approved design. W09 owns the visual system. Screen owners implement it. [Game Design](GAME_DESIGN.md) defines interactions and [PRD](PRD.md) defines accessibility and scope.

## 1. Direction

Use a late-1990s office adventure feel: chunky portraits, soft CRT-era colors, old desktop windows, paper memos, slightly crooked plants, and an elevator whose floor labels get increasingly self-important. Give the protagonist expressive reactions without making every screen visually frantic.

Start in a crowded shared workspace. Middle ranks get a meeting room and a larger desk. Executives get a boardroom with an absurdly tiny motivational poster on an enormous wall. Use three room compositions with palette/prop swaps across eight ranks. A desk plant and ID badge evolve across promotions as a small visual reward.

Reference intent: the compact workplace expression of [Every day the same dream](https://www.molleindustria.org/everydaythesamedream/everydaythesamedream.html) and the legible choice-focused framing of [80 Days](https://www.inklestudios.com/80days/). Make original art and layouts; these references don't grant reuse rights.

### Initial palette proposal

| Token | Color | Use |
| --- | --- | --- |
| `ink` | `#242238` | Main text, strong outlines. |
| `paper` | `#FFF5DD` | Dialogue and readable surfaces. |
| `wall` | `#D6C4A1` | Office base and scenery. |
| `desk` | `#8B5E4B` | Furniture. |
| `plum` | `#69517D` | Active controls and executive accents. |
| `mint` | `#A6CCAE` | Positive accent, paired with text/icon. |
| `coral` | `#DB7867` | Warning accent, paired with text/icon. |
| `blue` | `#7895B7` | Links and computer glass, with tested foreground. |

These are art colors, not pre-certified accessible text pairings. Use ink on paper for primary reading and test other text combinations. Selected choice uses an outline, marker and focus ring; don't rely on fill color alone.

## 2. Pixel rules

- Draw scenes on a 384×216 logical canvas. Export at native dimensions; scale scenery with nearest-neighbor rendering. Prefer integer scale factors on desktop, but prioritize fitting controls over pixel-perfect integer scale on small screens.
- Portrait masters are 64×64 transparent PNGs. Character scene sprites, when used, fit 32×48. Props fit a 16-pixel grid. Use one-pixel outlines consistently.
- Keep UI text outside the art. Pixel lettering can label a title or short decorative sign. Dialogue, choices, feedback and settings use a readable local/system font at 18 CSS pixels by default, with 1.45 line height. Readable mode can use a system sans-serif throughout.
- A short dialogue reveal is optional. One input completes the current reveal; a second deliberate input submits a focused choice. Revealing text must never accidentally choose a reply. Instant text is a first-class setting.
- No CRT scanline overlay over reading areas. No screen shake or flashing to punish mistakes. Reduced motion replaces elevator travel and portrait bobbing with a short fade or immediate state change.

## 3. Screen composition

Desktop play is one game stage, roughly 1100 CSS pixels maximum width. The office scene occupies the upper region, with the current rank and readiness in a compact header. Dialogue appears below as a paper-colored panel with portrait and speaker at the left, scene/cue to the right, then three full-width reply buttons. Feedback replaces choices in the same space so the screen doesn't jump.

The office isn't a dashboard of charts. Readiness is a short progress bar with “4 / 6 readiness” text. Warnings use two labeled paper slips, not an unexplained red health meter. A phrasebook button opens a drawer or dialog and returns focus to its trigger when closed.

At narrow widths, show portrait/speaker above scene text and stack every reply. The room can crop nonessential scenery; choices and cues must never crop. Every overlay has an accessible title, close action, focus handling and an Escape shortcut.

## 4. Screen/state checklist

| Deliverable | Owner | Minimum states to design |
| --- | --- | --- |
| Title and settings | W04/W09 | Fresh start, existing save, confirmed reset, muted/reduced-motion/readable settings. |
| Office | W04 | Two cards, one-card catalog shortage, review unlocked, generating, unavailable, save warning. |
| Conversation | W03 | Reading, focused choice, committed choice, feedback, confusing-scene reported. |
| Inbox Triage | W07 | Message 1/2/3, selected reply, aggregate result, restored partial session. |
| Meeting Rescue | W07 | Opening, three possible follow-up introductions, aggregate result. |
| Phrasebook | W08 | No discoveries, list/detail, fit/misuse examples, long phrase wrapping. |
| Career result | W04 | Promotion, same-rank retry, demotion, firing, CEO, new-career confirmation. |
| Director notes | W06/W04 | Empty, adapted plan, repair/rejection, authored mode; no future grade key. |
| Credits and recovery | W04/W10 | Asset credits, invalid save, unsupported version, storage unavailable. |

A screen is ready for integration when it has a desktop and narrow layout, long-text example, keyboard focus example, and failure/empty states where applicable. No need for a high-fidelity mockup of every phrase.

## 5. Asset inventory

| Asset | M1 quantity | Full release | File convention |
| --- | --- | --- | --- |
| Protagonist portrait | 1, neutral and embarrassed | 3 expressions | `public/art/portraits/jules_{expression}.png` |
| NPC portraits | Dev and Robin, neutral | Five NPCs, three expressions each | `{npcId}_{expression}.png` |
| Room backgrounds | Junior workspace | Three base rooms plus rank-specific props | `public/art/rooms/{roomId}.png` |
| Elevator transition | One door/floor panel | Same asset with eight text labels | `public/art/ui/elevator.png` |
| UI pieces | Dialogue frame, choice marker, warning slip, journal tab | Reuse with outcome accents | `public/art/ui/{assetId}.png` |
| Promotion/firing/CEO art | Promotion stamp and exit box | Three distinct outcome illustrations | `public/art/outcomes/{kind}.png` |
| Evolving props | Plant and badge, two stages | Four stages reused across ranks | `public/art/props/{assetId}_{stage}.png` |
| Mini-game chrome | Inbox window | Inbox + meeting agenda frame | `public/art/minigames/{kind}.png` |
| Sound effects | Focus, confirm, result, elevator | Up to eight short effects | `public/audio/{soundId}.ogg` |
| Music | Optional one quiet loop | At most two loops | `public/audio/office_{tier}.ogg` |

Design targets: total first-load art/audio under 5 MB, with music loaded after user interaction. Validate on the actual build rather than assuming the target is met. Audio starts off by default, never blocks play, and respects browser playback restrictions. Don't play a negative sound for each repeated focus movement. Every audio event has a visual/text equivalent.

## 6. Asset handoff contract

W09 creates a typed manifest listing stable asset ID, path, dimensions, source, creator, license and credit text. Put source artwork in an agreed `assets/source/` folder only if its size is reasonable; exports go in public. Provide a fallback color/shape for missing assets during development. W10 checks references and licensing before release. No API keys, personal photos or private team files belong in the repository.

Portrait crop, dimensions, palette tokens and manifest IDs freeze at M0. Change them with affected screen owners' review. Use original or properly licensed fonts, music and art; keep required attribution in `CREDITS.md` once assets exist. If the competition requires disclosure of AI assistance, add the factual asset/tool disclosure it asks for after confirming the rules.

## 7. Visual and interaction acceptance

W09 and each screen owner inspect rendered screens at desktop, 360px width and 200% browser zoom. W10 records keyboard, screen-reader, focus, contrast, reduced-motion and mute checks. Inspect real long dialogue and all three reply lengths. Use screenshots from the actual build for review. A palette sheet or generated mockup doesn't establish that the game renders correctly.

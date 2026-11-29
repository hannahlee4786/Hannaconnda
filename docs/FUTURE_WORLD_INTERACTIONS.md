# Next phase: an office you can inhabit

These are the next requested implementation directions, not implemented features. Keep the current first-promotion chapter working while building them. Read [implementation status](IMPLEMENTATION_STATUS.md) and [the current handoff](handoffs/FIRST_PROMOTION.md) before expanding the game.

## What exists now

Selecting a conversation starts a finite walking/gesture sequence. Replies trigger speaking and reaction frames. Each NPC has a separate atlas row and gesture timing; reduced motion disables animation. This is presentation attached to the current choice flow. It isn't free movement, pathfinding, collision or a room interaction system.

## What should come next

Let the player move Jules around the office, approach a coworker and start the next eligible conversation. NPCs should sometimes initiate or cue the next scenario through a visible prompt, arrival or short interaction. Small optional actions should make the office enjoyable between conversations: add a post-it to the board, water the desk plant, inspect something on a desk, or notice a small change after promotion.

These interactions should support the office's characters and pacing. Don't turn them into chores required to refill a progress meter. The user has now requested a new chat to start this bounded office exploration feature. It should extend the first chapter without becoming a full office simulation.

## First world slice to propose and build

1. Add a `WorldState` alongside career state, with room ID, player position, facing, interaction focus and a small set of stable prop/NPC flags. Give it a versioned save migration; don't write unvalidated coordinates into the existing save.
2. Choose a movement model with the team before implementation. A bounded 2D room with keyboard movement and a click/tap alternative is a reasonable starting proposal. Keep accessible interaction lists for people who can't use spatial controls. Verify doorways, desk collisions and reachable interaction zones before adding more rooms.
3. Add one real NPC trigger: approaching Dev exposes a clearly labeled interaction. Activating it opens an eligible scenario through the existing reducer entry point. Returning from feedback restores the room position. Repeated activation cannot submit or start the same encounter twice.
4. Add one optional prop, such as the plant. The interaction changes its visible state, gives a short characterful response, saves, and survives reload. It doesn't award career points unless the team explicitly changes the game rules.
5. Add a post-it board with a few authored note choices first. That provides a small personal touch without introducing free-text moderation or sending player-written notes to a model. Later free text needs its own limits, storage and privacy decision.
6. Let one NPC interaction cue a later scenario using a reviewed, visible story flag. The director or scheduler can propose a legal scene; the career engine still owns progression. The current scene must contain all information needed to choose fairly, even if an optional earlier prop was skipped.

## Contracts worth keeping

Use stable entity IDs, for example `npc:dev`, `prop:noticeboard`, and `prop:desk_plant`. Propose an `INTERACT_ENTITY` operation that resolves to an eligible scenario, a prop-state change or a short authored response. Keep it separate from `SUBMIT_REPLY`; clicking a person isn't a graded dialogue choice.

Persist gameplay state; keep temporary animation frames, interpolation and timers out of saves. A saved interaction can't replay its career reward after reload. Pause movement under menus/dialogue and give input focus back deliberately when they close. Support reduced motion and sound-independent cues. Don't make optional office actions a hidden prerequisite for a promotion review.

## Ownership and integration

The office/UI owner should lead the world controller with the core/save owners. The content owner supplies triggers, prop copy and cues. The art owner supplies facing/walk cycles and prop states. The director owner consumes explicit eligibility and story flags rather than inventing room physics.

The current four-cell action rows are a small animation foundation, not a full eight-direction walk set. Before free roaming, agree the camera, facing directions, movement scale and collision grid. Add only the directions the chosen room needs. Preserve the current cast's identity, pixel scale and palette.

## Done for that future slice

A fresh player can move to Dev, start one eligible scenario, return to the same office, water the plant once, see the saved change after reload, and interact with the note board. Keyboard and click/tap paths work. Duplicate triggers and interrupted dialogue don't duplicate scoring. The existing first-promotion tests still pass. Add more props, NPC schedules and rooms only after this loop feels good in a playtest.


## Latest playtest requirements

The current fixed-position conversation view does not meet the desired play experience. Add actual player-controlled movement, facing changes and interaction animations. Mix player-initiated NPC conversations with a small scheduler that initiates major scenes at legal progression points. Existing gestures do not count as free-roaming support. Also address the reported ending-recap zero clipping, remaining background/character style mismatch and smooth oval shadows. See [the next implementation handoff](handoffs/NEXT_WORLD_IMPLEMENTATION.md) for the scoped build and screenshot evidence.

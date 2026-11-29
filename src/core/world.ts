import { QUESTION_BY_ID } from "../content/catalog.ts";
import { z } from "zod";
import type { GameState } from "../contracts/first-promotion.ts";
import { offers, nextKind } from "./career.ts";

export const FacingSchema = z.enum(["up", "down", "left", "right"]);
export type Facing = z.infer<typeof FacingSchema>;
export type Point = { x: number; y: number };
export const INITIAL_WORLD = {
  room: "engineering" as const,
  x: 144,
  y: 152,
  facing: "down" as Facing,
  watered: false,
  review: "waiting" as "waiting" | "queued" | "delivered",
  reviewRank: 1 as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  reviewAttempt: 1,
  cast: [] as Actor[],
};
export const ActorSchema = z.strictObject({
  person: z.enum(["dev", "robin", "mara", "jo"]),
  x: z.number().int().min(16).max(304).multipleOf(4),
  y: z.number().int().min(88).max(164).multipleOf(4),
  facing: FacingSchema,
  state: z.enum(["arriving", "present", "leaving"]),
});
export type Actor = z.infer<typeof ActorSchema>;
export const WorldSchema = z.strictObject({
  room: z.literal("engineering"),
  x: z.number().int().min(12).max(308).multipleOf(4),
  y: z.number().int().min(88).max(164).multipleOf(4),
  facing: FacingSchema,
  watered: z.boolean(),
  review: z.enum(["waiting", "queued", "delivered"]),
  reviewRank: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
  ]),
  reviewAttempt: z.number().int().min(1),
  cast: z.array(ActorSchema).max(2),
});
export type World = z.infer<typeof WorldSchema>;
// Coordinates describe feet on a 320 × 180 room. Obstacles include a foot margin.
const LEGACY_SOLIDS = [
  { left: 12, right: 92, top: 108, bottom: 160 },
  { left: 112, right: 180, top: 72, bottom: 88 },
  { left: 172, right: 244, top: 80, bottom: 124 },
  { left: 240, right: 276, top: 72, bottom: 92 },
];
// The room series shares furniture anchors. These bounds include the widest
// approved furniture and a foot margin, especially the executive right edges.
export const SOLIDS = [
  { left: 12, right: 100, top: 104, bottom: 164 },
  { left: 108, right: 188, top: 72, bottom: 92 },
  { left: 156, right: 260, top: 80, bottom: 128 },
  { left: 232, right: 284, top: 60, bottom: 100 },
];
function openFloor(p: Point, blockers: Point[], solids: typeof SOLIDS) {
  return (
    p.x >= 16 &&
    p.x <= 304 &&
    p.y >= 88 &&
    p.y <= 164 &&
    !blockers.some(
      (other) => Math.abs(p.x - other.x) < 24 && Math.abs(p.y - other.y) < 16,
    ) &&
    !solids.some(
      (r) => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom,
    )
  );
}
export function walkable(p: Point, blockers: Point[] = []) {
  return openFloor(p, blockers, SOLIDS);
}
// Only published-save validation uses the former footprint before relocation.
export function legacyWalkable(p: Point, blockers: Point[] = []) {
  return openFloor(p, blockers, LEGACY_SOLIDS);
}
export function reconcileWorld(world: World): World {
  if (
    walkable(world, world.cast) &&
    world.cast.every((a, i) =>
      walkable(a, [world, ...world.cast.filter((_, j) => i !== j)]),
    )
  )
    return world;
  const cells: Point[] = [];
  for (let y = 88; y <= 164; y += 4)
    for (let x = 16; x <= 304; x += 4)
      if (walkable({ x, y })) cells.push({ x, y });
  const closest = (point: Point, blockers: Point[]) =>
    cells
      .filter((p) => walkable(p, blockers))
      .sort(
        (a, b) =>
          Math.hypot(a.x - point.x, a.y - point.y) -
          Math.hypot(b.x - point.x, b.y - point.y),
      )[0];
  const player = walkable(world)
    ? { x: world.x, y: world.y }
    : closest(world, []);
  const cast: Actor[] = [];
  for (const actor of world.cast)
    cast.push({
      ...actor,
      ...(walkable(actor, [player, ...cast])
        ? {}
        : closest(actor, [player, ...cast])),
    });
  return { ...world, ...player, cast };
}
export const NPC_IDS = ["dev", "robin", "mara", "jo"] as const;
export const LOCATIONS: Record<string, Point> = {
  dev: { x: 204, y: 144 },
  robin: { x: 112, y: 132 },
  mara: { x: 280, y: 116 },
  jo: { x: 248, y: 148 },
  "prop:desk_plant": { x: 144, y: 96 },
  "prop:inbox": { x: 184, y: 132 },
};
export function near(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= 24;
}
export function approach(
  person: string,
  point = LOCATIONS[person],
  blockers?: Point[],
): Point {
  const p = point;
  const left = { x: p.x - 24, y: p.y };
  return walkable(left, blockers) ? left : { x: p.x + 24, y: p.y };
}
export function face(a: Point, b: Point): Facing {
  return Math.abs(b.x - a.x) > Math.abs(b.y - a.y)
    ? b.x > a.x
      ? "right"
      : "left"
    : b.y > a.y
      ? "down"
      : "up";
}
export function step(world: World, facing: Facing): World {
  const delta = { up: [0, -4], down: [0, 4], left: [-4, 0], right: [4, 0] }[
    facing
  ];
  const p = { x: world.x + delta[0], y: world.y + delta[1] };
  return { ...world, ...(walkable(p, world.cast) ? p : {}), facing };
}
// Breadth-first routing goes around furniture. Clicking a desk chooses the nearest floor cell.
export function route(from: Point, to: Point, blockers?: Point[]): Point[] {
  const cells: Point[] = [];
  for (let y = 88; y <= 164; y += 4)
    for (let x = 12; x <= 308; x += 4)
      if (walkable({ x, y }, blockers)) cells.push({ x, y });
  const goal = cells.sort(
    (a, b) =>
      Math.hypot(a.x - to.x, a.y - to.y) - Math.hypot(b.x - to.x, b.y - to.y),
  )[0];
  const key = (p: Point) => `${p.x},${p.y}`;
  const queue = [from];
  const previous = new Map<string, Point | null>([[key(from), null]]);
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (key(p) === key(goal)) {
      const path: Point[] = [];
      let cursor: Point | null = p;
      while (cursor && key(cursor) !== key(from)) {
        path.unshift(cursor);
        cursor = previous.get(key(cursor)) ?? null;
      }
      return path;
    }
    for (const [dx, dy] of [
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
    ]) {
      const n = { x: p.x + dx, y: p.y + dy };
      if (walkable(n, blockers) && !previous.has(key(n))) {
        previous.set(key(n), p);
        queue.push(n);
      }
    }
  }
  return [];
}
export function interactions(game: GameState) {
  if (game.phase !== "office") return [];
  const options: {
    id: string;
    person: Actor["person"];
    label: string;
    questionId: string;
    point: Point;
  }[] = availableOffers(game)
    .filter((q) => present(game, q.npc))
    .map((q) => ({
      id: `npc:${q.npc}:${q.id}`,
      person: q.npc,
      label: q.topic,
      questionId: q.id,
      point: game.world.cast.find(
        (a) => a.person === q.npc && a.state === "present",
      )!,
    }));
  if (
    nextKind(game) === "inbox" ||
    (nextKind(game) === "meeting" && present(game, "dev"))
  )
    options.push({
      id: "prop:inbox",
      person: "dev",
      label:
        nextKind(game) === "meeting"
          ? "Enter Meeting Rescue"
          : "Open Inbox Triage",
      questionId: "",
      point: LOCATIONS["prop:inbox"],
    });
  if (nextKind(game) === "review" && present(game, "mara"))
    options.push({
      id: "npc:mara:review",
      person: "mara",
      label: "Enter promotion review",
      questionId: "",
      point: game.world.cast.find(
        (a) => a.person === "mara" && a.state === "present",
      )! as Point,
    });
  return options;
}
export function reviewDue(game: GameState, safe: boolean) {
  return (
    safe &&
    game.phase === "office" &&
    nextKind(game) === "review" &&
    game.world.review === "queued" &&
    game.world.reviewRank === game.rank &&
    game.world.reviewAttempt === game.attempt &&
    present(game, "mara") &&
    game.world.cast.every((a) => a.state === "present")
  );
}

export const DOOR: Point = { x: 296, y: 88 };
export function desiredPerson(game: GameState): Actor["person"] | null {
  return nextKind(game) === "review"
    ? "mara"
    : nextKind(game) === "meeting"
      ? "dev"
      : nextKind(game) === "inbox"
        ? null
        : (offers({ ...game, phase: "office" })[0]?.npc ?? "dev");
}
export function present(game: GameState, person: string) {
  return game.world.cast.some(
    (a) => a.person === person && a.state === "present",
  );
}
export function initialCast(game: GameState): Actor[] {
  const person =
    game.active?.kind !== "inbox" && game.active
      ? game.active.questionIds.map((id) => QUESTION_BY_ID[id].npc)[
          game.active.step
        ]
      : desiredPerson(game);
  if (!person) return [];
  const point = LOCATIONS[person];
  const free = walkable(point, [game.world]);
  return [
    {
      person,
      ...(free ? point : DOOR),
      facing: "down",
      state: free ? "present" : "arriving",
    },
  ];
}
export function availableOffers(game: GameState) {
  return offers(game).filter((q) => q.npc === desiredPerson(game));
}
export function canStart(game: GameState, questionId?: string) {
  if (nextKind(game) === "inbox") return true;
  if (nextKind(game) === "meeting") return present(game, "dev");
  const person =
    nextKind(game) === "review"
      ? "mara"
      : availableOffers(game).find((q) => q.id === questionId)?.npc;
  return !!person && present(game, person);
}
// Prefer standing beside Jules so conversation sprites do not merge vertically.
// Derive a fresh legal spot from the live position on every arrival tick.
export function arrivalPoint(
  actor: Point,
  player: Point,
  others: Point[] = [],
): Point | null {
  const candidates: Point[] = [];
  for (let dx = -24; dx <= 24; dx += 4)
    for (let dy = -24; dy <= 24; dy += 4) {
      const point = { x: player.x + dx, y: player.y + dy };
      if (near(point, player) && walkable(point, [player, ...others]))
        candidates.push(point);
    }
  return (
    candidates.sort(
      (a, b) =>
        Math.abs(b.x - player.x) - Math.abs(a.x - player.x) ||
        Math.hypot(b.x - player.x, b.y - player.y) -
          Math.hypot(a.x - player.x, a.y - player.y) ||
        Math.hypot(a.x - actor.x, a.y - actor.y) -
          Math.hypot(b.x - actor.x, b.y - actor.y),
    )[0] ?? null
  );
}
// Presence is story state. Only idle office ticks reconcile it; dialogue freezes the cast.
export function tickActors(game: GameState): World {
  if (game.phase !== "office") return game.world;
  const corrected = reconcileWorld(game.world);
  if (corrected !== game.world) game = { ...game, world: corrected };
  const desired = desiredPerson(game);
  const cast = game.world.cast.map((a) =>
    a.person === desired ? a : { ...a, state: "leaving" as const },
  );
  if (
    desired &&
    !cast.some((a) => a.person === desired) &&
    cast.length === 0 &&
    walkable(DOOR, [game.world, ...cast])
  )
    cast.push({ person: desired, ...DOOR, facing: "down", state: "arriving" });
  for (let i = 0; i < cast.length; i++) {
    const a = cast[i];
    if (a.state === "present") continue;
    // Arrivals follow live Jules coordinates, never a previous attempt's meeting
    // point. Once nearby they settle; leaving actors still head for the door.
    const others = cast.filter((_, index) => index !== i);
    const goal =
      a.state === "leaving" ? DOOR : arrivalPoint(a, game.world, others);
    if (!goal) continue;
    if (a.x === goal.x && a.y === goal.y) {
      if (a.state === "leaving") {
        cast.splice(i--, 1);
        continue;
      }
      cast[i] = { ...a, state: "present", facing: face(a, game.world) };
      continue;
    }
    const blockers = [game.world, ...cast.filter((_, index) => index !== i)];
    const path = route(a, goal, blockers);
    if (path[0]) cast[i] = { ...a, ...path[0], facing: face(a, path[0]) };
  }
  const next = { ...game.world, cast };
  return JSON.stringify(next) === JSON.stringify(game.world)
    ? game.world
    : next;
}

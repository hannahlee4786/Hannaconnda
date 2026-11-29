"use client";
import {
  useEffectEvent,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { GameState } from "../../contracts/first-promotion.ts";
import { currentQuestion, nextKind } from "../../core/career.ts";
import { officeForGame } from "../../content/offices.ts";
import { PEOPLE } from "../../content/catalog.ts";
import {
  face,
  desiredPerson,
  approach,
  interactions,
  LOCATIONS,
  near,
  reviewDue,
  route,
  walkable,
  type Facing,
  type Point,
} from "../../core/world.ts";
import { gameStore } from "./store.ts";
import { PixelPerson } from "./office-art.tsx";

function peopleNear(game: GameState) {
  return game.world.cast.find((a) => near(game.world, a))?.person;
}
const WATERING_SPOT = { x: 152, y: 96 };
const KEYS: Record<string, Facing> = {
  ArrowUp: "up",
  w: "up",
  ArrowDown: "down",
  s: "down",
  ArrowLeft: "left",
  a: "left",
  ArrowRight: "right",
  d: "right",
};
export function OfficeWorld({
  game,
  paused,
  start,
  reducedMotion,
}: {
  game: GameState;
  paused: boolean;
  start: (questionId?: string) => void;
  reducedMotion: boolean;
}) {
  const room = useRef<HTMLDivElement>(null);
  const held = useRef<Facing | null>(null);
  const path = useRef<Point[]>([]);
  const pendingWater = useRef(false);
  const [moving, setMoving] = useState(false);
  const [watering, setWatering] = useState(false);
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const stopped = paused || !visible || game.phase !== "office" || watering;
  const targets = interactions(game);
  const expectedPerson = desiredPerson(game);
  const close = targets.find((t) => near(game.world, t.point));
  const neighbor = peopleNear(game);
  const plantNear = near(game.world, LOCATIONS["prop:desk_plant"]);
  function finishWatering() {
    const current = gameStore.currentGame();
    if (!current || current.world.watered) return;
    gameStore.world({ type: "face", facing: "up" });
    gameStore.world({ type: "water" });
    if (gameStore.currentGame()?.world.watered) {
      setWatering(true);
      setMessage("Plant watered. A small win for the floor.");
    }
  }
  const finishWateringFromTick = useEffectEvent(finishWatering);
  const interact = () => {
    if (stopped) return;
    held.current = null;
    path.current = [];
    pendingWater.current = false;
    setMoving(false);
    if (plantNear) {
      if (game.world.watered) setMessage("The plant's had enough water today.");
      else if (
        game.world.x === WATERING_SPOT.x &&
        game.world.y === WATERING_SPOT.y
      )
        finishWatering();
      else {
        path.current = route(game.world, WATERING_SPOT, game.world.cast);
        pendingWater.current = true;
        setMoving(path.current.length > 0);
        room.current?.focus();
      }
    } else if (close) {
      gameStore.world({ type: "face", facing: face(game.world, close.point) });
      start(close.questionId || undefined);
    } else setMessage("Move closer to a coworker, the desk or the plant.");
  };
  const interactFromKeyboard = useEffectEvent(interact);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        stopped ||
        event.defaultPrevented ||
        event.repeat ||
        event.key.toLowerCase() !== "e" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          "input, textarea, select, [contenteditable=true], dialog",
        )
      )
        return;
      event.preventDefault();
      interactFromKeyboard();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stopped]);
  useEffect(() => {
    if (stopped) {
      held.current = null;
      path.current = [];
      pendingWater.current = false;
      return;
    }
    const timer = window.setInterval(() => {
      const world = gameStore.currentGame()!.world;
      let next = path.current[0];
      // Coworkers can cross a route after a click. Keep the destination and
      // replan from the actual feet instead of consuming blocked waypoints.
      if (
        next &&
        (!walkable(next, world.cast) ||
          Math.abs(next.x - world.x) + Math.abs(next.y - world.y) !== 4)
      ) {
        path.current = route(world, path.current.at(-1)!, world.cast);
        next = path.current[0];
      }
      const direction = held.current ?? (next ? face(world, next) : null);
      if (direction) {
        gameStore.world({ type: "step", facing: direction });
        const reached = gameStore.currentGame()!.world;
        if (
          !held.current &&
          next &&
          reached.x === next.x &&
          reached.y === next.y
        )
          path.current.shift();
        setMoving(true);
      } else {
        setMoving(false);
        if (pendingWater.current) {
          pendingWater.current = false;
          if (world.x === WATERING_SPOT.x && world.y === WATERING_SPOT.y)
            finishWateringFromTick();
          else setMessage("Give me a little room to reach the plant.");
        }
      }
    }, 80);
    const release = () => {
      held.current = null;
      setMoving(false);
    };
    const hidden = () => {
      if (document.hidden) {
        pendingWater.current = false;
        release();
        path.current = [];
      }
    };
    window.addEventListener("keyup", release);
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [stopped]);
  useEffect(() => {
    if (stopped) return;
    const timer = window.setInterval(() => gameStore.tickActors(), 50);
    return () => clearInterval(timer);
  }, [stopped]);
  useEffect(() => {
    if (!reviewDue(game, !stopped && !moving) || document.hidden) return;
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      setMessage("Mara: Got a minute? Let's talk about your promotion.");
      gameStore.scheduledReview();
    }, 2400);
    return () => clearTimeout(timer);
  }, [game, stopped, moving]);
  useEffect(() => {
    if (!watering) return;
    const timer = window.setTimeout(() => setWatering(false), 2600);
    return () => clearTimeout(timer);
  }, [watering]);
  function go(point: Point) {
    if (stopped) return;
    held.current = null;
    pendingWater.current = false;
    path.current = route(game.world, point, game.world.cast);
    setMoving(path.current.length > 0);
    room.current?.focus();
  }
  const office = officeForGame(game);
  const people = game.world.cast;
  const question = currentQuestion(game);
  const grade = question?.choices.find(
    (c) => c.id === game.active?.answers.at(-1)?.choiceId,
  )?.grade;
  return (
    <>
      <div
        className="office-art walkable-office"
        ref={room}
        role="region"
        aria-label="Walkable office"
        aria-describedby="office-help"
        tabIndex={0}
        data-office-rank={office.rank}
        style={
          { "--office-background": `url("${office.image}")` } as CSSProperties
        }
        data-paused={stopped}
        data-moving={moving && !stopped}
        data-reduced-motion={reducedMotion}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            held.current = null;
            path.current = [];
            pendingWater.current = false;
            setMoving(false);
          }
        }}
        onKeyDown={(e) => {
          if (
            stopped ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey ||
            e.target !== e.currentTarget
          )
            return;
          const direction = KEYS[e.key];
          if (direction) {
            e.preventDefault();
            held.current = direction;
            pendingWater.current = false;
            path.current = [];
            setMoving(true);
          } else if (
            (e.key === "e" || e.key === "Enter" || e.key === " ") &&
            !e.repeat
          ) {
            e.preventDefault();
            interact();
          } else if (e.key === "Escape") {
            held.current = null;
            path.current = [];
            pendingWater.current = false;
            setMoving(false);
          }
        }}
        onPointerDown={(e) => {
          if (stopped || (e.target as HTMLElement).closest("button")) return;
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          go({
            x: ((e.clientX - r.left) / r.width) * 320,
            y: ((e.clientY - r.top) / r.height) * 180,
          });
        }}
      >
        <div className="office-background" />
        <div className="room-label">
          Synergia Systems <span>{office.name}</span>
        </div>
        <div
          className="scene-person scene-jules world-player"
          data-facing={game.world.facing}
          data-action={
            watering ? "water" : moving && !stopped ? "walk" : "idle"
          }
          style={{
            left: `${game.world.x / 3.2}%`,
            top: `${game.world.y / 1.8}%`,
            zIndex: game.world.y,
          }}
        >
          <span className="locomotion-sprite" aria-hidden="true" />
          <span className="watering-sprite" aria-hidden="true" />
        </div>
        {people.map((actor) => {
          const person = actor.person;
          const index = ["dev", "robin", "mara", "jo"].indexOf(person);
          return (
            <button
              key={person}
              className="scene-person world-npc scene-colleague"
              style={{
                left: `${actor.x / 3.2}%`,
                top: `${actor.y / 1.8}%`,
                zIndex: actor.y,
              }}
              data-person={person}
              data-speaker={person === question?.npc}
              data-speaking={
                person === question?.npc && game.phase === "question" && !paused
              }
              data-facing={
                person === question?.npc
                  ? face(actor, game.world)
                  : actor.facing
              }
              data-eligible={targets.some(
                (t) => t.id.startsWith("npc:") && t.person === person,
              )}
              aria-label={`Walk to ${PEOPLE[person].name}`}
              data-state={actor.state}
              data-walking={actor.state !== "present" && !stopped}
              disabled={stopped || actor.state !== "present"}
              onClick={() => go(approach(person, actor, game.world.cast))}
            >
              <span
                className="npc-direction-sprite"
                style={
                  {
                    "--npc-row": `${(index * 3 * 100) / 11}%`,
                    "--npc-walk-a": `${((index * 3 + 1) * 100) / 11}%`,
                    "--npc-walk-b": `${((index * 3 + 2) * 100) / 11}%`,
                  } as CSSProperties
                }
                aria-hidden="true"
              />
              <PixelPerson
                person={person}
                motion={
                  game.phase === "feedback" && person === question?.npc
                    ? grade === 2
                      ? "positive"
                      : "thoughtful"
                    : game.phase === "question" && person === question?.npc
                      ? "talk"
                      : "idle"
                }
                eventId={game.revision}
              />
              <span className="world-name">{PEOPLE[person].name}</span>
              {person === question?.npc && game.phase === "question" && (
                <span className="talk-bubble" aria-hidden="true">
                  …
                </span>
              )}
            </button>
          );
        })}
        <span
          className={`plant-water-effect ${watering ? "is-watering" : ""} ${game.world.watered ? "is-watered" : ""}`}
          aria-hidden="true"
        />
        {targets.some((t) => t.id === "prop:inbox") && (
          <button
            className="world-prop inbox-target"
            disabled={stopped}
            onClick={() => go(LOCATIONS["prop:inbox"])}
          >
            {nextKind(game) === "meeting" ? "Meeting" : "Inbox"}
          </button>
        )}
        <div className="office-location">
          <span>Floor {String(office.rank).padStart(2, "0")}</span>
          <span>
            {game.phase === "promoted" || game.phase === "fired"
              ? "Shift complete"
              : stopped
                ? "Walking paused"
                : "Monday, 9:01 AM"}
          </span>
        </div>
      </div>
      <div className="world-controls">
        <p id="office-help">
          Click the floor to walk. Or focus the room and use arrows / WASD. E to
          interact.
        </p>
        <div className="world-actions">
          <div
            className="direction-pad"
            role="group"
            aria-label="Walk one step"
          >
            {(["left", "up", "down", "right"] as Facing[]).map((f, i) => (
              <button
                key={f}
                aria-label={`Walk ${f}`}
                disabled={stopped}
                onClick={() => {
                  path.current = [];
                  pendingWater.current = false;
                  gameStore.world({ type: "step", facing: f });
                  room.current?.focus();
                }}
              >
                {["←", "↑", "↓", "→"][i]}
              </button>
            ))}
          </div>
          <button
            disabled={stopped || (!plantNear && !close)}
            onClick={interact}
          >
            {watering
              ? "Watering…"
              : stopped
                ? "Walking paused"
                : plantNear
                  ? game.world.watered
                    ? "Check plant"
                    : "Water plant"
                  : close
                    ? close.id === "prop:inbox"
                      ? nextKind(game) === "meeting"
                        ? "Enter Meeting Rescue"
                        : "Read inbox"
                      : `Talk to ${PEOPLE[close.person].name}`
                    : neighbor
                      ? `${PEOPLE[neighbor].name}’s busy right now`
                      : "Walk closer to interact"}
          </button>
        </div>
        <p className="world-status" role="status">
          {game.world.review === "queued"
            ? "Mara’s coming in for your review. Keep the doorway clear."
            : people.some((a) => a.state !== "present")
              ? people
                  .filter((a) => a.state !== "present")
                  .map(
                    (a) =>
                      `${PEOPLE[a.person].name} is ${a.state === "arriving" ? "coming in" : "heading out"}.`,
                  )
                  .join(" ")
              : expectedPerson && !people.length
                ? `${PEOPLE[expectedPerson].name} is on the way. Keep the doorway clear.`
                : message ||
                  (stopped
                    ? "Walking pauses during conversations and menus."
                    : "You can also use the conversation list beside the room.")}
        </p>
      </div>
    </>
  );
}

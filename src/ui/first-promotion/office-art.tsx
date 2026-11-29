import type { CSSProperties } from "react";
const SPRITES: Record<string, { idle: string; row: string; duration: string }> =
  {
    jules: { idle: "3.668%", row: "0%", duration: "2.2s" },
    dev: { idle: "26.975%", row: "25%", duration: "1.8s" },
    robin: { idle: "49.887%", row: "50%", duration: "2.4s" },
    mara: { idle: "72.235%", row: "75%", duration: "2.8s" },
    jo: { idle: "95.655%", row: "100%", duration: "2.5s" },
  };
export type ActorMotion =
  "idle" | "walk-talk" | "talk" | "positive" | "thoughtful";
export function PixelPerson({
  person = "jules",
  motion = "idle",
  eventId = 0,
}: {
  person?: string;
  motion?: ActorMotion;
  eventId?: number;
}) {
  const actor = SPRITES[person] ?? SPRITES.jules;
  return (
    <span
      className="pixel-actor"
      data-person={person}
      data-motion={motion}
      key={`${person}:${eventId}:${motion}`}
      style={
        {
          "--atlas-row": actor.row,
          "--actor-duration": actor.duration,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <span
        className="pixel-sprite idle-sprite"
        style={{ backgroundPosition: `${actor.idle} center` }}
      />
      <span className="sprite-motion" />
    </span>
  );
}
export function OfficeArt({
  promoted = false,
  npc = "dev",
  phase = "office",
  action = "restore",
  eventId = 0,
  grade,
}: {
  promoted?: boolean;
  npc?: string;
  phase?: string;
  action?: string;
  eventId?: number;
  grade?: number;
}) {
  const motion: ActorMotion =
    action === "restore"
      ? "idle"
      : phase === "feedback"
        ? grade === 2
          ? "positive"
          : "thoughtful"
        : phase === "question"
          ? action === "start"
            ? "walk-talk"
            : "talk"
          : "idle";
  return (
    <div
      className="office-art"
      role="img"
      aria-label="A charming pixel office with two workstations, a noticeboard, leafy plant, photocopier and coworkers. Character gestures accompany conversations."
    >
      <div className="office-background" />
      <div className="room-label">
        <span className="room-light" />
        Synergia Systems <span>Floor 01</span>
      </div>
      <div
        key={`jules:${eventId}`}
        className={`scene-person scene-jules ${motion === "walk-talk" ? "actor-approach" : ""}`}
      >
        <PixelPerson
          person="jules"
          motion={
            motion === "walk-talk"
              ? motion
              : motion === "positive"
                ? "positive"
                : motion === "thoughtful"
                  ? "thoughtful"
                  : "idle"
          }
          eventId={eventId}
        />
      </div>
      <div
        key={`${npc}:${eventId}`}
        className={`scene-person scene-colleague ${motion === "walk-talk" ? "actor-arrive" : ""}`}
      >
        <PixelPerson person={npc} motion={motion} eventId={eventId} />
        <span className="talk-bubble" aria-hidden="true">
          {promoted
            ? "!"
            : phase === "feedback"
              ? grade === 2
                ? "!"
                : "…"
              : "…"}
        </span>
      </div>
      <div className="office-location">
        <span>Engineering</span>
        <span>Monday, 9:01 AM</span>
      </div>
    </div>
  );
}

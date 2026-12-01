import { useId } from "react";
import type { AgentId, AgentMotion } from "../../team/presentation.ts";

const EYES = {
  idle: "M11 12h3v4h-3zm8 0h3v4h-3z",
  working: "M10 13h5v2h-5zm9 0h5v2h-5z",
  review: "M11 13h3v2h-3zm8-2h3v4h-3z",
  success: "M10 13h1v-1h3v1h1v1h-2v-1h-1v1h-2zm8 0h1v-1h3v1h1v1h-2v-1h-1v1h-2z",
};

export function AgentBot({
  agent,
  motion = "idle",
  reducedMotion = false,
  eventId = 0,
}: {
  agent: AgentId;
  motion?: AgentMotion;
  reducedMotion?: boolean;
  eventId?: number | string;
}) {
  const scanId = useId();
  const eyes =
    motion === "success" || motion === "upgraded"
      ? EYES.success
      : motion === "review" || motion === "thinking" || motion === "planning"
        ? EYES.review
        : ["working", "researching", "communicating", "delivering"].includes(
              motion,
            )
          ? EYES.working
          : EYES.idle;
  const name = agent === "pip" ? "Pip" : agent === "ada" ? "Ada" : "Ren";
  return (
    <svg
      className="agent-bot"
      data-agent={agent}
      data-motion={motion}
      data-still={reducedMotion}
      viewBox="0 0 32 32"
      role="img"
      aria-label={`${name}, ${motion}`}
      shapeRendering="crispEdges"
    >
      <defs>
        <clipPath id={scanId}>
          <path d="M10 11h12v7H10z" />
        </clipPath>
      </defs>
      <g className="bot-body" key={`${motion}:${eventId}`}>
        {agent === "pip" && (
          <>
            <path
              fill="#293d38"
              d="M15 2h2v4h6v1h3v3h1v10h-3v3h-2v5h2v2h-6v-6h-4v6H8v-2h2v-5H7v-3H5V10h1V7h3V6h6z"
            />
            <path fill="#c6bea1" d="M9 7h14v2h2v10h-2v3H9v-2H7V10h2z" />
            <path fill="#f1e8cb" d="M9 7h13v2H9v9H7v-8h2z" />
            <path fill="#45675c" d="M10 10h13v9H10z" />
            <path fill="#36564e" d="M10 10h13v2H12v7h-2z" />
            <path fill="#c8a454" d="M14 1h4v3h-4zm0 20h5v2h-5z" />
            <path fill="#91a48a" d="M11 24h3v4h-3zm8 0h2v4h-2z" />
            <g className="bot-arms">
              <path fill="#293d38" d="M3 14h3v7H3zm23 0h3v7h-3z" />
              <path fill="#c6bea1" d="M3 15h2v4H3zm24 0h2v4h-2z" />
            </g>
            <g className="bot-eyes">
              <path d={eyes} fill="#efe6bc" />
            </g>
            <path className="bot-signal" fill="#f1e8cb" d="M14 1h4v3h-4z" />
          </>
        )}
        {agent === "ada" && (
          <>
            <path fill="#293d38" d="M6 5h20v2h2v16h-4v3h2v3H6v-3h2v-3H4V7h2z" />
            <path fill="#d0c6a9" d="M6 7h20v14H6z" />
            <path fill="#f1e8cb" d="M6 7h20v2H8v12H6z" />
            <path fill="#465f67" d="M9 10h14v9H9z" />
            <path fill="#c8a454" d="M8 23h16v3H8z" />
            <path fill="#819ca1" d="M7 26h6v2H7zm12 0h6v2h-6z" />
            <path fill="#293d38" d="M16 23h6v1h-6z" />
            <g className="bot-eyes">
              <path d={eyes} fill="#efe6bc" />
            </g>
            <g clipPath={`url(#${scanId})`}>
              <path className="bot-scan" fill="#819ca1" d="M10 11h12v1H10z" />
            </g>
            <path
              className="bot-keys"
              fill="#f1e8cb"
              d="M10 24h2v1h-2zm4 0h2v1h-2zm4 0h2v1h-2z"
            />
          </>
        )}
        {agent === "ren" && (
          <>
            <path
              fill="#293d38"
              d="M12 3h8v2h4v3h2v14h-2v3h-3v4h-4v-3h-2v3h-4v-4H8v-3H6V8h2V5h4z"
            />
            <path
              fill="#c6bea1"
              d="M12 5h8v2h3v3h1v10h-2v3H10v-3H8V10h2V7h2z"
            />
            <path fill="#f1e8cb" d="M12 5h8v2h-8v3h-2v10H8V10h2V7h2z" />
            <path fill="#4c7063" d="M9 10h14v9H9z" />
            <path fill="#c8a454" d="M14 21h4v2h-4z" />
            <g className="bot-feet">
              <path fill="#91a48a" d="M12 25h2v3h-2zm6 0h2v3h-2z" />
            </g>
            <g className="bot-eyes">
              <path d={eyes} fill="#efe6bc" />
            </g>
          </>
        )}
      </g>
    </svg>
  );
}

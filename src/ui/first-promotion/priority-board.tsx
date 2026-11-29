import { useRef, useState } from "react";
import { BOARD_BY_ID } from "../../content/priority-board.ts";
import { evaluatePlan, ruleText } from "../../core/priority-board.ts";
import type { GameState } from "../../contracts/first-promotion.ts";
import type { ActionPayload } from "../../core/career.ts";
import { rankInfo } from "../../content/ranks.ts";

export function PriorityBoardPanel({
  game,
  dispatch,
  blocked,
}: {
  game: GameState;
  dispatch: (action: ActionPayload) => void;
  blocked: boolean;
}) {
  const [announcement, setAnnouncement] = useState("");
  const taskRefs = useRef<Record<string, HTMLHeadingElement | null>>({});
  const plan = game.board!;
  const board = BOARD_BY_ID[plan.boardId];
  const result = evaluatePlan(board, plan.order);
  const submitted = game.phase !== "planning";
  const move = (id: string, direction: "up" | "down") => {
    const title = board.tasks.find((t) => t.id === id)!.title;
    const position =
      plan.order.indexOf(id as "a") + (direction === "up" ? 0 : 2);
    dispatch({ type: "board-move", planId: plan.id, taskId: id, direction });
    setAnnouncement(`${title} moved to position ${position} of 4.`);
    requestAnimationFrame(() => taskRefs.current[id]?.focus());
  };
  return (
    <div className="priority-board">
      <p className="lead">{board.brief}</p>
      <div className="board-brief">
        <p className="section-label">The constraints</p>
        <ul>
          {board.rules.map((rule, i) => (
            <li key={i}>{ruleText(board, rule)}</li>
          ))}
        </ul>
        <p>
          One task at a time. The clock starts at minute 0 when the work begins.
          There’s no timer while you plan.
        </p>
      </div>
      {!submitted && (
        <p id="board-instructions">
          Move the tasks into order, then submit your plan. Meet all 3
          constraints for a Fit (+2 readiness), 2 for Awkward (+1), or 0–1 for a
          Misfire (one warning).
        </p>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <ol
        className="board-tasks"
        aria-label={submitted ? "Submitted plan" : "Your task order"}
        aria-describedby={submitted ? undefined : "board-instructions"}
      >
        {result.timeline.map((task, index) => (
          <li key={task.id} data-task-id={task.id}>
            <div className="board-task-top">
              <span
                className="board-position"
                aria-label={`Position ${index + 1}`}
              >
                {index + 1}
              </span>
              <span className="board-time">
                Minute {task.start}–{task.end}
              </span>
            </div>
            <h2
              tabIndex={-1}
              ref={(el) => {
                taskRefs.current[task.id] = el;
              }}
            >
              {task.title}
            </h2>
            <p>{task.detail}</p>
            <div className="board-task-bottom">
              <span>{task.minutes} minutes</span>
              {!submitted && (
                <div className="board-movers">
                  <button
                    disabled={blocked || index === 0}
                    aria-label={`Move ${task.title} up`}
                    onClick={() => move(task.id, "up")}
                  >
                    Move up ↑
                  </button>
                  <button
                    disabled={blocked || index === 3}
                    aria-label={`Move ${task.title} down`}
                    onClick={() => move(task.id, "down")}
                  >
                    Move down ↓
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
      {submitted ? (
        <div className={`feedback grade-${result.grade}`}>
          <h2 tabIndex={-1}>
            Plan result:{" "}
            {(["Misfire", "Awkward", "Fit"] as const)[result.grade]}
          </h2>
          <p>
            {result.met} of 3 constraints met.{" "}
            {result.grade === 0
              ? "One warning."
              : `+${result.grade} readiness.`}{" "}
            This counts as one activity.
          </p>
          <ul className="board-checks">
            {result.checks.map(({ rule, met }, i) => (
              <li key={i}>
                <strong>
                  {met ? "Met" : "Missed"}: {ruleText(board, rule)}
                </strong>
                <p>{rule.reason}</p>
              </li>
            ))}
          </ul>
          {game.result === "demoted" && (
            <p className="result-note">
              That’s the second warning. You’re back at{" "}
              {rankInfo(game.rank).title} with a fresh attempt. Your phrasebook
              stays with you.
            </p>
          )}
          {game.result === "fired" && (
            <p className="result-note">
              That’s the second warning. Your exit interview is next.
            </p>
          )}
          {game.result === "retry" && (
            <p className="result-note">
              Not enough readiness for promotion this round. Start a fresh
              attempt at the same rank.
            </p>
          )}
          {game.result === "review-ready" && (
            <p className="result-note">
              Review unlocked. Mara would like a word.
            </p>
          )}
          <button
            className="primary"
            disabled={blocked}
            onClick={() =>
              dispatch({ type: "board-continue", planId: plan.id })
            }
          >
            {game.result === "fired"
              ? "Attend exit interview"
              : game.result === "retry"
                ? "Start another attempt"
                : "Continue"}{" "}
            →
          </button>
        </div>
      ) : (
        <div className="board-submit">
          <p className="footnote">
            Submitting scores this plan once. You can’t change it afterward.
            This activity practices planning; it doesn’t add phrasebook
            practice.
          </p>
          <div className="actions">
            <button
              className="primary"
              disabled={blocked}
              onClick={() =>
                dispatch({ type: "board-submit", planId: plan.id })
              }
            >
              Submit plan →
            </button>
            <button
              disabled={blocked}
              onClick={() =>
                dispatch({ type: "board-cancel", planId: plan.id })
              }
            >
              Cancel plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

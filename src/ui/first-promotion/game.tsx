"use client";

import { scenarioTitle } from "../../content/scenario-copy.ts";
import { demoFor, type DemoId } from "../../content/demos.ts";
import { TeamDesk } from "./team-desk.tsx";
import { PriorityBoardPanel } from "./priority-board.tsx";
import { BOARD_BY_ID } from "../../content/priority-board.ts";
import { DirectorControls } from "./director-controls.tsx";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PEOPLE,
  PHRASES,
  PHRASE_BY_ID,
  QUESTION_BY_ID,
  type Choice,
} from "../../content/catalog.ts";
import {
  rankRules,
  currentQuestion,
  nextKind,
  orderedChoices,
  type Action,
  type ActionPayload,
} from "../../core/career.ts";
import { gameStore, useGameStore } from "./store.ts";
import { availableOffers, canStart } from "../../core/world.ts";
import { rankInfo } from "../../content/ranks.ts";
import { OfficeWorld } from "./office-world.tsx";
import { OfficeArt, PixelPerson } from "./office-art.tsx";

const DIGITS = [
  "111101101101111",
  "010110010010111",
  "111001111100111",
  "111001111001111",
  "101101111001001",
  "111100111001111",
  "111100111101111",
  "111001001010010",
  "111101111101111",
  "111101111001111",
];
function RecapNumber({ value }: { value: number }) {
  const digits = String(value);
  return (
    <strong>
      <span className="sr-only">{digits}</span>
      <svg
        className="recap-digits"
        aria-hidden="true"
        viewBox={`0 0 ${digits.length * 4 - 1} 5`}
        width={digits.length * 22 - 6}
        height="29"
        shapeRendering="crispEdges"
      >
        {[...digits].flatMap((digit, index) =>
          [...DIGITS[Number(digit)]].map((on, pixel) =>
            on === "1" ? (
              <rect
                key={`${index}:${pixel}`}
                x={index * 4 + (pixel % 3)}
                y={Math.floor(pixel / 3)}
                width="1"
                height="1"
                fill="currentColor"
              />
            ) : null,
          ),
        )}
      </svg>
    </strong>
  );
}
type Panel = "journal" | "settings" | "replace" | "clear" | "team" | null;
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const trigger = document.activeElement;
    d.showModal();
    return () => {
      d.close();
      queueMicrotask(() => {
        if (trigger instanceof HTMLElement && trigger.isConnected)
          trigger.focus();
      });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = [
          ...event.currentTarget.querySelectorAll<HTMLElement>(
            "button, input, select, textarea, a[href], summary, [tabindex]",
          ),
        ].filter(
          (el) =>
            !el.matches(":disabled") &&
            el.tabIndex >= 0 &&
            el.checkVisibility(),
        );
        const first = controls[0],
          last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button onClick={close} aria-label="Close dialog" className="quiet">
          Close
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function Game({
  play = false,
  testRank,
  demo,
}: {
  play?: boolean;
  testRank?: number;
  demo?: DemoId;
}) {
  const snapshot = useGameStore();
  const { game, settings, loaded, notice, blocked, temporary } = snapshot;
  useEffect(() => {
    if (testRank === undefined) return;
    gameStore.preview(testRank, demo);
    return () => gameStore.reload();
  }, [testRank, demo]);
  const [panel, setPanel] = useState<Panel>(
    demo === "phrasebook"
      ? "journal"
      : ["intern", "experienced-intern", "team", "portfolio"].includes(
            demo ?? "",
          )
        ? "team"
        : null,
  );
  const [stageAction, setStageAction] = useState({ kind: "restore", id: 0 });
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const hasGame = !!game;
  const phase = game?.phase;
  const step = game?.active?.step;
  const previousPhase = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (play && hasGame) {
      if (
        phase === "office" &&
        ["feedback", "plan-feedback", "planning"].includes(
          previousPhase.current ?? "",
        )
      )
        document.querySelector<HTMLElement>(".walkable-office")?.focus();
      else if (phase === "plan-feedback")
        document
          .querySelector<HTMLElement>(".priority-board .feedback h2")
          ?.focus();
      else heading.current?.focus();
    }
    previousPhase.current = phase;
  }, [play, hasGame, phase, step]);
  const dispatch = (action: ActionPayload) => {
    if (game && !blocked)
      setStageAction({ kind: action.type, id: game.revision + 1 });
    if (game)
      gameStore.dispatch({
        ...action,
        careerId: game.id,
        expectedRevision: game.revision,
      } as Action);
  };
  const start = (temp = false) => {
    if (testRank !== undefined) {
      gameStore.preview(testRank, demo);
      setPanel(null);
      return;
    }
    gameStore.start(temp);
    setPanel(null);
    router.push("/play");
  };
  const newCareer = () => {
    if (game || blocked) setPanel("replace");
    else start(temporary);
  };
  const question = game ? currentQuestion(game) : null;
  const session = game?.active;
  const selected: Choice | undefined =
    question && session
      ? question.choices.find((c) => c.id === session.answers.at(-1)?.choiceId)
      : undefined;
  const inPlay = play && !!game;
  const promoted = game?.phase === "promoted";
  const engineer = (game?.rank ?? 1) >= 2;
  const rules = rankRules(game?.rank ?? 1);
  const info = rankInfo(game?.rank ?? 1);
  const nextInfo = rankInfo(Math.min((game?.rank ?? 1) + 1, 8));
  const finished = game?.rank === 8;
  const miniKind =
    (game?.rank ?? 1) >= 3 && (game?.attempt ?? 1) % 2 === 1
      ? "meeting"
      : "inbox";
  const title = !inPlay
    ? "Your first day at Synergia."
    : promoted
      ? finished
        ? "The top floor. Same Jules."
        : "New title. Same coffee."
      : game.board && game.phase !== "fired"
        ? BOARD_BY_ID[game.board.boardId].title
        : game.phase === "fired"
          ? "A brief career. A strong exit."
          : game.phase === "office"
            ? "Welcome to the floor, Jules."
            : question
              ? scenarioTitle(question)
              : "Your first day";
  useEffect(() => {
    if (!game || panel || blocked || game.phase !== "question") return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        !["1", "2", "3"].includes(event.key)
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, select, [contenteditable=true]")
      )
        return;
      const current = currentQuestion(game);
      if (!current || !game.active) return;
      const choice = orderedChoices(current, game.seed)[Number(event.key) - 1];
      event.preventDefault();
      setStageAction({ kind: "reply", id: game.revision + 1 });
      gameStore.dispatch({
        type: "reply",
        careerId: game.id,
        expectedRevision: game.revision,
        sessionId: game.active.id,
        questionId: current.id,
        choiceId: choice.id,
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game, panel, blocked]);
  return (
    <div
      className={`game-shell ${!inPlay ? "is-reception" : ""} ${settings.readable ? "readable" : ""} ${settings.reducedMotion ? "still" : ""}`}
    >
      <a className="skip-link" href="#main-content">
        Skip to game
      </a>
      <header className="chapter-bar">
        <span>Synergia Systems</span>
        <span>
          {`Chapter ${String(game?.rank ?? 1).padStart(2, "0")} / ${info.chapter}`}
        </span>
      </header>
      <div className="toolbar">
        <Link href="/" className="game-name">
          Corporate Ladder
        </Link>
        <span className="source-label">Story mode</span>
        <div className="tools">
          {inPlay &&
            (finished ||
              (game.phase === "office" && nextKind(game) === "ordinary")) && (
              <button className="quiet" onClick={() => setPanel("team")}>
                Pip{game.team.active ? " (waiting)" : ""}
              </button>
            )}
          <Link className="quiet" href="/demo">
            Try features
          </Link>
          <button className="quiet" onClick={() => setPanel("journal")}>
            Phrasebook{game ? ` (${game.learning.discovered.length})` : ""}
          </button>
          <button className="quiet" onClick={() => setPanel("settings")}>
            Settings
          </button>
        </div>
      </div>
      <main id="main-content" tabIndex={-1}>
        {testRank !== undefined && (
          <nav
            className="save-notice"
            aria-label={demo ? "Feature demo" : "Level testing"}
          >
            <strong>
              {demo
                ? demoFor(demo)!.title
                : `Test level ${testRank}: ${rankInfo(testRank).title}${testRank === 8 ? " ending" : ""}`}
            </strong>
            <p>
              {demo
                ? "You’re in a temporary demo. Your saved career stays untouched, and reloading starts this demo again."
                : "Your saved career won’t change. Reload this page to start the test level again."}
            </p>
            {demo && <p>{demoFor(demo)!.description}</p>}
            <div className="inline-actions">
              <Link href="/demo">Try another feature</Link>
              <Link href="/test">Choose another test level</Link>
              <Link href="/play">Return to your saved career</Link>
            </div>
          </nav>
        )}
        {notice && (
          <aside className="save-notice" role="status">
            <p>{notice}</p>
            <div className="inline-actions">
              {blocked ? (
                <>
                  <button onClick={() => gameStore.reload()}>
                    Reload saved progress
                  </button>
                  {game ? (
                    <button onClick={() => gameStore.temporary()}>
                      Keep this session temporarily
                    </button>
                  ) : (
                    <button onClick={() => start(true)}>
                      Play a temporary career
                    </button>
                  )}
                </>
              ) : (
                !temporary &&
                game && (
                  <button onClick={() => gameStore.retrySave()}>
                    Retry saving
                  </button>
                )
              )}
            </div>
          </aside>
        )}
        {inPlay &&
          !finished &&
          game.attempt > 1 &&
          game.completed === 0 &&
          game.phase === "office" && (
            <aside
              className="save-notice"
              role="status"
              aria-labelledby="retry-title"
            >
              <h2 id="retry-title">Passed over for promotion</h2>
              <p>
                Your title is still {info.title}. Attempt {game.attempt} starts
                here. Readiness starts at zero.{" "}
                {game.warnings
                  ? "Your warning carries over."
                  : "You have no warnings."}{" "}
                Your phrasebook stays with you.
              </p>
            </aside>
          )}
        <div className="game-grid">
          <aside className="personnel">
            <div className="file-tab">PLAYER STATUS</div>
            <div className="id-photo">
              <PixelPerson person="jules" />
            </div>
            <p className="id-name">Jules</p>
            <p className="id-role">{info.title}</p>
            <div className="badge-line" />
            <dl>
              <div>
                <dt>Department</dt>
                <dd>Figuring it out</dd>
              </div>
              <div>
                <dt>Career rank</dt>
                <dd>0{game?.rank ?? 1}</dd>
              </div>
            </dl>
            <div className="career-progress">
              <span>{finished ? "Career complete" : "Ready for review"}</span>
              <strong>
                {finished ? "CEO" : `${game?.readiness ?? 0} pts`}
              </strong>
              <progress
                value={
                  finished ? 1 : Math.min(game?.readiness ?? 0, rules.readiness)
                }
                max={Math.max(1, rules.readiness)}
                aria-label={finished ? "Career complete" : "Ready for review"}
              />
              <p>
                {finished
                  ? "You reached the top floor."
                  : `${game?.completed ?? 0} of ${rules.outcomes} activities complete`}
              </p>
            </div>
            <div className="warning-status">
              <span>Warnings</span>
              <strong>{game?.warnings ?? 0} / 2</strong>
              <p>
                {finished
                  ? "No further promotion reviews."
                  : engineer
                    ? `Two warnings return you to ${rankInfo((game?.rank ?? 2) - 1).title}.`
                    : "Two warnings end this junior career."}
              </p>
            </div>
            <p className="sticky-note">
              “Just a gurl in a big corporate world.”
            </p>
          </aside>
          <section className="workstation" aria-label="Game">
            <div className="scene-column">
              {inPlay ? (
                <OfficeWorld
                  game={game}
                  paused={!!panel || blocked || !!game.team.active}
                  reducedMotion={settings.reducedMotion}
                  start={(questionId) =>
                    dispatch({ type: "start", questionId })
                  }
                />
              ) : (
                <OfficeArt
                  promoted={promoted}
                  npc={question?.npc ?? "dev"}
                  phase={game?.phase ?? "office"}
                  action={stageAction.kind}
                  eventId={stageAction.id}
                  grade={selected?.grade}
                />
              )}
              <div className="scene-caption">
                <span>
                  {!inPlay
                    ? "MONDAY / 9:01 AM"
                    : game.board
                      ? "PRIORITY BOARD"
                      : session?.kind === "meeting"
                        ? "MEETING RESCUE"
                        : session?.kind === "inbox"
                          ? "INBOX TRIAGE"
                          : session?.kind === "review"
                            ? "PROMOTION REVIEW"
                            : promoted
                              ? "PERSONNEL UPDATE"
                              : engineer
                                ? "ENGINEERING"
                                : "THE FIRST FLOOR"}
                </span>
                <span>
                  {session &&
                  (game.phase === "question" || game.phase === "feedback")
                    ? `${session.step + 1} of ${session.questionIds.length}`
                    : engineer
                      ? finished
                        ? "Career complete"
                        : `Goal: ${nextInfo.title}`
                      : "Goal: earn your first promotion"}
                </span>
              </div>
              <aside className="assignment">
                <div className="assignment-title">
                  {engineer ? `${info.title}.txt` : "Orientation.txt"}
                </div>
                {finished ? (
                  <>
                    <h2>The top floor</h2>
                    <button onClick={() => setPanel("team")}>
                      Look back with the team
                    </button>
                    <p>
                      You reached CEO. Robin still knows where the spare mugs
                      are. Dev has requested one final meeting about having
                      fewer meetings.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="section-label">
                      Attempt {game?.attempt ?? 1}
                    </p>
                    <h2>Today’s to-do</h2>
                    <ol>
                      <li
                        className={
                          (game?.completed ?? 0) >= 1 ? "task-done" : ""
                        }
                      >
                        {engineer ? "Handle a team decision" : "Meet the team"}
                      </li>
                      <li
                        className={
                          (game?.completed ?? 0) >= 2 ? "task-done" : ""
                        }
                      >
                        {miniKind === "meeting"
                          ? "Rescue a meeting"
                          : "Clear your inbox"}
                      </li>
                      <li
                        className={
                          (game?.completed ?? 0) >= rules.outcomes &&
                          (game?.readiness ?? 0) >= rules.readiness
                            ? "task-done"
                            : ""
                        }
                      >
                        Earn a promotion review
                      </li>
                    </ol>
                    <p>
                      {rules.readiness} readiness points open your review after{" "}
                      {rules.outcomes} activities.{" "}
                      {engineer
                        ? `Two warnings mean a return to ${rankInfo((game?.rank ?? 2) - 1).title}.`
                        : "Two warnings mean an awkward exit."}
                    </p>
                  </>
                )}
              </aside>
            </div>
            <div className="story-panel">
              <div className="dialogue-title">
                {game?.board && game.phase !== "fired"
                  ? "Priority Board / Make a plan"
                  : session?.kind === "meeting"
                    ? "Meeting Rescue / Two decisions"
                    : session?.kind === "inbox"
                      ? "Inbox / Reply required"
                      : session?.kind === "review"
                        ? "Performance review"
                        : promoted
                          ? "Personnel update"
                          : "Office conversations"}
              </div>
              <h1 ref={heading} tabIndex={-1}>
                {title}
              </h1>
              {!inPlay ? (
                <>
                  <p className="lead">
                    You’re Jules, the new junior engineer. Pick up the office
                    lingo, get through your inbox, and make a decent impression.
                  </p>
                  <p>
                    Three activities, then a chat with Mara about your first
                    promotion. You can check your phrasebook any time.
                  </p>
                  <div className="actions">
                    <button
                      className="primary"
                      disabled={!loaded}
                      onClick={newCareer}
                    >
                      {game
                        ? "Start a new career"
                        : loaded
                          ? "Clock in"
                          : "Opening the office…"}
                      <span aria-hidden="true"> →</span>
                    </button>
                    {game && !blocked && (
                      <Link className="button" href="/play">
                        Continue career
                      </Link>
                    )}
                  </div>
                </>
              ) : game.team.active ? (
                <>
                  <p className="lead">
                    Pip is waiting for you. Come see how the job went.
                  </p>
                  <button className="primary" onClick={() => setPanel("team")}>
                    See Pip’s job →
                  </button>
                </>
              ) : game.phase === "office" ? (
                <>
                  {nextKind(game) === "review" ? (
                    <>
                      <p className="lead">
                        Mara has noticed your progress. She has{" "}
                        {rules.reviewQuestions} questions, a clipboard, and
                        somewhere else to be.
                      </p>
                      <p>
                        Score at least {rules.reviewPoints} out of{" "}
                        {rules.reviewQuestions * 2} in the review to become{" "}
                        {nextInfo.title}. A failed review adds one warning.
                      </p>
                      <button
                        className="primary"
                        disabled={blocked || !canStart(game)}
                        onClick={() => dispatch({ type: "start" })}
                      >
                        Enter promotion review →
                      </button>
                    </>
                  ) : nextKind(game) === "meeting" ? (
                    <>
                      <p className="lead">
                        The meeting has lost its way. Dev has added a slide
                        instead of a decision.
                      </p>
                      {!canStart(game) && (
                        <p>
                          Dev is on the way. The meeting starts when Dev
                          arrives.
                        </p>
                      )}
                      <p>
                        Make your first reply, then handle what happens next.
                        The two replies count as one activity: 4 points earns a
                        Fit, 2–3 is Awkward, and 0–1 is a Misfire. A poor
                        opening doesn’t stop you from fixing the plan.
                      </p>
                      <button
                        className="primary"
                        disabled={blocked || !canStart(game)}
                        onClick={() => dispatch({ type: "start" })}
                      >
                        Enter Meeting Rescue →
                      </button>
                    </>
                  ) : nextKind(game) === "inbox" ? (
                    <>
                      <p className="lead">
                        Your inbox has three new messages. None of them say “no
                        action needed.”
                      </p>
                      <p>
                        Reply to each message. Your three replies become one
                        activity result: 5–6 points earns a Fit, 3–4 is Awkward,
                        and 0–2 is a Misfire.
                      </p>
                      <button
                        className="primary"
                        disabled={blocked || !canStart(game)}
                        onClick={() => dispatch({ type: "start" })}
                      >
                        Open Inbox Triage →
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="board-entry">
                        <div>
                          <p className="section-label">Your work buddy</p>
                          <h2>
                            {game.rank >= 4
                              ? "Put the crew to work."
                              : "Meet Pip, your AI intern."}
                          </h2>
                          <p>
                            Correct answers earn training tokens. Spend them to
                            help Pip improve.
                          </p>
                        </div>
                        <button
                          disabled={blocked || snapshot.directing}
                          onClick={() => setPanel("team")}
                        >
                          Visit Pip →
                        </button>
                      </div>
                      <div className="board-entry">
                        <div>
                          <p className="section-label">
                            A different kind of office problem
                          </p>
                          <h2>Four requests. One plan.</h2>
                          <p>
                            Put deadlines and dependencies in order. Priority
                            Board counts as one activity, just like a
                            conversation.
                          </p>
                        </div>
                        <button
                          disabled={blocked || snapshot.directing}
                          onClick={() => dispatch({ type: "board-start" })}
                        >
                          Open Priority Board →
                        </button>
                      </div>
                      <DirectorControls />
                      <p className="lead">
                        {game.attempt > 1 && game.completed === 0
                          ? "No new badge this time. A fresh set of activities gives you another shot at promotion."
                          : game.completed === 0
                            ? "Your coworker has a question. Choose a situation below to get started."
                            : "Keep going; your review comes after the remaining conversations."}
                      </p>
                      <h2 className="section-label">Choose a scenario</h2>
                      <p className="scenario-help">
                        {availableOffers(game).length === 2
                          ? "Same coworker, two different situations. Pick one to play."
                          : "Pick a situation to play."}
                      </p>
                      {!game.world.cast.some(
                        (a) =>
                          a.person === availableOffers(game)[0]?.npc &&
                          a.state === "present",
                      ) && <p role="status">Your coworker is on the way.</p>}
                      <div
                        className="encounter-list"
                        aria-label="Scenario choices"
                      >
                        {availableOffers(game).map((offer, index) => (
                          <button
                            className="encounter-card"
                            key={offer.id}
                            disabled={
                              blocked ||
                              snapshot.directing ||
                              !canStart(game, offer.id)
                            }
                            onClick={() =>
                              dispatch({ type: "start", questionId: offer.id })
                            }
                          >
                            <span
                              className={`mini-portrait ${PEOPLE[offer.npc].color}`}
                            >
                              <PixelPerson person={offer.npc} />
                            </span>
                            <span>
                              <strong>{scenarioTitle(offer)}</strong>
                              <span>
                                Scenario {index + 1} with{" "}
                                {PEOPLE[offer.npc].name}
                              </span>
                            </span>
                            <span className="card-arrow" aria-hidden="true">
                              ↗
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="footnote">
                        A Fit earns 2 readiness points. Awkward earns 1. A
                        Misfire earns a warning.
                      </p>
                    </>
                  )}
                </>
              ) : game.board &&
                (game.phase === "planning" ||
                  game.phase === "plan-feedback") ? (
                <PriorityBoardPanel
                  game={game}
                  dispatch={dispatch}
                  blocked={blocked}
                />
              ) : (game.phase === "question" || game.phase === "feedback") &&
                question &&
                session ? (
                <>
                  {session.kind === "meeting" && (
                    <p className="section-label">
                      Meeting Rescue:{" "}
                      {session.step === 0
                        ? "Make the opening decision"
                        : "Handle the consequence"}{" "}
                      ({session.step + 1} of 2)
                    </p>
                  )}
                  {session.kind === "inbox" && (
                    <ol className="inbox-queue" aria-label="Inbox messages">
                      {session.questionIds.map((id, index) => (
                        <li
                          key={id}
                          className={
                            index === session.step ? "current-mail" : ""
                          }
                          aria-current={
                            index === session.step ? "step" : undefined
                          }
                        >
                          <span className="mail-number">{index + 1}</span>
                          <span>
                            <strong>
                              {PEOPLE[QUESTION_BY_ID[id].npc].name}
                            </strong>
                            <small>
                              {index < session.answers.length
                                ? "Reply sent"
                                : index === session.step
                                  ? "Open message"
                                  : "Up next"}
                            </small>
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                  <div className="speaker">
                    <span
                      className={`speaker-portrait ${PEOPLE[question.npc].color}`}
                    >
                      <PixelPerson person={question.npc} />
                    </span>
                    <div>
                      <strong>{PEOPLE[question.npc].name}</strong>
                      <span>{PEOPLE[question.npc].role}</span>
                    </div>
                  </div>
                  {session.kind === "ordinary" && (
                    <p className="section-label">
                      {session.encounter
                        ? session.encounter.provider !== "injected"
                          ? "Live AI situation / reviewed replies"
                          : "Injected-provider test situation / reviewed replies"
                        : "Authored situation"}
                    </p>
                  )}
                  <p className="scene-text">{question.scene}</p>
                  <p className="cue">
                    <span>Read the room</span>
                    {question.cue}
                  </p>
                  {game.phase === "question" ? (
                    <div className="choices" aria-label="Choose your reply">
                      <p className="reply-hint">
                        What do you say? Click a reply or press 1, 2, or 3.
                      </p>
                      {orderedChoices(question, game.seed).map((choice, i) => (
                        <button
                          key={choice.id}
                          disabled={blocked}
                          onClick={() =>
                            dispatch({
                              type: "reply",
                              sessionId: session.id,
                              questionId: question.id,
                              choiceId: choice.id,
                            })
                          }
                        >
                          <span className="choice-number" aria-hidden="true">
                            {i + 1}
                          </span>
                          <span>{choice.text}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    selected && (
                      <div className={`feedback grade-${selected.grade}`}>
                        <span className="grade-label">
                          {["Misfire", "Awkward", "Fit"][selected.grade]}
                          {game.outcomeGrade !== null &&
                          session.kind !== "review"
                            ? ` / Activity: ${["Misfire", "Awkward", "Fit"][game.outcomeGrade]}`
                            : ""}
                        </span>
                        <p className="said">You: “{selected.text}”</p>
                        <blockquote>“{selected.reaction}”</blockquote>
                        <p>{selected.explanation}</p>
                        {game.team.training?.lastReward ===
                          `${session.id}:${question.id}` && (
                          <p className="pip-token-reward">
                            +1 training token for Pip!
                          </p>
                        )}
                        {["inbox", "meeting"].includes(session.kind) &&
                          game.outcomeGrade !== null && (
                            <p className="result-note">
                              {session.kind === "meeting"
                                ? "Meeting complete:"
                                : "Inbox cleared:"}{" "}
                              {session.answers.reduce(
                                (sum, answer) =>
                                  sum +
                                  (QUESTION_BY_ID[
                                    answer.questionId
                                  ].choices.find(
                                    (c) => c.id === answer.choiceId,
                                  )?.grade ?? 0),
                                0,
                              )}{" "}
                              / {session.kind === "meeting" ? 4 : 6} reply
                              points. One activity result:{" "}
                              {["Misfire", "Awkward", "Fit"][game.outcomeGrade]}
                              .
                            </p>
                          )}
                        {game.result === "retry" && (
                          <p className="result-note">
                            {session.kind === "review"
                              ? `Passed over for promotion. Your review scored ${game.reviewPoints} out of ${rules.reviewQuestions * 2}; you needed ${rules.reviewPoints}. One warning added. You’ll stay at ${info.title} and start another attempt.`
                              : `Passed over for promotion this round. You earned ${game.readiness} of the ${rules.readiness} readiness points needed. You’ll stay at ${info.title} and try a fresh set of activities.`}
                          </p>
                        )}
                        {game.result === "review-ready" && (
                          <p className="result-note">
                            Review unlocked. Mara would like a word. A
                            constructive one, hopefully.
                          </p>
                        )}
                        {game.result === "demoted" && (
                          <p className="result-note">
                            That’s the second warning. You’re back at{" "}
                            {info.title} with a fresh attempt and no warnings.
                            Your phrasebook and experience stay with you.
                          </p>
                        )}
                        {game.result === "fired" && (
                          <p className="result-note">
                            That’s the second warning. Your exit interview is
                            next.
                          </p>
                        )}
                        {game.result === "promoted" && (
                          <p className="result-note">
                            Review passed: {game.reviewPoints} /{" "}
                            {game.active!.questionIds.length * 2}. Your new
                            badge is ready.
                          </p>
                        )}
                        <button
                          className="primary"
                          disabled={blocked}
                          onClick={() =>
                            dispatch({
                              type: "continue",
                              sessionId: session.id,
                            })
                          }
                        >
                          {game.result === "promoted"
                            ? "Collect your promotion"
                            : game.result === "fired"
                              ? "Attend exit interview"
                              : game.result === "retry"
                                ? "Start another attempt"
                                : "Continue"}{" "}
                          →
                        </button>
                      </div>
                    )
                  )}
                </>
              ) : promoted ? (
                <>
                  <span className="promotion-stamp">PROMOTED</span>
                  <p className="lead">
                    {game.rank === 2
                      ? "Engineer, officially. Mara even spelled your name right."
                      : finished
                        ? "CEO. The view is better. The questions still need answers."
                        : (
                            {
                              3: "Senior Engineer. You're the person people ask when the checklist stops helping.",
                              4: "Team Lead. You've got a team. Now they need a plan.",
                              5: "Manager. Your calendar has expanded to fill the promotion.",
                              6: "Director. More windows, and fewer questions you can pass to someone else.",
                              7: "Vice President. The next update is leaving your department.",
                            } as Record<number, string>
                          )[game.rank]}
                  </p>
                  <p>
                    {finished
                      ? "Robin brings your first-day mug upstairs. Jo asks for the next plan. Dev has made a spreadsheet for the celebration. Mara would like everyone back at work by eleven."
                      : "The promotion's official. Your new office is ready."}
                  </p>
                  <div className="recap">
                    <span>
                      <RecapNumber value={game.totals.fits} /> Fits
                    </span>
                    <span>
                      <RecapNumber value={game.totals.awkward} /> Awkward
                    </span>
                    <span>
                      <RecapNumber value={game.learning.discovered.length} />{" "}
                      phrases discovered
                    </span>
                  </div>
                  <p>
                    {finished
                      ? "Career complete. You can revisit your phrasebook or start a fresh career with what you've learned."
                      : `Continue as ${info.title}: ${rules.outcomes} activities, ${rules.readiness} readiness points and a ${rules.reviewQuestions}-question review.`}
                  </p>
                  <div className="actions">
                    {!finished && (
                      <button
                        className="primary"
                        disabled={blocked}
                        onClick={() =>
                          dispatch({
                            type:
                              game.rank === 2
                                ? "enter-engineer"
                                : "enter-chapter",
                          })
                        }
                      >
                        Begin {info.title} chapter →
                      </button>
                    )}
                    <button onClick={() => setPanel("journal")}>
                      Open your phrasebook
                    </button>
                    <button onClick={newCareer}>Try another career</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="lead">
                    Your badge has stopped working. The exit interview is
                    surprisingly well scheduled.
                  </p>
                  <blockquote>
                    “We’re going in a different direction. Mostly toward the
                    door.”
                  </blockquote>
                  <p>
                    You keep your phrasebook and what you’ve learned. A new
                    career starts with no warnings.
                  </p>
                  <div className="actions">
                    <button
                      className="primary"
                      onClick={() => start(temporary)}
                    >
                      Try another company →
                    </button>
                    <button onClick={() => setPanel("journal")}>
                      Review your phrasebook
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </main>
      <footer>
        <Link href="/">Back to reception</Link>
        {" / "}
        <Link href="/privacy">Privacy</Link>
      </footer>
      {panel && (
        <Modal
          title={
            panel === "team"
              ? "Pip"
              : panel === "journal"
                ? "Your phrasebook"
                : panel === "settings"
                  ? "Make yourself comfortable"
                  : panel === "clear"
                    ? "Clear this browser save?"
                    : "Start a new career?"
          }
          close={() => setPanel(null)}
        >
          {demo && (
            <p className="footnote">
              {demo === "phrasebook"
                ? `Sample phrasebook: all ${PHRASES.length} cards are unlocked here. Your saved career and discoveries stay as they were.`
                : demo === "experienced-intern"
                  ? "Recorded Manager demo: three live AI jobs and one saved habit. Career progress is prepared; the job results and lesson are real recordings. Your saved career stays untouched."
                  : ["intern", "team", "portfolio"].includes(demo)
                    ? "Temporary demo with 3 sample training tokens. Pip starts at level 0 in every skill. Your saved career stays untouched."
                    : "Temporary demo. Your saved career stays untouched."}
            </p>
          )}
          {panel === "team" ? (
            <TeamDesk
              onClose={() => setPanel(null)}
              demo={!!demo}
              experiencedDemo={demo === "experienced-intern"}
            />
          ) : panel === "journal" ? (
            <>
              {!game?.learning.discovered.length ? (
                <p>
                  Nothing here yet. Play a conversation to discover your first
                  phrases.
                </p>
              ) : (
                <div className="journal-list">
                  {game.learning.discovered.map((id) => {
                    const phrase = PHRASE_BY_ID[id];
                    return (
                      <article key={id}>
                        <h3>{phrase.text}</h3>
                        <p>{phrase.meaning}</p>
                        <p>
                          <strong>Fits when:</strong> {phrase.fit}
                        </p>
                        <p>
                          <strong>Watch out:</strong> {phrase.misuse}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          ) : panel === "settings" ? (
            <>
              <label className="setting">
                <input
                  type="checkbox"
                  checked={settings.readable}
                  onChange={(e) =>
                    gameStore.settings({ readable: e.target.checked })
                  }
                />
                <span>
                  <strong>Readable text</strong>
                  <span>Larger type and simpler window lettering.</span>
                </span>
              </label>
              <label className="setting">
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) =>
                    gameStore.settings({ reducedMotion: e.target.checked })
                  }
                />
                <span>
                  <strong>Reduce motion</strong>
                  <span>Skip decorative gestures and walking cycles.</span>
                </span>
              </label>
              <p className="footnote">
                There’s no sound and no timed questions. Progress stays in this
                browser.
              </p>
              {!temporary && (
                <button className="danger" onClick={() => setPanel("clear")}>
                  Clear save and phrasebook
                </button>
              )}
            </>
          ) : panel === "replace" ? (
            <>
              <p>
                Your current career will be replaced. You’ll keep discovered
                phrases, learning, and settings. Warnings and progress start
                over.
              </p>
              <div className="actions">
                <button className="primary" onClick={() => start(temporary)}>
                  Start new career
                </button>
                <button onClick={() => setPanel(null)}>
                  Keep current career
                </button>
              </div>
            </>
          ) : (
            <>
              <p>
                This removes your career, phrasebook, and settings from this
                browser. It can’t be undone.
              </p>
              <div className="actions">
                <button
                  className="danger"
                  onClick={() => {
                    if (temporary) return;
                    gameStore.clear();
                    setPanel(null);
                    router.push("/");
                  }}
                >
                  Clear everything
                </button>
                <button onClick={() => setPanel("settings")}>
                  Keep my save
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}

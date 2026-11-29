"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PEOPLE,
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
type Panel = "journal" | "settings" | "replace" | "clear" | null;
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
export default function Game({ play = false }: { play?: boolean }) {
  const snapshot = useGameStore();
  const { game, settings, loaded, notice, blocked, temporary } = snapshot;
  const [panel, setPanel] = useState<Panel>(null);
  const [stageAction, setStageAction] = useState({ kind: "restore", id: 0 });
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const hasGame = !!game;
  const phase = game?.phase;
  const step = game?.active?.step;
  const previousPhase = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (play && hasGame) {
      if (phase === "office" && previousPhase.current === "feedback")
        document.querySelector<HTMLElement>(".walkable-office")?.focus();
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
  const title = !inPlay
    ? "Your first day at Synergia."
    : promoted
      ? "New title. Same coffee."
      : game.phase === "fired"
        ? "A brief career. A strong exit."
        : game.phase === "office"
          ? "Welcome to the floor, Jules."
          : (question?.topic ?? "Your first day");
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
          {engineer
            ? "Chapter 02 / More than a title"
            : "Chapter 01 / The first floor"}
        </span>
      </header>
      <div className="toolbar">
        <Link href="/" className="game-name">
          Corporate Ladder
        </Link>
        <span className="source-label">Story mode</span>
        <div className="tools">
          <button className="quiet" onClick={() => setPanel("journal")}>
            Phrasebook{game ? ` (${game.learning.discovered.length})` : ""}
          </button>
          <button className="quiet" onClick={() => setPanel("settings")}>
            Settings
          </button>
        </div>
      </div>
      <main id="main-content" tabIndex={-1}>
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
                game && (
                  <button onClick={() => gameStore.retrySave()}>
                    Retry saving
                  </button>
                )
              )}
            </div>
          </aside>
        )}
        <div className="game-grid">
          <aside className="personnel">
            <div className="file-tab">PLAYER STATUS</div>
            <div className="id-photo">
              <PixelPerson person="jules" />
            </div>
            <p className="id-name">Jules</p>
            <p className="id-role">
              {game?.rank === 3
                ? "Senior Engineer"
                : game?.rank === 2
                  ? "Engineer"
                  : "Junior Engineer"}
            </p>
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
              <span>Ready for review</span>
              <strong>{game?.readiness ?? 0} pts</strong>
              <progress
                value={Math.min(game?.readiness ?? 0, rules.readiness)}
                max={rules.readiness}
                aria-label="Ready for review"
              />
              <p>
                {game?.completed ?? 0} of {rules.outcomes} activities complete
              </p>
            </div>
            <div className="warning-status">
              <span>Warnings</span>
              <strong>{game?.warnings ?? 0} / 2</strong>
              <p>
                {engineer
                  ? "Two warnings return you to Junior."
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
                  paused={!!panel || blocked}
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
                      ? "Goal: Senior Engineer"
                      : "Goal: earn your first promotion"}
                </span>
              </div>
              <aside className="assignment">
                <div className="assignment-title">
                  {engineer ? "Engineer.txt" : "Orientation.txt"}
                </div>
                <h2>Today’s to-do</h2>
                <ol>
                  <li
                    className={(game?.completed ?? 0) >= 1 ? "task-done" : ""}
                  >
                    {engineer ? "Handle a team decision" : "Meet the team"}
                  </li>
                  <li
                    className={(game?.completed ?? 0) >= 2 ? "task-done" : ""}
                  >
                    Clear your inbox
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
                    ? "Two warnings mean a return to Junior."
                    : "Two warnings mean an awkward exit."}
                </p>
              </aside>
            </div>
            <div className="story-panel">
              <div className="dialogue-title">
                {session?.kind === "inbox"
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
                  <p className="footnote">
                    Written encounters, saved in this browser. Live AI and the
                    upper floors are still to come.
                  </p>
                </>
              ) : game.phase === "office" ? (
                <>
                  {nextKind(game) === "review" ? (
                    <>
                      <p className="lead">
                        Mara has noticed your progress. She has two questions, a
                        clipboard, and somewhere else to be.
                      </p>
                      <p>
                        Score at least 3 out of 4 in the review to become
                        {engineer ? " a Senior Engineer" : " an Engineer"}. A
                        failed review adds one warning.
                      </p>
                      <button
                        className="primary"
                        disabled={blocked || !canStart(game)}
                        onClick={() => dispatch({ type: "start" })}
                      >
                        Enter promotion review →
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
                      <p className="lead">
                        {game.attempt > 1 && game.completed === 0
                          ? "A fresh attempt. Same desk, a little more experience."
                          : game.completed === 0
                            ? "The printer is jammed. The coffee is questionable. Someone already wants to touch base."
                            : "Inbox handled. Keep going; your review comes after the remaining conversations."}
                      </p>
                      <p className="section-label">
                        {game.world.cast.some(
                          (a) =>
                            a.person === availableOffers(game)[0]?.npc &&
                            a.state === "present",
                        )
                          ? "Who will you talk to?"
                          : "Your coworker is on the way."}
                      </p>
                      <div className="encounter-list">
                        {availableOffers(game).map((offer) => (
                          <button
                            className="encounter-card"
                            key={offer.id}
                            disabled={blocked || !canStart(game, offer.id)}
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
                              <strong>{PEOPLE[offer.npc].name}</strong>
                              <span>{offer.topic}</span>
                            </span>
                            <span className="card-arrow" aria-hidden="true">
                              ↗
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="footnote">
                        A good Fit earns 2 readiness. Awkward earns 1. A Misfire
                        earns a warning.
                      </p>
                    </>
                  )}
                </>
              ) : (game.phase === "question" || game.phase === "feedback") &&
                question &&
                session ? (
                <>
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
                        {session.kind === "inbox" &&
                          game.outcomeGrade !== null && (
                            <p className="result-note">
                              Inbox cleared:{" "}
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
                              / 6 reply points. One activity result:{" "}
                              {["Misfire", "Awkward", "Fit"][game.outcomeGrade]}
                              .
                            </p>
                          )}
                        {game.result === "retry" && (
                          <p className="result-note">
                            {session.kind === "review"
                              ? "The review didn’t pass. One warning; a fresh attempt starts next."
                              : "Not quite enough readiness. You’ll keep what you learned and try a fresh set of activities."}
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
                            That’s the second warning. You’re back at Junior
                            with a fresh attempt and no warnings. Your
                            phrasebook and experience stay with you.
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
                            Review passed: {game.reviewPoints} / 4. Your new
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
                    {game.rank === 3
                      ? "Senior Engineer. Your decisions now come with a larger distribution list."
                      : "Engineer, officially. Mara even spelled your name right."}
                  </p>
                  <p>
                    {game.rank === 3
                      ? "You made the tradeoffs, owned the repairs, and gave people answers they could use. Mara has approved the title. The printer is withholding comment."
                      : "You read the room, survived the inbox, and earned your first promotion. The printer remains unimpressed."}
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
                    {game.rank === 2
                      ? "Your first promotion is earned. Ready for a fuller inbox and decisions that leave the team chat?"
                      : "You’ve reached the end of the Engineer chapter. Senior Engineer work and the live director are still to come."}
                  </p>
                  <div className="actions">
                    {game.rank === 2 && (
                      <button
                        className="primary"
                        disabled={blocked}
                        onClick={() => dispatch({ type: "enter-engineer" })}
                      >
                        Begin Engineer chapter →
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
      </footer>
      {panel && (
        <Modal
          title={
            panel === "journal"
              ? "Your phrasebook"
              : panel === "settings"
                ? "Make yourself comfortable"
                : panel === "clear"
                  ? "Clear this browser save?"
                  : "Start a new career?"
          }
          close={() => setPanel(null)}
        >
          {panel === "journal" ? (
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
                This chapter has no sound and no timers. Progress stays in this
                browser.
              </p>
              <button className="danger" onClick={() => setPanel("clear")}>
                Clear save and phrasebook
              </button>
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

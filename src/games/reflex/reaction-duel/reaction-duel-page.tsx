import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, Zap } from "lucide-react";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { GameSession } from "../../../platform/session/game-session";
import { usePersistentSessionSnapshot } from "../../../platform/session/use-persistent-session-snapshot";
import { translate, type MessageKey } from "../../../platform/localization/messages";
import { Button, Card, PersistenceNotice } from "../../../shared/ui";
import { reactionDuelModule, type ReactionDuelAction, type ReactionDuelState } from "./engine";

type SignalState = "waiting" | "go";
type FeedbackState = "tooEarly" | "reactionRecorded" | null;

export function ReactionDuelPage() {
  const { settings } = useAppSettings();
  const t = useCallback((key: MessageKey) => translate(settings.locale, key), [settings.locale]);
  const [playerNames, setPlayerNames] = useState(() => [t("playerOne"), t("playerTwo")]);
  const players = useMemo(() => [
    { id: "player-1", name: playerNames[0]!.trim() || "Player 1" },
    { id: "player-2", name: playerNames[1]!.trim() || "Player 2" },
  ], [playerNames]);
  const session = useMemo(
    () => new GameSession<ReactionDuelState, ReactionDuelAction>(reactionDuelModule, players),
    [players],
  );

  return <ReactionDuelSession
    session={session}
    players={players}
    playerNames={playerNames}
    setPlayerNames={setPlayerNames}
    t={t}
    persian={settings.locale === "fa"}
  />;
}

function ReactionDuelSession({
  session, players, playerNames, setPlayerNames, t, persian,
}: {
  readonly session: GameSession<ReactionDuelState, ReactionDuelAction>;
  readonly players: readonly { readonly id: string; readonly name: string }[];
  readonly playerNames: readonly string[];
  readonly setPlayerNames: Dispatch<SetStateAction<string[]>>;
  readonly t: (key: MessageKey) => string;
  readonly persian: boolean;
}) {
  const { snapshot, persistenceStatus, persistenceError } = usePersistentSessionSnapshot(session);
  const sessionPlayers = snapshot.players.length > 0 ? snapshot.players : players;
  const [signal, setSignal] = useState<SignalState>("waiting");
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const signalAt = useRef<number | null>(null);
  const activePlayer = sessionPlayers.find((player) => player.id === snapshot.currentPlayerId);
  const gameState = snapshot.state;
  const isPlaying = snapshot.status === "playing";
  const isFinished = snapshot.status === "finished";

  useEffect(() => {
    if (persistenceStatus !== "restored" || snapshot.status !== "ready") return;
    const restoredNames = sessionPlayers.map((player) => player.name);
    if (restoredNames.some((name, index) => name !== playerNames[index])) setPlayerNames(restoredNames);
  }, [persistenceStatus, snapshot.status, snapshot.revision, playerNames, setPlayerNames]);



  useEffect(() => {
    if (!isPlaying || !snapshot.currentPlayerId) return;
    signalAt.current = null;
    const delay = 1100 + Math.floor(Math.random() * 1900);
    const timeout = window.setTimeout(() => {
      signalAt.current = performance.now();
      setSignal("go");
      setFeedback(null);
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [isPlaying, snapshot.currentPlayerId, snapshot.revision]);

  const startGame = () => {
    if (persistenceStatus === "loading" || session.snapshot().status !== "ready") return;
    setSignal("waiting");
    setFeedback(null);
    signalAt.current = null;
    session.start();
  };

  const react = () => {
    if (!isPlaying || !snapshot.currentPlayerId) return;
    const falseStart = signal !== "go" || signalAt.current === null;
    const milliseconds = falseStart ? 0 : Math.max(1, Math.round(performance.now() - signalAt.current!));
    const action: ReactionDuelAction = { type: "record-reaction", milliseconds, falseStart };
    const result = session.applyAction(snapshot.currentPlayerId, action);
    if (!result.ok) return;
    setFeedback(falseStart ? "tooEarly" : "reactionRecorded");
    setSignal("waiting");
    signalAt.current = null;
  };

  const rematch = () => {
    setSignal("waiting");
    setFeedback(null);
    signalAt.current = null;
    session.reset();
    session.start();
  };

  const gameResult = snapshot.result;
  const winner = gameResult?.type === "win"
    ? sessionPlayers.find((player) => player.id === gameResult.winnerId)
    : null;

  return (
    <div className={`game-page${persian ? " app--rtl" : ""}`} dir={persian ? "rtl" : "ltr"}>
      <header className="game-topbar">
        <a className="game-back-link" href="#/">{persian ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}{t("backToArcade")}</a>
        <span className="game-brand">ARAZ <strong>DUO</strong></span>
        <span className="game-pack-label">REFLEX / 01</span>
      </header>

      <section className="game-layout">
        <PersistenceNotice status={persistenceStatus} hasActiveSave={snapshot.status !== "ready"} error={persistenceError} t={t} />
        <div className="game-intro">
          <div className="eyebrow"><Zap size={13} aria-hidden="true" />{t("packReflex")}</div>
          <h1>{t("reactionDuel")}<span>.</span></h1>
          <p>{t("reactionDuelSubtitle")}</p>
        </div>

        <div className="game-players">
          {sessionPlayers.map((player, index) => (
            <Card className={`game-player-card${snapshot.currentPlayerId === player.id ? " is-active" : ""}`} key={player.id}>
              <div className="game-player-heading">
                <span className={index === 0 ? "player-avatar player-avatar--lime" : "player-avatar player-avatar--pink"}>{index + 1}</span>
                <label htmlFor={`player-name-${index}`}>{t(index === 0 ? "playerOne" : "playerTwo")}</label>
              </div>
              <input
                id={`player-name-${index}`}
                value={playerNames[index]}
                maxLength={24}
                disabled={snapshot.status !== "ready"}
                onChange={(event) => setPlayerNames((current) => current.map((name, nameIndex) => nameIndex === index ? event.target.value : name))}
              />
              <div className="game-player-stats">
                <span>{t("score")}</span><strong>{gameState?.scores[player.id] ?? 0}</strong>
                <span>{t("attempts")}</span><strong>{gameState?.attempts[player.id] ?? 0}/5</strong>
              </div>
              <div className="game-player-best">
                <span>{t("bestTime")}</span>
                <strong>{gameState?.bestTimes[player.id] === null || gameState?.bestTimes[player.id] === undefined
                  ? "—"
                  : `${gameState.bestTimes[player.id]} ${t("milliseconds")}`}</strong>
              </div>
            </Card>
          ))}
        </div>

        <Card className="reaction-arena">
          {snapshot.status === "ready" ? (
            <div className="reaction-ready">
              <span className="reaction-icon"><Zap size={25} aria-hidden="true" /></span>
              <h2>{t("readyToReact")}</h2>
              <p>{t("reactionRules")}</p>
              <Button size="lg" disabled={persistenceStatus === "loading"} onClick={startGame}>{t("startGame")}</Button>
            </div>
          ) : null}

          {isPlaying ? (
            <div className="reaction-active">
              <div className="current-turn">{t("currentPlayer")}: <strong>{activePlayer?.name}</strong></div>
              <button
                type="button"
                className={`reaction-pad reaction-pad--${signal}`}
                onClick={react}
                aria-label={signal === "go" ? t("tapNow") : t("waitingForSignal")}
              >
                <span>{signal === "go" ? <Zap size={42} aria-hidden="true" /> : <span className="reaction-pulse" />}</span>
                <strong>{signal === "go" ? t("tapNow") : t("waitingForSignal")}</strong>
              </button>
              <p className="reaction-feedback" role="status" aria-live="polite">
                {feedback ? t(feedback) : signal === "go" ? t("signalReady") : t("focusMessage")}
              </p>
            </div>
          ) : null}

          {isFinished ? (
            <div className="reaction-result">
              <span className="reaction-icon"><Zap size={25} aria-hidden="true" /></span>
              <div className="eyebrow">{t("gameComplete")}</div>
              <h2>{winner ? t("winnerResult").replace("{name}", winner.name) : t("drawResult")}</h2>
              <p>{t("finalScore")}: {players[0]!.name} {gameState?.scores[players[0]!.id]} · {players[1]!.name} {gameState?.scores[players[1]!.id]}</p>
              <Button size="lg" onClick={rematch}>{t("rematch")}</Button>
            </div>
          ) : null}
        </Card>

        <div className="game-footnote"><span>{t("localPlayLabel")}</span><span>•</span><span>{t("fiveAttempts")}</span></div>
      </section>
    </div>
  );
}

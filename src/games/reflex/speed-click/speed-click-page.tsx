import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, MousePointerClick, Timer, Zap } from "lucide-react";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { GameSession } from "../../../platform/session/game-session";
import { usePersistentSessionSnapshot } from "../../../platform/session/use-persistent-session-snapshot";
import { translate, type MessageKey } from "../../../platform/localization/messages";
import { Button, Card, PersistenceNotice } from "../../../shared/ui";
import { speedClickModule, type SpeedClickAction, type SpeedClickState } from "./engine";

const ROUND_DURATION_MS = 10_000;

export function SpeedClickPage() {
  const { settings } = useAppSettings();
  const t = useCallback((key: MessageKey) => translate(settings.locale, key), [settings.locale]);
  const [playerNames, setPlayerNames] = useState(() => [t("playerOne"), t("playerTwo")]);
  const players = useMemo(() => [
    { id: "player-1", name: playerNames[0]!.trim() || "Player 1" },
    { id: "player-2", name: playerNames[1]!.trim() || "Player 2" },
  ], [playerNames]);
  const session = useMemo(
    () => new GameSession<SpeedClickState, SpeedClickAction>(speedClickModule, players),
    [players],
  );

  return <SpeedClickSession
    session={session}
    players={players}
    playerNames={playerNames}
    setPlayerNames={setPlayerNames}
    t={t}
    persian={settings.locale === "fa"}
  />;
}

function SpeedClickSession({
  session, players, playerNames, setPlayerNames, t, persian,
}: {
  readonly session: GameSession<SpeedClickState, SpeedClickAction>;
  readonly players: readonly { readonly id: string; readonly name: string }[];
  readonly playerNames: readonly string[];
  readonly setPlayerNames: Dispatch<SetStateAction<string[]>>;
  readonly t: (key: MessageKey) => string;
  readonly persian: boolean;
}) {
  const { snapshot, persistenceStatus, persistenceError } = usePersistentSessionSnapshot(session);
  const sessionPlayers = snapshot.players.length > 0 ? snapshot.players : players;
  const [roundActive, setRoundActive] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [remainingMs, setRemainingMs] = useState(ROUND_DURATION_MS);
  const [roundRecorded, setRoundRecorded] = useState(false);
  const clicksRef = useRef(0);
  const deadlineRef = useRef(0);
  const roundActiveRef = useRef(false);
  const activePlayer = sessionPlayers.find((player) => player.id === snapshot.currentPlayerId);
  const gameState = snapshot.state;
  const isPlaying = snapshot.status === "playing";
  const isFinished = snapshot.status === "finished";

  useEffect(() => {
    if (persistenceStatus !== "restored" || snapshot.status !== "ready") return;
    const restoredNames = sessionPlayers.map((player) => player.name);
    if (restoredNames.some((name, index) => name !== playerNames[index])) setPlayerNames(restoredNames);
  }, [persistenceStatus, snapshot.status, snapshot.revision, playerNames, setPlayerNames]);



  const finishRound = useCallback(() => {
    if (!roundActiveRef.current) return;
    roundActiveRef.current = false;
    setRoundActive(false);
    const playerId = session.snapshot().currentPlayerId;
    if (playerId) session.applyAction(playerId, { type: "record-round", clicks: clicksRef.current });
    setRoundRecorded(true);
  }, [session]);

  useEffect(() => {
    if (!roundActive) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, deadlineRef.current - performance.now());
      setRemainingMs(remaining);
      if (remaining <= 0) finishRound();
    }, 50);
    return () => window.clearInterval(interval);
  }, [roundActive, finishRound]);

  const startGame = () => {
    if (persistenceStatus === "loading" || session.snapshot().status !== "ready") return;
    setRoundRecorded(false);
    session.start();
  };

  const startRound = () => {
    if (!isPlaying || roundActive) return;
    clicksRef.current = 0;
    setClicks(0);
    setRemainingMs(ROUND_DURATION_MS);
    setRoundRecorded(false);
    deadlineRef.current = performance.now() + ROUND_DURATION_MS;
    roundActiveRef.current = true;
    setRoundActive(true);
  };

  const clickPad = () => {
    if (!roundActiveRef.current) return;
    if (performance.now() >= deadlineRef.current) {
      finishRound();
      return;
    }
    if (clicksRef.current >= 1000) return;
    clicksRef.current += 1;
    setClicks(clicksRef.current);
  };

  const rematch = () => {
    roundActiveRef.current = false;
    setRoundActive(false);
    setClicks(0);
    clicksRef.current = 0;
    setRemainingMs(ROUND_DURATION_MS);
    setRoundRecorded(false);
    session.reset();
    session.start();
  };

  const result = snapshot.result;
  const winner = result?.type === "win"
    ? sessionPlayers.find((player) => player.id === result.winnerId)
    : null;

  return (
    <div className={`game-page${persian ? " app--rtl" : ""}`} dir={persian ? "rtl" : "ltr"}>
      <header className="game-topbar">
        <a className="game-back-link" href="#/">{persian ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}{t("backToArcade")}</a>
        <span className="game-brand">ARAZ <strong>DUO</strong></span>
        <span className="game-pack-label">REFLEX / 02</span>
      </header>

      <section className="game-layout">
        <PersistenceNotice status={persistenceStatus} hasActiveSave={snapshot.status !== "ready"} error={persistenceError} t={t} />
        <div className="game-intro">
          <div className="eyebrow"><MousePointerClick size={13} aria-hidden="true" />{t("packReflex")}</div>
          <h1>{t("speedClick")}<span>.</span></h1>
          <p>{t("speedClickSubtitle")}</p>
        </div>

        <div className="game-players">
          {sessionPlayers.map((player, index) => (
            <Card className={`game-player-card${snapshot.currentPlayerId === player.id ? " is-active" : ""}`} key={player.id}>
              <div className="game-player-heading">
                <span className={index === 0 ? "player-avatar player-avatar--lime" : "player-avatar player-avatar--pink"}>{index + 1}</span>
                <label htmlFor={`speed-player-name-${index}`}>{t(index === 0 ? "playerOne" : "playerTwo")}</label>
              </div>
              <input
                id={`speed-player-name-${index}`}
                value={playerNames[index]}
                maxLength={24}
                disabled={snapshot.status !== "ready"}
                onChange={(event) => setPlayerNames((current) => current.map((name, nameIndex) => nameIndex === index ? event.target.value : name))}
              />
              <div className="game-player-stats">
                <span>{t("score")}</span><strong>{gameState?.totalClicks[player.id] ?? 0}</strong>
                <span>{t("attempts")}</span><strong>{gameState?.rounds[player.id] ?? 0}/3</strong>
              </div>
              <div className="game-player-best">
                <span>{t("bestRound")}</span><strong>{gameState?.bestRound[player.id] ?? 0} {t("clicks")}</strong>
              </div>
            </Card>
          ))}
        </div>

        <Card className="reaction-arena speed-click-arena">
          {snapshot.status === "ready" ? (
            <div className="reaction-ready">
              <span className="reaction-icon"><MousePointerClick size={25} aria-hidden="true" /></span>
              <h2>{t("readyToClick")}</h2>
              <p>{t("speedClickRules")}</p>
              <Button size="lg" disabled={persistenceStatus === "loading"} onClick={startGame}>{t("startGame")}</Button>
            </div>
          ) : null}

          {isPlaying ? (
            <div className="reaction-active">
              <div className="current-turn">{t("currentPlayer")}: <strong>{activePlayer?.name}</strong></div>
              {!roundActive ? (
                <div className="speed-round-ready">
                  <span className="reaction-icon"><Timer size={25} aria-hidden="true" /></span>
                  <h2>{roundRecorded ? t("roundRecorded") : t("waitingRound")}</h2>
                  <p>{t("attempts")}: {gameState?.rounds[activePlayer?.id ?? ""] ?? 0}/3</p>
                  <Button size="lg" onClick={startRound}>{t("startRound")}</Button>
                </div>
              ) : (
                <>
                  <div className="speed-timer" role="timer" aria-label={t("timeLeft")}>{(remainingMs / 1000).toFixed(1)}s</div>
                  <button type="button" className="speed-click-pad" onClick={clickPad} aria-label={t("clickFast")}>
                    <MousePointerClick size={40} aria-hidden="true" />
                    <strong>{t("clickFast")}</strong>
                    <span>{clicks}</span>
                  </button>
                  <p className="reaction-feedback" aria-live="off">{t("timeLeft")}: {Math.ceil(remainingMs / 1000)}s</p>
                </>
              )}
            </div>
          ) : null}

          {isFinished ? (
            <div className="reaction-result">
              <span className="reaction-icon"><Zap size={25} aria-hidden="true" /></span>
              <div className="eyebrow">{t("gameComplete")}</div>
              <h2>{winner ? t("winnerResult").replace("{name}", winner.name) : t("drawResult")}</h2>
              <p>{t("finalScore")}: {players[0]!.name} {gameState?.totalClicks[players[0]!.id]} · {players[1]!.name} {gameState?.totalClicks[players[1]!.id]}</p>
              <Button size="lg" onClick={rematch}>{t("rematch")}</Button>
            </div>
          ) : null}
        </Card>

        <div className="game-footnote"><span>{t("localPlayLabel")}</span><span>•</span><span>{t("threeRounds")}</span></div>
      </section>
    </div>
  );
}

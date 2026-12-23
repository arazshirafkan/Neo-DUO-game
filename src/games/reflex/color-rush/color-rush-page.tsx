import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, Palette, Zap } from "lucide-react";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { GameSession } from "../../../platform/session/game-session";
import { usePersistentSessionSnapshot } from "../../../platform/session/use-persistent-session-snapshot";
import { translate, type MessageKey } from "../../../platform/localization/messages";
import { Button, Card, PersistenceNotice } from "../../../shared/ui";
import { colorRushModule, type ColorId, type ColorRushAction, type ColorRushState } from "./engine";

const ROUND_DURATION_MS = 5000;
const COLORS = [
  { id: "red", key: "colorRed", value: "#ff667d" },
  { id: "blue", key: "colorBlue", value: "#66a8ff" },
  { id: "green", key: "colorGreen", value: "#78dca0" },
  { id: "yellow", key: "colorYellow", value: "#f4d45f" },
  { id: "purple", key: "colorPurple", value: "#b69aff" },
  { id: "orange", key: "colorOrange", value: "#ffad67" },
] as const;

export function ColorRushPage() {
  const { settings } = useAppSettings();
  const t = useCallback((key: MessageKey) => translate(settings.locale, key), [settings.locale]);
  const [playerNames, setPlayerNames] = useState(() => [t("playerOne"), t("playerTwo")]);
  const players = useMemo(() => [
    { id: "player-1", name: playerNames[0]!.trim() || "Player 1" },
    { id: "player-2", name: playerNames[1]!.trim() || "Player 2" },
  ], [playerNames]);
  const session = useMemo(
    () => new GameSession<ColorRushState, ColorRushAction>(colorRushModule, players),
    [players],
  );

  return <ColorRushSession session={session} players={players} playerNames={playerNames} setPlayerNames={setPlayerNames} t={t} persian={settings.locale === "fa"} />;
}

function ColorRushSession({
  session, players, playerNames, setPlayerNames, t, persian,
}: {
  readonly session: GameSession<ColorRushState, ColorRushAction>;
  readonly players: readonly { readonly id: string; readonly name: string }[];
  readonly playerNames: readonly string[];
  readonly setPlayerNames: Dispatch<SetStateAction<string[]>>;
  readonly t: (key: MessageKey) => string;
  readonly persian: boolean;
}) {
  const { snapshot, persistenceStatus, persistenceError } = usePersistentSessionSnapshot(session);
  const sessionPlayers = snapshot.players.length > 0 ? snapshot.players : players;
  const [roundActive, setRoundActive] = useState(false);
  const [remainingMs, setRemainingMs] = useState(ROUND_DURATION_MS);
  const [feedback, setFeedback] = useState<"correctAnswer" | "wrongAnswer" | null>(null);
  const deadlineRef = useRef(0);
  const roundActiveRef = useRef(false);
  const activePlayer = sessionPlayers.find((player) => player.id === snapshot.currentPlayerId);
  const state = snapshot.state;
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
    if (playerId) session.applyAction(playerId, { type: "answer", colorId: null, responseMs: ROUND_DURATION_MS });
    setFeedback("wrongAnswer");
  }, [session]);

  useEffect(() => {
    if (!roundActive) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, deadlineRef.current - performance.now());
      setRemainingMs(remaining);
      if (remaining <= 0) finishRound();
    }, 40);
    return () => window.clearInterval(interval);
  }, [roundActive, finishRound]);

  const startGame = () => {
    if (persistenceStatus === "loading" || session.snapshot().status !== "ready") return;
    setFeedback(null);
    session.start();
  };

  const startRound = () => {
    if (!isPlaying || roundActive) return;
    setRemainingMs(ROUND_DURATION_MS);
    setFeedback(null);
    deadlineRef.current = performance.now() + ROUND_DURATION_MS;
    roundActiveRef.current = true;
    setRoundActive(true);
  };

  const answer = (colorId: ColorId, eventTime: number) => {
    if (!roundActiveRef.current || !snapshot.currentPlayerId || !state?.challenge) return;
    const now = eventTime;
    if (now >= deadlineRef.current) {
      finishRound();
      return;
    }
    const responseMs = Math.max(1, Math.round(now - (deadlineRef.current - ROUND_DURATION_MS)));
    const correct = colorId === state.challenge.target;
    roundActiveRef.current = false;
    const result = session.applyAction(snapshot.currentPlayerId, { type: "answer", colorId, responseMs });
    if (!result.ok) {
      roundActiveRef.current = true;
      return;
    }
    setRoundActive(false);
    setFeedback(correct ? "correctAnswer" : "wrongAnswer");
  };

  const rematch = () => {
    roundActiveRef.current = false;
    setRoundActive(false);
    setFeedback(null);
    setRemainingMs(ROUND_DURATION_MS);
    session.reset();
    session.start();
  };

  const result = snapshot.result;
  const winner = result?.type === "win" ? sessionPlayers.find((player) => player.id === result.winnerId) : null;
  const targetColor = COLORS.find((color) => color.id === state?.challenge.target);

  return (
    <div className={`game-page${persian ? " app--rtl" : ""}`} dir={persian ? "rtl" : "ltr"}>
      <header className="game-topbar">
        <a className="game-back-link" href="#/">{persian ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}{t("backToArcade")}</a>
        <span className="game-brand">ARAZ <strong>DUO</strong></span>
        <span className="game-pack-label">REFLEX / 03</span>
      </header>
      <section className="game-layout">
        <PersistenceNotice status={persistenceStatus} hasActiveSave={snapshot.status !== "ready"} error={persistenceError} t={t} />
        <div className="game-intro"><div className="eyebrow"><Palette size={13} />{t("packReflex")}</div><h1>{t("colorRush")}<span>.</span></h1><p>{t("colorRushSubtitle")}</p></div>
        <div className="game-players">
          {sessionPlayers.map((player, index) => <Card className={`game-player-card${snapshot.currentPlayerId === player.id ? " is-active" : ""}`} key={player.id}>
            <div className="game-player-heading"><span className={index === 0 ? "player-avatar player-avatar--lime" : "player-avatar player-avatar--pink"}>{index + 1}</span><label htmlFor={`color-player-name-${index}`}>{t(index === 0 ? "playerOne" : "playerTwo")}</label></div>
            <input id={`color-player-name-${index}`} value={playerNames[index]} maxLength={24} disabled={snapshot.status !== "ready"} onChange={(event) => setPlayerNames((current) => current.map((name, nameIndex) => nameIndex === index ? event.target.value : name))} />
            <div className="game-player-stats"><span>{t("score")}</span><strong>{state?.scores[player.id] ?? 0}</strong><span>{t("attempts")}</span><strong>{state?.rounds[player.id] ?? 0}/5</strong></div>
            <div className="game-player-best"><span>{t("bestTime")}</span><strong>{state?.bestTimes[player.id] ? `${state.bestTimes[player.id]} ${t("milliseconds")}` : "—"}</strong></div>
          </Card>)}
        </div>
        <Card className="reaction-arena color-rush-arena">
          {snapshot.status === "ready" ? <div className="reaction-ready"><span className="reaction-icon"><Palette size={25} /></span><h2>{t("readyToReact")}</h2><p>{t("colorRushRules")}</p><Button size="lg" disabled={persistenceStatus === "loading"} onClick={startGame}>{t("startGame")}</Button></div> : null}
          {isPlaying ? <div className="reaction-active">
            <div className="current-turn">{t("currentPlayer")}: <strong>{activePlayer?.name}</strong></div>
            {!roundActive ? <div className="speed-round-ready"><span className="reaction-icon"><Zap size={25} /></span><h2>{feedback ? t(feedback) : t("waitingRound")}</h2><p>{t("targetColor")}</p><Button size="lg" onClick={startRound}>{t("startRound")}</Button></div> : <>
              <div className="color-target"><span>{t("targetColor")}</span><strong>{targetColor ? t(targetColor.key) : ""}</strong></div>
              <div className="speed-timer" role="timer" aria-label={t("timeLeft")}>{(remainingMs / 1000).toFixed(1)}s</div>
              <div className="color-options" role="group" aria-label={t("answerNow")}>
                {(state?.challenge.options ?? []).map((id) => {
                  const color = COLORS.find((entry) => entry.id === id)!;
                  return <button key={id} type="button" className="color-choice" style={{ backgroundColor: color.value }} onClick={(event) => answer(id, event.timeStamp)} aria-label={t(color.key)} title={t(color.key)} />;
                })}
              </div>
              <p className="reaction-feedback" aria-live="polite">{t("answerNow")}</p>
            </>}
          </div> : null}
          {isFinished ? <div className="reaction-result"><span className="reaction-icon"><Zap size={25} /></span><div className="eyebrow">{t("gameComplete")}</div><h2>{winner ? t("winnerResult").replace("{name}", winner.name) : t("drawResult")}</h2><p>{t("finalScore")}: {players[0]!.name} {state?.scores[players[0]!.id]} · {players[1]!.name} {state?.scores[players[1]!.id]}</p><Button size="lg" onClick={rematch}>{t("rematch")}</Button></div> : null}
        </Card>
        <div className="game-footnote"><span>{t("localPlayLabel")}</span><span>•</span><span>{t("fiveRounds")}</span></div>
      </section>
    </div>
  );
}

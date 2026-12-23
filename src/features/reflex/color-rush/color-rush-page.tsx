import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, Palette, Zap } from "lucide-react";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { GameSession } from "../../../platform/session/game-session";
import { translate, type MessageKey } from "../../../platform/localization/messages";
import { Button, Card } from "../../../shared/ui";
import { colorRushModule, type ColorRushAction, type ColorRushState } from "./engine";

const ROUND_DURATION_MS = 5000;
const COLORS = [
  { id: "red", key: "colorRed", value: "#ff667d" },
  { id: "blue", key: "colorBlue", value: "#66a8ff" },
  { id: "green", key: "colorGreen", value: "#78dca0" },
  { id: "yellow", key: "colorYellow", value: "#f4d45f" },
  { id: "purple", key: "colorPurple", value: "#b69aff" },
  { id: "orange", key: "colorOrange", value: "#ffad67" },
] as const;

type ColorId = (typeof COLORS)[number]["id"];
type ColorChallenge = { readonly target: ColorId; readonly options: readonly ColorId[] };

function createChallenge(): ColorChallenge {
  const target = COLORS[Math.floor(Math.random() * COLORS.length)]!;
  const others = COLORS.filter((color) => color.id !== target.id);
  const distractors = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
  const options = [target, ...distractors].sort(() => Math.random() - 0.5).map((color) => color.id);
  return { target: target.id, options };
}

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
  const [snapshotState, setSnapshotState] = useState(() => ({ session, value: session.snapshot() }));
  const snapshot = snapshotState.session === session ? snapshotState.value : session.snapshot();
  const [challenge, setChallenge] = useState<ColorChallenge>(() => createChallenge());
  const [roundActive, setRoundActive] = useState(false);
  const [remainingMs, setRemainingMs] = useState(ROUND_DURATION_MS);
  const [feedback, setFeedback] = useState<"correctAnswer" | "wrongAnswer" | null>(null);
  const deadlineRef = useRef(0);
  const nowRef = useRef(0);
  const roundActiveRef = useRef(false);
  const activePlayer = players.find((player) => player.id === snapshot.currentPlayerId);
  const state = snapshot.state;
  const isPlaying = snapshot.status === "playing";
  const isFinished = snapshot.status === "finished";

  useEffect(() => session.subscribe(() => setSnapshotState({ session, value: session.snapshot() })), [session]);

  const finishRound = useCallback(() => {
    if (!roundActiveRef.current) return;
    roundActiveRef.current = false;
    setRoundActive(false);
    const playerId = session.snapshot().currentPlayerId;
    if (playerId) session.applyAction(playerId, { type: "answer", correct: false, responseMs: ROUND_DURATION_MS });
    setFeedback("wrongAnswer");
  }, [session]);

  useEffect(() => {
    if (!roundActive) return;
    const interval = window.setInterval(() => {
      nowRef.current = performance.now();
      const remaining = Math.max(0, deadlineRef.current - nowRef.current);
      setRemainingMs(remaining);
      if (remaining <= 0) finishRound();
    }, 40);
    return () => window.clearInterval(interval);
  }, [roundActive, finishRound]);

  const startGame = () => {
    if (session.snapshot().status !== "ready") return;
    setFeedback(null);
    session.start();
  };

  const startRound = () => {
    if (!isPlaying || roundActive) return;
    setChallenge(createChallenge());
    setRemainingMs(ROUND_DURATION_MS);
    setFeedback(null);
    nowRef.current = performance.now();
    deadlineRef.current = nowRef.current + ROUND_DURATION_MS;
    roundActiveRef.current = true;
    setRoundActive(true);
  };

  const answer = (colorId: ColorId, eventTime: number) => {
    if (!roundActiveRef.current || !snapshot.currentPlayerId) return;
    const now = nowRef.current;
    if (now >= deadlineRef.current) {
      finishRound();
      return;
    }
    const responseMs = Math.max(1, Math.round(now - (deadlineRef.current - ROUND_DURATION_MS)));
    const correct = colorId === challenge.target;
    roundActiveRef.current = false;
    const result = session.applyAction(snapshot.currentPlayerId, { type: "answer", correct, responseMs });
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
  const winner = result?.type === "win" ? players.find((player) => player.id === result.winnerId) : null;
  const targetColor = COLORS.find((color) => color.id === challenge.target)!;

  return (
    <div className={`game-page${persian ? " app--rtl" : ""}`} dir={persian ? "rtl" : "ltr"}>
      <header className="game-topbar">
        <a className="game-back-link" href="#/">{persian ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}{t("backToArcade")}</a>
        <span className="game-brand">ARAZ <strong>DUO</strong></span>
        <span className="game-pack-label">REFLEX / 03</span>
      </header>
      <section className="game-layout">
        <div className="game-intro"><div className="eyebrow"><Palette size={13} />{t("packReflex")}</div><h1>{t("colorRush")}<span>.</span></h1><p>{t("colorRushSubtitle")}</p></div>
        <div className="game-players">
          {players.map((player, index) => <Card className={`game-player-card${snapshot.currentPlayerId === player.id ? " is-active" : ""}`} key={player.id}>
            <div className="game-player-heading"><span className={index === 0 ? "player-avatar player-avatar--lime" : "player-avatar player-avatar--pink"}>{index + 1}</span><label htmlFor={`color-player-name-${index}`}>{t(index === 0 ? "playerOne" : "playerTwo")}</label></div>
            <input id={`color-player-name-${index}`} value={playerNames[index]} maxLength={24} disabled={snapshot.status !== "ready"} onChange={(event) => setPlayerNames((current) => current.map((name, nameIndex) => nameIndex === index ? event.target.value : name))} />
            <div className="game-player-stats"><span>{t("score")}</span><strong>{state?.scores[player.id] ?? 0}</strong><span>{t("attempts")}</span><strong>{state?.rounds[player.id] ?? 0}/5</strong></div>
            <div className="game-player-best"><span>{t("bestTime")}</span><strong>{state?.bestTimes[player.id] ? `${state.bestTimes[player.id]} ${t("milliseconds")}` : "—"}</strong></div>
          </Card>)}
        </div>
        <Card className="reaction-arena color-rush-arena">
          {snapshot.status === "ready" ? <div className="reaction-ready"><span className="reaction-icon"><Palette size={25} /></span><h2>{t("readyToReact")}</h2><p>{t("colorRushRules")}</p><Button size="lg" onClick={startGame}>{t("startGame")}</Button></div> : null}
          {isPlaying ? <div className="reaction-active">
            <div className="current-turn">{t("currentPlayer")}: <strong>{activePlayer?.name}</strong></div>
            {!roundActive ? <div className="speed-round-ready"><span className="reaction-icon"><Zap size={25} /></span><h2>{feedback ? t(feedback) : t("waitingRound")}</h2><p>{t("targetColor")}</p><Button size="lg" onClick={startRound}>{t("startRound")}</Button></div> : <>
              <div className="color-target"><span>{t("targetColor")}</span><strong>{t(targetColor.key)}</strong></div>
              <div className="speed-timer" role="timer" aria-label={t("timeLeft")}>{(remainingMs / 1000).toFixed(1)}s</div>
              <div className="color-options" role="group" aria-label={t("answerNow")}>
                {challenge.options.map((id) => {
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

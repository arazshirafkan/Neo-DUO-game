import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, Calculator, Shapes, Zap } from "lucide-react";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { GameSession } from "../../../platform/session/game-session";
import { translate, type MessageKey } from "../../../platform/localization/messages";
import { Button, Card } from "../../../shared/ui";
import { patternRaceModule, quickMathDuelModule, type TimedChallengeAction, type TimedChallengeState } from "./timed-challenge-engine";

const ROUND_DURATION_MS = 5000;
type ChallengeKind = "math" | "pattern";
type ChallengeOption = { readonly id: string; readonly label: string; readonly color?: string };
type Challenge = { readonly prompt: string; readonly options: readonly ChallengeOption[]; readonly answerId: string };

const PATTERN_LABEL_KEYS: Record<string, MessageKey> = {
  circle: "patternCircle", triangle: "patternTriangle", square: "patternSquare", diamond: "patternDiamond",
};

const PATTERN_SYMBOLS = [
  { id: "circle", label: "●", color: "#d7ff63" },
  { id: "triangle", label: "▲", color: "#81d8f5" },
  { id: "square", label: "■", color: "#ff83b1" },
  { id: "diamond", label: "◆", color: "#a397ff" },
] as const;

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

function createMathChallenge(): Challenge {
  const operator = ["+", "−", "×"][Math.floor(Math.random() * 3)]!;
  const first = Math.floor(Math.random() * (operator === "×" ? 9 : 12)) + 1;
  const secondRaw = Math.floor(Math.random() * (operator === "×" ? 9 : 12)) + 1;
  const second = operator === "−" ? Math.min(first, secondRaw) : secondRaw;
  const answer = operator === "+" ? first + second : operator === "−" ? first - second : first * second;
  const options = new Set<number>([answer]);
  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 11) - 5;
    options.add(Math.max(0, answer + (offset === 0 ? 2 : offset)));
  }
  return {
    prompt: `${first} ${operator} ${second} = ?`,
    options: shuffled([...options]).map((value) => ({ id: String(value), label: String(value) })),
    answerId: String(answer),
  };
}

function createPatternChallenge(): Challenge {
  const symbols = shuffled(PATTERN_SYMBOLS);
  const first = symbols[0]!;
  const second = symbols[1]!;
  const third = symbols[2]!;
  const fourth = symbols[3]!;
  const patterns = [
    { sequence: [first, second, first, second, first], answer: second },
    { sequence: [first, first, second, second, first], answer: first },
    { sequence: [first, second, third, first, second], answer: third },
    { sequence: [first, second, second, first, second], answer: second },
  ];
  const selected = patterns[Math.floor(Math.random() * patterns.length)]!;
  return {
    prompt: `${selected.sequence.map((symbol) => symbol.label).join(" ")}  ?`,
    options: shuffled([first, second, third, fourth]).map((symbol) => ({ id: symbol.id, label: symbol.label, color: symbol.color })),
    answerId: selected.answer.id,
  };
}

export function TimedChallengePage({ kind }: { readonly kind: ChallengeKind }) {
  const { settings } = useAppSettings();
  const t = useCallback((key: MessageKey) => translate(settings.locale, key), [settings.locale]);
  const [playerNames, setPlayerNames] = useState(() => [t("playerOne"), t("playerTwo")]);
  const players = useMemo(() => [
    { id: "player-1", name: playerNames[0]!.trim() || "Player 1" },
    { id: "player-2", name: playerNames[1]!.trim() || "Player 2" },
  ], [playerNames]);
  const module = kind === "math" ? quickMathDuelModule : patternRaceModule;
  const session = useMemo(
    () => new GameSession<TimedChallengeState, TimedChallengeAction>(module, players),
    [module, players],
  );
  return <TimedChallengeSession session={session} players={players} playerNames={playerNames} setPlayerNames={setPlayerNames} t={t} persian={settings.locale === "fa"} kind={kind} />;
}

function TimedChallengeSession({
  session, players, playerNames, setPlayerNames, t, persian, kind,
}: {
  readonly session: GameSession<TimedChallengeState, TimedChallengeAction>;
  readonly players: readonly { readonly id: string; readonly name: string }[];
  readonly playerNames: readonly string[];
  readonly setPlayerNames: Dispatch<SetStateAction<string[]>>;
  readonly t: (key: MessageKey) => string;
  readonly persian: boolean;
  readonly kind: ChallengeKind;
}) {
  const [snapshotState, setSnapshotState] = useState(() => ({ session, value: session.snapshot() }));
  const snapshot = snapshotState.session === session ? snapshotState.value : session.snapshot();
  const [challenge, setChallenge] = useState<Challenge>(() => kind === "math" ? createMathChallenge() : createPatternChallenge());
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
  const isMath = kind === "math";
  const gameTitle = t(isMath ? "quickMathDuel" : "patternRace");
  const rules = t(isMath ? "mathRules" : "patternRules");
  const icon = isMath ? <Calculator size={13} /> : <Shapes size={13} />;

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
    setChallenge(kind === "math" ? createMathChallenge() : createPatternChallenge());
    setRemainingMs(ROUND_DURATION_MS);
    setFeedback(null);
    nowRef.current = performance.now();
    deadlineRef.current = nowRef.current + ROUND_DURATION_MS;
    roundActiveRef.current = true;
    setRoundActive(true);
  };

  const answer = (optionId: string, eventTime: number) => {
    if (!roundActiveRef.current || !snapshot.currentPlayerId) return;
    const now = nowRef.current;
    if (now >= deadlineRef.current) {
      finishRound();
      return;
    }
    const responseMs = Math.max(1, Math.round(now - (deadlineRef.current - ROUND_DURATION_MS)));
    const correct = optionId === challenge.answerId;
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

  return (
    <div className={`game-page${persian ? " app--rtl" : ""}`} dir={persian ? "rtl" : "ltr"}>
      <header className="game-topbar">
        <a className="game-back-link" href="#/">{persian ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}{t("backToArcade")}</a>
        <span className="game-brand">ARAZ <strong>DUO</strong></span>
        <span className="game-pack-label">REFLEX / {isMath ? "05" : "06"}</span>
      </header>
      <section className="game-layout">
        <div className="game-intro"><div className="eyebrow">{icon}{t("packReflex")}</div><h1>{gameTitle}<span>.</span></h1><p>{t(isMath ? "quickMathDuelSubtitle" : "patternRaceSubtitle")}</p></div>
        <div className="game-players">
          {players.map((player, index) => <Card className={`game-player-card${snapshot.currentPlayerId === player.id ? " is-active" : ""}`} key={player.id}>
            <div className="game-player-heading"><span className={index === 0 ? "player-avatar player-avatar--lime" : "player-avatar player-avatar--pink"}>{index + 1}</span><label htmlFor={`timed-player-name-${index}`}>{t(index === 0 ? "playerOne" : "playerTwo")}</label></div>
            <input id={`timed-player-name-${index}`} value={playerNames[index]} maxLength={24} disabled={snapshot.status !== "ready"} onChange={(event) => setPlayerNames((current) => current.map((name, nameIndex) => nameIndex === index ? event.target.value : name))} />
            <div className="game-player-stats"><span>{t("score")}</span><strong>{state?.scores[player.id] ?? 0}</strong><span>{t("attempts")}</span><strong>{state?.rounds[player.id] ?? 0}/5</strong></div>
            <div className="game-player-best"><span>{t("bestTime")}</span><strong>{state?.bestTimes[player.id] ? `${state.bestTimes[player.id]} ${t("milliseconds")}` : "—"}</strong></div>
          </Card>)}
        </div>
        <Card className="reaction-arena timed-challenge-arena">
          {snapshot.status === "ready" ? <div className="reaction-ready"><span className="reaction-icon">{icon}</span><h2>{t("readyToReact")}</h2><p>{rules}</p><Button size="lg" onClick={startGame}>{t("startGame")}</Button></div> : null}
          {isPlaying ? <div className="reaction-active">
            <div className="current-turn">{t("currentPlayer")}: <strong>{activePlayer?.name}</strong></div>
            {!roundActive ? <div className="speed-round-ready"><span className="reaction-icon"><Zap size={25} /></span><h2>{feedback ? t(feedback) : t("waitingRound")}</h2><Button size="lg" onClick={startRound}>{t("startRound")}</Button></div> : <>
              <div className="timed-challenge-prompt">{challenge.prompt}</div>
              <div className="speed-timer" role="timer" aria-label={t("timeLeft")}>{(remainingMs / 1000).toFixed(1)}s</div>
              <div className={`timed-options ${isMath ? "timed-options--math" : "timed-options--pattern"}`} role="group" aria-label={t(isMath ? "solveNow" : "chooseNext")}>
                {challenge.options.map((option) => <button key={option.id} type="button" className="timed-option" style={option.color ? { color: option.color } : undefined} onClick={(event) => answer(option.id, event.timeStamp)} aria-label={isMath ? option.label : t(PATTERN_LABEL_KEYS[option.id]!)}>{option.label}</button>)}
              </div>
            </>}
          </div> : null}
          {isFinished ? <div className="reaction-result"><span className="reaction-icon"><Zap size={25} /></span><div className="eyebrow">{t("gameComplete")}</div><h2>{winner ? t("winnerResult").replace("{name}", winner.name) : t("drawResult")}</h2><p>{t("finalScore")}: {players[0]!.name} {state?.scores[players[0]!.id]} · {players[1]!.name} {state?.scores[players[1]!.id]}</p><Button size="lg" onClick={rematch}>{t("rematch")}</Button></div> : null}
        </Card>
        <div className="game-footnote"><span>{t("localPlayLabel")}</span><span>•</span><span>{t("fiveRounds")}</span></div>
      </section>
    </div>
  );
}

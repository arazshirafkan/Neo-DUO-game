import { useCallback, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, Brain, Zap } from "lucide-react";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { GameSession } from "../../../platform/session/game-session";
import { usePersistentSessionSnapshot } from "../../../platform/session/use-persistent-session-snapshot";
import { translate, type MessageKey } from "../../../platform/localization/messages";
import { Button, Card, PersistenceNotice } from "../../../shared/ui";
import { memoryFlashModule, type MemoryFlashAction, type MemoryFlashState, type MemorySymbolId } from "./engine";

const SYMBOLS = [
  { id: "circle", glyph: "●", key: "memoryCircle", className: "memory-symbol--lime" },
  { id: "square", glyph: "■", key: "memorySquare", className: "memory-symbol--pink" },
  { id: "triangle", glyph: "▲", key: "memoryTriangle", className: "memory-symbol--blue" },
  { id: "diamond", glyph: "◆", key: "memoryDiamond", className: "memory-symbol--violet" },
] as const;
type RoundMode = "idle" | "show" | "input" | "result";

export function MemoryFlashPage() {
  const { settings } = useAppSettings();
  const t = useCallback((key: MessageKey) => translate(settings.locale, key), [settings.locale]);
  const [playerNames, setPlayerNames] = useState(() => [t("playerOne"), t("playerTwo")]);
  const players = useMemo(() => [
    { id: "player-1", name: playerNames[0]!.trim() || "Player 1" },
    { id: "player-2", name: playerNames[1]!.trim() || "Player 2" },
  ], [playerNames]);
  const session = useMemo(
    () => new GameSession<MemoryFlashState, MemoryFlashAction>(memoryFlashModule, players),
    [players],
  );
  return <MemoryFlashSession session={session} players={players} playerNames={playerNames} setPlayerNames={setPlayerNames} t={t} persian={settings.locale === "fa"} />;
}

function MemoryFlashSession({
  session, players, playerNames, setPlayerNames, t, persian,
}: {
  readonly session: GameSession<MemoryFlashState, MemoryFlashAction>;
  readonly players: readonly { readonly id: string; readonly name: string }[];
  readonly playerNames: readonly string[];
  readonly setPlayerNames: Dispatch<SetStateAction<string[]>>;
  readonly t: (key: MessageKey) => string;
  readonly persian: boolean;
}) {
  const { snapshot, persistenceStatus, persistenceError } = usePersistentSessionSnapshot(session);
  const sessionPlayers = snapshot.players.length > 0 ? snapshot.players : players;
  const [mode, setMode] = useState<RoundMode>("idle");
  const [visibleIndex, setVisibleIndex] = useState(0);
  const [input, setInput] = useState<MemorySymbolId[]>([]);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const activePlayer = sessionPlayers.find((player) => player.id === snapshot.currentPlayerId);
  const state = snapshot.state;
  const sequence = state?.sequence ?? [];
  const isPlaying = snapshot.status === "playing";
  const isFinished = snapshot.status === "finished";

  useEffect(() => {
    if (persistenceStatus !== "restored" || snapshot.status !== "ready") return;
    const restoredNames = sessionPlayers.map((player) => player.name);
    if (restoredNames.some((name, index) => name !== playerNames[index])) setPlayerNames(restoredNames);
  }, [persistenceStatus, snapshot.status, snapshot.revision, playerNames, setPlayerNames]);



  useEffect(() => {
    if (mode !== "show") return;
    const timeout = window.setTimeout(() => {
      if (visibleIndex + 1 >= sequence.length) {
        setVisibleIndex(-1);
        setMode("input");
      } else {
        setVisibleIndex((current) => current + 1);
      }
    }, 650);
    return () => window.clearTimeout(timeout);
  }, [mode, sequence.length, visibleIndex]);

  const startGame = () => {
    if (persistenceStatus === "loading" || session.snapshot().status !== "ready") return;
    setMode("idle");
    session.start();
  };

  const startRound = () => {
    if (!isPlaying || !snapshot.currentPlayerId) return;
    setInput([]);
    setCorrect(null);
    setVisibleIndex(0);
    setMode("show");
  };

  const chooseSymbol = (symbol: MemorySymbolId) => {
    if (mode !== "input" || !snapshot.currentPlayerId || !state) return;
    const next = [...input, symbol];
    setInput(next);
    const index = next.length - 1;
    if (sequence[index] !== symbol) {
      const completedAttempt = [...next, ...sequence.slice(next.length)];
      session.applyAction(snapshot.currentPlayerId, { type: "complete-sequence", sequence: completedAttempt });
      setCorrect(false);
      setMode("result");
      return;
    }
    if (next.length === sequence.length) {
      session.applyAction(snapshot.currentPlayerId, { type: "complete-sequence", sequence: next });
      setCorrect(true);
      setMode("result");
    }
  };

  const rematch = () => {
    setMode("idle");
    setInput([]);
    setCorrect(null);
    session.reset();
    session.start();
  };

  const result = snapshot.result;
  const winner = result?.type === "win" ? sessionPlayers.find((player) => player.id === result.winnerId) : null;
  const shownSymbol = SYMBOLS.find((symbol) => symbol.id === sequence[visibleIndex]);

  return (
    <div className={`game-page${persian ? " app--rtl" : ""}`} dir={persian ? "rtl" : "ltr"}>
      <header className="game-topbar">
        <a className="game-back-link" href="#/">{persian ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}{t("backToArcade")}</a>
        <span className="game-brand">ARAZ <strong>DUO</strong></span>
        <span className="game-pack-label">REFLEX / 04</span>
      </header>
      <section className="game-layout">
        <PersistenceNotice status={persistenceStatus} hasActiveSave={snapshot.status !== "ready"} error={persistenceError} t={t} />
        <div className="game-intro"><div className="eyebrow"><Brain size={13} />{t("packReflex")}</div><h1>{t("memoryFlash")}<span>.</span></h1><p>{t("memoryFlashSubtitle")}</p></div>
        <div className="game-players">
          {sessionPlayers.map((player, index) => <Card className={`game-player-card${snapshot.currentPlayerId === player.id ? " is-active" : ""}`} key={player.id}>
            <div className="game-player-heading"><span className={index === 0 ? "player-avatar player-avatar--lime" : "player-avatar player-avatar--pink"}>{index + 1}</span><label htmlFor={`memory-player-name-${index}`}>{t(index === 0 ? "playerOne" : "playerTwo")}</label></div>
            <input id={`memory-player-name-${index}`} value={playerNames[index]} maxLength={24} disabled={snapshot.status !== "ready"} onChange={(event) => setPlayerNames((current) => current.map((name, nameIndex) => nameIndex === index ? event.target.value : name))} />
            <div className="game-player-stats"><span>{t("score")}</span><strong>{state?.scores[player.id] ?? 0}</strong><span>{t("attempts")}</span><strong>{state?.rounds[player.id] ?? 0}/3</strong></div>
            <div className="game-player-best"><span>{t("bestRound")}</span><strong>{state?.bestLevel[player.id] ?? 0}</strong></div>
          </Card>)}
        </div>
        <Card className="reaction-arena memory-flash-arena">
          {snapshot.status === "ready" ? <div className="reaction-ready"><span className="reaction-icon"><Brain size={25} /></span><h2>{t("readyToReact")}</h2><p>{t("memoryFlashRules")}</p><Button size="lg" disabled={persistenceStatus === "loading"} onClick={startGame}>{t("startGame")}</Button></div> : null}
          {isPlaying ? <div className="reaction-active">
            <div className="current-turn">{t("currentPlayer")}: <strong>{activePlayer?.name}</strong></div>
            {mode === "idle" || mode === "result" ? <div className="speed-round-ready"><span className="reaction-icon"><Zap size={25} /></span><h2>{mode === "result" ? (correct ? t("sequenceCorrect") : t("sequenceWrong")) : t("waitingRound")}</h2><p>{t("sequenceLength")}: {state?.sequence.length ?? 3}</p><Button size="lg" onClick={startRound}>{t("startRound")}</Button></div> : null}
            {mode === "show" ? <div className="memory-sequence-stage"><span>{t("rememberThis")}</span><strong>{sequence.length} / {visibleIndex + 1}</strong><div className="memory-symbol-stage">{shownSymbol ? <span className={`memory-symbol ${shownSymbol.className}`}>{shownSymbol.glyph}</span> : <span className="memory-symbol-placeholder">•</span>}</div></div> : null}
            {mode === "input" ? <div className="memory-input-stage"><span>{t("repeatSequence")}</span><div className="memory-input-progress">{input.map((id, index) => { const symbol = SYMBOLS.find((entry) => entry.id === id)!; return <span className={`memory-symbol ${symbol.className}`} key={`${id}-${index}`}>{symbol.glyph}</span>; })}</div><div className="memory-choice-grid" role="group" aria-label={t("repeatSequence")}>{SYMBOLS.map((symbol) => <button type="button" className={`memory-choice ${symbol.className}`} key={symbol.id} onClick={() => chooseSymbol(symbol.id)} aria-label={t(symbol.key)}>{symbol.glyph}</button>)}</div></div> : null}
          </div> : null}
          {isFinished ? <div className="reaction-result"><span className="reaction-icon"><Brain size={25} /></span><div className="eyebrow">{t("gameComplete")}</div><h2>{winner ? t("winnerResult").replace("{name}", winner.name) : t("drawResult")}</h2><p>{t("finalScore")}: {players[0]!.name} {state?.scores[players[0]!.id]} · {players[1]!.name} {state?.scores[players[1]!.id]}</p><Button size="lg" onClick={rematch}>{t("rematch")}</Button></div> : null}
        </Card>
        <div className="game-footnote"><span>{t("localPlayLabel")}</span><span>•</span><span>{t("threeLevels")}</span></div>
      </section>
    </div>
  );
}

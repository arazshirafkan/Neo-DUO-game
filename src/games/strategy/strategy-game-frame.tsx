import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, Crown, RotateCcw } from "lucide-react";
import type { GameModule, Player } from "../../platform/games/game-types";
import { GameSession, type GameSessionSnapshot } from "../../platform/session/game-session";
import { Button, Card } from "../../shared/ui";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { strategyCopy, type StrategyCopy } from "./strategy-copy";

export function useStrategySetup() {
  const { settings } = useAppSettings();
  const copy = strategyCopy[settings.locale];
  const [names, setNames] = useState<[string, string]>(() => [copy.playerOne, copy.playerTwo]);
  const players = useMemo<readonly Player[]>(() => [
    { id: "player-one", name: names[0].trim() || copy.playerOne },
    { id: "player-two", name: names[1].trim() || copy.playerTwo },
  ], [names, copy.playerOne, copy.playerTwo]);
  const updateName = (index: 0 | 1, value: string) => {
    setNames((current) => {
      const next: [string, string] = [...current];
      next[index] = value;
      return next;
    });
  };
  return { settings, copy, names, updateName, players };
}

export function useStrategySession<State, Action>(
  module: GameModule<State, Action>,
  players: readonly Player[],
) {
  const session = useMemo(() => new GameSession(module, players), [module, players]);
  const [snapshot, setSnapshot] = useState<GameSessionSnapshot<State>>(() => session.snapshot());
  useEffect(() => {
    setSnapshot(session.snapshot());
    return session.subscribe(() => setSnapshot(session.snapshot()));
  }, [session]);
  return { session, snapshot };
}

interface StrategyGameFrameProps<State> {
  readonly gameId: string;
  readonly title: string;
  readonly subtitle: string;
  readonly rules: string;
  readonly players: readonly Player[];
  readonly names: readonly [string, string];
  readonly updateName: (index: 0 | 1, value: string) => void;
  readonly snapshot: GameSessionSnapshot<State>;
  readonly onStart: () => void;
  readonly onRematch: () => void;
  readonly copy: StrategyCopy;
  readonly scoreByPlayer?: Readonly<Record<string, number>>;
  readonly scoreLabel?: string;
  readonly isRestoring?: boolean;
  readonly persistenceError?: boolean;
  readonly children?: ReactNode;
}

export function StrategyGameFrame<State>({
  gameId, title, subtitle, rules, players, names, updateName, snapshot,
  onStart, onRematch, copy, scoreByPlayer, scoreLabel, isRestoring = false, persistenceError = false, children,
}: StrategyGameFrameProps<State>) {
  const visiblePlayers = snapshot.players.length > 0 ? snapshot.players : players;
  const currentPlayer = visiblePlayers.find((player) => player.id === snapshot.currentPlayerId);
  const winnerId = snapshot.result?.type === "win" ? snapshot.result.winnerId : null;
  const winner = visiblePlayers.find((player) => player.id === winnerId);
  return (
    <div className="strategy-game-page page-stack">
      <a className="strategy-back-link" href="#/library"><ArrowLeft size={16} aria-hidden="true" />{copy.back}</a>
      <header className="strategy-game-heading">
        <span className="eyebrow">{copy.eyebrow} / {gameId.replaceAll("-", " ").toUpperCase()}</span>
        <h1>{title}<span>.</span></h1>
        <p>{subtitle}</p>
      </header>
      <section className="strategy-player-strip" aria-label={copy.turn}>
        {visiblePlayers.map((player, index) => (
          <Card key={player.id} className={`strategy-player-card ${snapshot.currentPlayerId === player.id ? "is-active" : ""}`}>
            <div className="strategy-player-card-top">
              <span className="strategy-player-label">{index === 0 ? copy.playerOne : copy.playerTwo}</span>
              {snapshot.currentPlayerId === player.id && <span className="strategy-turn-indicator">{copy.yourTurn}</span>}
            </div>
            {snapshot.status === "ready" ? (
              <input
                className="strategy-player-name"
                aria-label={`${copy.playerName} ${index + 1}`}
                maxLength={24}
                value={visiblePlayers[index]?.name ?? names[index] ?? ""}
                onChange={(event) => updateName(index as 0 | 1, event.target.value)}
              />
            ) : (
              <strong className="strategy-player-name-display">{player.name}</strong>
            )}
            {scoreByPlayer && <span className="strategy-player-score">{scoreLabel ?? copy.boxes}: {scoreByPlayer[player.id] ?? 0}</span>}
          </Card>
        ))}
      </section>
      <Card className="strategy-board-card">
        {isRestoring && <div className="strategy-restoring" role="status">{copy.restoring}</div>}
        {!isRestoring && snapshot.status === "ready" && (
          <div className="strategy-ready-panel">
            <span className="eyebrow">{copy.rules}</span>
            <p>{rules}</p>
            <Button size="lg" onClick={onStart}>{copy.start}</Button>
          </div>
        )}
        {!isRestoring && (snapshot.status === "playing" || snapshot.status === "paused") && (
          <div className="strategy-active-panel">
            <div className="strategy-turn-banner" aria-live="polite">
              <span>{copy.turn}</span>
              <strong>{currentPlayer?.name ?? copy.yourTurn}</strong>
            </div>
            {children}
          </div>
        )}
        {!isRestoring && snapshot.status === "finished" && (
          <div className="strategy-result-panel" role="status">
            <Crown size={28} aria-hidden="true" />
            <span className="eyebrow">{copy.completed}</span>
            <h2>{snapshot.result?.type === "draw" ? copy.draw : copy.winner.replace("{name}", winner?.name ?? copy.playerOne)}</h2>
            <Button size="lg" onClick={onRematch}><RotateCcw size={16} aria-hidden="true" />{copy.rematch}</Button>
          </div>
        )}
        {persistenceError && <p className="strategy-persistence-warning" role="status">{copy.persistenceUnavailable}</p>}
      </Card>
    </div>
  );
}

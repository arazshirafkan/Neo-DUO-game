import { useMemo, type CSSProperties } from "react";
import { ArrowLeft, Dice5, RotateCcw, Sparkles } from "lucide-react";
import { Button, Card } from "../../../shared/ui";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { usePersistentGameSession } from "../../../platform/session/use-persistent-game-session";
import {
  BOARD_ENVIRONMENT_THEMES,
  BOARD_FIELD_THEMES,
  BOARD_PIECE_THEMES,
  BOARD_SURFACE_THEMES,
} from "../../../platform/themes/board-game-theme";
import { useBoardGameSetup } from "../shared/use-board-game-setup";
import { useBoardGameTheme } from "../shared/use-board-game-theme";
import { formatLudoEvent, ludoCopy } from "./copy";
import { ludoEngine, ludoModule, type LudoAction, type LudoState } from "./engine";
import { LudoBoard } from "./ludo-board";
import "./ludo.css";

export function LudoPage() {
  const { settings } = useAppSettings();
  const copy = ludoCopy[settings.locale];
  const { players, names, updateName } = useBoardGameSetup(copy.playerOne, copy.playerTwo);
  const { session, snapshot, isRestoring, persistenceError } = usePersistentGameSession(ludoModule, players);
  const theme = useBoardGameTheme("ludo");
  const state = snapshot.state as LudoState | null;
  const previewState = useMemo(() => ludoEngine.createInitialState(players), [players]);
  const currentPlayerId = snapshot.currentPlayerId;
  const legalActions = useMemo(() => state && currentPlayerId && snapshot.status === "playing"
    ? ludoEngine.getLegalActions(state, currentPlayerId)
    : [], [state, currentPlayerId, snapshot.status]);
  const legalTokenIndexes = legalActions.flatMap((action) => action.type === "move" ? [action.tokenIndex] : []);
  const displayPlayers = snapshot.status === "ready" ? players : snapshot.players;
  const currentPlayer = displayPlayers.find((player) => player.id === currentPlayerId);
  const winnerId = snapshot.result?.type === "win" ? snapshot.result.winnerId : null;
  const winner = displayPlayers.find((player) => player.id === winnerId);
  const resolvedTheme = theme.resolved;
  const themeStyle = {
    "--environment": resolvedTheme.environment.background,
    "--table-surface": resolvedTheme.environment.table,
    "--board-surface": resolvedTheme.colors.board,
    "--board-trim": resolvedTheme.board.trim,
    "--board-edge": resolvedTheme.board.edge,
    "--field-surface": resolvedTheme.colors.field,
    "--piece-light": resolvedTheme.colors.lightPiece,
    "--piece-dark": resolvedTheme.colors.darkPiece,
    "--piece-light-edge": resolvedTheme.pieces.lightEdge,
    "--piece-dark-edge": resolvedTheme.pieces.darkEdge,
    "--safe-surface": resolvedTheme.field.lightPoint,
    "--safe-edge": resolvedTheme.field.darkPoint,
    "--safe-mark": resolvedTheme.field.darkPoint,
  } as CSSProperties;

  const runAction = (action: LudoAction) => {
    if (isRestoring || snapshot.status !== "playing" || !currentPlayerId) return;
    session.applyAction(currentPlayerId, action);
  };

  const start = () => {
    if (isRestoring || snapshot.status !== "ready") return;
    session.start();
  };

  const rematch = () => {
    if (isRestoring || snapshot.status !== "finished") return;
    session.reset();
    session.start();
  };

  const playerStats = (playerId: string) => {
    const positions = state?.tokens[playerId] ?? [-1, -1, -1, -1];
    return {
      base: positions.filter((progress) => progress === -1).length,
      home: positions.filter((progress) => progress === 57).length,
      moving: positions.filter((progress) => progress >= 0 && progress < 57).length,
    };
  };

  const eventMessage = state
    ? state.lastEvent === "move" && !state.turnEnded ? copy.eventMoveBonus : formatLudoEvent(state.lastEvent, copy)
    : "";
  const canRoll = snapshot.status === "playing" && state?.phase === "awaiting-roll" && !isRestoring;
  const themePanel = (
    <details className="ludo-theme-panel">
      <summary><Sparkles size={16} />{copy.theme}</summary>
      <div className="ludo-theme-grid">
        <label>{copy.board}
          <select value={theme.selection.boardId} onChange={(event) => theme.updateSelection({ boardId: event.currentTarget.value })}>
            {BOARD_SURFACE_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
          </select>
        </label>
        <label>{copy.field}
          <select value={theme.selection.fieldId} onChange={(event) => theme.updateSelection({ fieldId: event.currentTarget.value })}>
            {BOARD_FIELD_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
          </select>
        </label>
        <label>{copy.pieces}
          <select value={theme.selection.piecesId} onChange={(event) => theme.updateSelection({ piecesId: event.currentTarget.value })}>
            {BOARD_PIECE_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
          </select>
        </label>
        <label>{copy.environment}
          <select value={theme.selection.environmentId} onChange={(event) => theme.updateSelection({ environmentId: event.currentTarget.value })}>
            {BOARD_ENVIRONMENT_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
          </select>
        </label>
      </div>
      <div className="ludo-custom-colors">
        <span>{copy.customColors}</span>
        <label>{copy.board}<input type="color" value={theme.selection.customColors.board ?? resolvedTheme.colors.board} onChange={(event) => theme.setCustomColor("board", event.currentTarget.value)} /></label>
        <label>{copy.field}<input type="color" value={theme.selection.customColors.field ?? resolvedTheme.colors.field} onChange={(event) => theme.setCustomColor("field", event.currentTarget.value)} /></label>
        <label>{copy.playerOne}<input type="color" value={theme.selection.customColors.lightPiece ?? resolvedTheme.colors.lightPiece} onChange={(event) => theme.setCustomColor("lightPiece", event.currentTarget.value)} /></label>
        <label>{copy.playerTwo}<input type="color" value={theme.selection.customColors.darkPiece ?? resolvedTheme.colors.darkPiece} onChange={(event) => theme.setCustomColor("darkPiece", event.currentTarget.value)} /></label>
      </div>
      <Button variant="ghost" size="sm" onClick={theme.reset}><RotateCcw size={14} />{copy.resetTheme}</Button>
      {theme.storageError ? <p className="ludo-warning" role="status">{copy.storageWarning}</p> : null}
    </details>
  );

  return (
    <main className="ludo-page" style={themeStyle} dir={settings.locale === "fa" ? "rtl" : "ltr"} data-motion={settings.motion}>
      <header className="ludo-topbar">
        <a className="ludo-back" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
        <span>ARAZ DUO <i>/</i> BOARD GAMES</span>
      </header>

      <section className="ludo-heading">
        <div>
          <p className="ludo-kicker">{copy.eyebrow}</p>
          <h1>{settings.locale === "fa" ? "منچ" : "Ludo"}</h1>
          <p>{copy.rulesText}</p>
        </div>
        <Card className="ludo-dice-summary">
          <span>{copy.dice}</span>
          <strong>{state?.lastDice ?? "—"}</strong>
        </Card>
      </section>

      <section className="ludo-player-strip" aria-label={copy.playersLabel}>
        {displayPlayers.map((player, index) => {
          const stats = playerStats(player.id);
          const isActive = player.id === currentPlayerId && snapshot.status === "playing";
          return (
            <Card key={player.id} className={`ludo-player-card ${isActive ? "is-active" : ""}`}>
              <span className={`ludo-player-chip ${index === 0 ? "is-one" : "is-two"}`} />
              {snapshot.status === "ready" ? (
                <label className="ludo-player-name">
                  <span>{copy.playerName}</span>
                  <input value={names[index] ?? player.name} maxLength={24} onChange={(event) => updateName(index as 0 | 1, event.currentTarget.value)} />
                </label>
              ) : (
                <strong className="ludo-player-title">{player.name}</strong>
              )}
              <div className="ludo-player-stats">
                <span>{copy.base}: <bdi>{stats.base}</bdi></span>
                <span>{copy.tokenHome}: <bdi>{stats.home}/4</bdi></span>
                <span>{copy.tokensOnTrack}: <bdi>{stats.moving}</bdi></span>
              </div>
            </Card>
          );
        })}
      </section>

      {isRestoring ? <Card className="ludo-notice" role="status">{copy.restoring}</Card> : null}

      {snapshot.status === "ready" ? (
        <section className="ludo-ready-layout">
          <Card className="ludo-board-shell ludo-board-shell--preview">
            <LudoBoard
              state={previewState}
              players={players}
              currentPlayerId={null}
              legalTokenIndexes={[]}
              onMoveToken={() => undefined}
              copy={copy}
            />
          </Card>
          <div className="ludo-ready-side">
            <Card className="ludo-ready-card">
              <div className="ludo-section-heading">
                <span><Dice5 size={17} /></span>
                <h2>{copy.rulesTitle}</h2>
              </div>
              <p>{copy.rulesText}</p>
              <div className="ludo-rules-legend"><span><b className="is-safe">✦</b>{copy.safeSquare}</span><span><b className="is-home" />{copy.homeLane}</span></div>
              <p className="ludo-three-sixes-note">{copy.threeSixes}</p>
              <Button size="lg" onClick={start} disabled={isRestoring}>{copy.startGame}</Button>
            </Card>
            {themePanel}
          </div>
        </section>
      ) : null}

      {snapshot.status === "playing" && state ? (
        <section className="ludo-game-layout">
          <Card className="ludo-board-shell">
            <LudoBoard
              state={state}
              players={displayPlayers}
              currentPlayerId={currentPlayerId}
              legalTokenIndexes={legalTokenIndexes}
              onMoveToken={(tokenIndex) => runAction({ type: "move", tokenIndex })}
              copy={copy}
            />
          </Card>
          <aside className="ludo-side-panel">
            <Card className="ludo-turn-card">
              <span>{copy.currentTurn}</span>
              <strong>{currentPlayer?.name ?? copy.waiting}</strong>
              <div className="ludo-die-face" aria-label={`${copy.dice}: ${state.lastDice ?? "—"}`}>
                {state.lastDice ?? "—"}
              </div>
              <Button size="lg" onClick={() => runAction({ type: "roll" })} disabled={!canRoll}>
                <Dice5 size={17} />{copy.rollDice}
              </Button>
              {state.phase === "moving" ? <p>{copy.chooseToken}</p> : null}
              {snapshot.canUndo ? <Button variant="ghost" size="sm" onClick={() => session.undoLastAction()}><RotateCcw size={14} />{copy.undo}</Button> : null}
              {state.lastEvent === "no-move" ? <p role="status">{state.turnEnded ? copy.noLegalMove : copy.noMoveBonus}</p> : null}
              {state.lastEvent === "three-sixes" ? <p className="ludo-three-sixes-note" role="status">{copy.eventThreeSixes}</p> : null}
              {state.phase === "awaiting-roll" && !state.turnEnded && state.lastDice !== null && state.lastEvent !== "three-sixes" ? (
                <span className="ludo-bonus-pill">{copy.bonusRoll}</span>
              ) : null}
              {eventMessage && state.lastEvent !== "no-move" && state.lastEvent !== "three-sixes" ? (
                <p className="ludo-event-message" role="status">{eventMessage}</p>
              ) : null}
            </Card>
            {themePanel}
            <Card className="ludo-rules-card">
              <h2>{copy.rulesTitle}</h2>
              <p>{copy.rulesText}</p>
              <div className="ludo-rules-legend"><span><b className="is-safe">✦</b>{copy.safeSquare}</span><span><b className="is-home" />{copy.homeLane}</span></div>
              <p className="ludo-three-sixes-note">{copy.threeSixes}</p>
            </Card>
          </aside>
        </section>
      ) : null}

      {snapshot.status === "finished" ? (
        <Card className="ludo-result-card" role="status">
          <span className="ludo-result-mark"><Sparkles size={20} /></span>
          <p className="ludo-kicker">{copy.resultTitle}</p>
          <h2>{winner?.name ?? copy.winner}</h2>
          <p>{copy.eventWin}</p>
          {snapshot.canUndo ? <Button variant="ghost" size="sm" onClick={() => session.undoLastAction()}>{copy.undo}</Button> : null}
          <Button size="lg" onClick={rematch} disabled={isRestoring}><RotateCcw size={16} />{copy.rematch}</Button>
        </Card>
      ) : null}

      {persistenceError ? <p className="ludo-warning" role="status">{copy.persistenceWarning}</p> : null}
    </main>
  );
}

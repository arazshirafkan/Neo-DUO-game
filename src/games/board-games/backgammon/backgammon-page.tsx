import { useMemo, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowLeft, RotateCcw, Sparkles } from "lucide-react";
import { Button, Card } from "../../../shared/ui";
import { useAppSettings } from "../../../app/providers/use-app-settings";
import { usePersistentGameSession } from "../../../platform/session/use-persistent-game-session";
import {
  BOARD_ENVIRONMENT_THEMES,
  BOARD_FIELD_THEMES,
  BOARD_PIECE_THEMES,
  BOARD_SURFACE_THEMES,
} from "../../../platform/themes/board-game-theme";
import { backgammonCopy, formatBackgammonResult } from "./copy";
import {
  BACKGAMMON_MATCH_TARGETS,
  backgammonEngine,
  createBackgammonModule,
  type BackgammonAction,
  type BackgammonMatchTarget,
  type BackgammonMoveAction,
  type BackgammonSource,
  type BackgammonState,
} from "./engine";
import { useBoardGameSetup } from "../shared/use-board-game-setup";
import { useBoardGameTheme } from "../shared/use-board-game-theme";
import "./backgammon.css";

const TOP_POINTS = Array.from({ length: 12 }, (_, index) => index + 12);
const BOTTOM_POINTS = Array.from({ length: 12 }, (_, index) => 11 - index);
const POINT_X = [90, 160, 230, 300, 370, 440, 560, 630, 700, 770, 840, 910];

function sourceLabel(source: BackgammonSource, copy: ReturnType<typeof getCopy>): string {
  return source === "bar" ? copy.bar : `${copy.point} ${source + 1}`;
}
function destinationLabel(destination: BackgammonMoveAction["to"], copy: ReturnType<typeof getCopy>): string {
  return destination === "off" ? copy.off : `${copy.point} ${destination + 1}`;
}
function getCopy(locale: "en" | "fa") {
  return backgammonCopy[locale];
}

function createMatchTargetConfig(initial: BackgammonMatchTarget): {
  readonly get: () => BackgammonMatchTarget;
  readonly set: (next: BackgammonMatchTarget) => void;
} {
  let target = initial;
  return {
    get: () => target,
    set: (next: BackgammonMatchTarget) => { target = next; },
  };
}

export function BackgammonPage() {
  const { settings } = useAppSettings();
  const copy = getCopy(settings.locale);
  const { players, names, updateName } = useBoardGameSetup(copy.playerOne, copy.playerTwo);
  const matchTargetConfig = useMemo(() => createMatchTargetConfig(5), []);
  const gameModule = useMemo(
    () => createBackgammonModule(undefined, matchTargetConfig.get),
    [matchTargetConfig],
  );
  const { session, snapshot, isRestoring, persistenceError } = usePersistentGameSession(gameModule, players);
  const theme = useBoardGameTheme("backgammon");
  const [selectedFrom, setSelectedFrom] = useState<BackgammonSource | null>(null);
  const [moveChoices, setMoveChoices] = useState<readonly BackgammonMoveAction[]>([]);
  const [selectedMatchTarget, setSelectedMatchTarget] = useState<BackgammonMatchTarget>(5);
  const [matchTargetEdited, setMatchTargetEdited] = useState(false);
  const state = snapshot.state as BackgammonState | null;
  const match = state?.match ?? null;
  const lastGame = match?.history[match.history.length - 1] ?? null;
  const nextMatchTarget = matchTargetEdited ? selectedMatchTarget : match?.target ?? selectedMatchTarget;
  const currentPlayerId = snapshot.currentPlayerId;
  const legalActions = useMemo(() => state && currentPlayerId
    ? backgammonEngine.getLegalActions(state, currentPlayerId)
    : [], [state, currentPlayerId]);
  const legalMoves = useMemo(() => legalActions.filter((action): action is BackgammonMoveAction => action.type === "move"), [legalActions]);
  const selectedMoves = useMemo(() => selectedFrom === null ? [] : legalMoves.filter((move) => move.from === selectedFrom), [selectedFrom, legalMoves]);
  const targetPoints = useMemo(() => new Set(selectedMoves.flatMap((move) => typeof move.to === "number" ? [move.to] : [])), [selectedMoves]);
  const displayPlayers = snapshot.status === "ready" ? players : snapshot.players;
  const currentPlayer = displayPlayers.find((player) => player.id === currentPlayerId);
  const lastGameWinner = displayPlayers.find((player) => player.id === lastGame?.winnerId);
  const resolvedTheme = theme.resolved;
  const themeStyle = {
    "--board-surface": resolvedTheme.colors.board,
    "--board-trim": resolvedTheme.board.trim,
    "--board-edge": resolvedTheme.board.edge,
    "--field-surface": resolvedTheme.colors.field,
    "--point-light": resolvedTheme.field.lightPoint,
    "--point-dark": resolvedTheme.field.darkPoint,
    "--piece-light": resolvedTheme.colors.lightPiece,
    "--piece-dark": resolvedTheme.colors.darkPiece,
    "--piece-light-edge": resolvedTheme.pieces.lightEdge,
    "--piece-dark-edge": resolvedTheme.pieces.darkEdge,
    "--environment": resolvedTheme.environment.background,
    "--table-surface": resolvedTheme.environment.table,
  } as CSSProperties;

  const runAction = (action: BackgammonAction) => {
    if (isRestoring || snapshot.status !== "playing" || !currentPlayerId) return;
    const result = session.applyAction(currentPlayerId, action);
    if (!result.ok) return;
    setSelectedFrom(null);
    setMoveChoices([]);
  };
  const selectSource = (source: BackgammonSource) => {
    if (isRestoring || snapshot.status !== "playing" || !legalMoves.some((move) => move.from === source)) return;
    setSelectedFrom((current) => current === source ? null : source);
    setMoveChoices([]);
  };
  const executeMove = (move: BackgammonMoveAction) => runAction(move);
  const handlePointClick = (pointIndex: number) => {
    if (isRestoring || snapshot.status !== "playing") return;
    if (selectedFrom === null) {
      selectSource(pointIndex);
      return;
    }
    const matches = selectedMoves.filter((move) => move.to === pointIndex);
    if (matches.length === 1) executeMove(matches[0]!);
    else if (matches.length > 1) setMoveChoices(matches);
    else if (legalMoves.some((move) => move.from === pointIndex)) selectSource(pointIndex);
  };
  const handleOffClick = () => {
    const matches = selectedMoves.filter((move) => move.to === "off");
    if (matches.length === 1) executeMove(matches[0]!);
    else if (matches.length > 1) setMoveChoices(matches);
  };
  const handleKey = (event: KeyboardEvent<SVGGElement>, pointIndex: number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePointClick(pointIndex);
    }
  };
  const start = () => {
    if (isRestoring || snapshot.status !== "ready") return;
    matchTargetConfig.set(selectedMatchTarget);
    session.start();
  };
  const rematch = () => {
    if (isRestoring || snapshot.status !== "finished") return;
    matchTargetConfig.set(nextMatchTarget);
    setSelectedMatchTarget(nextMatchTarget);
    setMatchTargetEdited(false);
    session.reset();
    session.start();
    setSelectedFrom(null);
    setMoveChoices([]);
  };
  const undo = () => {
    if (isRestoring || !snapshot.canUndo) return;
    session.undoLastAction();
    setSelectedFrom(null);
    setMoveChoices([]);
  };
  const resultReason = snapshot.result?.reason ?? "";
  const winnerId = snapshot.result?.type === "win" ? snapshot.result.winnerId : null;
  const winner = displayPlayers.find((player) => player.id === winnerId);
  const resultSummary = formatBackgammonResult(resultReason, copy);
  const gameResultSummary = formatBackgammonResult(lastGame?.reason ?? "", copy);
  const turnLabel = snapshot.status === "finished"
    ? copy.winner.replace("{name}", winner?.name ?? "")
    : state?.phase === "game-finished"
      ? copy.gameFinished
      : currentPlayer?.name ?? copy.yourTurn;

  return (
    <main className="backgammon-page" style={themeStyle} dir={settings.locale === "fa" ? "rtl" : "ltr"}>
      <div className="backgammon-topbar">
        <a className="backgammon-back" href="#/packs/board-games"><ArrowLeft size={16} />{copy.back}</a>
        <span>{copy.eyebrow}</span>
      </div>
      <header className="backgammon-heading">
        <div>
          <p className="backgammon-kicker">ARAZ DUO / BOARD GAMES</p>
          <h1>{settings.locale === "fa" ? "تخته‌نرد" : "Backgammon"}</h1>
          <p>{settings.locale === "fa" ? "یک نبرد کلاسیک با تاس، تاکتیک و مدیریت ریسک." : "A classic contest of dice, tactics and calculated risk."}</p>
        </div>
        <div className="backgammon-cube" aria-label={`${copy.cube}: ${state?.cubeValue ?? 1}`}>
          <span>{copy.cube}</span>
          <strong>{state?.cubeValue ?? 1}×</strong>
        </div>
      </header>

      {isRestoring ? <Card className="backgammon-loading"><span>{settings.locale === "fa" ? "در حال بازیابی بازی..." : "Restoring your game..."}</span></Card> : null}
      {persistenceError ? <div className="backgammon-warning" role="status">{copy.persistenceWarning}</div> : null}

      <section className="backgammon-player-strip" aria-label={copy.playersLabel}>
        {displayPlayers.map((player, index) => (
          <Card className={`backgammon-player-card ${currentPlayerId === player.id ? "is-active" : ""}`} key={player.id}>
            <span className={`backgammon-player-chip ${index === 0 ? "is-light" : "is-dark"}`} />
            {snapshot.status === "ready" ? (
              <label>
                <span>{copy.playerName}</span>
                <input disabled={isRestoring} value={names[index] ?? ""} onChange={(event) => updateName(index as 0 | 1, event.currentTarget.value)} maxLength={24} />
              </label>
            ) : <strong>{player.name}</strong>}
            <small>{index === 0 ? copy.playerOne : copy.playerTwo}</small>
            {state ? <div className="backgammon-player-stats"><span>{copy.bar}: {state.bar[player.id]}</span><span>{copy.off}: {state.borneOff[player.id]}</span>{match ? <span>{copy.matchScore}: <bdi dir="ltr">{match.scores[player.id] ?? 0}/{match.target}</bdi></span> : null}</div> : null}
          </Card>
        ))}
      </section>

      <section className="backgammon-board-wrap" aria-label={copy.boardLabel}>
        <svg className="backgammon-board" viewBox="0 0 1000 640" role="group" aria-label={copy.boardLabel}>
          <defs>
            <linearGradient id="board-wood" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="var(--board-trim)" stopOpacity=".45" />
              <stop offset=".45" stopColor="var(--board-surface)" />
              <stop offset="1" stopColor="var(--board-edge)" />
            </linearGradient>
            <linearGradient id="field-shade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="white" stopOpacity=".08" />
              <stop offset="1" stopColor="black" stopOpacity=".12" />
            </linearGradient>
          </defs>
          <rect x="28" y="22" width="944" height="596" rx="28" fill="var(--board-edge)" />
          <rect x="38" y="30" width="924" height="580" rx="22" fill="url(#board-wood)" stroke="var(--board-trim)" strokeWidth="7" />
          <rect x="55" y="48" width="890" height="544" rx="13" fill="var(--field-surface)" />
          <rect x="55" y="48" width="890" height="544" rx="13" fill="url(#field-shade)" />
          <rect x="470" y="48" width="60" height="544" fill="var(--board-surface)" stroke="var(--board-trim)" strokeWidth="3" />
          {TOP_POINTS.map((pointIndex, column) => {
            const x = POINT_X[column]!;
            const point = state?.points[pointIndex];
            const owner = point?.ownerId;
            const isSelected = selectedFrom === pointIndex;
            const isTarget = targetPoints.has(pointIndex);
            const isInteractive = !isRestoring && snapshot.status === "playing" &&
              (legalMoves.some((move) => move.from === pointIndex) || selectedMoves.some((move) => move.to === pointIndex));
            const fill = column % 2 === 0 ? "var(--point-light)" : "var(--point-dark)";
            return (
              <g key={pointIndex} role="button" tabIndex={isInteractive ? 0 : -1} aria-disabled={!isInteractive} aria-pressed={isSelected} aria-label={`${copy.point} ${pointIndex + 1}, ${point?.count ?? 0}`}
                className={`backgammon-point ${isSelected ? "is-selected" : ""} ${isTarget ? "is-target" : ""}`}
                onClick={() => { if (isInteractive) handlePointClick(pointIndex); }} onKeyDown={(event) => { if (isInteractive) handleKey(event, pointIndex); }}>
                <polygon points={`${x - 27},55 ${x + 27},55 ${x},270`} fill={fill} />
                {owner ? Array.from({ length: Math.min(point!.count, 5) }, (_, stack) => (
                  <circle key={stack} cx={x} cy={91 + stack * 34} r="17" fill={owner === state?.playerIds[0] ? "var(--piece-light)" : "var(--piece-dark)"} stroke={owner === state?.playerIds[0] ? "var(--piece-light-edge)" : "var(--piece-dark-edge)"} strokeWidth="3" />
                )) : null}
                {owner && point!.count > 5 ? <text x={x} y={252} textAnchor="middle" className="backgammon-stack-count">{point!.count}</text> : null}
                <text x={x} y="291" textAnchor="middle" className="backgammon-point-number">{pointIndex + 1}</text>
              </g>
            );
          })}
          {BOTTOM_POINTS.map((pointIndex, column) => {
            const x = POINT_X[column]!;
            const point = state?.points[pointIndex];
            const owner = point?.ownerId;
            const isSelected = selectedFrom === pointIndex;
            const isTarget = targetPoints.has(pointIndex);
            const isInteractive = !isRestoring && snapshot.status === "playing" &&
              (legalMoves.some((move) => move.from === pointIndex) || selectedMoves.some((move) => move.to === pointIndex));
            const fill = column % 2 === 0 ? "var(--point-dark)" : "var(--point-light)";
            return (
              <g key={pointIndex} role="button" tabIndex={isInteractive ? 0 : -1} aria-disabled={!isInteractive} aria-pressed={isSelected} aria-label={`${copy.point} ${pointIndex + 1}, ${point?.count ?? 0}`}
                className={`backgammon-point ${isSelected ? "is-selected" : ""} ${isTarget ? "is-target" : ""}`}
                onClick={() => { if (isInteractive) handlePointClick(pointIndex); }} onKeyDown={(event) => { if (isInteractive) handleKey(event, pointIndex); }}>
                <polygon points={`${x - 27},585 ${x + 27},585 ${x},370`} fill={fill} />
                {owner ? Array.from({ length: Math.min(point!.count, 5) }, (_, stack) => (
                  <circle key={stack} cx={x} cy={549 - stack * 34} r="17" fill={owner === state?.playerIds[0] ? "var(--piece-light)" : "var(--piece-dark)"} stroke={owner === state?.playerIds[0] ? "var(--piece-light-edge)" : "var(--piece-dark-edge)"} strokeWidth="3" />
                )) : null}
                {owner && point!.count > 5 ? <text x={x} y={391} textAnchor="middle" className="backgammon-stack-count">{point!.count}</text> : null}
                <text x={x} y="353" textAnchor="middle" className="backgammon-point-number">{pointIndex + 1}</text>
              </g>
            );
          })}
          {state ? (
            <>
              {Array.from({ length: Math.min(state.bar[state.playerIds[0]] ?? 0, 5) }, (_, index) => (
                <circle key={`bar-a-${index}`} cx="500" cy={100 + index * 34} r="17" fill="var(--piece-light)" stroke="var(--piece-light-edge)" strokeWidth="3" />
              ))}
              {Array.from({ length: Math.min(state.bar[state.playerIds[1]] ?? 0, 5) }, (_, index) => (
                <circle key={`bar-b-${index}`} cx="500" cy={540 - index * 34} r="17" fill="var(--piece-dark)" stroke="var(--piece-dark-edge)" strokeWidth="3" />
              ))}
            </>
          ) : null}
        </svg>
      </section>

      <section className="backgammon-controls">
        <div className="backgammon-turnline" aria-live="polite">
          <span>{copy.turn}</span>
          <strong>{turnLabel}</strong>
        </div>
        {snapshot.status === "ready" ? (
          <Card className="backgammon-ready">
            <h2>{copy.rules}</h2>
            <p>{settings.locale === "fa"
              ? "هر بازیکن ۱۵ مهره دارد. مهره‌ها را با دو تاس در جهت حرکت خود جابه‌جا کن؛ خانه‌ای با دو یا چند مهره حریف بسته است. تک‌مهره حریف را بزن و از بار دوباره وارد کن. پس از ورود همه مهره‌ها به خانه داخلی، آن‌ها را خارج کن."
              : "Each player has 15 checkers. Move in your direction using both dice; points with two or more opposing checkers are blocked. Hit a lone opposing checker and re-enter it from the bar. Once all your checkers reach your home board, bear them off."}</p>
            <div className="backgammon-example"><Sparkles size={15} /><span>{settings.locale === "fa" ? "تاس جفت چهار حرکت می‌دهد؛ اگر فقط یک تاس قابل استفاده باشد، در صورت امکان باید عدد بزرگ‌تر را بازی کنی." : "Doubles give you four moves. If only one of two different dice can be played, you must use the higher die when possible."}</span></div>
            <label className="backgammon-match-target">
              <span>{copy.matchTarget}</span>
              <select value={selectedMatchTarget} onChange={(event) => {
                const target = Number(event.currentTarget.value) as BackgammonMatchTarget;
                matchTargetConfig.set(target);
                setSelectedMatchTarget(target);
                setMatchTargetEdited(true);
              }}>
                {BACKGAMMON_MATCH_TARGETS.map((target) => <option key={target} value={target}>{target === 1 ? copy.singleGame : target}</option>)}
              </select>
              <small>{copy.matchTargetHint}</small>
            </label>
            <Button size="lg" disabled={isRestoring} onClick={start}>{copy.start}</Button>
          </Card>
        ) : null}

        {snapshot.status === "playing" && state ? (
          <>
            {match ? <div className="backgammon-match-banner"><span>{copy.gameNumber} {match.gameNumber}</span><strong dir="ltr">{match.scores[state.playerIds[0]] ?? 0} : {match.scores[state.playerIds[1]] ?? 0} / {match.target}</strong></div> : null}
            {match?.crawfordActive ? <div className="backgammon-crawford-banner" role="status">{copy.crawford}</div> : null}
            {state.phase === "opening-roll" ? (
              <div className="backgammon-action-row">
                {state.lastRoll?.[0] === state.lastRoll?.[1] ? <p>{copy.openingTie}</p> : null}
                <Button size="lg" disabled={isRestoring} onClick={() => runAction({ type: "opening-roll" })}>{copy.openingRoll}</Button>
              </div>
            ) : null}
            {state.phase === "awaiting-roll" ? (
              <div className="backgammon-action-row">
                <Button size="lg" disabled={isRestoring} onClick={() => runAction({ type: "roll" })}>{copy.roll}</Button>
                {legalActions.some((action) => action.type === "offer-double") ? <Button variant="secondary" disabled={isRestoring} onClick={() => runAction({ type: "offer-double" })}>{copy.offerDouble}</Button> : null}
              </div>
            ) : null}
            {state.phase === "double-response" ? (
              <div className="backgammon-action-row">
                <p>{copy.doubleOffered}</p>
                <Button size="lg" disabled={isRestoring} onClick={() => runAction({ type: "accept-double" })}>{copy.acceptDouble}</Button>
                <Button variant="secondary" disabled={isRestoring} onClick={() => runAction({ type: "reject-double" })}>{copy.rejectDouble}</Button>
              </div>
            ) : null}
            {state.phase === "moving" ? (
              <div className="backgammon-dice-panel">
                <div><span>{copy.lastRoll}</span><div className="backgammon-dice">{state.lastRoll?.map((die, index) => <strong key={index}>{die}</strong>)}</div></div>
                <div><span>{copy.remainingDice}</span><div className="backgammon-dice backgammon-dice-muted">{state.remainingDice.map((die, index) => <strong key={index}>{die}</strong>)}</div></div>
                <p>{copy.selectSource}</p>
              </div>
            ) : null}
            {state.phase === "awaiting-roll" && state.turnEnded && state.lastRoll ? <p className="backgammon-no-moves" role="status">{copy.noMoves}</p> : null}
            {state.phase !== "game-finished" ? <div className="backgammon-bar-actions">
              <Button variant={selectedFrom === "bar" ? "primary" : "secondary"} disabled={isRestoring || snapshot.status !== "playing" || (state.bar[currentPlayerId ?? ""] ?? 0) === 0} onClick={() => selectSource("bar")}>{copy.bar}: {state.bar[currentPlayerId ?? ""] ?? 0}</Button>
              <Button variant="secondary" disabled={isRestoring || snapshot.status !== "playing" || !selectedMoves.some((move) => move.to === "off")} onClick={handleOffClick}>{copy.bearOff}</Button>
              {snapshot.canUndo ? <Button variant="secondary" disabled={isRestoring} onClick={undo}>{copy.undo}</Button> : null}
            </div> : null}
            {state.phase !== "game-finished" && selectedFrom !== null ? (
              <Card className="backgammon-move-panel">
                <h3>{copy.legalMoves} · {sourceLabel(selectedFrom, copy)}</h3>
                <p>{copy.selectDestination}</p>
                <div className="backgammon-move-list">
                  {selectedMoves.map((move) => (
                    <Button key={`${move.from}:${move.to}:${move.die}`} variant="secondary" size="sm" onClick={() => executeMove(move)}>
                      {copy.moveTo} {destinationLabel(move.to, copy)} · {copy.useDie} {move.die}
                    </Button>
                  ))}
                </div>
              </Card>
            ) : null}
            {state.phase !== "game-finished" && moveChoices.length > 1 ? (
              <Card className="backgammon-move-panel">
                <h3>{copy.legalMoves}</h3>
                <div className="backgammon-move-list">
                  {moveChoices.map((move) => (
                    <Button key={`${move.from}:${move.to}:${move.die}`} size="sm" disabled={isRestoring} onClick={() => executeMove(move)}>{copy.useDie} {move.die}</Button>
                  ))}
                </div>
              </Card>
            ) : null}
          </>
        ) : null}

        {snapshot.status === "playing" && state?.phase === "game-finished" && match && lastGame ? (
          <Card className="backgammon-result backgammon-game-result">
            <span>{copy.gameWinner.replace("{name}", lastGameWinner?.name ?? "")}</span>
            <strong>{gameResultSummary}</strong>
            <div className="backgammon-match-scoreline">{copy.matchScore}: <bdi dir="ltr">{match.scores[state.playerIds[0]] ?? 0}/{match.target} · {match.scores[state.playerIds[1]] ?? 0}/{match.target}</bdi></div>
            {lastGame.crawfordGame ? <p className="backgammon-crawford-banner">{copy.crawford}</p> : null}
            <div className="backgammon-action-row">
              {snapshot.canUndo ? <Button variant="secondary" onClick={undo}>{copy.undo}</Button> : null}
              <Button size="lg" onClick={() => runAction({ type: "start-next-game" })}>{copy.nextGame}</Button>
            </div>
          </Card>
        ) : null}

        {snapshot.status === "finished" ? (
          <Card className="backgammon-result">
            <span>{copy.winner.replace("{name}", winner?.name ?? "")}</span>
            <strong>{resultSummary}</strong>
            {match ? <div className="backgammon-match-scoreline">{copy.matchScore}: <bdi dir="ltr">{match.scores[state?.playerIds[0] ?? ""] ?? 0}/{match.target} · {match.scores[state?.playerIds[1] ?? ""] ?? 0}/{match.target}</bdi></div> : null}
            <label className="backgammon-match-target">
              <span>{copy.matchTarget}</span>
              <select value={nextMatchTarget} onChange={(event) => {
                const target = Number(event.currentTarget.value) as BackgammonMatchTarget;
                matchTargetConfig.set(target);
                setSelectedMatchTarget(target);
                setMatchTargetEdited(true);
              }}>
                {BACKGAMMON_MATCH_TARGETS.map((target) => <option key={target} value={target}>{target === 1 ? copy.singleGame : target}</option>)}
              </select>
              <small>{copy.matchTargetHint}</small>
            </label>
            <div className="backgammon-action-row">
              {snapshot.canUndo ? <Button variant="secondary" onClick={undo}>{copy.undo}</Button> : null}
              <Button size="lg" onClick={rematch}><RotateCcw size={16} />{copy.rematch}</Button>
            </div>
          </Card>
        ) : null}
      </section>

      {match && match.history.length > 0 ? (
        <details className="backgammon-match-history">
          <summary>{copy.matchHistory}</summary>
          <ol>
            {match.history.map((game) => {
              const gameWinner = displayPlayers.find((player) => player.id === game.winnerId);
              return <li key={game.gameNumber}><span>{copy.gameNumber} {game.gameNumber}</span><span>{gameWinner?.name ?? game.winnerId}</span><strong>+{game.points}</strong><small dir="ltr">{game.scoreAfter[state?.playerIds[0] ?? ""] ?? 0} : {game.scoreAfter[state?.playerIds[1] ?? ""] ?? 0}</small>{game.crawfordGame ? <em>{copy.crawford}</em> : null}</li>;
            })}
          </ol>
        </details>
      ) : null}

      <details className="backgammon-theme-panel">
        <summary>{copy.theme}</summary>
        <div className="backgammon-theme-grid">
          <label><span>{copy.board}</span><select disabled={!theme.isLoaded} value={theme.selection.boardId} onChange={(event) => theme.updateSelection({ boardId: event.currentTarget.value })}>{BOARD_SURFACE_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}</select></label>
          <label><span>{copy.field}</span><select disabled={!theme.isLoaded} value={theme.selection.fieldId} onChange={(event) => theme.updateSelection({ fieldId: event.currentTarget.value })}>{BOARD_FIELD_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}</select></label>
          <label><span>{copy.pieces}</span><select disabled={!theme.isLoaded} value={theme.selection.piecesId} onChange={(event) => theme.updateSelection({ piecesId: event.currentTarget.value })}>{BOARD_PIECE_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}</select></label>
          <label><span>{copy.environment}</span><select disabled={!theme.isLoaded} value={theme.selection.environmentId} onChange={(event) => theme.updateSelection({ environmentId: event.currentTarget.value })}>{BOARD_ENVIRONMENT_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}</select></label>
        </div>
        <h3>{copy.customColors}</h3>
        <div className="backgammon-color-grid">
          <label><span>{copy.board}</span><input disabled={!theme.isLoaded} type="color" value={theme.selection.customColors.board ?? resolvedTheme.board.surface} onChange={(event) => theme.setCustomColor("board", event.currentTarget.value)} /></label>
          <label><span>{copy.field}</span><input disabled={!theme.isLoaded} type="color" value={theme.selection.customColors.field ?? resolvedTheme.field.surface} onChange={(event) => theme.setCustomColor("field", event.currentTarget.value)} /></label>
          <label><span>{copy.playerOne}</span><input disabled={!theme.isLoaded} type="color" value={theme.selection.customColors.lightPiece ?? resolvedTheme.pieces.light} onChange={(event) => theme.setCustomColor("lightPiece", event.currentTarget.value)} /></label>
          <label><span>{copy.playerTwo}</span><input disabled={!theme.isLoaded} type="color" value={theme.selection.customColors.darkPiece ?? resolvedTheme.pieces.dark} onChange={(event) => theme.setCustomColor("darkPiece", event.currentTarget.value)} /></label>
        </div>
        <div className="backgammon-theme-footer">
          {theme.storageError ? <small role="status">{copy.storageWarning}</small> : null}
          <Button size="sm" variant="secondary" disabled={!theme.isLoaded} onClick={theme.reset}>{copy.resetTheme}</Button>
        </div>
      </details>
    </main>
  );
}

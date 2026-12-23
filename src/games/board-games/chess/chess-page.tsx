import { useMemo, useState, type CSSProperties } from "react";
import { ArrowLeft, ChevronDown, Copy, FlipHorizontal2, RotateCcw, Sparkles } from "lucide-react";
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
import { ChessBoard } from "./chess-board";
import { chessCopy } from "./copy";
import {
  chessEngine,
  chessModule,
  createChessStateFromFen,
  createChessStateFromPgn,
  getChessBoardView,
  getChessPositionStatus,
  type ChessAction,
  type ChessPromotion,
  type ChessSquare,
  type ChessState,
} from "./engine";
import "./chess.css";

type MoveAction = Extract<ChessAction, { type: "move" }>;
interface PromotionRequest {
  readonly from: ChessSquare;
  readonly to: ChessSquare;
  readonly choices: readonly MoveAction[];
}

interface PendingImport {
  readonly kind: "pgn" | "fen";
  readonly state: ChessState;
}

function drawReason(reason: string | undefined, copy: (typeof chessCopy)["en"]): string {
  switch (reason) {
    case "stalemate": return copy.stalemate;
    case "insufficient-material": return copy.insufficientMaterial;
    case "threefold-repetition": return copy.threefoldRepetition;
    case "fifty-move-rule": return copy.fiftyMoveRule;
    case "fivefold-repetition": return copy.fivefoldRepetition;
    case "seventy-five-move-rule": return copy.seventyFiveMoveRule;
    default: return copy.draw;
  }
}

export function ChessPage() {
  const { settings } = useAppSettings();
  const copy = chessCopy[settings.locale];
  const { players, names, updateName } = useBoardGameSetup(copy.playerOne, copy.playerTwo);
  const { session, snapshot, isRestoring, persistenceError } = usePersistentGameSession(chessModule, players);
  const theme = useBoardGameTheme("chess");
  const [orientation, setOrientation] = useState<"w" | "b">("w");
  const [selectedSquare, setSelectedSquare] = useState<ChessSquare | null>(null);
  const [focusedSquare, setFocusedSquare] = useState<ChessSquare>("a8");
  const [promotionRequest, setPromotionRequest] = useState<PromotionRequest | null>(null);
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const [pgnInput, setPgnInput] = useState("");
  const [fenInput, setFenInput] = useState("");
  const [importError, setImportError] = useState("");
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);

  const previewState = useMemo(() => chessEngine.createInitialState(players), [players]);
  const state = snapshot.state as ChessState | null;
  const activeState = state ?? previewState;
  const displayPlayers = snapshot.status === "ready" ? players : snapshot.players;
  const currentPlayerId = snapshot.currentPlayerId ?? previewState.playerIds[0];
  const currentPlayer = displayPlayers.find((player) => player.id === currentPlayerId);
  const result = state ? chessEngine.getResult(state) : null;
  const positionStatus = useMemo(() => getChessPositionStatus(activeState), [activeState]);
  const board = useMemo(() => getChessBoardView(activeState), [activeState]);
  const legalActions = useMemo(
    () => snapshot.status === "playing" && state && snapshot.currentPlayerId
      ? chessEngine.getLegalActions(state, snapshot.currentPlayerId)
      : [],
    [snapshot.status, snapshot.currentPlayerId, state],
  );
  const legalMoves = useMemo(
    () => legalActions.filter((action): action is MoveAction => action.type === "move"),
    [legalActions],
  );
  const drawClaims = legalActions.filter((action): action is Extract<ChessAction, { type: "claim-draw" }> => action.type === "claim-draw");
  const winner = result?.type === "win" ? displayPlayers.find((player) => player.id === result.winnerId) : null;
  const statusText = result?.type === "win"
    ? copy.checkmate + " · " + (winner?.name ?? copy.winner)
    : result?.type === "draw"
      ? drawReason(result.reason, copy)
      : positionStatus.isCheck
        ? copy.check + " · " + (currentPlayer?.name ?? "")
        : (currentPlayer?.name ?? copy.waiting) + " · " + copy.currentTurn;

  const resolved = theme.resolved;
  const themeStyle = {
    "--chess-board": resolved.colors.board,
    "--chess-board-trim": resolved.board.trim,
    "--chess-board-edge": resolved.board.edge,
    "--chess-light-square": resolved.field.lightPoint,
    "--chess-dark-square": resolved.field.darkPoint,
    "--chess-white-piece": resolved.colors.lightPiece,
    "--chess-black-piece": resolved.colors.darkPiece,
    "--chess-white-edge": resolved.pieces.lightEdge,
    "--chess-black-edge": resolved.pieces.darkEdge,
    "--chess-environment": resolved.environment.background,
    "--chess-table": resolved.environment.table,
  } as CSSProperties;

  const runAction = (action: ChessAction) => {
    if (isRestoring || snapshot.status !== "playing" || !snapshot.currentPlayerId) return;
    session.applyAction(snapshot.currentPlayerId, action);
    setSelectedSquare(null);
    setPromotionRequest(null);
  };
  const startGame = () => {
    if (!isRestoring && snapshot.status === "ready") session.start();
  };
  const resetAndStart = () => {
    if (isRestoring) return;
    session.reset();
    session.start();
    setSelectedSquare(null);
    setPromotionRequest(null);
    setConfirmNewGame(false);
    setPendingImport(null);
  };
  const handleNewGame = () => {
    setPendingImport(null);
    if (snapshot.status === "playing" || snapshot.status === "paused") setConfirmNewGame(true);
    else resetAndStart();
  };
  const undo = () => {
    if (!isRestoring && snapshot.canUndo) {
      session.undoLastAction();
      setSelectedSquare(null);
      setPromotionRequest(null);
    }
  };

  const handleSquareClick = (square: ChessSquare) => {
    if (snapshot.status !== "playing" || !state || !snapshot.currentPlayerId) return;
    const piece = board.flat().find((item) => item?.square === square) ?? null;
    if (selectedSquare) {
      const matching = legalMoves.filter((action) => action.from === selectedSquare && action.to === square);
      if (matching.length > 1) {
        setPromotionRequest({ from: selectedSquare, to: square, choices: matching });
        return;
      }
      if (matching.length === 1) {
        runAction(matching[0]!);
        return;
      }
    }
    if (piece && piece.color === positionStatus.turn) {
      setSelectedSquare(square);
      return;
    }
    setSelectedSquare(null);
  };

  const handleDragMove = (from: ChessSquare, to: ChessSquare) => {
    if (isRestoring || snapshot.status !== "playing" || !state || !snapshot.currentPlayerId) return;
    const matching = legalMoves.filter((action) => action.from === from && action.to === to);
    if (matching.length > 1) {
      setPromotionRequest({ from, to, choices: matching });
      return;
    }
    if (matching.length === 1) runAction(matching[0]!);
  };

  const choosePromotion = (promotion: ChessPromotion) => {
    const action = promotionRequest?.choices.find((choice) => choice.promotion === promotion);
    if (action) runAction(action);
  };

  const applyImportedState = (imported: ChessState, kind: "pgn" | "fen") => {
    if (isRestoring) return;
    try {
      session.reset();
      session.start(imported);
      setSelectedSquare(null);
      setPromotionRequest(null);
      setPgnInput("");
      setFenInput("");
      setImportError("");
      setPendingImport(null);
      setConfirmNewGame(false);
      setCopyMessage(kind === "pgn" ? copy.pgnLoaded : copy.fenLoaded);
    } catch {
      setImportError(kind === "pgn" ? copy.invalidPgn : copy.invalidFen);
    }
  };

  const loadPgn = () => {
    if (isRestoring || !pgnInput.trim()) return;
    try {
      const imported = createChessStateFromPgn(pgnInput, players);
      setImportError("");
      if ((snapshot.status === "playing" || snapshot.status === "paused") && (state?.moveHistory.length ?? 0) > 0) {
        setPendingImport({ kind: "pgn", state: imported });
        setConfirmNewGame(true);
        return;
      }
      applyImportedState(imported, "pgn");
    } catch {
      setImportError(copy.invalidPgn);
    }
  };

  const loadFen = () => {
    if (isRestoring || !fenInput.trim()) return;
    try {
      const imported = createChessStateFromFen(fenInput, players);
      setImportError("");
      if ((snapshot.status === "playing" || snapshot.status === "paused") && (state?.moveHistory.length ?? 0) > 0) {
        setPendingImport({ kind: "fen", state: imported });
        setConfirmNewGame(true);
        return;
      }
      applyImportedState(imported, "fen");
    } catch {
      setImportError(copy.invalidFen);
    }
  };

  const confirmReplacement = () => {
    if (pendingImport) applyImportedState(pendingImport.state, pendingImport.kind);
    else resetAndStart();
  };

  const copyText = async (value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopyMessage(settings.locale === "fa" ? "کپی شد" : "Copied");
    } catch {
      setCopyMessage(settings.locale === "fa" ? "متن را از کادر انتخاب کن" : "Select the text in the field to copy");
    }
  };

  const movePairs = useMemo(() => {
    const moves = state?.moveHistory ?? [];
    const pairs: { number: number; white: string; black: string }[] = [];
    for (let index = 0; index < moves.length; index += 2) {
      pairs.push({
        number: Math.floor(index / 2) + 1,
        white: moves[index]?.san ?? "",
        black: moves[index + 1]?.san ?? "",
      });
    }
    return pairs;
  }, [state?.moveHistory]);

  return (
    <main className="chess-page" style={themeStyle} dir={settings.locale === "fa" ? "rtl" : "ltr"} data-motion={settings.motion}>
      <div className="chess-topbar">
        <a className="chess-back" href="#/packs/board-games"><ArrowLeft size={16} aria-hidden="true" />{copy.back}</a>
        <span>{copy.eyebrow}</span>
      </div>

      <header className="chess-heading">
        <div>
          <p className="chess-kicker">ARAZ DUO / BOARD GAMES</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>
        <div className="chess-heading-mark" aria-hidden="true"><span>♛</span><strong>DUO</strong></div>
      </header>

      <section className="chess-player-strip" aria-label={copy.playersLabel}>
        {displayPlayers.map((player, index) => {
          const color = index === 0 ? "white" : "black";
          const active = player.id === currentPlayerId && snapshot.status === "playing";
          return (
            <Card className={"chess-player-card chess-player-card--" + color + (active ? " is-active" : "")} key={player.id}>
              <span className="chess-player-orb" aria-hidden="true" />
              <div className="chess-player-info">
                {snapshot.status === "ready" ? (
                  <label>
                    <span>{copy.playerName}</span>
                    <input aria-label={copy.playerName + " " + (index + 1)} value={names[index] ?? player.name} maxLength={24} onChange={(event) => updateName(index as 0 | 1, event.currentTarget.value)} />
                  </label>
                ) : <strong>{player.name}</strong>}
                <small>{index === 0 ? copy.white : copy.black}</small>
              </div>
              {active && <span className="chess-active-mark" aria-label={copy.currentTurn}>●</span>}
            </Card>
          );
        })}
      </section>

      {snapshot.status === "playing" && (
        <div className="chess-turn-banner" role="status" aria-live="polite">
          <span className={"chess-turn-dot chess-turn-dot--" + (positionStatus.turn === "w" ? "white" : "black")} />
          <div><small>{copy.currentTurn}</small><strong aria-live="polite">{currentPlayer?.name ?? ""}</strong></div>
          <span className={"chess-turn-status" + (positionStatus.isCheck ? " is-check" : "")}>{statusText}</span>
        </div>
      )}

      <section className="chess-layout">
        <div className="chess-board-column">
          <div className="chess-board-meta">
            <span><Sparkles size={14} aria-hidden="true" />{copy.boardLabel}</span>
            <span>{copy.moveNumber} <bdi dir="ltr">{state?.moveHistory.length ? Math.ceil(state.moveHistory.length / 2) : 1}</bdi></span>
          </div>
          <ChessBoard
            board={board}
            orientation={orientation}
            selectedSquare={selectedSquare}
            legalMoves={legalMoves}
            lastMove={state?.lastMove ?? null}
            checkSquare={positionStatus.checkSquare}
            focusedSquare={focusedSquare}
            copy={copy}
            onSquareClick={handleSquareClick}
            onDragMove={handleDragMove}
            onFocusSquare={setFocusedSquare}
          />
          <div className="chess-board-footer">
            <span>{statusText}</span>
            <Button variant="ghost" size="sm" onClick={() => setOrientation((current) => current === "w" ? "b" : "w")}><FlipHorizontal2 size={14} />{copy.flipBoard}</Button>
          </div>
        </div>

        <aside className="chess-side-panel">
          <Card className="chess-control-card">
            <div className="chess-control-heading"><span>{copy.currentTurn}</span><small>{state?.moveHistory.length ? "PLY " + state.moveHistory.length : "READY"}</small></div>
            <div className={"chess-turn-emblem chess-turn-emblem--" + (positionStatus.turn === "w" ? "white" : "black")}>
              {positionStatus.turn === "w" ? "♔" : "♚"}
            </div>
            {snapshot.status === "ready" ? (
              <Button className="chess-block-button" onClick={startGame} disabled={isRestoring}>{copy.startGame}</Button>
            ) : snapshot.status === "finished" ? (
              <div className="chess-result">
                <small>{result?.type === "win" ? copy.checkmate : copy.draw}</small>
                <strong>{result?.type === "win" ? copy.winner + " · " + (winner?.name ?? "") : drawReason(result?.reason, copy)}</strong>
                <Button className="chess-block-button" onClick={resetAndStart}>{copy.rematch}</Button>
              </div>
            ) : (
              <>
                <Button className="chess-block-button" variant="secondary" onClick={handleNewGame} disabled={isRestoring}>{copy.newGame}</Button>
                <div className="chess-control-actions">
                  <Button variant="ghost" size="sm" onClick={undo} disabled={!snapshot.canUndo || isRestoring}><RotateCcw size={14} />{copy.undo}</Button>
                </div>
              </>
            )}
            {drawClaims.map((action) => (
              <Button key={action.reason} className="chess-block-button" variant="ghost" size="sm" onClick={() => runAction(action)}>
                {action.reason === "threefold-repetition" ? copy.claimThreefold : copy.claimFiftyMove}
              </Button>
            ))}
          </Card>

          <Card className="chess-history-card">
            <div className="chess-section-heading"><strong>{copy.moveHistory}</strong><span>{state?.moveHistory.length ?? 0}</span></div>
            <div className="chess-history-list" aria-live="polite">
              {movePairs.length === 0 ? <p className="chess-empty-history">{copy.noMoves}</p> : movePairs.map((pair) => (
                <div className="chess-history-row" key={pair.number}>
                  <span>{pair.number}.</span><b>{pair.white}</b><b>{pair.black}</b>
                </div>
              ))}
            </div>
            <details className="chess-notation">
              <summary>{copy.exportPgn}<ChevronDown size={14} /></summary>
              <label>{copy.pgn}
                <textarea readOnly value={state?.pgn ?? ""} rows={4} aria-label={copy.pgn} />
              </label>
              <Button variant="ghost" size="sm" onClick={() => void copyText(state?.pgn ?? "")}><Copy size={14} />{copy.copy}</Button>
              <label>{copy.fen}
                <textarea readOnly value={state?.fen ?? previewState.fen} rows={2} aria-label={copy.fen} />
              </label>
              <Button variant="ghost" size="sm" onClick={() => void copyText(state?.fen ?? previewState.fen)}><Copy size={14} />{copy.copy}</Button>
              <label>{copy.importPgn}
                <textarea value={pgnInput} onChange={(event) => setPgnInput(event.currentTarget.value)} rows={4} placeholder={copy.pgnInputPlaceholder} aria-label={copy.importPgn} />
              </label>
              <p className="chess-import-hint">{copy.pgnImportHint}</p>
              <p className="chess-import-hint">{copy.importReplaces}</p>
              <Button variant="secondary" size="sm" onClick={loadPgn} disabled={!pgnInput.trim() || isRestoring}>{copy.importPgn}</Button>
              <label>{copy.importFen}
                <textarea value={fenInput} onChange={(event) => setFenInput(event.currentTarget.value)} rows={2} placeholder={copy.fenInputPlaceholder} aria-label={copy.importFen} />
              </label>
              <p className="chess-import-hint">{copy.fenImportHint}</p>
              <Button variant="secondary" size="sm" onClick={loadFen} disabled={!fenInput.trim() || isRestoring}>{copy.importFen}</Button>
              {importError && <small className="chess-import-error" role="alert">{importError}</small>}
              {copyMessage && <small className="chess-copy-message" role="status">{copyMessage}</small>}
            </details>
          </Card>

          <Card className="chess-theme-card">
            <div className="chess-theme-title"><span>◈</span><strong>{copy.theme}</strong></div>
            <div className="chess-theme-grid">
              <label>{copy.boardTheme}
                <select value={theme.selection.boardId} onChange={(event) => theme.updateSelection({ boardId: event.currentTarget.value })}>
                  {BOARD_SURFACE_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
                </select>
              </label>
              <label>{copy.fieldTheme}
                <select value={theme.selection.fieldId} onChange={(event) => theme.updateSelection({ fieldId: event.currentTarget.value })}>
                  {BOARD_FIELD_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
                </select>
              </label>
              <label>{copy.piecesTheme}
                <select value={theme.selection.piecesId} onChange={(event) => theme.updateSelection({ piecesId: event.currentTarget.value })}>
                  {BOARD_PIECE_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
                </select>
              </label>
              <label>{copy.environmentTheme}
                <select value={theme.selection.environmentId} onChange={(event) => theme.updateSelection({ environmentId: event.currentTarget.value })}>
                  {BOARD_ENVIRONMENT_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name[settings.locale]}</option>)}
                </select>
              </label>
            </div>
            <details className="chess-custom-colors">
              <summary>{copy.customColors}</summary>
              <div className="chess-color-grid">
                <label>{copy.boardColor}<input aria-label={copy.boardColor} type="color" value={theme.resolved.colors.board} onChange={(event) => theme.setCustomColor("board", event.currentTarget.value)} /></label>
                <label>{copy.fieldColor}<input aria-label={copy.fieldColor} type="color" value={theme.resolved.colors.field} onChange={(event) => theme.setCustomColor("field", event.currentTarget.value)} /></label>
                <label>{copy.whitePieceColor}<input aria-label={copy.whitePieceColor} type="color" value={theme.resolved.colors.lightPiece} onChange={(event) => theme.setCustomColor("lightPiece", event.currentTarget.value)} /></label>
                <label>{copy.blackPieceColor}<input aria-label={copy.blackPieceColor} type="color" value={theme.resolved.colors.darkPiece} onChange={(event) => theme.setCustomColor("darkPiece", event.currentTarget.value)} /></label>
              </div>
            </details>
            <div className="chess-theme-footer">
              <small>{theme.storageError ? copy.storageWarning : ""}</small>
              <Button variant="ghost" size="sm" onClick={theme.reset}>{copy.resetTheme}</Button>
            </div>
          </Card>

          <details className="chess-rules-card">
            <summary>{copy.rulesTitle}</summary>
            <p>{copy.rulesText}</p>
          </details>
        </aside>
      </section>

      {isRestoring && <p className="chess-notice" role="status">{copy.restoring}</p>}
      {persistenceError && <p className="chess-notice chess-notice--warning" role="status">{copy.persistenceWarning}</p>}

      {promotionRequest && (
        <div className="chess-dialog-backdrop">
          <section className="chess-dialog" role="dialog" aria-modal="true" aria-labelledby="chess-promotion-title">
            <h2 id="chess-promotion-title">{copy.promotionTitle}</h2>
            <p>{copy.promotionDescription}</p>
            <div className="chess-promotion-options">
              {(["q", "r", "b", "n"] as const).map((promotion) => {
                const labels = { q: copy.queen, r: copy.rook, b: copy.bishop, n: copy.knight };
                return <Button key={promotion} onClick={() => choosePromotion(promotion)}>{labels[promotion]}</Button>;
              })}
            </div>
          </section>
        </div>
      )}

      {confirmNewGame && (
        <div className="chess-dialog-backdrop">
          <section className="chess-dialog" role="dialog" aria-modal="true" aria-labelledby="chess-new-game-title">
            <h2 id="chess-new-game-title">{pendingImport ? (pendingImport.kind === "pgn" ? copy.importPgn : copy.importFen) : copy.newGame}</h2>
            <p>{pendingImport ? copy.importReplaces : settings.locale === "fa" ? "بازی فعلی کنار گذاشته می‌شود." : "The current game will be replaced."}</p>
            <div className="chess-dialog-actions">
              <Button variant="ghost" onClick={() => { setConfirmNewGame(false); setPendingImport(null); }}>{settings.locale === "fa" ? "انصراف" : "Cancel"}</Button>
              <Button onClick={confirmReplacement}>{pendingImport ? (pendingImport.kind === "pgn" ? copy.importPgn : copy.importFen) : copy.newGame}</Button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

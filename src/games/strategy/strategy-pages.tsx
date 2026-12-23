import { useMemo, useState, type KeyboardEvent } from "react";
import "./strategy.css";
import type { GameModule } from "../../platform/games/game-types";
import { getGame } from "../../catalog/game-catalog";
import { Button } from "../../shared/ui";
import { StrategyGameFrame } from "./strategy-game-frame";
import { useStrategySetup, useStrategySession } from "./strategy-game-hooks";
import { battleshipEngine, battleshipModule, BATTLESHIP_FLEET, BATTLESHIP_SIZE, type BattleshipAction, type ShipPlacement, type ShipOrientation } from "./battleship/engine";
import { connectFourModule, CONNECT_FOUR_COLUMNS } from "./connect-four/engine";
import { dotsAndBoxesModule, DOTS_BOXES_SIZE, type DotsAndBoxesAction } from "./dots-and-boxes/engine";
import { nimModule } from "./nim/engine";
import { reversiEngine, reversiModule } from "./reversi/engine";
import { ticTacToeModule } from "./tic-tac-toe/engine";

type StrategyGameId = "tic-tac-toe-pro" | "connect-four" | "dots-and-boxes" | "reversi" | "battleship" | "nim";

function useStrategyGame<State, Action>(gameId: StrategyGameId, module: GameModule<State, Action>) {
  const setup = useStrategySetup();
  const { session, snapshot, isRestoring, persistenceError } = useStrategySession(module, setup.players);
  const game = getGame(gameId);
  const start = () => session.start();
  const rematch = () => { session.reset(); session.start(); };
  return { ...setup, session, snapshot, isRestoring, persistenceError, game, start, rematch };
}

export function StrategyGamePage({ gameId }: { readonly gameId: string }) {
  switch (gameId as StrategyGameId) {
    case "tic-tac-toe-pro": return <TicTacToePage />;
    case "connect-four": return <ConnectFourPage />;
    case "dots-and-boxes": return <DotsAndBoxesPage />;
    case "reversi": return <ReversiPage />;
    case "battleship": return <BattleshipPage />;
    case "nim": return <NimPage />;
    default: return <div className="empty-state"><strong>Game not found.</strong></div>;
  }
}

function TicTacToePage() {
  const gameState = useStrategyGame("tic-tac-toe-pro", ticTacToeModule);
  const { copy, settings, players, names, updateName, session, snapshot, start, rematch, game, isRestoring, persistenceError } = gameState;
  const state = snapshot.state;
  const play = (index: number) => {
    if (snapshot.currentPlayerId) session.applyAction(snapshot.currentPlayerId, { type: "place", index });
  };
  if (!game) return null;
  return (
    <StrategyGameFrame gameId={game.id} title={game.title[settings.locale]} subtitle={game.description[settings.locale]}
      rules={settings.locale === "fa" ? "بازیکن‌ها به نوبت خانه‌ای خالی را انتخاب می‌کنند. هرکس زودتر سه نشان را در یک ردیف، ستون یا قطر قرار دهد برنده است. اگر صفحه پر شود و کسی برنده نباشد، بازی مساوی است." : "Take turns placing your mark in an empty cell. Connect three marks in a row, column or diagonal to win. A full board without a winner is a draw."}
      sampleMove={settings.locale === "fa" ? "مثلاً خانه وسط را انتخاب کن تا مسیرهای بیشتری برای ساخت ردیف داشته باشی." : "For example, claim the center early to open more ways to build a line."}
      players={players} names={names} updateName={updateName} snapshot={snapshot} onStart={start} onRematch={rematch} onUndo={() => session.undoLastAction()} copy={copy} isRestoring={isRestoring} persistenceError={persistenceError}>
      {state && (
        <div className="tic-tac-toe-board" role="group" aria-label={game.title[settings.locale]}>
          {state.board.map((cell, index) => (
            <button key={index} type="button" className={`tic-tac-toe-cell ${cell ? "has-mark" : ""} ${cell === state.playerIds[0] ? "mark-one" : cell === state.playerIds[1] ? "mark-two" : ""}`}
              disabled={cell !== null || snapshot.status !== "playing" || isRestoring}
              aria-label={`${copy.cell} ${index + 1}${cell ? `, ${cell === state.playerIds[0] ? copy.playerOne : copy.playerTwo}` : ""}`}
              onClick={() => play(index)}>
              {cell ? (cell === state.playerIds[0] ? "×" : "○") : ""}
            </button>
          ))}
        </div>
      )}
    </StrategyGameFrame>
  );
}

function ConnectFourPage() {
  const gameState = useStrategyGame("connect-four", connectFourModule);
  const { copy, settings, players, names, updateName, session, snapshot, start, rematch, game, isRestoring, persistenceError } = gameState;
  const state = snapshot.state;
  const drop = (column: number) => {
    if (snapshot.currentPlayerId) session.applyAction(snapshot.currentPlayerId, { type: "drop", column });
  };
  if (!game) return null;
  return (
    <StrategyGameFrame gameId={game.id} title={game.title[settings.locale]} subtitle={game.description[settings.locale]}
      rules={settings.locale === "fa" ? "مهره را در یکی از هفت ستون بینداز. مهره به پایین‌ترین خانه خالی می‌رود. اولین بازیکنی که چهار مهره را افقی، عمودی یا مورب به هم وصل کند برنده است." : "Drop a disc into one of seven columns. It falls to the lowest open cell. Connect four horizontally, vertically or diagonally to win."}
      sampleMove={settings.locale === "fa" ? "مثلاً انداختن مهره در ستون میانی می‌تواند چند مسیر اتصال ایجاد کند." : "For example, a center-column drop can create several possible connection paths."}
      players={players} names={names} updateName={updateName} snapshot={snapshot} onStart={start} onRematch={rematch} onUndo={() => session.undoLastAction()} copy={copy} isRestoring={isRestoring} persistenceError={persistenceError}>
      {state && (
        <div className="connect-four-wrap">
          <div className="connect-four-drop-row">
            {Array.from({ length: CONNECT_FOUR_COLUMNS }, (_, column) => (
              <button key={column} type="button" className="connect-four-drop" disabled={snapshot.status !== "playing" || isRestoring || state.board[0]?.[column] !== null}
                aria-label={`${copy.dropInColumn} ${column + 1}`} onClick={() => drop(column)}>↓</button>
            ))}
          </div>
          <div className="connect-four-board" role="group" aria-label={game.title[settings.locale]}>
            {state.board.map((row, rowIndex) => row.map((cell, column) => (
              <span key={`${rowIndex}-${column}`} className={`connect-four-cell ${cell === state.playerIds[0] ? "disc-one" : cell === state.playerIds[1] ? "disc-two" : ""}`}>
                <span />
              </span>
            )))}
          </div>
        </div>
      )}
    </StrategyGameFrame>
  );
}

function DotsAndBoxesPage() {
  const gameState = useStrategyGame("dots-and-boxes", dotsAndBoxesModule);
  const { copy, settings, players, names, updateName, session, snapshot, start, rematch, game, isRestoring, persistenceError } = gameState;
  const state = snapshot.state;
  const current = snapshot.currentPlayerId;
  const canDraw = snapshot.status === "playing" && !isRestoring;
  const drawEdge = (action: DotsAndBoxesAction) => {
    if (current) session.applyAction(current, action);
  };
  const keyDraw = (event: KeyboardEvent<SVGRectElement>, action: DotsAndBoxesAction) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); drawEdge(action); }
  };
  if (!game) return null;
  return (
    <StrategyGameFrame gameId={game.id} title={game.title[settings.locale]} subtitle={game.description[settings.locale]}
      rules={settings.locale === "fa" ? "به نوبت یک ضلع را رسم کنید. هرکس با بستن یک مربع، آن خانه را می‌گیرد و یک نوبت اضافه بازی می‌کند. در پایان، بازیکنی که مربع‌های بیشتری داشته باشد برنده است." : "Take turns drawing one edge. Complete a box to claim it and earn another turn. The player with the most boxes when all edges are drawn wins."}
      sampleMove={settings.locale === "fa" ? "مثلاً با رسم ضلع چهارم یک مربع، آن را می‌گیری و دوباره نوبت می‌گیری." : "For example, draw the fourth side of a box to claim it and keep your turn."}
      players={players} names={names} updateName={updateName} snapshot={snapshot} onStart={start} onRematch={rematch} onUndo={() => session.undoLastAction()} copy={copy} isRestoring={isRestoring} persistenceError={persistenceError}
      scoreByPlayer={state?.scores}>
      {state && (
        <div className="dots-board-wrap">
          <svg className="dots-board-svg" viewBox="0 0 440 440" role="group" aria-label={game.title[settings.locale]}>
            {state.owners.map((row, rowIndex) => row.map((owner, column) => owner ? (
              <rect key={`box-${rowIndex}-${column}`} x={47 + column * 90} y={47 + rowIndex * 90} width="76" height="76"
                rx="10" className={owner === players[0]?.id ? "dots-box-one" : "dots-box-two"} />
            ) : null))}
            {state.horizontal.map((row, rowIndex) => row.map((drawn, column) => {
              const action: DotsAndBoxesAction = { type: "draw-edge", orientation: "horizontal", row: rowIndex, column };
              const x = 45 + column * 90;
              const y = 40 + rowIndex * 90;
              return (
                <g key={`h-${rowIndex}-${column}`}>
                  <line x1={x} y1={y} x2={x + 80} y2={y} className={`dots-edge-visual ${drawn ? "is-drawn" : ""}`} pointerEvents="none" />
                  <rect x={x} y={y - 12} width="80" height="24" rx="8" className={`dots-edge-hitbox ${drawn ? "is-drawn" : ""}`}
                    fill="transparent" role={drawn ? undefined : "button"} tabIndex={drawn || !canDraw ? -1 : 0}
                    aria-disabled={drawn ? undefined : !canDraw}
                    aria-label={drawn ? undefined : `${copy.edge} ${rowIndex + 1}, ${column + 1}, ${copy.horizontal}`}
                    onClick={() => !drawn && canDraw && drawEdge(action)}
                    onKeyDown={(event) => !drawn && canDraw && keyDraw(event, action)} />
                </g>
              );
            }))}
            {state.vertical.map((row, rowIndex) => row.map((drawn, column) => {
              const action: DotsAndBoxesAction = { type: "draw-edge", orientation: "vertical", row: rowIndex, column };
              const x = 40 + column * 90;
              const y = 45 + rowIndex * 90;
              return (
                <g key={`v-${rowIndex}-${column}`}>
                  <line x1={x} y1={y} x2={x} y2={y + 80} className={`dots-edge-visual ${drawn ? "is-drawn" : ""}`} pointerEvents="none" />
                  <rect x={x - 12} y={y} width="24" height="80" rx="8" className={`dots-edge-hitbox ${drawn ? "is-drawn" : ""}`}
                    fill="transparent" role={drawn ? undefined : "button"} tabIndex={drawn || !canDraw ? -1 : 0}
                    aria-disabled={drawn ? undefined : !canDraw}
                    aria-label={drawn ? undefined : `${copy.edge} ${rowIndex + 1}, ${column + 1}, ${copy.vertical}`}
                    onClick={() => !drawn && canDraw && drawEdge(action)}
                    onKeyDown={(event) => !drawn && canDraw && keyDraw(event, action)} />
                </g>
              );
            }))}
            {Array.from({ length: DOTS_BOXES_SIZE + 1 }, (_, row) => Array.from({ length: DOTS_BOXES_SIZE + 1 }, (_, column) => (
              <circle key={`dot-${row}-${column}`} cx={40 + column * 90} cy={40 + row * 90} r="8" className="dots-dot" />
            )))}
          </svg>
        </div>
      )}
    </StrategyGameFrame>
  );
}

function ReversiPage() {
  const gameState = useStrategyGame("reversi", reversiModule);
  const { copy, settings, players, names, updateName, session, snapshot, start, rematch, game, isRestoring, persistenceError } = gameState;
  const state = snapshot.state;
  const legal = useMemo(() => state && snapshot.currentPlayerId ? new Set(reversiEngine.getLegalActions(state, snapshot.currentPlayerId).map((move) => `${move.row},${move.column}`)) : new Set<string>(), [state, snapshot.currentPlayerId]);
  const discs = state ? state.board.flat().filter((cell) => cell !== null).length : 0;
  const canMove = snapshot.status === "playing" && !isRestoring;
  const counts = state ? Object.fromEntries(players.map((player) => [player.id, state.board.flat().filter((cell) => cell === player.id).length])) : undefined;
  const place = (row: number, column: number) => {
    if (snapshot.currentPlayerId) session.applyAction(snapshot.currentPlayerId, { type: "place", row, column });
  };
  if (!game) return null;
  return (
    <StrategyGameFrame gameId={game.id} title={game.title[settings.locale]} subtitle={game.description[settings.locale]}
      rules={settings.locale === "fa" ? "مهره را جایی بگذار که حداقل یک مهره حریف بین مهره جدید و یکی از مهره‌های خودت در یک خط قرار بگیرد. مهره‌های محصورشده برمی‌گردند. اگر حریف حرکت قانونی نداشته باشد، نوبتش رد می‌شود." : "Place a disc so at least one straight line of opponent discs is trapped between your new disc and another of yours. Trapped discs flip. If your opponent has no legal move, their turn is skipped."}
      sampleMove={settings.locale === "fa" ? "مثلاً یک خانه خالی را انتخاب کن که مهره حریف را بین دو مهره خودت محصور کند." : "For example, choose an empty square that traps an opponent disc between two of yours."}
      players={players} names={names} updateName={updateName} snapshot={snapshot} onStart={start} onRematch={rematch} onUndo={() => session.undoLastAction()} copy={copy} scoreByPlayer={counts} scoreLabel={copy.discs} isRestoring={isRestoring} persistenceError={persistenceError}>
      {state && (
        <div className="reversi-board-wrap">
          <div className="reversi-status">{copy.discs}: {discs}</div>
          <div className="reversi-board" role="group" aria-label={game.title[settings.locale]}>
            {state.board.map((row, rowIndex) => row.map((cell, column) => {
              const canPlace = legal.has(`${rowIndex},${column}`);
              return (
                <button key={`${rowIndex}-${column}`} type="button" className={`reversi-cell ${canPlace ? "is-legal" : ""}`}
                  disabled={!canPlace || !canMove} aria-label={`${copy.cell} ${rowIndex + 1}, ${column + 1}`}
                  onClick={() => place(rowIndex, column)}>
                  {cell && <span className={`reversi-disc ${cell === state.playerIds[0] ? "disc-one" : "disc-two"}`} />}
                </button>
              );
            }))}
          </div>
        </div>
      )}
    </StrategyGameFrame>
  );
}

function NimPage() {
  const gameState = useStrategyGame("nim", nimModule);
  const { copy, settings, players, names, updateName, session, snapshot, start, rematch, game, isRestoring, persistenceError } = gameState;
  const state = snapshot.state;
  const canMove = snapshot.status === "playing" && !isRestoring;
  const take = (pileIndex: number, count: number) => {
    if (snapshot.currentPlayerId) session.applyAction(snapshot.currentPlayerId, { type: "take", pileIndex, count });
  };
  if (!game) return null;
  return (
    <StrategyGameFrame gameId={game.id} title={game.title[settings.locale]} subtitle={game.description[settings.locale]}
      rules={settings.locale === "fa" ? "از یکی از سه دسته، هر تعداد مهره که می‌خواهی بردار؛ اما فقط از یک دسته در هر نوبت. کسی که آخرین مهره را بردارد برنده است." : "Take any positive number of objects from exactly one pile on your turn. The player who takes the last object wins."}
      sampleMove={settings.locale === "fa" ? "مثلاً می‌توانی دو مهره از دسته دوم برداری، اما در یک نوبت فقط از یک دسته." : "For example, take two objects from pile two, but never from more than one pile per turn."}
      players={players} names={names} updateName={updateName} snapshot={snapshot} onStart={start} onRematch={rematch} onUndo={() => session.undoLastAction()} copy={copy} isRestoring={isRestoring} persistenceError={persistenceError}>
      {state && (
        <div className="nim-piles">
          {state.piles.map((pile, pileIndex) => (
            <section className="nim-pile" key={pileIndex} aria-label={`${copy.pile} ${pileIndex + 1}: ${pile} ${copy.objects}`}>
              <span className="nim-pile-title">{copy.pile} {pileIndex + 1}</span>
              <div className="nim-tokens">{Array.from({ length: pile }, (_, index) => <span key={index} className="nim-token" />)}</div>
              <div className="nim-take-actions">
                {Array.from({ length: pile }, (_, index) => (
                  <Button key={index} size="sm" variant="secondary" disabled={!canMove} onClick={() => take(pileIndex, index + 1)}>
                    {copy.take} {index + 1}
                  </Button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </StrategyGameFrame>
  );
}

function getPlacedCells(fleet: readonly ShipPlacement[]): Set<string> {
  const cells = new Set<string>();
  for (const ship of fleet) {
    const length = BATTLESHIP_FLEET.find((entry) => entry.id === ship.id)?.length ?? 0;
    for (let index = 0; index < length; index += 1) {
      const row = ship.row + (ship.orientation === "vertical" ? index : 0);
      const column = ship.column + (ship.orientation === "horizontal" ? index : 0);
      cells.add(`${row},${column}`);
    }
  }
  return cells;
}

function BattleshipPage() {
  const gameState = useStrategyGame("battleship", battleshipModule);
  const { copy, settings, players, names, updateName, session, snapshot, start, rematch, game, isRestoring, persistenceError } = gameState;
  const state = snapshot.state;
  const currentId = snapshot.currentPlayerId;
  const opponentId = players.find((player) => player.id !== currentId)?.id ?? "";
  const visiblePlayers = snapshot.players.length > 0 ? snapshot.players : players;
  const [orientation, setOrientation] = useState<ShipOrientation>("horizontal");
  const [handoffRequired, setHandoffRequired] = useState(false);
  const [message, setMessage] = useState("");

  const rematchWithHandoff = () => {
    setHandoffRequired(false);
    setMessage("");
    setOrientation("horizontal");
    rematch();
  };
  const startWithHandoff = () => {
    setHandoffRequired(false);
    setMessage("");
    start();
  };

  if (!game) return null;
  const currentFleet = state && currentId ? state.fleets[currentId] ?? [] : [];
  const opponentFleet = state && opponentId ? state.fleets[opponentId] ?? [] : [];
  const nextShip = BATTLESHIP_FLEET[currentFleet.length];
  const ownShips = getPlacedCells(currentFleet);
  const targetShips = getPlacedCells(opponentFleet);
  const ownShots = state && currentId ? new Set(state.shots[currentId] ?? []) : new Set<string>();
  const incomingShots = state && opponentId ? new Set(state.shots[opponentId] ?? []) : new Set<string>();
  const pendingHandoff = handoffRequired;
  const canMove = snapshot.status === "playing" && !isRestoring;

  const placeShip = (row: number, column: number) => {
    if (!currentId || !nextShip || !state) return;
    const action: BattleshipAction = { type: "place-ship", shipId: nextShip.id, row, column, orientation };
    if (!battleshipEngine.isActionLegal(state, currentId, action)) { setMessage(copy.invalidMove); return; }
    setMessage("");
    const result = session.applyAction(currentId, action);
    if (result.ok && result.snapshot.currentPlayerId !== currentId) setHandoffRequired(true);
  };
  const fire = (row: number, column: number) => {
    if (!currentId || !state) return;
    const key = `${row},${column}`;
    if (!battleshipEngine.isActionLegal(state, currentId, { type: "fire", row, column })) return;
    const hit = targetShips.has(key);
    const sunk = opponentFleet.some((ship) => {
      const length = BATTLESHIP_FLEET.find((entry) => entry.id === ship.id)?.length ?? 0;
      const cells = Array.from({ length }, (_, index) => `${ship.row + (ship.orientation === "vertical" ? index : 0)},${ship.column + (ship.orientation === "horizontal" ? index : 0)}`);
      return cells.every((cell) => cell === key || ownShots.has(cell));
    });
    setMessage(sunk ? copy.sunk : hit ? copy.hit : copy.miss);
    const result = session.applyAction(currentId, { type: "fire", row, column });
    if (result.ok && result.snapshot.currentPlayerId !== currentId) setHandoffRequired(true);
  };

  return (
    <StrategyGameFrame gameId={game.id} title={game.title[settings.locale]} subtitle={game.description[settings.locale]}
      rules={settings.locale === "fa" ? "هر بازیکن ناوگان پنج‌کشتی خود را روی صفحه ۱۰×۱۰ می‌چیند. سپس به نوبت مختصات حریف را هدف بگیرید. کشتی‌های حریف تا زمان اصابت پنهان می‌مانند. با غرق کردن تمام ناوگان حریف برنده می‌شوی." : "Each player places a five-ship fleet on a 10×10 grid. Take turns firing at coordinates on your opponent's hidden waters. Sink the entire enemy fleet to win."}
      sampleMove={settings.locale === "fa" ? "مثلاً ناو هواپیمابر را افقی بچین تا پنج خانه پیاپی را اشغال کند." : "For example, place the carrier horizontally to occupy five consecutive cells."}
      players={players} names={names} updateName={updateName} snapshot={snapshot}
      onStart={startWithHandoff} onRematch={rematchWithHandoff} copy={copy} isRestoring={isRestoring} persistenceError={persistenceError}>
      {state && currentId && (
        pendingHandoff ? (
          <div className="battleship-handoff" role="status">
            <span className="eyebrow">{copy.passDevice}</span>
            <h2>{copy.passMessage.replace("{name}", visiblePlayers.find((player) => player.id === currentId)?.name ?? copy.playerTwo)}</h2>
            <Button size="lg" onClick={() => setHandoffRequired(false)}>{copy.ready}</Button>
          </div>
        ) : state.phase === "placement" ? (
          <div className="battleship-placement">
            <div className="battleship-tools">
              <div><strong>{copy.placeShip}: {nextShip?.id ?? copy.completed}</strong><span>{copy.shipsRemaining}: {BATTLESHIP_FLEET.length - currentFleet.length}</span></div>
              <div className="battleship-orientation">
                <Button size="sm" disabled={!canMove} variant={orientation === "horizontal" ? "primary" : "secondary"} onClick={() => setOrientation("horizontal")}>{copy.horizontal}</Button>
                <Button size="sm" disabled={!canMove} variant={orientation === "vertical" ? "primary" : "secondary"} onClick={() => setOrientation("vertical")}>{copy.vertical}</Button>
              </div>
            </div>
            <div className="battleship-grid" role="group" aria-label={copy.ownWaters}>
              {Array.from({ length: BATTLESHIP_SIZE * BATTLESHIP_SIZE }, (_, index) => {
                const row = Math.floor(index / BATTLESHIP_SIZE);
                const column = index % BATTLESHIP_SIZE;
                const key = `${row},${column}`;
                const action: BattleshipAction = nextShip ? { type: "place-ship", shipId: nextShip.id, row, column, orientation } : { type: "fire", row, column };
                const valid = nextShip ? battleshipEngine.isActionLegal(state, currentId, action) : false;
                return <button key={key} type="button" className={`battleship-cell ${ownShips.has(key) ? "is-ship" : ""} ${valid ? "is-valid-placement" : ""}`}
                  disabled={!valid || !canMove} aria-label={`${copy.cell} ${row + 1}, ${column + 1}`} onClick={() => placeShip(row, column)} />;
              })}
            </div>
            {message && <p className="strategy-inline-message" role="alert">{message}</p>}
          </div>
        ) : (
          <div className="battleship-battle">
            <div className="battleship-board-section">
              <h3>{copy.ownWaters}</h3>
              <div className="battleship-grid is-readonly" role="group" aria-label={copy.ownWaters}>
                {Array.from({ length: BATTLESHIP_SIZE * BATTLESHIP_SIZE }, (_, index) => {
                  const row = Math.floor(index / BATTLESHIP_SIZE);
                  const column = index % BATTLESHIP_SIZE;
                  const key = `${row},${column}`;
                  return <span key={key} className={`battleship-cell ${ownShips.has(key) ? "is-ship" : ""} ${incomingShots.has(key) ? (ownShips.has(key) ? "is-hit" : "is-miss") : ""}`} />;
                })}
              </div>
            </div>
            <div className="battleship-board-section">
              <h3>{copy.targetWaters}</h3>
              <div className="battleship-grid" role="group" aria-label={copy.targetWaters}>
                {Array.from({ length: BATTLESHIP_SIZE * BATTLESHIP_SIZE }, (_, index) => {
                  const row = Math.floor(index / BATTLESHIP_SIZE);
                  const column = index % BATTLESHIP_SIZE;
                  const key = `${row},${column}`;
                  const fired = ownShots.has(key);
                  const hit = fired && targetShips.has(key);
                  return <button key={key} type="button" className={`battleship-cell ${fired ? (hit ? "is-hit" : "is-miss") : ""}`}
                    disabled={fired || !canMove} aria-label={copy.fire.replace("{row}", String(row + 1)).replace("{column}", String(column + 1))}
                    onClick={() => fire(row, column)} />;
                })}
              </div>
            </div>
            {message && <p className="strategy-inline-message" role="status">{message}</p>}
          </div>
        )
      )}
    </StrategyGameFrame>
  );
}

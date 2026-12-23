import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";
import { assertTwoPlayers, isCoordinate, isRecord, otherPlayerId } from "../shared";

export const BATTLESHIP_SIZE = 10;
export const BATTLESHIP_FLEET = [
  { id: "carrier", length: 5 },
  { id: "battleship", length: 4 },
  { id: "cruiser", length: 3 },
  { id: "submarine", length: 3 },
  { id: "destroyer", length: 2 },
] as const;

export type ShipOrientation = "horizontal" | "vertical";
export interface ShipPlacement {
  readonly id: (typeof BATTLESHIP_FLEET)[number]["id"];
  readonly row: number;
  readonly column: number;
  readonly orientation: ShipOrientation;
}
export interface BattleshipState {
  readonly phase: "placement" | "battle";
  readonly playerIds: readonly [string, string];
  readonly fleets: Readonly<Record<string, readonly ShipPlacement[]>>;
  readonly shots: Readonly<Record<string, readonly string[]>>;
}
export type BattleshipAction =
  | { readonly type: "place-ship"; readonly shipId: ShipPlacement["id"]; readonly row: number; readonly column: number; readonly orientation: ShipOrientation }
  | { readonly type: "fire"; readonly row: number; readonly column: number };

function cellKey(row: number, column: number): string {
  return `${row},${column}`;
}

function shipCells(ship: ShipPlacement): readonly string[] {
  const length = BATTLESHIP_FLEET.find((entry) => entry.id === ship.id)?.length ?? 0;
  return Array.from({ length }, (_, index) => cellKey(
    ship.row + (ship.orientation === "vertical" ? index : 0),
    ship.column + (ship.orientation === "horizontal" ? index : 0),
  ));
}

function isPlacementValid(state: BattleshipState, playerId: string, action: Extract<BattleshipAction, { type: "place-ship" }>): boolean {
  const fleet = state.fleets[playerId];
  const expected = BATTLESHIP_FLEET[fleet?.length ?? -1];
  if (state.phase !== "placement" || !fleet || !expected || expected.id !== action.shipId) return false;
  if (!isCoordinate(action.row, BATTLESHIP_SIZE) || !isCoordinate(action.column, BATTLESHIP_SIZE)) return false;
  if (action.orientation !== "horizontal" && action.orientation !== "vertical") return false;
  const candidate: ShipPlacement = { id: action.shipId, row: action.row, column: action.column, orientation: action.orientation };
  const cells = shipCells(candidate);
  if (cells.some((key) => {
    const [row, column] = key.split(",").map(Number);
    return row === undefined || column === undefined || !isCoordinate(row, BATTLESHIP_SIZE) || !isCoordinate(column, BATTLESHIP_SIZE);
  })) return false;
  const occupied = new Set(fleet.flatMap(shipCells));
  return cells.every((key) => !occupied.has(key));
}

function isFleetValid(fleet: unknown): fleet is readonly ShipPlacement[] {
  if (!Array.isArray(fleet) || fleet.length > BATTLESHIP_FLEET.length) return false;
  const occupied = new Set<string>();
  for (let index = 0; index < fleet.length; index += 1) {
    const ship = fleet[index];
    if (!isRecord(ship) || ship["id"] !== BATTLESHIP_FLEET[index]?.id ||
        !isCoordinate(ship["row"], BATTLESHIP_SIZE) || !isCoordinate(ship["column"], BATTLESHIP_SIZE) ||
        (ship["orientation"] !== "horizontal" && ship["orientation"] !== "vertical")) return false;
    const cells = shipCells(ship as unknown as ShipPlacement);
    if (cells.some((key) => {
      const [row, column] = key.split(",").map(Number);
      return row === undefined || column === undefined || !isCoordinate(row, BATTLESHIP_SIZE) ||
        !isCoordinate(column, BATTLESHIP_SIZE) || occupied.has(key);
    })) return false;
    for (const key of cells) occupied.add(key);
  }
  return true;
}

function validateState(value: unknown): value is BattleshipState {
  if (!isRecord(value) || (value["phase"] !== "placement" && value["phase"] !== "battle") ||
      !Array.isArray(value["playerIds"]) || value["playerIds"].length !== 2 ||
      !isRecord(value["fleets"]) || !isRecord(value["shots"])) return false;
  const ids = value["playerIds"];
  if (typeof ids[0] !== "string" || typeof ids[1] !== "string" || ids[0] === ids[1]) return false;
  const fleets = value["fleets"];
  const shots = value["shots"];
  if (ids.some((id) => id.trim().length === 0) || ids[0] === ids[1]) return false;
  if (Object.keys(fleets).length !== 2 || Object.keys(shots).length !== 2 ||
      !ids.every((id) => Object.hasOwn(fleets, id) && Object.hasOwn(shots, id))) return false;
  if (!ids.every((id) => isFleetValid(fleets[id]) && Array.isArray(shots[id]))) return false;
  const bothFleetsPlaced = ids.every((id) => (fleets[id] as readonly ShipPlacement[]).length === BATTLESHIP_FLEET.length);
  if (value["phase"] === "battle" && !bothFleetsPlaced) return false;
  if (value["phase"] === "placement" && bothFleetsPlaced) return false;
  if (value["phase"] === "placement" && ids.some((id) => (shots[id] as readonly unknown[]).length > 0)) return false;
  return ids.every((id) => {
    const playerShots = shots[id] as readonly unknown[];
    return playerShots.length <= BATTLESHIP_SIZE * BATTLESHIP_SIZE &&
      playerShots.every((key) => typeof key === "string" && /^\d,\d$/.test(key) &&
        (() => { const [r, c] = key.split(",").map(Number); return r !== undefined && c !== undefined && isCoordinate(r, BATTLESHIP_SIZE) && isCoordinate(c, BATTLESHIP_SIZE); })()) &&
      new Set(playerShots).size === playerShots.length;
  });
}

export const battleshipEngine: GameEngine<BattleshipState, BattleshipAction> = {
  createInitialState(players: readonly Player[]) {
    assertTwoPlayers(players, "Battleship");
    const playerIds: [string, string] = [players[0]!.id, players[1]!.id];
    return {
      phase: "placement",
      playerIds,
      fleets: Object.fromEntries(playerIds.map((id) => [id, []])),
      shots: Object.fromEntries(playerIds.map((id) => [id, []])),
    };
  },
  getLegalActions(state, playerId) {
    if (!validateState(state) || this.getResult(state) !== null || !state.playerIds.includes(playerId)) return [];
    if (state.phase === "placement") {
      const fleet = state.fleets[playerId] ?? [];
      const nextShip = BATTLESHIP_FLEET[fleet.length];
      if (!nextShip) return [];
      const actions: BattleshipAction[] = [];
      for (let row = 0; row < BATTLESHIP_SIZE; row += 1) {
        for (let column = 0; column < BATTLESHIP_SIZE; column += 1) {
          for (const orientation of ["horizontal", "vertical"] as const) {
            const action: BattleshipAction = { type: "place-ship", shipId: nextShip.id, row, column, orientation };
            if (isPlacementValid(state, playerId, action)) actions.push(action);
          }
        }
      }
      return actions;
    }
    const fired = new Set(state.shots[playerId] ?? []);
    const actions: BattleshipAction[] = [];
    for (let row = 0; row < BATTLESHIP_SIZE; row += 1) {
      for (let column = 0; column < BATTLESHIP_SIZE; column += 1) {
        if (!fired.has(cellKey(row, column))) actions.push({ type: "fire", row, column });
      }
    }
    return actions;
  },
  isActionLegal(state, playerId, action) {
    if (!validateState(state) || this.getResult(state) !== null || !state.playerIds.includes(playerId)) return false;
    if (action.type === "place-ship") return isPlacementValid(state, playerId, action);
    return state.phase === "battle" &&
      isCoordinate(action.row, BATTLESHIP_SIZE) &&
      isCoordinate(action.column, BATTLESHIP_SIZE) &&
      !(state.shots[playerId] ?? []).includes(cellKey(action.row, action.column));
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Battleship action.");
    if (action.type === "place-ship") {
      const fleets = {
        ...state.fleets,
        [playerId]: [...(state.fleets[playerId] ?? []), {
          id: action.shipId, row: action.row, column: action.column, orientation: action.orientation,
        }],
      };
      const bothPlaced = state.playerIds.every((id) => fleets[id]?.length === BATTLESHIP_FLEET.length);
      return { ...state, fleets, phase: bothPlaced ? "battle" : "placement" };
    }
    return {
      ...state,
      shots: { ...state.shots, [playerId]: [...(state.shots[playerId] ?? []), cellKey(action.row, action.column)] },
    };
  },
  getResult(state) {
    if (state.phase !== "battle") return null;
    for (const shooterId of state.playerIds) {
      const targetId = state.playerIds.find((id) => id !== shooterId);
      if (!targetId) continue;
      const shots = new Set(state.shots[shooterId] ?? []);
      const targetCells = (state.fleets[targetId] ?? []).flatMap(shipCells);
      if (targetCells.length > 0 && targetCells.every((cell) => shots.has(cell))) {
        return { type: "win", winnerId: shooterId, reason: "fleet-destroyed" };
      }
    }
    return null;
  },
  getNextPlayerId(state, currentPlayerId, players) {
    if (state.phase === "battle") return otherPlayerId(players, currentPlayerId);
    const currentFleet = state.fleets[currentPlayerId] ?? [];
    if (currentFleet.length < BATTLESHIP_FLEET.length) return currentPlayerId;
    const other = otherPlayerId(players, currentPlayerId);
    if ((state.fleets[other] ?? []).length < BATTLESHIP_FLEET.length) return other;
    return players[0]!.id;
  },
  validateState,
};

export const battleshipModule: GameModule<BattleshipState, BattleshipAction> = {
  definition: {
    id: "battleship", pack: "strategy", nameKey: "battleship",
    descriptionKey: "battleshipSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 15, tags: ["deduction", "naval", "strategy"],
  },
  engine: battleshipEngine,
};

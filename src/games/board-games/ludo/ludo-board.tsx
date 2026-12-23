import type { Player } from "../../../platform/games/game-types";
import {
  LUDO_FINISH_PROGRESS,
  LUDO_HOME_LANE_START,
  LUDO_START_INDICES,
  LUDO_TRACK_LENGTH,
  LUDO_SAFE_TRACK_INDICES,
  type LudoState,
} from "./engine";
import type { LudoCopy } from "./copy";
import { LUDO_BASE_POSITIONS, LUDO_HOME_LANES, LUDO_TRACK_COORDINATES, type LudoGridPoint } from "./board-geometry";

type Coordinate = readonly [row: number, column: number];
const toCoordinate = (point: LudoGridPoint): Coordinate => [point.row, point.col];
const TRACK_COORDINATES: readonly Coordinate[] = LUDO_TRACK_COORDINATES.map(toCoordinate);
const HOME_LANES: readonly (readonly Coordinate[])[] = [
  LUDO_HOME_LANES.red.map(toCoordinate),
  LUDO_HOME_LANES.yellow.map(toCoordinate),
];
const BASE_SLOTS: readonly (readonly Coordinate[])[] = [
  LUDO_BASE_POSITIONS.red.map(toCoordinate),
  LUDO_BASE_POSITIONS.yellow.map(toCoordinate),
];

const UNUSED_BASE_SLOTS: readonly Coordinate[] = [
  [2, 11], [2, 13], [4, 11], [4, 13],
  [10, 2], [10, 4], [12, 2], [12, 4],
];

const FINISH_SLOTS: readonly (readonly Coordinate[])[] = [
  [[6.7, 6.7], [6.7, 7.3], [7.3, 6.7], [7.3, 7.3]],
  [[6.7, 7.7], [6.7, 8.3], [7.3, 7.7], [7.3, 8.3]],
];

const STACK_OFFSETS: readonly (readonly [number, number])[] = [
  [-7, -7], [7, -7], [-7, 7], [7, 7],
];

if (TRACK_COORDINATES.length !== LUDO_TRACK_LENGTH ||
    new Set(TRACK_COORDINATES.map(([row, column]) => `${row}:${column}`)).size !== LUDO_TRACK_LENGTH) {
  throw new Error("Ludo board track coordinates must contain 52 unique cells.");
}
if (HOME_LANES.some((lane) => lane.length !== LUDO_FINISH_PROGRESS - LUDO_HOME_LANE_START)) {
  throw new Error("Ludo home lanes must match the engine's six-cell route.");
}

interface TokenPosition {
  readonly playerId: string;
  readonly playerIndex: number;
  readonly tokenIndex: number;
  readonly progress: number;
  readonly row: number;
  readonly column: number;
  readonly offsetX: number;
  readonly offsetY: number;
}

export interface LudoBoardProps {
  readonly state: LudoState;
  readonly players: readonly Player[];
  readonly currentPlayerId: string | null;
  readonly legalTokenIndexes: readonly number[];
  readonly onMoveToken: (tokenIndex: number) => void;
  readonly copy: LudoCopy;
}

function getTokenCoordinate(playerIndex: number, progress: number, tokenIndex: number): Coordinate {
  if (progress === -1) return BASE_SLOTS[playerIndex]![tokenIndex]!;
  if (progress === LUDO_FINISH_PROGRESS) return FINISH_SLOTS[playerIndex]![tokenIndex]!;
  if (progress >= LUDO_HOME_LANE_START) return HOME_LANES[playerIndex]![progress - LUDO_HOME_LANE_START]!;
  const trackIndex = (LUDO_START_INDICES[playerIndex]! + progress) % LUDO_TRACK_LENGTH;
  return TRACK_COORDINATES[trackIndex]!;
}

function buildTokenPositions(state: LudoState): TokenPosition[] {
  const raw = state.playerIds.flatMap((playerId, playerIndex) =>
    state.tokens[playerId]!.map((progress, tokenIndex) => {
      const [row, column] = getTokenCoordinate(playerIndex, progress, tokenIndex);
      return { playerId, playerIndex, tokenIndex, progress, row, column };
    }),
  );
  const groups = new Map<string, number[]>();
  raw.forEach((token, index) => {
    const key = `${token.row}:${token.column}`;
    groups.set(key, [...(groups.get(key) ?? []), index]);
  });
  const positions = raw.map((token) => ({ ...token, offsetX: 0, offsetY: 0 }));
  for (const indexes of groups.values()) {
    indexes.forEach((index, stackIndex) => {
      const [offsetX, offsetY] = indexes.length > 1 ? STACK_OFFSETS[stackIndex % STACK_OFFSETS.length]! : [0, 0];
      positions[index] = { ...positions[index]!, offsetX, offsetY };
    });
  }
  return positions;
}

function cellCenter([row, column]: Coordinate): readonly [number, number] {
  return [(column + 0.5) * 40, (row + 0.5) * 40];
}

export function LudoBoard({
  state,
  players,
  currentPlayerId,
  legalTokenIndexes,
  onMoveToken,
  copy,
}: LudoBoardProps) {
  const positions = buildTokenPositions(state);
  const playerNames = new Map(players.map((player) => [player.id, player.name]));
  const safeIndexes = new Set<number>(LUDO_SAFE_TRACK_INDICES);

  return (
    <div className="ludo-board" role="group" aria-label={copy.board}>
      <svg className="ludo-board-art" viewBox="0 0 600 600" aria-hidden="true">
        <defs>
          <linearGradient id="ludo-board-glow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--board-edge)" />
            <stop offset="100%" stopColor="var(--board-trim)" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="594" height="594" rx="28" fill="url(#ludo-board-glow)" />
        <rect x="10" y="10" width="580" height="580" rx="22" fill="var(--board-surface)" stroke="var(--board-trim)" strokeWidth="2" />

        <rect x="20" y="20" width="220" height="220" rx="20" fill="var(--piece-light)" opacity=".16" />
        <rect x="360" y="360" width="220" height="220" rx="20" fill="var(--piece-dark)" opacity=".16" />
        <rect x="360" y="20" width="220" height="220" rx="20" fill="var(--field-surface)" opacity=".42" />
        <rect x="20" y="360" width="220" height="220" rx="20" fill="var(--field-surface)" opacity=".42" />

        <rect x="38" y="38" width="184" height="184" rx="18" fill="var(--board-surface)" stroke="var(--board-trim)" strokeWidth="2" />
        <rect x="378" y="378" width="184" height="184" rx="18" fill="var(--board-surface)" stroke="var(--board-trim)" strokeWidth="2" />
        <rect x="378" y="38" width="184" height="184" rx="18" fill="var(--board-surface)" stroke="var(--board-trim)" strokeWidth="2" opacity=".65" />
        <rect x="38" y="378" width="184" height="184" rx="18" fill="var(--board-surface)" stroke="var(--board-trim)" strokeWidth="2" opacity=".65" />

        {UNUSED_BASE_SLOTS.map((coordinate, index) => {
          const [cx, cy] = cellCenter(coordinate);
          return <circle key={`unused-${index}`} cx={cx} cy={cy} r="15" fill="var(--field-surface)" stroke="var(--board-trim)" strokeDasharray="3 3" opacity=".5" />;
        })}

        {BASE_SLOTS.flatMap((slots, playerIndex) => slots.map((coordinate, tokenIndex) => {
          const [cx, cy] = cellCenter(coordinate);
          return <circle key={`base-${playerIndex}-${tokenIndex}`} cx={cx} cy={cy} r="16" fill="var(--field-surface)" stroke={playerIndex === 0 ? "var(--piece-light-edge)" : "var(--piece-dark-edge)"} strokeWidth="2" opacity=".9" />;
        }))}

        {HOME_LANES.flatMap((lane, playerIndex) => lane.map((coordinate, index) => {
          const [row, column] = coordinate;
          return (
            <rect
              key={`home-${playerIndex}-${index}`}
              x={column * 40 + 2}
              y={row * 40 + 2}
              width="36"
              height="36"
              rx="8"
              fill={playerIndex === 0 ? "var(--piece-light)" : "var(--piece-dark)"}
              opacity=".3"
              stroke={playerIndex === 0 ? "var(--piece-light-edge)" : "var(--piece-dark-edge)"}
              strokeWidth="1.5"
            />
          );
        }))}

        {Array.from({ length: 6 }, (_, index) => (
          <g key={`inactive-lane-${index}`}>
            <rect x="282" y={index * 40 + 42} width="36" height="36" rx="8" fill="var(--field-surface)" opacity=".35" />
            <rect x="282" y={index * 40 + 322} width="36" height="36" rx="8" fill="var(--field-surface)" opacity=".35" />
          </g>
        ))}

        {TRACK_COORDINATES.map((coordinate, index) => {
          const [row, column] = coordinate;
          const safe = safeIndexes.has(index);
          return (
            <g key={`track-${index}`}>
              <rect
                x={column * 40 + 2}
                y={row * 40 + 2}
                width="36"
                height="36"
                rx="8"
                fill={safe ? "var(--safe-surface)" : "var(--field-surface)"}
                stroke={safe ? "var(--safe-edge)" : "var(--board-trim)"}
                strokeWidth={safe ? "2" : "1"}
              />
              {safe ? (
                <text x={column * 40 + 20} y={row * 40 + 26} textAnchor="middle" fill="var(--safe-mark)" fontSize="18" fontWeight="800">✦</text>
              ) : null}
            </g>
          );
        })}

        <rect x="240" y="240" width="120" height="120" rx="10" fill="var(--field-surface)" stroke="var(--board-trim)" strokeWidth="2" />
        <polygon points="240,240 240,360 300,300" fill="var(--piece-light)" opacity=".45" />
        <polygon points="360,240 360,360 300,300" fill="var(--piece-dark)" opacity=".45" />
        <polygon points="240,240 360,240 300,300" fill="var(--field-surface)" opacity=".75" />
        <polygon points="240,360 360,360 300,300" fill="var(--field-surface)" opacity=".75" />
        <circle cx="300" cy="300" r="13" fill="var(--board-trim)" stroke="var(--board-edge)" strokeWidth="3" />
      </svg>

      <div className="ludo-token-layer">
        {positions.map((token) => {
          const playerName = playerNames.get(token.playerId) ?? (token.playerIndex === 0 ? copy.playerOne : copy.playerTwo);
          const isCurrent = token.playerId === currentPlayerId;
          const isLegal = isCurrent && legalTokenIndexes.includes(token.tokenIndex);
          const status = token.progress === -1 ? copy.tokenInBase : token.progress === LUDO_FINISH_PROGRESS ? copy.tokenHome : "";
          return (
            <button
              key={`${token.playerId}-${token.tokenIndex}`}
              type="button"
              className={[
                "ludo-token",
                token.playerIndex === 0 ? "ludo-token--one" : "ludo-token--two",
                isLegal ? "is-legal" : "",
                token.progress === LUDO_FINISH_PROGRESS ? "is-home" : "",
              ].filter(Boolean).join(" ")}
              style={{
                left: `${((token.column + 0.5) / 15) * 100}%`,
                top: `${((token.row + 0.5) / 15) * 100}%`,
                transform: `translate(-50%, -50%) translate(${token.offsetX}px, ${token.offsetY}px)`,
              }}
              disabled={!isLegal}
              aria-label={`${playerName}, ${copy.token} ${token.tokenIndex + 1}${status ? `, ${status}` : ""}`}
              title={`${playerName} · ${copy.token} ${token.tokenIndex + 1}`}
              onClick={() => onMoveToken(token.tokenIndex)}
            >
              <span>{token.tokenIndex + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export type RpsChoice = "rock" | "paper" | "scissors";
export type RpsPlayer = "player-1" | "player-2";
export type RpsOutcome = RpsPlayer | "draw";
export type RpsMatchLength = 3 | 5 | 7;

export interface RpsRoundState {
  readonly phase: "player-1-selecting" | "handoff" | "player-2-selecting" | "revealed";
  readonly choices: Readonly<Partial<Record<RpsPlayer, RpsChoice>>>;
  readonly outcome: RpsOutcome | null;
}

const BEATS: Readonly<Record<RpsChoice, RpsChoice>> = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper",
};

export function createRpsRound(): RpsRoundState {
  return { phase: "player-1-selecting", choices: {}, outcome: null };
}

export function startRpsPlayerTwo(state: RpsRoundState): RpsRoundState {
  if (state.phase !== "handoff" || !state.choices["player-1"]) return state;
  return { ...state, phase: "player-2-selecting" };
}

export function resolveRpsRound(player1: RpsChoice, player2: RpsChoice): RpsOutcome {
  if (player1 === player2) return "draw";
  return BEATS[player1] === player2 ? "player-1" : "player-2";
}

export function submitRpsChoice(
  state: RpsRoundState,
  player: RpsPlayer,
  choice: RpsChoice,
): RpsRoundState {
  if (state.phase === "player-1-selecting" && player === "player-1" && !state.choices["player-1"]) {
    return { phase: "handoff", choices: { "player-1": choice }, outcome: null };
  }
  if (
    state.phase === "player-2-selecting"
    && player === "player-2"
    && state.choices["player-1"]
    && !state.choices["player-2"]
  ) {
    const choices = { ...state.choices, "player-2": choice };
    return {
      phase: "revealed",
      choices,
      outcome: resolveRpsRound(state.choices["player-1"], choice),
    };
  }
  return state;
}

export function getVisibleRpsChoices(state: RpsRoundState): Readonly<Partial<Record<RpsPlayer, RpsChoice>>> {
  return state.phase === "revealed" ? state.choices : {};
}

export function getSeriesTarget(bestOf: RpsMatchLength): number {
  return Math.floor(bestOf / 2) + 1;
}

export function getSeriesWinner(
  scores: Readonly<Record<RpsPlayer, number>>,
  bestOf: RpsMatchLength,
): RpsPlayer | null {
  const target = getSeriesTarget(bestOf);
  if (scores["player-1"] >= target) return "player-1";
  if (scores["player-2"] >= target) return "player-2";
  return null;
}

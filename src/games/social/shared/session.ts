import { selectNextCard, type SocialContentCard, type SocialGameId } from "./content";

export type SocialPlayerId = "player-1" | "player-2";
export type SocialSessionPhase = "ready" | "answering" | "revealed" | "finished";
export interface SocialSessionState {
  readonly gameId: SocialGameId;
  readonly phase: SocialSessionPhase;
  readonly round: number;
  readonly rounds: number;
  readonly activePlayer: SocialPlayerId;
  readonly currentCard: SocialContentCard | null;
  readonly usedCardIds: readonly string[];
  readonly answers: Readonly<Partial<Record<SocialPlayerId, string>>>;
  readonly scores: Readonly<Record<SocialPlayerId, number>>;
  readonly skipped: number;
}
export type SocialSessionAction =
  | { readonly type: "start"; readonly cards: readonly SocialContentCard[]; readonly random?: () => number; readonly rounds?: number }
  | { readonly type: "submit"; readonly player: SocialPlayerId; readonly answer: string }
  | { readonly type: "edit"; readonly player: SocialPlayerId }
  | { readonly type: "reveal" }
  | { readonly type: "skip"; readonly cards: readonly SocialContentCard[]; readonly random?: () => number }
  | { readonly type: "next"; readonly cards: readonly SocialContentCard[]; readonly random?: () => number }
  | { readonly type: "finish" }
  | { readonly type: "reset" };

export function createSocialSession(gameId: SocialGameId, rounds = 8): SocialSessionState {
  return {
    gameId, phase: "ready", round: 0, rounds: Number.isFinite(rounds) ? Math.max(1, Math.min(30, Math.floor(rounds))) : 8,
    activePlayer: "player-1", currentCard: null, usedCardIds: [], answers: {},
    scores: { "player-1": 0, "player-2": 0 }, skipped: 0,
  };
}

function drawNext(state: SocialSessionState, cards: readonly SocialContentCard[], random?: () => number): SocialSessionState {
  const next = selectNextCard(cards.filter((card) => card.gameId === state.gameId), state.usedCardIds, random);
  if (!next) return { ...state, phase: "finished", currentCard: null, answers: {} };
  const nextRound = state.round + 1;
  return {
    ...state, phase: "answering", round: nextRound,
    activePlayer: nextRound % 2 === 1 ? "player-1" : "player-2",
    currentCard: next.card, usedCardIds: next.usedIds, answers: {},
  };
}

export function reduceSocialSession(
  state: SocialSessionState,
  action: SocialSessionAction,
): SocialSessionState {
  if (action.type === "reset") return createSocialSession(state.gameId, state.rounds);
  if (state.phase === "finished") return state;
  switch (action.type) {
    case "start":
      if (state.phase !== "ready") return state;
      return drawNext({ ...state, rounds: Number.isFinite(action.rounds) ? Math.max(1, Math.min(30, Math.floor(action.rounds!))) : state.rounds }, action.cards, action.random);
    case "submit": {
      if (state.phase !== "answering" || !state.currentCard || action.player !== state.activePlayer) return state;
      const answer = action.answer.trim();
      if (!answer || answer.length > 500 || state.answers[action.player] !== undefined) return state;
      const answers = { ...state.answers, [action.player]: answer };
      const otherPlayer: SocialPlayerId = action.player === "player-1" ? "player-2" : "player-1";
      if (answers[otherPlayer] !== undefined) return { ...state, answers, phase: "revealed" };
      return { ...state, answers, activePlayer: otherPlayer };
    }
    case "edit": {
      if (state.phase !== "answering" || state.answers[action.player] === undefined) return state;
      const otherPlayer: SocialPlayerId = action.player === "player-1" ? "player-2" : "player-1";
      if (state.answers[otherPlayer] !== undefined) return state;
      const answers = { ...state.answers };
      delete answers[action.player];
      return { ...state, answers, activePlayer: action.player };
    }
    case "reveal":
      if (state.phase !== "answering" || !state.answers["player-1"] || !state.answers["player-2"]) return state;
      return { ...state, phase: "revealed" };
    case "skip":
      if (state.phase !== "answering") return state;
      if (state.round >= state.rounds) return { ...state, phase: "finished", currentCard: null, answers: {}, skipped: state.skipped + 1 };
      return drawNext({ ...state, skipped: state.skipped + 1 }, action.cards, action.random);
    case "next":
      if (state.phase !== "revealed") return state;
      if (state.round >= state.rounds) return { ...state, phase: "finished", currentCard: null, answers: {} };
      return drawNext(state, action.cards, action.random);
    case "finish":
      return { ...state, phase: "finished", currentCard: null, answers: {} };
  }
}

export function getSocialSessionSnapshot(state: SocialSessionState): SocialSessionState {
  return {
    ...state,
    currentCard: state.currentCard ? { ...state.currentCard } : null,
    usedCardIds: [...state.usedCardIds],
    answers: {},
    scores: { ...state.scores },
  };
}

export function isValidSocialSessionSnapshot(value: unknown): value is SocialSessionState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const state = value as Record<string, unknown>;
  const phases: readonly string[] = ["ready", "answering", "revealed", "finished"];
  const players: readonly string[] = ["player-1", "player-2"];
  if (typeof state["gameId"] !== "string" || !["who-knows-who","truth-or-dare","word-battle","guess-the-picture","two-truths-one-lie","would-you-rather","how-well-do-you-know-me","our-memories","couple-quiz","this-or-that","deep-questions","relationship-challenges"].includes(state["gameId"])) return false;
  if (typeof state["phase"] !== "string" || !phases.includes(state["phase"])) return false;
  if (!Number.isInteger(state["round"]) || !Number.isInteger(state["rounds"]) || Number(state["round"]) < 0 || Number(state["rounds"]) < 1 || Number(state["round"]) > Number(state["rounds"])) return false;
  if (typeof state["activePlayer"] !== "string" || !players.includes(state["activePlayer"])) return false;
  if (!Array.isArray(state["usedCardIds"]) || !state["usedCardIds"].every((id) => typeof id === "string")) return false;
  if (typeof state["answers"] !== "object" || state["answers"] === null || Array.isArray(state["answers"])) return false;
  const answers = state["answers"] as Record<string, unknown>;
  if (Object.keys(answers).length > 0) return false;
  if (typeof state["scores"] !== "object" || state["scores"] === null || Array.isArray(state["scores"])) return false;
  const scores = state["scores"] as Record<string, unknown>;
  if (!players.every((player) => Number.isSafeInteger(scores[player]) && Number(scores[player]) >= 0)) return false;
  if (!Number.isSafeInteger(state["skipped"]) || Number(state["skipped"]) < 0) return false;
  const card = state["currentCard"];
  if (card !== null && (typeof card !== "object" || (card as Record<string, unknown>)["gameId"] !== state["gameId"])) return false;
  return true;
}

export function getVisibleSessionAnswers(
  state: SocialSessionState,
  viewer: SocialPlayerId,
): Partial<Record<SocialPlayerId, string>> {
  if (state.phase === "revealed" || state.phase === "finished") return { ...state.answers };
  const ownAnswer = state.answers[viewer];
  return ownAnswer === undefined ? {} : { [viewer]: ownAnswer };
}

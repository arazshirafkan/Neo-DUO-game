export type SocialPlayerId = "player-1" | "player-2";
export type PrivateRoundStatus = "collecting" | "revealed" | "finished";

export interface PrivateRevealRound {
  id: string;
  status: PrivateRoundStatus;
  answers: Partial<Record<SocialPlayerId, string>>;
}

export type PrivateRoundError = "round-not-collecting" | "answer-empty" | "answer-too-long" | "already-submitted" | "both-answers-required";

export type PrivateRoundResult =
  | { ok: true; round: PrivateRevealRound }
  | { ok: false; error: PrivateRoundError };

export function createPrivateRevealRound(id: string): PrivateRevealRound {
  return { id, status: "collecting", answers: {} };
}

export function submitPrivateAnswer(
  round: PrivateRevealRound,
  player: SocialPlayerId,
  answer: string,
): PrivateRoundResult {
  if (round.status !== "collecting") return { ok: false, error: "round-not-collecting" };
  const normalized = answer.trim();
  if (!normalized) return { ok: false, error: "answer-empty" };
  if (normalized.length > 500) return { ok: false, error: "answer-too-long" };
  if (round.answers[player] !== undefined) return { ok: false, error: "already-submitted" };
  return { ok: true, round: { ...round, answers: { ...round.answers, [player]: normalized } } };
}

export function revealPrivateAnswers(round: PrivateRevealRound): PrivateRoundResult {
  if (round.status !== "collecting") return { ok: false, error: "round-not-collecting" };
  if (!round.answers["player-1"] || !round.answers["player-2"]) return { ok: false, error: "both-answers-required" };
  return { ok: true, round: { ...round, status: "revealed" } };
}

export function getVisiblePrivateAnswers(
  round: PrivateRevealRound,
  viewer: SocialPlayerId,
): Partial<Record<SocialPlayerId, string>> {
  if (round.status === "revealed" || round.status === "finished") return { ...round.answers };
  const ownAnswer = round.answers[viewer];
  return ownAnswer === undefined ? {} : { [viewer]: ownAnswer };
}

export function finishPrivateRound(round: PrivateRevealRound): PrivateRoundResult {
  if (round.status !== "revealed") return { ok: false, error: "round-not-collecting" };
  return { ok: true, round: { ...round, status: "finished" } };
}

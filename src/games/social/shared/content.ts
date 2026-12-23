export const SOCIAL_GAME_IDS = [
  "who-knows-who",
  "truth-or-dare",
  "word-battle",
  "guess-the-picture",
  "two-truths-and-a-lie",
  "would-you-rather",
  "how-well-do-you-know-me",
  "our-memories",
  "couple-quiz",
  "this-or-that",
  "deep-questions",
  "relationship-challenges",
] as const;

export type SocialGameId = (typeof SOCIAL_GAME_IDS)[number];
export type SocialLocale = "fa" | "en";
export type SocialIntensity = "light" | "medium" | "deep";
export type SocialPromptType = "question" | "choice" | "challenge" | "picture-riddle";

export interface LocalizedCopy {
  fa: string;
  en: string;
}

export interface SocialChoice {
  id: string;
  label: LocalizedCopy;
}

export interface SocialContentCard {
  id: string;
  gameId: SocialGameId;
  prompt: LocalizedCopy;
  type: SocialPromptType;
  category: string;
  intensity: SocialIntensity;
  choices?: SocialChoice[];
  answerId?: string;
  hints?: LocalizedCopy[];
  safetyTags: string[];
  contentVersion: number;
  reviewStatus: "draft" | "reviewed";
}

export interface ContentIssue {
  path: string;
  message: string;
}

export type ContentValidation =
  | { valid: true; cards: SocialContentCard[] }
  | { valid: false; issues: ContentIssue[] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isLocalizedCopy = (value: unknown): value is LocalizedCopy =>
  isRecord(value) && isNonEmptyString(value["fa"]) && isNonEmptyString(value["en"]);

const isGameId = (value: unknown): value is SocialGameId =>
  typeof value === "string" && (SOCIAL_GAME_IDS as readonly string[]).includes(value);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isNonEmptyString);

export function validateSocialContentPack(
  input: unknown,
  expectedGameId?: SocialGameId,
): ContentValidation {
  if (!Array.isArray(input)) {
    return { valid: false, issues: [{ path: "$", message: "Content pack must be an array." }] };
  }

  const issues: ContentIssue[] = [];
  const ids = new Set<string>();
  const cards: SocialContentCard[] = [];

  input.forEach((value, index) => {
    const path = `[${index}]`;
    if (!isRecord(value)) {
      issues.push({ path, message: "Card must be an object." });
      return;
    }

    const { id, gameId, prompt, type, category, intensity, choices, answerId, hints, safetyTags, contentVersion, reviewStatus } = value;
    if (!isNonEmptyString(id)) issues.push({ path: `${path}.id`, message: "A stable non-empty ID is required." });
    else if (ids.has(id)) issues.push({ path: `${path}.id`, message: `Duplicate card ID: ${id}.` });
    else ids.add(id);

    if (!isGameId(gameId)) issues.push({ path: `${path}.gameId`, message: "Unknown social game ID." });
    else if (expectedGameId && gameId !== expectedGameId) issues.push({ path: `${path}.gameId`, message: "Card belongs to a different game." });
    if (!isLocalizedCopy(prompt)) issues.push({ path: `${path}.prompt`, message: "Both Persian and English prompt copy are required." });
    if (!["question", "choice", "challenge", "picture-riddle"].includes(String(type))) issues.push({ path: `${path}.type`, message: "Unsupported prompt type." });
    if (!isNonEmptyString(category)) issues.push({ path: `${path}.category`, message: "A category is required." });
    if (!["light", "medium", "deep"].includes(String(intensity))) issues.push({ path: `${path}.intensity`, message: "Unsupported intensity." });
    if (choices !== undefined && (!Array.isArray(choices) || !choices.every((choice) => isRecord(choice) && isNonEmptyString(choice["id"]) && isLocalizedCopy(choice["label"])))) {
      issues.push({ path: `${path}.choices`, message: "Choices must have stable IDs and bilingual labels." });
    } else if (type === "choice" && (!Array.isArray(choices) || choices.length < 2)) {
      issues.push({ path: `${path}.choices`, message: "Choice prompts require at least two options." });
    } else if (Array.isArray(choices) && new Set(choices.filter(isRecord).map((choice) => choice["id"])).size !== choices.length) {
      issues.push({ path: `${path}.choices`, message: "Choice IDs must be unique." });
    }
    if (answerId !== undefined && (!isNonEmptyString(answerId) || !Array.isArray(choices) || !choices.some((choice) => isRecord(choice) && choice["id"] === answerId))) {
      issues.push({ path: `${path}.answerId`, message: "Answer ID must reference an existing choice." });
    }
    if (hints !== undefined && (!Array.isArray(hints) || !hints.every(isLocalizedCopy))) issues.push({ path: `${path}.hints`, message: "Hints must include both locales." });
    if (!isStringArray(safetyTags)) issues.push({ path: `${path}.safetyTags`, message: "Safety tags must be an array of non-empty strings." });
    if (!Number.isInteger(contentVersion) || Number(contentVersion) < 1) issues.push({ path: `${path}.contentVersion`, message: "Content version must be a positive integer." });
    if (reviewStatus !== "draft" && reviewStatus !== "reviewed") issues.push({ path: `${path}.reviewStatus`, message: "Review status must be draft or reviewed." });

    if (
      isNonEmptyString(id) && isGameId(gameId) && isLocalizedCopy(prompt) &&
      ["question", "choice", "challenge", "picture-riddle"].includes(String(type)) &&
      isNonEmptyString(category) && ["light", "medium", "deep"].includes(String(intensity)) &&
      isStringArray(safetyTags) && Number.isInteger(contentVersion) && Number(contentVersion) >= 1 &&
      (reviewStatus === "draft" || reviewStatus === "reviewed") &&
      (choices === undefined || (Array.isArray(choices) && choices.every((choice) => isRecord(choice) && isNonEmptyString(choice["id"]) && isLocalizedCopy(choice["label"])))) &&
      (answerId === undefined || (isNonEmptyString(answerId) && Array.isArray(choices) && choices.some((choice) => isRecord(choice) && choice["id"] === answerId))) &&
      (hints === undefined || (Array.isArray(hints) && hints.every(isLocalizedCopy)))
    ) {
      cards.push(value as unknown as SocialContentCard);
    }
  });

  return issues.length > 0 ? { valid: false, issues } : { valid: true, cards };
}

export interface CardSelection<T extends { id: string }> {
  card: T;
  usedIds: string[];
  deckReset: boolean;
}

export function selectNextCard<T extends { id: string }>(
  cards: readonly T[],
  usedIds: readonly string[],
  random: () => number = Math.random,
): CardSelection<T> | null {
  const approvedCards = cards.filter((card) => !("reviewStatus" in card) || card.reviewStatus === "reviewed");
  if (approvedCards.length === 0) return null;
  const available = approvedCards.filter((card) => !usedIds.includes(card.id));
  const deckReset = available.length === 0;
  const pool = deckReset ? [...approvedCards] : available;
  const rawIndex = random();
  const safeRandom = Number.isFinite(rawIndex) ? Math.min(Math.max(rawIndex, 0), 0.999999999) : 0;
  const card = pool[Math.floor(safeRandom * pool.length)];
  if (!card) return null;
  return { card, usedIds: [...(deckReset ? [] : usedIds), card.id], deckReset };
}

export type WordBattleCategory = "animals" | "cities" | "food" | "objects";
export type WordBattleLocale = "fa" | "en";
export type WordBattleDifficulty = "easy" | "hard";
export type WordValidation = { valid: true; normalized: string } | { valid: false; reason: "empty" | "too-long" | "unknown" | "duplicate" };

const WORD_BANK: Readonly<Record<WordBattleLocale, Readonly<Record<WordBattleCategory, readonly string[]>>>> = {
  en: {
    animals: ["cat", "dog", "horse", "tiger", "rabbit", "dolphin", "eagle", "fox", "whale", "camel"],
    cities: ["london", "paris", "tokyo", "berlin", "madrid", "rome", "cairo", "sydney", "lisbon", "oslo"],
    food: ["apple", "bread", "cheese", "rice", "pasta", "orange", "carrot", "soup", "pizza", "yogurt"],
    objects: ["chair", "table", "mirror", "bottle", "pencil", "window", "camera", "blanket", "lamp", "key"],
  },
  fa: {
    animals: ["گربه", "سگ", "اسب", "ببر", "خرگوش", "دلفین", "عقاب", "روباه", "نهنگ", "شتر"],
    cities: ["تهران", "شیراز", "اصفهان", "تبریز", "مشهد", "رشت", "یزد", "کرمان", "اهواز", "اردبیل"],
    food: ["سیب", "نان", "پنیر", "برنج", "ماکارونی", "پرتقال", "هویج", "سوپ", "پیتزا", "ماست"],
    objects: ["صندلی", "میز", "آینه", "بطری", "مداد", "پنجره", "دوربین", "پتو", "چراغ", "کلید"],
  },
};

export function normalizeWord(value: string, locale: WordBattleLocale): string {
  let normalized = value.normalize("NFKC").trim().toLocaleLowerCase(locale === "fa" ? "fa-IR" : "en-US");
  if (locale === "fa") normalized = normalized.replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\u064B-\u065F\u0670]/g, "");
  return normalized.replace(/[\u200c\u200f\u200e]/g, "").replace(/\s+/g, " ");
}

export function getWordBank(locale: WordBattleLocale, category: WordBattleCategory, difficulty: WordBattleDifficulty = "easy"): readonly string[] {
  const bank = WORD_BANK[locale][category];
  return difficulty === "hard" ? bank.filter((word) => normalizeWord(word, locale).length >= 4) : bank;
}

export function validateWordEntry(
  value: string,
  locale: WordBattleLocale,
  category: WordBattleCategory,
  usedWords: readonly string[],
  difficulty: WordBattleDifficulty = "easy",
): WordValidation {
  const normalized = normalizeWord(value, locale);
  if (!normalized) return { valid: false, reason: "empty" };
  if (normalized.length > 32) return { valid: false, reason: "too-long" };
  const bank = getWordBank(locale, category, difficulty).map((word) => normalizeWord(word, locale));
  if (!bank.includes(normalized)) return { valid: false, reason: "unknown" };
  if (usedWords.some((word) => normalizeWord(word, locale) === normalized)) return { valid: false, reason: "duplicate" };
  return { valid: true, normalized };
}

export function getWordBattleWinner(
  currentPlayer: "player-1" | "player-2",
): "player-1" | "player-2" {
  return currentPlayer === "player-1" ? "player-2" : "player-1";
}

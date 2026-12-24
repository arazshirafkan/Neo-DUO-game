export interface PictureRiddle {
  readonly id: string;
  readonly emoji: string;
  readonly alt: { readonly fa: string; readonly en: string };
  readonly aliases: { readonly fa: readonly string[]; readonly en: readonly string[] };
  readonly hints: { readonly fa: readonly string[]; readonly en: readonly string[] };
}

export const PICTURE_RIDDLES: readonly PictureRiddle[] = [
  { id: "sunflower", emoji: "☀️ + 🌻", alt: { fa: "خورشید و گل آفتابگردان", en: "Sun and sunflower" }, aliases: { fa: ["آفتابگردان", "گل آفتابگردان"], en: ["sunflower"] }, hints: { fa: ["نام این گل از خورشید الهام گرفته شده است.", "گل زردی است که معمولاً رو به نور می‌چرخد."], en: ["The flower's name is inspired by the sun.", "It is a yellow flower that often turns toward the light."] } },
  { id: "bookworm", emoji: "📚 + 🐛", alt: { fa: "کتاب و کرم", en: "Books and a worm" }, aliases: { fa: ["کتابخوان", "کتاب‌خوان"], en: ["bookworm"] }, hints: { fa: ["به کسی گفته می‌شود که زیاد مطالعه می‌کند.", "ترکیب نام یک موجود کوچک و کتاب است."], en: ["It describes someone who loves reading.", "The phrase combines a small creature and books."] } },
  { id: "raincoat", emoji: "🌧️ + 🧥", alt: { fa: "باران و کت", en: "Rain and coat" }, aliases: { fa: ["بارانی", "لباس بارانی"], en: ["raincoat"] }, hints: { fa: ["برای خیس نشدن در هوای بارانی پوشیده می‌شود.", "معمولاً ضدآب است."], en: ["You wear it to stay dry in wet weather.", "It is usually waterproof."] } },
  { id: "starlight", emoji: "⭐ + 💡", alt: { fa: "ستاره و نور", en: "Star and light" }, aliases: { fa: ["نور ستاره", "ستاره نورانی"], en: ["starlight", "star light"] }, hints: { fa: ["در آسمان شب دیده می‌شود.", "نور از اجرام دوردست آسمانی می‌آید."], en: ["You can see it in the night sky.", "The light comes from distant objects in space."] } },
  { id: "snowman", emoji: "❄️ + 👨", alt: { fa: "برف و آدم", en: "Snow and a person" }, aliases: { fa: ["آدم برفی"], en: ["snowman"] }, hints: { fa: ["در هوای سرد ساخته می‌شود.", "معمولاً از سه گلوله برف تشکیل می‌شود."], en: ["It is made in cold weather.", "It is often built from three snowballs."] } },
  { id: "toothbrush", emoji: "🦷 + 🖌️", alt: { fa: "دندان و برس", en: "Tooth and brush" }, aliases: { fa: ["مسواک"], en: ["toothbrush", "tooth brush"] }, hints: { fa: ["برای بهداشت دهان استفاده می‌شود.", "با خمیردندان همراه است."], en: ["It is used for oral hygiene.", "It is commonly used with toothpaste."] } },
];

export function normalizePictureGuess(value: string, locale: "fa" | "en"): string {
  let result = value.normalize("NFKC").trim().toLocaleLowerCase(locale === "fa" ? "fa-IR" : "en-US");
  if (locale === "fa") result = result.replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\u064B-\u065F\u0670]/g, "");
  return result.replace(/[\u200c\u200f\u200e]/g, "").replace(/\s+/g, " ");
}

export function isCorrectPictureGuess(card: PictureRiddle, guess: string, locale: "fa" | "en"): boolean {
  const normalized = normalizePictureGuess(guess, locale);
  return normalized.length > 0 && card.aliases[locale].some((alias) => normalizePictureGuess(alias, locale) === normalized);
}

export function selectPictureRiddle(usedIds: readonly string[], random: () => number = Math.random): { card: PictureRiddle; usedIds: string[]; deckReset: boolean } {
  const available = PICTURE_RIDDLES.filter((card) => !usedIds.includes(card.id));
  const deckReset = available.length === 0;
  const pool = deckReset ? PICTURE_RIDDLES : available;
  const raw = random();
  const safe = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999999) : 0;
  const card = pool[Math.floor(safe * pool.length)]!;
  return { card, usedIds: [...(deckReset ? [] : usedIds), card.id], deckReset };
}

import { createSeededRandom, seededShuffle } from "./shared/seeded-random";

export type CrazyPlayer = "player-1" | "player-2";
export type CrazyPhase = "ready" | "player-1-selecting" | "handoff" | "player-2-selecting" | "revealed" | "complete";
export type CrazyChoiceId = "a" | "b";

export interface CrazyChoiceCard {
  readonly id: string;
  readonly category: "everyday" | "creative" | "travel" | "food" | "fantasy";
  readonly prompt: Readonly<Record<"en" | "fa", string>>;
  readonly options: Readonly<Record<CrazyChoiceId, Readonly<Record<"en" | "fa", string>>>>;
  readonly matched: Readonly<Record<"en" | "fa", string>>;
  readonly different: Readonly<Record<"en" | "fa", string>>;
}

export interface CrazyRoundResult {
  readonly round: number;
  readonly cardId: string;
  readonly choices: Readonly<Record<CrazyPlayer, CrazyChoiceId>>;
  readonly matched: boolean;
  readonly consequence: Readonly<Record<"en" | "fa", string>>;
  readonly points: number;
}

export interface CrazyChoicesState {
  readonly phase: CrazyPhase;
  readonly seed: number;
  readonly rounds: number;
  readonly round: number;
  readonly currentCard: CrazyChoiceCard | null;
  readonly deck: readonly CrazyChoiceCard[];
  readonly choices: Readonly<Partial<Record<CrazyPlayer, CrazyChoiceId>>>;
  readonly scores: Readonly<Record<CrazyPlayer, number>>;
  readonly skipped: number;
  readonly noScore: boolean;
  readonly history: readonly CrazyRoundResult[];
}

export const CRAZY_CHOICE_CARDS: readonly CrazyChoiceCard[] = [
  { id: "midnight-cafe", category: "food", prompt: { en: "Your café stays open all night. What becomes its signature?", fa: "کافه‌تان تمام شب باز می‌ماند. امضای مخصوصش چیست؟" }, options: { a: { en: "Midnight pancakes", fa: "پنکیک نیمه‌شب" }, b: { en: "Ridiculously fancy toast", fa: "نان تست با تزئینات بیش‌ازحد شیک" } }, matched: { en: "You have invented a dangerously cozy midnight ritual.", fa: "شما یک رسم نیمه‌شبی بیش‌ازحد دنج اختراع کردید." }, different: { en: "The menu is now a friendly debate with two excellent chefs.", fa: "منوی کافه حالا حاصل بحث دوستانه دو سرآشپز خوش‌سلیقه است." } },
  { id: "time-machine", category: "fantasy", prompt: { en: "A time machine gives you one harmless trip. Where do you go?", fa: "یک ماشین زمان برای یک سفر بی‌خطر به شما فرصت می‌دهد. کجا می‌روید؟" }, options: { a: { en: "A day in the distant past", fa: "یک روز در گذشته‌های دور" }, b: { en: "A day in the far future", fa: "یک روز در آینده‌ای دور" } }, matched: { en: "You agree on the timeline. The history books are relieved.", fa: "درباره خط زمانی توافق دارید. کتاب‌های تاریخ نفس راحتی می‌کشند." }, different: { en: "One of you wants ancient mysteries; the other wants flying taxis.", fa: "یکی دنبال رازهای باستانی است و دیگری تاکسی پرنده می‌خواهد." } },
  { id: "road-trip", category: "travel", prompt: { en: "You get a surprise weekend road trip. Pick the soundtrack.", fa: "یک سفر جاده‌ای غافلگیرکننده در آخر هفته نصیبتان شده. موسیقی مسیر؟" }, options: { a: { en: "A perfectly curated playlist", fa: "یک پلی‌لیست حساب‌شده و دقیق" }, b: { en: "Radio roulette", fa: "قرعه‌کشی با موج‌های رادیو" } }, matched: { en: "The road trip has an official soundtrack. Windows down!", fa: "سفر جاده‌ای موسیقی رسمی خودش را دارد. شیشه‌ها پایین!" }, different: { en: "The driver has requested diplomatic negotiations over the aux cable.", fa: "راننده برای کابل موسیقی درخواست مذاکره دیپلماتیک داده است." } },
  { id: "tiny-dragon", category: "fantasy", prompt: { en: "A tiny dragon moves into your home. What is its first job?", fa: "یک اژدهای کوچک به خانه‌تان نقل مکان می‌کند. اولین شغلش چیست؟" }, options: { a: { en: "Tea warmer", fa: "گرم‌کن چای" }, b: { en: "Overdramatic doorbell", fa: "زنگ درِ بیش‌ازحد نمایشی" } }, matched: { en: "The dragon has found its calling. Benefits include unlimited snacks.", fa: "اژدها رسالتش را پیدا کرد. مزایا شامل خوراکی نامحدود است." }, different: { en: "HR has scheduled a meeting about the dragon's job description.", fa: "منابع انسانی جلسه‌ای برای شرح وظایف اژدها تنظیم کرده است." } },
  { id: "weekend-power", category: "everyday", prompt: { en: "Choose one tiny superpower for every weekend.", fa: "برای تمام آخر هفته‌ها یک ابرقدرت کوچک انتخاب کنید." }, options: { a: { en: "Always find the missing remote", fa: "همیشه کنترل گمشده را پیدا کنی" }, b: { en: "Make any queue move twice as fast", fa: "سرعت هر صفی را دو برابر کنی" } }, matched: { en: "Domestic life just levelled up. The remote is safe.", fa: "زندگی روزمره یک مرحله ارتقا گرفت. کنترل دیگر گم نمی‌شود." }, different: { en: "One solves the living room; the other solves the entire city.", fa: "یکی مشکل پذیرایی را حل می‌کند و دیگری مشکل کل شهر را." } },
  { id: "museum-night", category: "creative", prompt: { en: "You can open one unusual museum together.", fa: "می‌توانید با هم یک موزه غیرمعمول افتتاح کنید." }, options: { a: { en: "Museum of failed inventions", fa: "موزه اختراع‌های شکست‌خورده" }, b: { en: "Museum of oddly specific trophies", fa: "موزه جام‌های عجیب و بیش‌ازحد تخصصی" } }, matched: { en: "Your museum has a very clear and questionable mission.", fa: "موزه‌تان مأموریتی کاملاً روشن و البته مشکوک دارد." }, different: { en: "The museums will share a building and compete for visitors.", fa: "دو موزه در یک ساختمان افتتاح می‌شوند و برای جذب بازدیدکننده رقابت می‌کنند." } },
  { id: "weather-button", category: "everyday", prompt: { en: "You get one button that changes the weather for an hour.", fa: "دکمه‌ای دارید که هوا را برای یک ساعت تغییر می‌دهد." }, options: { a: { en: "Perfect hoodie weather", fa: "هوای عالی برای هودی" }, b: { en: "Soft rain for reading", fa: "باران ملایم برای کتاب خواندن" } }, matched: { en: "The forecast says: excellent shared taste.", fa: "پیش‌بینی هوا می‌گوید: سلیقه مشترک عالی." }, different: { en: "The weather app has given up trying to please both of you.", fa: "اپلیکیشن هواشناسی از راضی کردن هر دوی شما ناامید شده است." } },
  { id: "alien-greeting", category: "fantasy", prompt: { en: "Friendly aliens ask for one example of Earth's culture.", fa: "موجودات فضایی مهربان یک نمونه از فرهنگ زمین می‌خواهند." }, options: { a: { en: "A cooking show", fa: "یک برنامه آشپزی" }, b: { en: "A dance competition", fa: "یک مسابقه رقص" } }, matched: { en: "Earth has made a surprisingly strong first impression.", fa: "زمین اولین تأثیر غیرمنتظره خوبی گذاشت." }, different: { en: "The aliens have requested a second opinion from the moon.", fa: "فضایی‌ها برای نظر دوم از ماه درخواست کمک کرده‌اند." } },
  { id: "desk-upgrade", category: "everyday", prompt: { en: "Your desk gets one completely unnecessary upgrade.", fa: "میز کارتان یک ارتقای کاملاً غیرضروری می‌گیرد." }, options: { a: { en: "A tiny fog machine", fa: "یک دستگاه مه‌ساز کوچک" }, b: { en: "A dramatic spotlight", fa: "یک نورافکن نمایشی" } }, matched: { en: "Every email now arrives with theatrical production value.", fa: "از این به بعد هر ایمیل با جلوه‌های نمایشی دریافت می‌شود." }, different: { en: "The desk has become a tiny stage with creative disagreements.", fa: "میز کارتان به صحنه کوچکی با اختلاف‌نظرهای خلاقانه تبدیل شده است." } },
  { id: "dessert-rule", category: "food", prompt: { en: "A restaurant lets you rewrite one dessert rule.", fa: "یک رستوران اجازه می‌دهد یک قانون دسر را عوض کنید." }, options: { a: { en: "Dessert can be breakfast", fa: "دسر می‌تواند صبحانه باشد" }, b: { en: "Every dessert gets a crunchy topping", fa: "روی هر دسری باید یک لایه ترد باشد" } }, matched: { en: "The dessert committee has unanimously approved your proposal.", fa: "کمیته دسر با اتفاق آرا پیشنهادتان را تصویب کرد." }, different: { en: "The kitchen has opened a research project to settle this debate.", fa: "آشپزخانه برای حل این اختلاف یک پروژه تحقیقاتی راه انداخته است." } },
  { id: "pet-assistant", category: "fantasy", prompt: { en: "A very polite robot offers to help around the house.", fa: "یک ربات بسیار مؤدب پیشنهاد کمک در خانه می‌دهد." }, options: { a: { en: "It narrates every task like a nature documentary", fa: "هر کار را مثل مستند حیات‌وحش روایت می‌کند" }, b: { en: "It gives every room a dramatic name", fa: "برای هر اتاق یک اسم نمایشی انتخاب می‌کند" } }, matched: { en: "The robot has been promoted to Director of Atmosphere.", fa: "ربات به مدیر ارشد فضاسازی ارتقا پیدا کرد." }, different: { en: "The robot has asked for a bigger office and a smaller workload.", fa: "ربات دفتر بزرگ‌تر و حجم کار کمتری درخواست کرده است." } },
  { id: "vacation-mode", category: "travel", prompt: { en: "Your holiday has one magical convenience.", fa: "تعطیلاتتان یک امکان جادویی دارد." }, options: { a: { en: "No packing, ever", fa: "دیگر هیچ‌وقت چمدان بستن لازم نیست" }, b: { en: "Instantly find the best local snack", fa: "بهترین خوراکی محلی را فوری پیدا می‌کنید" } }, matched: { en: "The travel gods have approved your shared itinerary.", fa: "خدایان سفر برنامه مشترکتان را تأیید کردند." }, different: { en: "The suitcase and snack map are now in a friendly rivalry.", fa: "چمدان و نقشه خوراکی‌ها وارد رقابتی دوستانه شده‌اند." } },
];

const otherPlayer = (player: CrazyPlayer): CrazyPlayer => player === "player-1" ? "player-2" : "player-1";

export function createCrazyChoices(seed: number, rounds = 5, noScore = false): CrazyChoicesState {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Seed must be an unsigned 32-bit integer.");
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > 12) throw new RangeError("Rounds must be an integer from 1 to 12.");
  return {
    phase: "ready", seed, rounds, round: 0, currentCard: null,
    deck: seededShuffle(CRAZY_CHOICE_CARDS, createSeededRandom(seed)),
    choices: {}, scores: { "player-1": 0, "player-2": 0 }, skipped: 0, noScore, history: [],
  };
}

export function startCrazyChoices(state: CrazyChoicesState): CrazyChoicesState {
  if (state.phase !== "ready") return state;
  const [currentCard, ...deck] = state.deck;
  if (!currentCard) return { ...state, phase: "complete" };
  return { ...state, phase: "player-1-selecting", round: 1, currentCard, deck };
}

export function submitCrazyChoice(state: CrazyChoicesState, player: CrazyPlayer, choice: CrazyChoiceId): CrazyChoicesState {
  if (state.phase === "player-1-selecting" && player === "player-1" && !state.choices["player-1"]) {
    if (choice !== "a" && choice !== "b") return state;
    return { ...state, phase: "handoff", choices: { "player-1": choice } };
  }
  if (state.phase !== "player-2-selecting" || player !== "player-2" || !state.choices["player-1"] || state.choices["player-2"]) return state;
  if (choice !== "a" && choice !== "b") return state;
  const choices = { "player-1": state.choices["player-1"], "player-2": choice } as const;
  const matched = choices["player-1"] === choices["player-2"];
  const consequence = matched ? state.currentCard!.matched : state.currentCard!.different;
  const points = matched && !state.noScore ? 2 : 0;
  const result: CrazyRoundResult = { round: state.round, cardId: state.currentCard!.id, choices, matched, consequence, points };
  return {
    ...state, phase: "revealed", choices,
    scores: { "player-1": state.scores["player-1"] + points, "player-2": state.scores["player-2"] + points },
    history: [...state.history, result],
  };
}

export function continueCrazyHandoff(state: CrazyChoicesState): CrazyChoicesState {
  return state.phase === "handoff" ? { ...state, phase: "player-2-selecting" } : state;
}

function drawNext(state: CrazyChoicesState, skipped: number): CrazyChoicesState {
  if (state.round >= state.rounds || state.deck.length === 0) {
    return { ...state, phase: "complete", currentCard: null, choices: {}, skipped };
  }
  const [currentCard, ...deck] = state.deck;
  return { ...state, phase: "player-1-selecting", round: state.round + 1, currentCard: currentCard ?? null, deck, choices: {}, skipped };
}

export function skipCrazyRound(state: CrazyChoicesState): CrazyChoicesState {
  if (!["player-1-selecting", "handoff", "player-2-selecting"].includes(state.phase)) return state;
  return drawNext(state, state.skipped + 1);
}

export function nextCrazyRound(state: CrazyChoicesState): CrazyChoicesState {
  if (state.phase !== "revealed") return state;
  return drawNext(state, state.skipped);
}

export function finishCrazyChoices(state: CrazyChoicesState): CrazyChoicesState {
  return state.phase === "complete" ? state : { ...state, phase: "complete", currentCard: null, choices: {} };
}

export function getCrazyRoundOutcome(state: CrazyChoicesState): CrazyRoundResult | null {
  return state.history[state.history.length - 1] ?? null;
}

export function getCrazyChoiceLabel(card: CrazyChoiceCard, choice: CrazyChoiceId, locale: "en" | "fa"): string {
  return card.options[choice][locale];
}

export function getCrazyPlayerName(player: CrazyPlayer, locale: "en" | "fa"): string {
  return player === "player-1" ? (locale === "fa" ? "بازیکن اول" : "Player 1") : (locale === "fa" ? "بازیکن دوم" : "Player 2");
}

export function getOtherCrazyPlayer(player: CrazyPlayer): CrazyPlayer {
  return otherPlayer(player);
}

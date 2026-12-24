import { createSeededRandom, seededShuffle } from "./shared/seeded-random";

export type ChallengeCategory = "creative" | "observation" | "memory" | "wordplay" | "teamwork" | "movement";
export type ChallengeFilter = ChallengeCategory | "all";
export type ChallengePhase = "ready" | "active" | "paused" | "complete";
export type ChallengeOutcome = "completed" | "skipped";

export interface RandomChallengeCard {
  readonly id: string;
  readonly category: ChallengeCategory;
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly instruction: Readonly<Record<"en" | "fa", string>>;
  readonly accessibleAlternative: Readonly<Record<"en" | "fa", string>>;
  readonly suggestedSeconds: 30 | 45 | 60;
}

export interface ChallengeHistoryEntry {
  readonly cardId: string;
  readonly outcome: ChallengeOutcome;
}

export interface RandomChallengeSession {
  readonly phase: ChallengePhase;
  readonly seed: number;
  readonly filter: ChallengeFilter;
  readonly deck: readonly RandomChallengeCard[];
  readonly currentCard: RandomChallengeCard | null;
  readonly history: readonly ChallengeHistoryEntry[];
}

export const RANDOM_CHALLENGES: readonly RandomChallengeCard[] = [
  { id: "story-in-six", category: "creative", title: { en: "Story in Six Words", fa: "داستان شش‌کلمه‌ای" }, instruction: { en: "Together, tell a complete story using exactly six words. Take turns adding one word.", fa: "با هم و دقیقاً با شش کلمه یک داستان کامل بسازید. به‌نوبت هر بار یک کلمه اضافه کنید." }, accessibleAlternative: { en: "Write or point to the six words instead of speaking.", fa: "به‌جای صحبت کردن، شش کلمه را بنویسید یا به آن‌ها اشاره کنید." }, suggestedSeconds: 45 },
  { id: "invent-a-holiday", category: "creative", title: { en: "Invent a Holiday", fa: "یک مناسبت تازه اختراع کن" }, instruction: { en: "Invent a new holiday, its name, and one tradition people would actually enjoy.", fa: "یک مناسبت تازه، نام آن و یک رسم جذاب برایش اختراع کنید." }, accessibleAlternative: { en: "Sketch the holiday symbol or write its name and tradition.", fa: "نماد مناسبت را بکشید یا نام و رسم آن را بنویسید." }, suggestedSeconds: 60 },
  { id: "detail-detectives", category: "observation", title: { en: "Detail Detectives", fa: "کارآگاهان جزئیات" }, instruction: { en: "Look around for 20 seconds. Then take turns naming five details you both noticed.", fa: "۲۰ ثانیه اطراف را نگاه کنید. بعد به‌نوبت پنج جزئیاتی را بگویید که هر دو دیده‌اید." }, accessibleAlternative: { en: "Choose a shared picture or object and describe five visible details.", fa: "یک تصویر یا شیء مشترک انتخاب کنید و پنج جزئیات قابل مشاهده آن را توصیف کنید." }, suggestedSeconds: 45 },
  { id: "color-hunt", category: "observation", title: { en: "Color Hunt", fa: "شکار رنگ‌ها" }, instruction: { en: "Find three objects with the same unusual color and explain why you picked them.", fa: "سه شیء با یک رنگ غیرمعمول پیدا کنید و بگویید چرا آن‌ها را انتخاب کردید." }, accessibleAlternative: { en: "Use objects already within reach or choose them from a picture.", fa: "از اشیای در دسترس استفاده کنید یا آن‌ها را از یک تصویر انتخاب کنید." }, suggestedSeconds: 30 },
  { id: "memory-chain", category: "memory", title: { en: "Memory Chain", fa: "زنجیره حافظه" }, instruction: { en: "Build a chain of eight everyday objects. Each player repeats the chain before adding one.", fa: "یک زنجیره هشت‌تایی از اشیای روزمره بسازید. هر نفر زنجیره را تکرار کند و یک مورد اضافه کند." }, accessibleAlternative: { en: "Keep the objects visible as picture cards and point to them in order.", fa: "تصاویر اشیا را جلوی خود نگه دارید و به‌ترتیب به آن‌ها اشاره کنید." }, suggestedSeconds: 60 },
  { id: "soundtrack-recall", category: "memory", title: { en: "Soundtrack Recall", fa: "یادآوری موسیقی" }, instruction: { en: "Name three songs, sounds, or tunes connected to a shared memory. Explain the connection.", fa: "سه آهنگ، صدا یا نغمه مرتبط با یک خاطره مشترک نام ببرید و ارتباطشان را توضیح دهید." }, accessibleAlternative: { en: "Write the titles or describe the sounds instead of playing or singing them.", fa: "به‌جای پخش یا خواندن، نام یا توصیف صداها را بنویسید." }, suggestedSeconds: 60 },
  { id: "forbidden-word", category: "wordplay", title: { en: "Forbidden Word", fa: "کلمه ممنوعه" }, instruction: { en: "Describe a familiar object without saying its name or using the words 'thing' and 'stuff'.", fa: "یک شیء آشنا را بدون گفتن نامش و بدون استفاده از واژه‌های «چیز» و «وسیله» توصیف کنید." }, accessibleAlternative: { en: "Draw or type clues; the other player guesses.", fa: "سرنخ‌ها را بکشید یا تایپ کنید تا نفر دیگر حدس بزند." }, suggestedSeconds: 45 },
  { id: "rhyming-relay", category: "wordplay", title: { en: "Rhyming Relay", fa: "مسابقه هم‌قافیه‌ها" }, instruction: { en: "Choose a simple word and take turns finding rhymes or near-rhymes for 30 seconds.", fa: "یک واژه ساده انتخاب کنید و ۳۰ ثانیه به‌نوبت واژه‌های هم‌قافیه یا نزدیک به آن پیدا کنید." }, accessibleAlternative: { en: "Type the rhyming words or use a shared word list.", fa: "واژه‌های هم‌قافیه را تایپ کنید یا از یک فهرست مشترک استفاده کنید." }, suggestedSeconds: 30 },
  { id: "silent-blueprint", category: "teamwork", title: { en: "Silent Blueprint", fa: "نقشه بی‌کلام" }, instruction: { en: "Without speaking, plan a tiny dream room together using gestures or a quick sketch.", fa: "بدون صحبت کردن، با اشاره یا یک طرح سریع، اتاق رؤیایی کوچکی را با هم طراحی کنید." }, accessibleAlternative: { en: "Use text, symbols, or a shared sketch instead of gestures.", fa: "به‌جای اشاره از متن، نمادها یا یک طرح مشترک استفاده کنید." }, suggestedSeconds: 60 },
  { id: "two-part-plan", category: "teamwork", title: { en: "Two-Part Plan", fa: "برنامه دونفره" }, instruction: { en: "Plan a perfect low-cost afternoon. Each player contributes two steps and one useful backup.", fa: "یک بعدازظهر کم‌هزینه و عالی برنامه‌ریزی کنید. هر نفر دو مرحله و یک راه‌حل جایگزین پیشنهاد دهد." }, accessibleAlternative: { en: "Write the plan as a shared checklist.", fa: "برنامه را به شکل یک چک‌لیست مشترک بنویسید." }, suggestedSeconds: 60 },
  { id: "desk-olympics", category: "movement", title: { en: "Desk Olympics", fa: "المپیک پشت میز" }, instruction: { en: "Create a gentle, seated coordination challenge using a pen and a sheet of paper. No throwing or standing required.", fa: "با یک خودکار و کاغذ، یک چالش هماهنگی آرام و نشسته بسازید. پرتاب کردن یا ایستادن لازم نیست." }, accessibleAlternative: { en: "Move a paper token along a drawn route or direct a partner verbally.", fa: "یک مهره کاغذی را روی مسیر نقاشی‌شده حرکت دهید یا با راهنمایی کلامی شریک‌تان را هدایت کنید." }, suggestedSeconds: 45 },
  { id: "mirror-moves", category: "movement", title: { en: "Mirror Moves", fa: "حرکت آینه‌ای" }, instruction: { en: "One player makes three slow, comfortable hand or shoulder movements; the other mirrors them. Swap roles.", fa: "یک نفر سه حرکت آرام و راحت با دست یا شانه انجام دهد و نفر دیگر تقلید کند. سپس نقش‌ها را عوض کنید." }, accessibleAlternative: { en: "Use eye gaze, small finger movements, or choose from illustrated movement cards.", fa: "از نگاه، حرکت کوچک انگشت یا کارت‌های تصویری حرکت استفاده کنید." }, suggestedSeconds: 30 },
];

export function createRandomChallengeSession(seed: number, filter: ChallengeFilter = "all"): RandomChallengeSession {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Seed must be an unsigned 32-bit integer.");
  const cards = RANDOM_CHALLENGES.filter((card) => filter === "all" || card.category === filter);
  if (cards.length === 0) throw new RangeError("No challenges exist for the selected category.");
  return { phase: "ready", seed, filter, deck: seededShuffle(cards, createSeededRandom(seed)), currentCard: null, history: [] };
}

export function startRandomChallenge(state: RandomChallengeSession): RandomChallengeSession {
  if (state.phase !== "ready") return state;
  const [currentCard, ...deck] = state.deck;
  return currentCard ? { ...state, phase: "active", currentCard, deck } : { ...state, phase: "complete" };
}

function drawNext(state: RandomChallengeSession, outcome: ChallengeOutcome): RandomChallengeSession {
  const history = state.currentCard ? [...state.history, { cardId: state.currentCard.id, outcome }] : state.history;
  const [currentCard, ...deck] = state.deck;
  return currentCard ? { ...state, phase: "active", currentCard, deck, history } : { ...state, phase: "complete", currentCard: null, deck, history };
}

export function completeRandomChallenge(state: RandomChallengeSession): RandomChallengeSession {
  return state.phase === "active" ? drawNext(state, "completed") : state;
}

export function skipRandomChallenge(state: RandomChallengeSession): RandomChallengeSession {
  return state.phase === "active" || state.phase === "paused" ? drawNext({ ...state, phase: "active" }, "skipped") : state;
}

export function pauseRandomChallenge(state: RandomChallengeSession): RandomChallengeSession {
  return state.phase === "active" ? { ...state, phase: "paused" } : state;
}

export function resumeRandomChallenge(state: RandomChallengeSession): RandomChallengeSession {
  return state.phase === "paused" ? { ...state, phase: "active" } : state;
}

export function stopRandomChallenge(state: RandomChallengeSession): RandomChallengeSession {
  return state.phase === "complete" ? state : { ...state, phase: "complete", currentCard: null, deck: [] };
}

export function getChallengeHistoryCount(state: RandomChallengeSession, outcome: ChallengeOutcome): number {
  return state.history.filter((entry) => entry.outcome === outcome).length;
}

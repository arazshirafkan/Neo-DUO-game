import type { GameDefinition, GamePack } from "../platform/games/game-types";

export interface LocalizedText {
  readonly en: string;
  readonly fa: string;
}

export interface GamePackDefinition {
  readonly id: GamePack;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly accent: "lime" | "violet" | "pink" | "blue" | "orange" | "rose" | "gold";
  readonly symbol: string;
}

export interface CatalogGame extends GameDefinition {
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly status: "planned" | "playable";
  readonly icon: string;
}

export const GAME_PACK_CATALOG: readonly GamePackDefinition[] = [
  { id: "reflex", title: { en: "Reflex & Speed", fa: "سرعت و واکنش" }, description: { en: "Fast hands, sharp focus, split-second duels.", fa: "دست‌های سریع، تمرکز بالا و رقابت‌های لحظه‌ای." }, accent: "lime", symbol: "↯" },
  { id: "strategy", title: { en: "Strategy & Mind", fa: "استراتژی و ذهن" }, description: { en: "Think ahead. Read the board. Outsmart your rival.", fa: "چند حرکت جلوتر فکر کن و حریف را غافلگیر کن." }, accent: "violet", symbol: "⌘" },
  { id: "party", title: { en: "Party", fa: "مهمانی" }, description: { en: "Questions, quick choices, and ridiculous fun.", fa: "سؤال‌های جذاب، انتخاب‌های سریع و کلی خنده." }, accent: "pink", symbol: "✳" },
  { id: "coop", title: { en: "Co-op", fa: "همکاری دونفره" }, description: { en: "Two minds, one mission. Win together.", fa: "دو ذهن، یک مأموریت. با هم برنده شوید." }, accent: "blue", symbol: "◉" },
  { id: "chaos", title: { en: "Chaos & Fun", fa: "آشوب و سرگرمی" }, description: { en: "Unexpected twists and beautiful nonsense.", fa: "اتفاق‌های غیرمنتظره و آشوب دوست‌داشتنی." }, accent: "orange", symbol: "✦" },
  { id: "couples", title: { en: "Couples", fa: "زوج‌ها" }, description: { en: "Discover, laugh, remember, and get closer.", fa: "بیشتر همدیگر را بشناسید، بخندید و خاطره بسازید." }, accent: "rose", symbol: "♡" },
  { id: "board-games", title: { en: "Classic Board Games", fa: "بازی‌های کلاسیک تخته‌ای" }, description: { en: "Timeless classics with your own visual style.", fa: "بازی‌های ماندگار با ظاهر و تم دلخواه خودتان." }, accent: "gold", symbol: "♟" },
];

const planned = "planned" as const;
const PLAYABLE_GAME_IDS: ReadonlySet<string> = new Set([
  "reaction-duel",
  "speed-click",
  "color-rush",
  "memory-flash",
  "quick-math-duel",
  "pattern-race",
  "tic-tac-toe-pro",
  "connect-four",
  "dots-and-boxes",
  "reversi",
  "battleship",
  "nim",
  "backgammon",
  "ludo",
  "chess",
  "who-knows-who",
  "truth-or-dare",
  "word-battle",
  "guess-the-picture",
  "two-truths-one-lie",
  "would-you-rather",
  "how-well-do-you-know-me",
  "our-memories",
  "couple-quiz",
  "this-or-that",
  "deep-questions",
  "relationship-challenges",
  "escape-together",
  "puzzle-partners",
  "memory-partners",
  "rock-paper-scissors-arena",
  "lucky-battle",
]);
const game = (
  id: string,
  pack: GamePack,
  title: LocalizedText,
  description: LocalizedText,
  icon: string,
  estimatedMinutes: number,
  tags: readonly string[] = [],
): CatalogGame => ({
  id,
  pack,
  title,
  description,
  icon,
  status: PLAYABLE_GAME_IDS.has(id) ? "playable" : planned,
  nameKey: `games.${id}.name`,
  descriptionKey: `games.${id}.description`,
  minPlayers: 2,
  maxPlayers: 2,
  estimatedMinutes,
  tags,
});

export const GAME_CATALOG: readonly CatalogGame[] = [
  game("reaction-duel", "reflex", { en: "Reaction Duel", fa: "دوئل واکنش" }, { en: "Hit the signal first. Stay sharp and don't jump the gun.", fa: "زودتر از حریف به علامت واکنش نشان بده، اما عجله نکن." }, "zap", 2, ["speed", "reaction"]),
  game("speed-click", "reflex", { en: "Speed Click", fa: "کلیک سرعتی" }, { en: "A rapid-fire clicking race with a clean scoreline.", fa: "مسابقه کلیک سریع با امتیازدهی دقیق." }, "mouse-pointer-click", 2, ["speed"]),
  game("color-rush", "reflex", { en: "Color Rush", fa: "هجوم رنگ‌ها" }, { en: "Match the right color under pressure.", fa: "زیر فشار زمان، رنگ درست را پیدا کن." }, "palette", 3, ["focus"]),
  game("memory-flash", "reflex", { en: "Memory Flash", fa: "حافظه برق‌آسا" }, { en: "Remember the sequence and beat the other player.", fa: "دنباله را به خاطر بسپار و از حریف جلو بزن." }, "brain", 4, ["memory"]),
  game("quick-math-duel", "reflex", { en: "Quick Math Duel", fa: "دوئل محاسبات" }, { en: "Solve bite-sized equations before your rival.", fa: "معادله‌های کوتاه را زودتر از حریف حل کن." }, "calculator", 3, ["math"]),
  game("pattern-race", "reflex", { en: "Pattern Race", fa: "مسابقه الگوها" }, { en: "Spot the pattern and complete it first.", fa: "الگو را کشف کن و زودتر کاملش کن." }, "shapes", 3, ["pattern"]),
  game("tic-tac-toe-pro", "strategy", { en: "Tic Tac Toe Pro", fa: "دوز حرفه‌ای" }, { en: "A familiar classic with polished match options.", fa: "نسخه‌ای کامل و خوش‌ساخت از یک بازی آشنا." }, "grid-3x3", 3, ["classic"]),
  game("connect-four", "strategy", { en: "Connect Four", fa: "چهار در یک خط" }, { en: "Connect four pieces while blocking your opponent.", fa: "چهار مهره را ردیف کن و راه حریف را ببند." }, "columns-3", 5, ["strategy"]),
  game("dots-and-boxes", "strategy", { en: "Dots & Boxes", fa: "نقطه و مربع" }, { en: "Claim the most boxes by drawing clever lines.", fa: "با کشیدن خط‌های هوشمندانه، مربع‌های بیشتری تصاحب کن." }, "square-dashed", 8, ["strategy"]),
  game("reversi", "strategy", { en: "Reversi", fa: "ریورسی" }, { en: "Flip the board in your favor, one move at a time.", fa: "با هر حرکت، رنگ صفحه را به سود خودت برگردان." }, "disc-3", 12, ["strategy"]),
  game("battleship", "strategy", { en: "Battleship", fa: "نبرد دریایی" }, { en: "Find the hidden fleet before yours is discovered.", fa: "ناوگان پنهان حریف را پیش از کشف ناوگان خودت پیدا کن." }, "ship", 15, ["deduction"]),
  game("nim", "strategy", { en: "Nim", fa: "نیم" }, { en: "A deceptively simple game of mathematical strategy.", fa: "بازی‌ای ساده در ظاهر و عمیق از نظر استراتژی." }, "layers", 5, ["logic"]),
  game("who-knows-who", "party", { en: "Who Knows Who?", fa: "کی کی رو می‌شناسه؟" }, { en: "Find out how well you really know each other.", fa: "ببینید واقعاً چقدر همدیگر را می‌شناسید." }, "users", 10, ["questions"]),
  game("truth-or-dare", "party", { en: "Truth or Dare", fa: "حقیقت یا جرئت" }, { en: "Choose a question or take on a playful challenge.", fa: "یک سؤال انتخاب کن یا یک چالش بامزه انجام بده." }, "message-circle-heart", 10, ["party"]),
  game("word-battle", "party", { en: "Word Battle", fa: "نبرد واژه‌ها" }, { en: "Race to find words and build clever answers.", fa: "برای پیدا کردن واژه‌ها و جواب‌های خلاقانه رقابت کنید." }, "whole-word", 7, ["words"]),
  game("guess-the-picture", "party", { en: "Guess the Picture", fa: "حدس تصویر" }, { en: "Decode visual clues before the timer runs out.", fa: "سرنخ‌های تصویری را پیش از پایان زمان کشف کن." }, "image", 7, ["visual"]),
  game("two-truths-one-lie", "party", { en: "Two Truths and a Lie", fa: "دو حقیقت و یک دروغ" }, { en: "Spot the lie hiding among three statements.", fa: "دروغ پنهان میان سه جمله را پیدا کن." }, "scan-eye", 8, ["questions"]),
  game("would-you-rather", "party", { en: "Would You Rather?", fa: "کدام را انتخاب می‌کنی؟" }, { en: "Make impossible choices and compare your answers.", fa: "بین انتخاب‌های سخت تصمیم بگیر و جواب‌ها را مقایسه کن." }, "git-compare-arrows", 8, ["choices"]),
  game("escape-together", "coop", { en: "Escape Together", fa: "فرار دونفره" }, { en: "Solve linked puzzles and escape as a team.", fa: "معماهای به‌هم‌پیوسته را حل کنید و با هم فرار کنید." }, "door-open", 12, ["puzzle"]),
  game("puzzle-partners", "coop", { en: "Puzzle Partners", fa: "هم‌تیمی‌های معما" }, { en: "Share clues and combine your thinking.", fa: "سرنخ‌ها را به اشتراک بگذارید و فکرها را ترکیب کنید." }, "puzzle", 10, ["puzzle"]),
  game("twin-control", "coop", { en: "Twin Control", fa: "کنترل دوقلو" }, { en: "Coordinate two roles with one shared objective.", fa: "دو نقش متفاوت را برای یک هدف مشترک هماهنگ کنید." }, "gamepad-2", 8, ["coordination"]),
  game("shared-mission", "coop", { en: "Shared Mission", fa: "مأموریت مشترک" }, { en: "Plan together and complete a sequence of challenges.", fa: "با هم برنامه‌ریزی کنید و چالش‌ها را پشت سر بگذارید." }, "flag", 10, ["mission"]),
  game("memory-partners", "coop", { en: "Memory Partners", fa: "حافظه مشترک" }, { en: "Combine what each player remembers to win.", fa: "حافظه دو بازیکن را برای رسیدن به پیروزی ترکیب کنید." }, "brain-circuit", 6, ["memory"]),
  game("drawing-duel", "chaos", { en: "Drawing Duel", fa: "دوئل نقاشی" }, { en: "Sketch, guess, and enjoy the glorious mess.", fa: "بکشید، حدس بزنید و از نتیجه‌های عجیب لذت ببرید." }, "pencil-ruler", 8, ["creative"]),
  game("rock-paper-scissors-arena", "chaos", { en: "Rock Paper Scissors Arena", fa: "میدان سنگ کاغذ قیچی" }, { en: "The tiny classic, upgraded into a full arena.", fa: "نسخه‌ای کامل‌تر از رقابت کلاسیک سنگ کاغذ قیچی." }, "hand", 3, ["classic"]),
  game("lucky-battle", "chaos", { en: "Lucky Battle", fa: "نبرد شانس" }, { en: "Read the changing conditions, manage your energy and outscore your rival.", fa: "شرایط متغیر را بخوان، انرژی‌ات را مدیریت کن و از رقیبت امتیاز بیشتری بگیر." }, "clover", 5, ["strategy", "luck"]),
  game("lucky-battle", "chaos", { en: "Lucky Battle", fa: "نبرد شانس" }, { en: "Take calculated risks and see where luck lands.", fa: "ریسک کن و ببین شانس طرف کدام بازیکن می‌ایستد." }, "clover", 5, ["luck"]),
  game("crazy-choices", "chaos", { en: "Crazy Choices", fa: "انتخاب‌های عجیب" }, { en: "Pick between unexpected options and own the outcome.", fa: "از میان گزینه‌های غیرمنتظره انتخاب کن و پای نتیجه بایست." }, "shuffle", 5, ["choices"]),
  game("random-challenge", "chaos", { en: "Random Challenge", fa: "چالش تصادفی" }, { en: "A fresh surprise every round.", fa: "در هر دور منتظر یک غافلگیری تازه باش." }, "dices", 5, ["random"]),
  game("how-well-do-you-know-me", "couples", { en: "How Well Do You Know Me?", fa: "چقدر منو می‌شناسی؟" }, { en: "Compare answers and discover the details you missed.", fa: "جواب‌ها را مقایسه کنید و جزئیاتی را کشف کنید که از قلم افتاده‌اند." }, "heart-handshake", 10, ["couples"]),
  game("our-memories", "couples", { en: "Our Memories", fa: "خاطرات ما" }, { en: "Revisit moments and stories you share.", fa: "به لحظه‌ها و داستان‌هایی که با هم ساخته‌اید برگردید." }, "images", 12, ["memories"]),
  game("couple-quiz", "couples", { en: "Couple Quiz", fa: "کوییز دونفره" }, { en: "A playful quiz about preferences, habits, and little details.", fa: "یک آزمون سرگرم‌کننده درباره سلیقه‌ها، عادت‌ها و جزئیات کوچک." }, "clipboard-list", 10, ["questions"]),
  game("this-or-that", "couples", { en: "This or That", fa: "این یا آن" }, { en: "Make quick choices and compare your instincts.", fa: "انتخاب‌های سریع انجام دهید و سلیقه‌هایتان را مقایسه کنید." }, "arrow-left-right", 8, ["choices"]),
  game("deep-questions", "couples", { en: "Deep Questions", fa: "سؤال‌های عمیق" }, { en: "Thoughtful prompts for conversations that matter.", fa: "پرسش‌هایی برای گفت‌وگوهای معنادارتر." }, "messages-square", 15, ["conversation"]),
  game("relationship-challenges", "couples", { en: "Relationship Challenges", fa: "چالش‌های رابطه" }, { en: "Small shared challenges that turn into lasting memories.", fa: "چالش‌های کوچک مشترک که می‌توانند به خاطره تبدیل شوند." }, "heart", 12, ["couples"]),
  game("backgammon", "board-games", { en: "Backgammon", fa: "تخته‌نرد" }, { en: "The classic race of dice, timing, and tactical choices.", fa: "رقابت کلاسیک تاس، زمان‌بندی و انتخاب‌های تاکتیکی." }, "dice-6", 20, ["classic", "board"]),
  game("ludo", "board-games", { en: "Ludo", fa: "منچ" }, { en: "Race your pieces home and protect the path.", fa: "مهره‌هایت را به خانه برسان و از مسیر محافظت کن." }, "route", 20, ["classic", "board"]),
  game("chess", "board-games", { en: "Chess", fa: "شطرنج" }, { en: "A timeless battle of foresight and precision.", fa: "نبردی ماندگار از دوراندیشی و دقت." }, "crown", 30, ["classic", "board"]),
];

export function getPack(packId: string): GamePackDefinition | undefined {
  return GAME_PACK_CATALOG.find((pack) => pack.id === packId);
}

export function getGame(gameId: string): CatalogGame | undefined {
  return GAME_CATALOG.find((entry) => entry.id === gameId);
}

export function getGamesByPack(packId: GamePack): readonly CatalogGame[] {
  return GAME_CATALOG.filter((entry) => entry.pack === packId);
}

import type { AppLocale } from "../settings/app-settings";

const english = {
  brand:"ARAZ DUO",navGames:"The games",navBoardGames:"Board games",languageToggle:"فارسی",
  themeToLight:"Switch to light theme",themeToDark:"Switch to dark theme",
  heroEyebrow:"THE TWO-PLAYER ARCADE",heroTitleTop:"Good times.",heroTitleAccent:"Two players.",heroTitleBottom:"One screen.",
  heroIntro:"A growing collection of clever duels, shared adventures, and unforgettable rematches.",
  explore:"Explore the collection",madeFor:"MADE FOR TWO",packSectionEyebrow:"SIX WAYS TO PLAY",
  packSectionTitle:"Find your playstyle",packSectionDescription:"One screen. Two players. Endless possibilities.",
  boardSectionEyebrow:"CLASSIC BOARD GAMES",boardSectionTitle:"Classics, your way",
  previewEyebrow:"THE ARCADE IS TAKING SHAPE",previewBody:"The foundation is in place. The games are being built with care, one complete experience at a time.",
  footer:"BUILT FOR THE REMATCH.",packReflex:"Reflex & Speed",packStrategy:"Strategy & Mind",packParty:"Party",
  packCoop:"Co-op",packChaos:"Chaos & Fun",packCouples:"Couples",boardBackgammon:"Backgammon",
  boardLudo:"Ludo",boardChess:"Chess",playerLabel:"PLAYER",
  storageUnavailable:"Settings are only saved for this session because browser storage is unavailable.",
  playReactionDuel:"Play Reaction Duel",comingSoon:"More games in the works",
  reactionDuel:"Reaction Duel",reactionDuelSubtitle:"A fast, fair reaction contest. Wait for the signal, then react as quickly as you can.",
  backToArcade:"Back to arcade",startGame:"Start game",rematch:"Play again",
  readyToReact:"Ready to react?",reactionRules:"Players take turns. Wait for the green signal before tapping. An early tap counts as a false start. Five attempts each.",
  currentPlayer:"Up now",score:"Score",attempts:"Attempts",bestTime:"Best time",milliseconds:"ms",
  waitingForSignal:"Wait for the signal",tapNow:"TAP NOW!",signalReady:"Signal is live. React!",focusMessage:"Stay ready. Don't jump the gun.",
  tooEarly:"Too early! False start recorded.",reactionRecorded:"Reaction recorded.",
  gameComplete:"GAME COMPLETE",winnerResult:"{name} wins!",drawResult:"It's a draw.",finalScore:"Final score",
  playerOne:"Player 1",playerTwo:"Player 2",localPlayLabel:"LOCAL TWO-PLAYER",fiveAttempts:"5 attempts each"
} as const;

const persian: Record<keyof typeof english,string> = {
  brand:"آراز دو",navGames:"بازی‌ها",navBoardGames:"بازی‌های تخته‌ای",languageToggle:"English",
  themeToLight:"تغییر به پوسته روشن",themeToDark:"تغییر به پوسته تیره",
  heroEyebrow:"آرکید دونفره",heroTitleTop:"لحظه‌های خوب.",heroTitleAccent:"دو بازیکن.",heroTitleBottom:"یک صفحه.",
  heroIntro:"مجموعه‌ای رو به رشد از رقابت‌های هوشمندانه، ماجراجویی‌های مشترک و مسابقه‌های دوباره.",
  explore:"دیدن مجموعه بازی‌ها",madeFor:"ساخته‌شده برای دو نفر",packSectionEyebrow:"شش روش برای بازی",
  packSectionTitle:"سبک بازی‌ات را انتخاب کن",packSectionDescription:"یک صفحه، دو بازیکن، کلی احتمال.",
  boardSectionEyebrow:"بازی‌های کلاسیک تخته‌ای",boardSectionTitle:"کلاسیک‌ها، با امضای تو",
  previewEyebrow:"آرکید در حال شکل‌گیری است",previewBody:"زیرساخت اولیه آماده شده است. بازی‌ها با دقت و به‌صورت تجربه‌های کامل ساخته می‌شوند.",
  footer:"برای یک دور دیگر.",packReflex:"سرعت و واکنش",packStrategy:"استراتژی و ذهن",packParty:"مهمانی",
  packCoop:"همکاری",packChaos:"آشوب و سرگرمی",packCouples:"زوج‌ها",boardBackgammon:"تخته‌نرد",
  boardLudo:"منچ",boardChess:"شطرنج",playerLabel:"بازیکن",
  storageUnavailable:"به‌دلیل در دسترس نبودن حافظه مرورگر، تنظیمات فقط در همین نشست نگه داشته می‌شوند.",
  playReactionDuel:"بازی دوئل واکنش",comingSoon:"بازی‌های بیشتر در راه‌اند",
  reactionDuel:"دوئل واکنش",reactionDuelSubtitle:"یک رقابت سریع و منصفانه. منتظر علامت سبز بمان و تا می‌توانی سریع واکنش نشان بده.",
  backToArcade:"بازگشت به آرکید",startGame:"شروع بازی",rematch:"دوباره بازی کن",
  readyToReact:"آماده واکنشی؟",reactionRules:"بازیکنان به نوبت بازی می‌کنند. پیش از لمس، منتظر علامت سبز بمان. لمس زودهنگام خطای شروع محسوب می‌شود. هر نفر پنج تلاش دارد.",
  currentPlayer:"نوبت",score:"امتیاز",attempts:"تلاش‌ها",bestTime:"بهترین زمان",milliseconds:"میلی‌ثانیه",
  waitingForSignal:"منتظر علامت بمان",tapNow:"همین حالا لمس کن!",signalReady:"علامت فعال شد. واکنش نشان بده!",focusMessage:"آماده باش. زودتر از علامت لمس نکن.",
  tooEarly:"زود بود! خطای شروع ثبت شد.",reactionRecorded:"زمان واکنش ثبت شد.",
  gameComplete:"پایان بازی",winnerResult:"{name} برنده شد!",drawResult:"بازی مساوی شد.",finalScore:"امتیاز نهایی",
  playerOne:"بازیکن اول",playerTwo:"بازیکن دوم",localPlayLabel:"بازی دونفره روی یک دستگاه",fiveAttempts:"۵ تلاش برای هر نفر"
};

export type MessageKey = keyof typeof english;
const catalog: Record<AppLocale,Record<MessageKey,string>> = {en:english,fa:persian};
export function translate(locale:AppLocale,key:MessageKey):string { return catalog[locale][key] ?? catalog.en[key]; }
export function getTextDirection(locale:AppLocale):"ltr"|"rtl" { return locale==="fa"?"rtl":"ltr"; }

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
  playerOne:"Player one",playerTwo:"Player two",backToArcade:"Back to arcade",
  speedClick:"Speed Click",speedClickSubtitle:"Three short rounds. Ten seconds. How fast can you go?",
  bestRound:"Best round",clicks:"clicks",readyToClick:"Ready to click?",speedClickRules:"Players take turns. Each player gets three ten-second rounds. Tap the pad as quickly as you can. The player with the most clicks wins.",
  startRound:"Start round",clickFast:"CLICK FAST!",timeLeft:"Time left",roundRecorded:"Round recorded.",threeRounds:"3 rounds each",waitingRound:"Ready for your next round?",
  reactionDuel:"Reaction Duel",reactionDuelSubtitle:"Wait for the signal. Tap as fast as you can.",
  score:"Score",attempts:"Attempts",bestTime:"Best time",milliseconds:"ms",
  readyToReact:"Ready to react?",reactionRules:"Players take turns. Wait for the green signal before tapping. An early tap is a false start. Each player gets five attempts.",
  startGame:"Start game",currentPlayer:"Current player",tapNow:"TAP NOW!",waitingForSignal:"Wait for green…",
  tooEarly:"Too early! That attempt scores zero.",reactionRecorded:"Reaction recorded.",
  signalReady:"Go! Tap as quickly as you can.",focusMessage:"Stay focused. Don't tap too early.",
  gameComplete:"MATCH COMPLETE",winnerResult:"{name} wins!",drawResult:"It's a draw!",
  finalScore:"Final score",rematch:"Play again",localPlayLabel:"LOCAL TWO-PLAYER",fiveAttempts:"5 attempts each"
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
  playerOne:"بازیکن اول",playerTwo:"بازیکن دوم",backToArcade:"بازگشت به آرکید",
  speedClick:"کلیک سرعتی",speedClickSubtitle:"سه دور کوتاه، ده ثانیه فرصت. چقدر سریعی؟",
  bestRound:"بهترین دور",clicks:"کلیک",readyToClick:"آماده‌ای کلیک کنی؟",speedClickRules:"بازیکن‌ها به نوبت بازی می‌کنند. هر بازیکن سه دور ده‌ثانیه‌ای دارد. تا می‌توانی سریع روی صفحه بزن. بازیکنی که کلیک بیشتری ثبت کند برنده است.",
  startRound:"شروع دور",clickFast:"سریع کلیک کن!",timeLeft:"زمان باقی‌مانده",roundRecorded:"نتیجه دور ثبت شد.",threeRounds:"سه دور برای هر نفر",waitingRound:"برای دور بعدی آماده‌ای؟"
  reactionDuel:"دوئل واکنش",reactionDuelSubtitle:"منتظر علامت بمان و تا می‌توانی سریع واکنش نشان بده.",
  score:"امتیاز",attempts:"تلاش‌ها",bestTime:"بهترین زمان",milliseconds:"میلی‌ثانیه",
  readyToReact:"آماده واکنشی؟",reactionRules:"بازیکن‌ها به نوبت بازی می‌کنند. تا روشن شدن علامت سبز صبر کن و بعد ضربه بزن. ضربه زودهنگام خطا محسوب می‌شود. هر بازیکن پنج تلاش دارد.",
  startGame:"شروع بازی",currentPlayer:"نوبت",tapNow:"همین حالا بزن!",waitingForSignal:"منتظر سبز شدن…",
  tooEarly:"زود بود! این تلاش امتیازی ندارد.",reactionRecorded:"زمان واکنش ثبت شد.",
  signalReady:"حالا! با بیشترین سرعت ضربه بزن.",focusMessage:"تمرکز کن. زودتر از علامت ضربه نزن.",
  gameComplete:"پایان مسابقه",winnerResult:"{name} برنده شد!",drawResult:"بازی مساوی شد!",
  finalScore:"امتیاز نهایی",rematch:"دوباره بازی کن",localPlayLabel:"دونفره محلی",fiveAttempts:"پنج تلاش برای هر نفر"
};
export type MessageKey = keyof typeof english;
const catalog: Record<AppLocale,Record<MessageKey,string>> = {en:english,fa:persian};
export function translate(locale:AppLocale,key:MessageKey):string { return catalog[locale][key] ?? catalog.en[key]; }
export function getTextDirection(locale:AppLocale):"ltr"|"rtl" { return locale==="fa"?"rtl":"ltr"; }

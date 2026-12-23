import type { AppLocale } from "../../../platform/settings/app-settings";

export interface BackgammonCopy {
  readonly eyebrow: string;
  readonly playersLabel: string;
  readonly boardLabel: string;
  readonly playerOne: string;
  readonly playerTwo: string;
  readonly playerName: string;
  readonly start: string;
  readonly rematch: string;
  readonly back: string;
  readonly turn: string;
  readonly yourTurn: string;
  readonly rules: string;
  readonly example: string;
  readonly roll: string;
  readonly openingRoll: string;
  readonly openingTie: string;
  readonly offerDouble: string;
  readonly acceptDouble: string;
  readonly rejectDouble: string;
  readonly cube: string;
  readonly bar: string;
  readonly off: string;
  readonly remainingDice: string;
  readonly lastRoll: string;
  readonly selectSource: string;
  readonly selectDestination: string;
  readonly legalMoves: string;
  readonly useDie: string;
  readonly moveFrom: string;
  readonly moveTo: string;
  readonly point: string;
  readonly bearOff: string;
  readonly undo: string;
  readonly theme: string;
  readonly board: string;
  readonly field: string;
  readonly pieces: string;
  readonly environment: string;
  readonly customColors: string;
  readonly resetTheme: string;
  readonly storageWarning: string;
  readonly winner: string;
  readonly scorePoint: string;
  readonly scorePoints: string;
  readonly singleWin: string;
  readonly gammonWin: string;
  readonly backgammonWin: string;
  readonly doubleDrop: string;
  readonly doubleOffered: string;
  readonly persistenceWarning: string;
  readonly rollAgain: string;
  readonly passDevice: string;
  readonly noMoves: string;
  readonly matchTarget: string;
  readonly singleGame: string;
  readonly matchScore: string;
  readonly gameNumber: string;
  readonly nextGame: string;
  readonly gameWinner: string;
  readonly matchWinner: string;
  readonly crawford: string;
  readonly matchHistory: string;
  readonly matchTargetHint: string;
  readonly gameFinished: string;
}

const en: BackgammonCopy = {
  eyebrow: "CLASSIC BOARD GAMES",
  playersLabel: "Players",
  boardLabel: "Backgammon board",
  playerOne: "Player one",
  playerTwo: "Player two",
  playerName: "Player name",
  start: "Start match",
  rematch: "New match",
  back: "Back to board games",
  turn: "Turn",
  yourTurn: "Your turn",
  rules: "How to play",
  example: "Example",
  roll: "Roll dice",
  openingRoll: "Roll to decide who starts",
  openingTie: "Tie. Roll again.",
  offerDouble: "Offer double",
  acceptDouble: "Accept",
  rejectDouble: "Drop",
  cube: "Doubling cube",
  bar: "Bar",
  off: "Borne off",
  remainingDice: "Dice to play",
  lastRoll: "Last roll",
  selectSource: "Select a checker or the bar to see legal moves.",
  selectDestination: "Choose a highlighted destination.",
  legalMoves: "Legal moves",
  useDie: "Use die",
  moveFrom: "From",
  moveTo: "To",
  point: "Point",
  bearOff: "Bear off",
  undo: "Undo move",
  theme: "Board appearance",
  board: "Board",
  field: "Playing field",
  pieces: "Checkers",
  environment: "Environment",
  customColors: "Custom colors",
  resetTheme: "Reset appearance",
  storageWarning: "Theme preferences could not be saved in this browser.",
  winner: "{name} wins!",
  scorePoint: "point",
  scorePoints: "points",
  singleWin: "Single game",
  gammonWin: "Gammon",
  backgammonWin: "Backgammon",
  doubleDrop: "The double was declined.",
  doubleOffered: "Your opponent has offered a double.",
  persistenceWarning: "Game progress could not be saved in this browser. You can keep playing, but a reload may lose this game.",
  rollAgain: "Roll for the next turn",
  passDevice: "Pass the device",
  noMoves: "No legal moves. The turn passes automatically.",
  matchTarget: "Play to",
  singleGame: "Single game",
  matchScore: "Match score",
  gameNumber: "Game",
  nextGame: "Next game",
  gameWinner: "{name} won this game.",
  matchWinner: "Match winner",
  crawford: "Crawford game: the doubling cube is unavailable.",
  matchHistory: "Match history",
  matchTargetHint: "The first player to reach the target wins the match.",
  gameFinished: "Game finished",
};

const fa: BackgammonCopy = {
  eyebrow: "بازی‌های کلاسیک تخته‌ای",
  playersLabel: "بازیکنان",
  boardLabel: "صفحه تخته‌نرد",
  playerOne: "بازیکن اول",
  playerTwo: "بازیکن دوم",
  playerName: "نام بازیکن",
  start: "شروع مسابقه",
  rematch: "مسابقه جدید",
  back: "بازگشت به بازی‌های تخته‌ای",
  turn: "نوبت",
  yourTurn: "نوبت توست",
  rules: "روش بازی",
  example: "نمونه",
  roll: "ریختن تاس",
  openingRoll: "تاس بریز تا شروع‌کننده مشخص شود",
  openingTie: "مساوی شد؛ دوباره تاس بریز.",
  offerDouble: "پیشنهاد دوبرابر",
  acceptDouble: "قبول",
  rejectDouble: "رد کردن",
  cube: "مکعب دوبرابر",
  bar: "بار",
  off: "مهره‌های خارج‌شده",
  remainingDice: "تاس‌های باقی‌مانده",
  lastRoll: "آخرین تاس",
  selectSource: "برای دیدن حرکت‌های مجاز، یک مهره یا بار را انتخاب کن.",
  selectDestination: "یکی از مقصدهای مشخص‌شده را انتخاب کن.",
  legalMoves: "حرکت‌های مجاز",
  useDie: "استفاده از تاس",
  moveFrom: "از",
  moveTo: "به",
  point: "خانه",
  bearOff: "خارج کردن مهره",
  undo: "برگرداندن حرکت",
  theme: "ظاهر صفحه بازی",
  board: "تخته",
  field: "زمین بازی",
  pieces: "مهره‌ها",
  environment: "محیط",
  customColors: "رنگ‌های اختصاصی",
  resetTheme: "بازنشانی ظاهر",
  storageWarning: "تنظیمات تم در این مرورگر ذخیره نشد.",
  winner: "{name} برنده شد!",
  scorePoint: "امتیاز",
  scorePoints: "امتیاز",
  singleWin: "برد عادی",
  gammonWin: "گامون",
  backgammonWin: "بک‌گامون",
  doubleDrop: "پیشنهاد دوبرابر رد شد.",
  doubleOffered: "حریف پیشنهاد دوبرابر داده است.",
  persistenceWarning: "ذخیره پیشرفت بازی در این مرورگر ممکن نشد. می‌توانی ادامه بدهی، اما با بارگذاری دوباره ممکن است بازی از دست برود.",
  rollAgain: "برای نوبت بعد تاس بریز",
  passDevice: "دستگاه را بده",
  noMoves: "حرکت مجازی وجود ندارد؛ نوبت به‌صورت خودکار منتقل می‌شود.",
  matchTarget: "مسابقه تا امتیاز",
  singleGame: "تک‌بازی",
  matchScore: "امتیاز مسابقه",
  gameNumber: "دست",
  nextGame: "دست بعدی",
  gameWinner: "{name} این دست را برد.",
  matchWinner: "برنده مسابقه",
  crawford: "دست کرافورد: مکعب دوبرابر غیرفعال است.",
  matchHistory: "تاریخچه مسابقه",
  matchTargetHint: "هر بازیکنی زودتر به امتیاز هدف برسد، برنده مسابقه است.",
  gameFinished: "این دست تمام شد",
};

export const backgammonCopy: Record<AppLocale, BackgammonCopy> = { en, fa };


export function formatBackgammonResult(reason: string, text: BackgammonCopy): string {
  const parts = reason.split(":");
  if (reason.startsWith("match-win:")) {
    const score = Number.parseInt(parts[1] ?? "", 10);
    const target = Number.parseInt(parts[2] ?? "", 10);
    return Number.isSafeInteger(score) && Number.isSafeInteger(target) && score >= target
      ? `${text.matchWinner}: ${score}/${target}`
      : "";
  }
  const points = Number.parseInt(parts[1] ?? "", 10);
  if (!Number.isSafeInteger(points) || points < 1) return "";

  const pointLabel = points === 1 ? text.scorePoint : text.scorePoints;
  if (reason.startsWith("double-drop:")) {
    return `${text.doubleDrop} ${points} ${pointLabel}`;
  }
  if (!reason.startsWith("bear-off:")) return "";

  const multiplier = Number.parseInt((parts[2] ?? "1x").replace(/x$/i, ""), 10);
  if (!Number.isSafeInteger(multiplier) || multiplier < 1) return `${points} ${pointLabel}`;
  const winType = multiplier >= 3 ? text.backgammonWin : multiplier === 2 ? text.gammonWin : text.singleWin;
  return `${points} ${pointLabel} · ${winType} (${multiplier}×)`;
}

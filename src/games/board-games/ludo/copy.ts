import type { LudoEvent } from "./engine";

export interface LudoCopy {
  readonly back: string;
  readonly eyebrow: string;
  readonly playerOne: string;
  readonly playerTwo: string;
  readonly playerName: string;
  readonly playersLabel: string;
  readonly startGame: string;
  readonly rematch: string;
  readonly undo: string;
  readonly rollDice: string;
  readonly currentTurn: string;
  readonly waiting: string;
  readonly chooseToken: string;
  readonly noLegalMove: string;
  readonly eventRoll: string;
  readonly eventMove: string;
  readonly eventMoveBonus: string;
  readonly noMoveBonus: string;
  readonly eventCapture: string;
  readonly eventHome: string;
  readonly eventWin: string;
  readonly eventThreeSixes: string;
  readonly threeSixes: string;
  readonly resultTitle: string;
  readonly winner: string;
  readonly rulesTitle: string;
  readonly rulesText: string;
  readonly safeSquare: string;
  readonly homeLane: string;
  readonly base: string;
  readonly theme: string;
  readonly board: string;
  readonly field: string;
  readonly pieces: string;
  readonly environment: string;
  readonly customColors: string;
  readonly resetTheme: string;
  readonly storageWarning: string;
  readonly persistenceWarning: string;
  readonly restoring: string;
  readonly dice: string;
  readonly token: string;
  readonly tokenHome: string;
  readonly tokenInBase: string;
  readonly tokensOnTrack: string;
  readonly bonusRoll: string;
}

export const ludoCopy: Readonly<Record<"en" | "fa", LudoCopy>> = {
  en: {
    back: "Board games",
    eyebrow: "A classic race to home",
    playerOne: "Player one · Red",
    playerTwo: "Player two · Yellow",
    playerName: "Player name",
    playersLabel: "Players",
    startGame: "Start game",
    rematch: "Play again",
    undo: "Undo last action",
    rollDice: "Roll dice",
    currentTurn: "Your turn",
    waiting: "Waiting for the next roll",
    chooseToken: "Choose one of your highlighted tokens to move.",
    noLegalMove: "No legal move for that roll.",
    eventRoll: "Choose a highlighted token to move.",
    eventMove: "Token moved. The turn passes.",
    eventMoveBonus: "Token moved. You get another roll.",
    noMoveBonus: "No token can move. A six gives you another roll.",
    eventCapture: "Captured an opponent token. Roll again!",
    eventHome: "A token reached home. Roll again!",
    eventWin: "All four tokens are home. You win!",
    eventThreeSixes: "Three sixes in a row. The third roll is forfeited and the turn passes.",
    threeSixes: "Three consecutive sixes end the turn. Earlier moves remain.",
    resultTitle: "Race complete",
    winner: "Winner",
    rulesTitle: "How to play",
    rulesText: "Roll a six to leave base. Move clockwise and capture a lone opponent on an unsafe square. Two same-player tokens form a blockade that opponents cannot pass or land on. A six, capture or home arrival earns a bonus roll. The third consecutive six ends the turn; earlier moves remain. Finish with an exact roll.",
    safeSquare: "Safe square",
    homeLane: "Home lane",
    base: "Base",
    theme: "Board appearance",
    board: "Board",
    field: "Playing field",
    pieces: "Tokens",
    environment: "Environment",
    customColors: "Custom colors",
    resetTheme: "Reset theme",
    storageWarning: "Theme settings could not be saved on this device.",
    persistenceWarning: "Game progress could not be saved in this browser.",
    restoring: "Restoring your game...",
    dice: "Dice",
    token: "Token",
    tokenHome: "Home",
    tokenInBase: "In base",
    tokensOnTrack: "On track",
    bonusRoll: "Bonus roll",
  },
  fa: {
    back: "بازی‌های تخته‌ای",
    eyebrow: "مسابقه کلاسیک تا خانه",
    playerOne: "بازیکن اول · قرمز",
    playerTwo: "بازیکن دوم · زرد",
    playerName: "نام بازیکن",
    playersLabel: "بازیکنان",
    startGame: "شروع بازی",
    rematch: "بازی دوباره",
    undo: "برگرداندن حرکت آخر",
    rollDice: "انداختن تاس",
    currentTurn: "نوبت شماست",
    waiting: "منتظر نوبت بعدی تاس",
    chooseToken: "یکی از مهره‌های مشخص‌شده را برای حرکت انتخاب کن.",
    noLegalMove: "با این عدد حرکت مجازی وجود ندارد.",
    eventRoll: "یکی از مهره‌های مشخص‌شده را انتخاب کن.",
    eventMove: "مهره حرکت کرد. نوبت به بازیکن بعدی می‌رسد.",
    eventMoveBonus: "مهره حرکت کرد. یک بار دیگر تاس بینداز.",
    noMoveBonus: "حرکت مجازی وجود ندارد؛ چون ۶ آوردی، دوباره تاس بینداز.",
    eventCapture: "مهره حریف زده شد. دوباره تاس بینداز!",
    eventHome: "یک مهره به خانه رسید. دوباره تاس بینداز!",
    eventWin: "هر چهار مهره به خانه رسیدند. برنده شدی!",
    eventThreeSixes: "سه شش متوالی؛ تاس سوم سوخت و نوبت به بازیکن بعدی رسید.",
    threeSixes: "سه شش متوالی نوبت را تمام می‌کند؛ حرکت‌های دو شش قبلی باقی می‌مانند.",
    resultTitle: "مسابقه تمام شد",
    winner: "برنده",
    rulesTitle: "روش بازی",
    rulesText: "برای خروج از پایگاه باید ۶ بیاوری. ساعت‌گرد حرکت کن و مهره تنها حریف را در خانه غیرامن بزن. دو مهره هم‌رنگ در یک خانه مسیر را برای حریف می‌بندند و عبور یا فرود روی آن مجاز نیست. عدد ۶، زدن مهره یا رسیدن به خانه نوبت اضافه می‌دهد. سومین شش متوالی نوبت را تمام می‌کند و دو حرکت قبلی باقی می‌مانند. برای رسیدن به خانه عدد دقیق لازم است.",
    safeSquare: "خانه امن",
    homeLane: "مسیر خانه",
    base: "پایگاه",
    theme: "ظاهر تخته",
    board: "تخته",
    field: "زمین بازی",
    pieces: "مهره‌ها",
    environment: "محیط",
    customColors: "رنگ‌های اختصاصی",
    resetTheme: "بازنشانی تم",
    storageWarning: "تنظیمات تم در این دستگاه ذخیره نشد.",
    persistenceWarning: "پیشرفت بازی در این مرورگر ذخیره نشد.",
    restoring: "در حال بازیابی بازی...",
    dice: "تاس",
    token: "مهره",
    tokenHome: "خانه",
    tokenInBase: "در پایگاه",
    tokensOnTrack: "در مسیر",
    bonusRoll: "نوبت اضافه",
  },
};

export function formatLudoEvent(event: LudoEvent, copy: LudoCopy): string {
  if (event === "roll") return copy.eventRoll;
  if (event === "no-move") return copy.noLegalMove;
  if (event === "move") return copy.eventMove;
  if (event === "capture") return copy.eventCapture;
  if (event === "home") return copy.eventHome;
  if (event === "win") return copy.eventWin;
  if (event === "three-sixes") return copy.eventThreeSixes;
  return "";
}

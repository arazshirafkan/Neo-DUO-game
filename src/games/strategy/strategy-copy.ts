import type { AppLocale } from "../../platform/settings/app-settings";

export interface StrategyCopy {
  readonly eyebrow: string;
  readonly playerOne: string;
  readonly playerTwo: string;
  readonly playerName: string;
  readonly start: string;
  readonly rematch: string;
  readonly back: string;
  readonly turn: string;
  readonly yourTurn: string;
  readonly winner: string;
  readonly draw: string;
  readonly rules: string;
  readonly move: string;
  readonly column: string;
  readonly dropInColumn: string;
  readonly cell: string;
  readonly horizontal: string;
  readonly vertical: string;
  readonly edge: string;
  readonly boxes: string;
  readonly discs: string;
  readonly pile: string;
  readonly take: string;
  readonly objects: string;
  readonly ship: string;
  readonly orientation: string;
  readonly placeShip: string;
  readonly shipsRemaining: string;
  readonly passDevice: string;
  readonly passMessage: string;
  readonly ready: string;
  readonly ownWaters: string;
  readonly targetWaters: string;
  readonly fire: string;
  readonly hit: string;
  readonly miss: string;
  readonly sunk: string;
  readonly invalidMove: string;
  readonly completed: string;
  readonly playerMark: string;
  readonly restoring: string;
  readonly persistenceUnavailable: string;
  readonly undo: string;
  readonly sampleMove: string;
}

const english: StrategyCopy = {
  eyebrow: "STRATEGY & MIND",
  playerOne: "Player one",
  playerTwo: "Player two",
  playerName: "Player name",
  start: "Start game",
  rematch: "Play again",
  back: "Back to arcade",
  turn: "Turn",
  yourTurn: "Your move",
  winner: "{name} wins!",
  draw: "It's a draw.",
  rules: "How to play",
  move: "Move",
  column: "Column",
  dropInColumn: "Drop a piece in column",
  cell: "Cell",
  horizontal: "Horizontal",
  vertical: "Vertical",
  edge: "Draw edge",
  boxes: "Boxes",
  discs: "Discs",
  pile: "Pile",
  take: "Take",
  objects: "objects",
  ship: "Ship",
  orientation: "Orientation",
  placeShip: "Place ship",
  shipsRemaining: "Ships remaining",
  passDevice: "Pass the device",
  passMessage: "Hand the screen to {name}. Your board is hidden until they are ready.",
  ready: "I'm ready",
  ownWaters: "Your fleet",
  targetWaters: "Target waters",
  fire: "Fire at row {row}, column {column}",
  hit: "Hit",
  miss: "Miss",
  sunk: "Sunk",
  invalidMove: "That move is not allowed.",
  completed: "Complete",
  playerMark: "Player marker",
  restoring: "Restoring your last game…",
  persistenceUnavailable: "Game progress could not be saved in this browser. You can keep playing, but this session may not survive a reload.",
  undo: "Undo move",
  sampleMove: "Example move",
};

const persian: StrategyCopy = {
  eyebrow: "استراتژی و ذهن",
  playerOne: "بازیکن اول",
  playerTwo: "بازیکن دوم",
  playerName: "نام بازیکن",
  start: "شروع بازی",
  rematch: "دوباره بازی کن",
  back: "بازگشت به آرکید",
  turn: "نوبت",
  yourTurn: "حرکت تو",
  winner: "{name} برنده شد!",
  draw: "بازی مساوی شد.",
  rules: "روش بازی",
  move: "حرکت",
  column: "ستون",
  dropInColumn: "انداختن مهره در ستون",
  cell: "خانه",
  horizontal: "افقی",
  vertical: "عمودی",
  edge: "رسم ضلع",
  boxes: "خانه‌ها",
  discs: "مهره‌ها",
  pile: "دسته",
  take: "برداشتن",
  objects: "مهره",
  ship: "کشتی",
  orientation: "جهت",
  placeShip: "قرار دادن کشتی",
  shipsRemaining: "کشتی‌های باقی‌مانده",
  passDevice: "دستگاه را بده",
  passMessage: "صفحه را به {name} بده. صفحه بازی تا آماده‌شدن او پنهان می‌ماند.",
  ready: "آماده‌ام",
  ownWaters: "ناوگان تو",
  targetWaters: "محدوده هدف",
  fire: "شلیک به سطر {row}، ستون {column}",
  hit: "اصابت",
  miss: "خطا",
  sunk: "غرق شد",
  invalidMove: "این حرکت مجاز نیست.",
  completed: "تکمیل شد",
  playerMark: "نشان بازیکن",
  restoring: "در حال بازیابی آخرین بازی…",
  persistenceUnavailable: "ذخیره بازی در این مرورگر در دسترس نیست. می‌توانی ادامه بدهی، اما ممکن است با بارگذاری دوباره پیشرفتت از دست برود.",
  undo: "برگرداندن حرکت",
  sampleMove: "نمونه حرکت",
};

export const strategyCopy: Record<AppLocale, StrategyCopy> = { en: english, fa: persian };

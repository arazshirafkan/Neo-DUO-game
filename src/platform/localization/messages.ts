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
  storageUnavailable:"Settings are only saved for this session because browser storage is unavailable."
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
  storageUnavailable:"به‌دلیل در دسترس نبودن حافظه مرورگر، تنظیمات فقط در همین نشست نگه داشته می‌شوند."
};
export type MessageKey = keyof typeof english;
const catalog: Record<AppLocale,Record<MessageKey,string>> = {en:english,fa:persian};
export function translate(locale:AppLocale,key:MessageKey):string { return catalog[locale][key] ?? catalog.en[key]; }
export function getTextDirection(locale:AppLocale):"ltr"|"rtl" { return locale==="fa"?"rtl":"ltr"; }

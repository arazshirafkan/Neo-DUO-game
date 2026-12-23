import type { AppLocale } from "../platform/settings/app-settings";

export interface UiMessages {
  readonly navHome: string;
  readonly navLibrary: string;
  readonly navSettings: string;
  readonly language: string;
  readonly heroEyebrow: string;
  readonly heroTitle: string;
  readonly heroAccent: string;
  readonly heroDescription: string;
  readonly exploreGames: string;
  readonly madeForTwo: string;
  readonly collectionEyebrow: string;
  readonly collectionTitle: string;
  readonly collectionDescription: string;
  readonly allGames: string;
  readonly allPacks: string;
  readonly searchPlaceholder: string;
  readonly searchLabel: string;
  readonly clearSearch: string;
  readonly minuteShort: string;
  readonly noResults: string;
  readonly gamesCount: string;
  readonly boardEyebrow: string;
  readonly boardTitle: string;
  readonly boardDescription: string;
  readonly comingSoon: string;
  readonly inDevelopment: string;
  readonly viewDetails: string;
  readonly backToLibrary: string;
  readonly aboutGame: string;
  readonly players: string;
  readonly duration: string;
  readonly localPlay: string;
  readonly launchUnavailable: string;
  readonly settingsTitle: string;
  readonly settingsDescription: string;
  readonly appearance: string;
  readonly theme: string;
  readonly themeSystem: string;
  readonly themeDark: string;
  readonly themeLight: string;
  readonly sound: string;
  readonly soundDescription: string;
  readonly motion: string;
  readonly motionSystem: string;
  readonly motionReduced: string;
  readonly motionFull: string;
  readonly languageTitle: string;
  readonly languageDescription: string;
  readonly footerTagline: string;
  readonly privacyNote: string;
  readonly packLabel: string;
  readonly featured: string;
  readonly browsePack: string;
  readonly notFoundTitle: string;
  readonly notFoundDescription: string;
  readonly goHome: string;
}

export const messages: Record<AppLocale, UiMessages> = {
  en: {
    navHome: "Home", navLibrary: "Game library", navSettings: "Settings", language: "فارسی",
    heroEyebrow: "THE TWO-PLAYER ARCADE", heroTitle: "Good times.", heroAccent: "Two players. One screen.",
    heroDescription: "A considered collection of clever duels, shared adventures, and unforgettable rematches.",
    exploreGames: "Explore the collection", madeForTwo: "MADE FOR TWO",
    collectionEyebrow: "PICK YOUR PLAYSTYLE", collectionTitle: "Find your next favourite.",
    collectionDescription: "Seven worlds of play, built around two people and one shared screen.",
    allGames: "All games", allPacks: "All packs", searchPlaceholder: "Search games, packs, or ideas…",
    searchLabel: "Search the collection", clearSearch: "Clear search", minuteShort: "MIN", noResults: "No games match that search. Try another name or pack.",
    gamesCount: "games", boardEyebrow: "THE CLASSICS, REIMAGINED", boardTitle: "Make the board your own.",
    boardDescription: "Backgammon, Ludo, and Chess with independent board, piece, and environment themes.",
    comingSoon: "Coming soon", inDevelopment: "In development", viewDetails: "View details",
    backToLibrary: "Back to library", aboutGame: "About this game", players: "Players",
    duration: "Typical session", localPlay: "Local two-player", launchUnavailable: "This game is not playable yet. Its full engine and experience are scheduled for a later phase.",
    settingsTitle: "Make it yours.", settingsDescription: "Tune the arcade to the way you like to play.",
    appearance: "Appearance", theme: "Colour theme", themeSystem: "Use device setting",
    themeDark: "Midnight", themeLight: "Daylight", sound: "Sound effects",
    soundDescription: "Allow optional game sounds when they are introduced.",
    motion: "Motion", motionSystem: "Follow device setting", motionReduced: "Reduced motion", motionFull: "Full motion",
    languageTitle: "Language", languageDescription: "Switch between Persian and English. Layout direction updates automatically.",
    footerTagline: "BUILT FOR THE REMATCH.", privacyNote: "Local-first. No account. Your play stays on this device.",
    packLabel: "PACK", featured: "A FEW TO GET YOU STARTED", browsePack: "Explore pack",
    notFoundTitle: "That move isn't on the board.", notFoundDescription: "The page may have moved, or the link may be wrong.",
    goHome: "Return home",
  },
  fa: {
    navHome: "خانه", navLibrary: "کتابخانه بازی‌ها", navSettings: "تنظیمات", language: "English",
    heroEyebrow: "آرکید دونفره", heroTitle: "لحظه‌های خوب.", heroAccent: "دو بازیکن. یک صفحه.",
    heroDescription: "مجموعه‌ای حساب‌شده از رقابت‌های هوشمندانه، ماجراجویی‌های مشترک و مسابقه‌های دوباره.",
    exploreGames: "دیدن مجموعه بازی‌ها", madeForTwo: "ساخته‌شده برای دو نفر",
    collectionEyebrow: "سبک بازی‌ات را انتخاب کن", collectionTitle: "بازی بعدی‌ات را پیدا کن.",
    collectionDescription: "هفت دنیای متفاوت برای بازی دونفره روی یک صفحه مشترک.",
    allGames: "همه بازی‌ها", allPacks: "همه پک‌ها", searchPlaceholder: "نام بازی، پک یا ایده را جست‌وجو کن…",
    searchLabel: "جست‌وجو در مجموعه", clearSearch: "پاک کردن جست‌وجو", minuteShort: "دقیقه", noResults: "بازی‌ای با این جست‌وجو پیدا نشد. نام یا پک دیگری را امتحان کن.",
    gamesCount: "بازی", boardEyebrow: "کلاسیک‌ها با ظاهری تازه", boardTitle: "تخته را به سلیقه خودت بساز.",
    boardDescription: "تخته‌نرد، منچ و شطرنج با تم‌های مستقل برای تخته، مهره‌ها و محیط.",
    comingSoon: "به‌زودی", inDevelopment: "در حال توسعه", viewDetails: "جزئیات بازی",
    backToLibrary: "بازگشت به کتابخانه", aboutGame: "درباره بازی", players: "بازیکن",
    duration: "مدت معمول بازی", localPlay: "دونفره محلی", launchUnavailable: "این بازی هنوز قابل اجرا نیست. موتور کامل و تجربه نهایی آن در فازهای بعدی ساخته می‌شود.",
    settingsTitle: "شخصی‌سازی کن.", settingsDescription: "آرکید را مطابق سلیقه و شیوه بازی خودت تنظیم کن.",
    appearance: "ظاهر", theme: "پوسته رنگی", themeSystem: "هماهنگ با دستگاه",
    themeDark: "نیمه‌شب", themeLight: "روشن", sound: "افکت‌های صوتی",
    soundDescription: "با اضافه شدن صداها در بازی‌ها، امکان پخش آن‌ها را فعال کن.",
    motion: "حرکت و انیمیشن", motionSystem: "هماهنگ با دستگاه", motionReduced: "حرکت کمتر", motionFull: "حرکت کامل",
    languageTitle: "زبان", languageDescription: "بین فارسی و انگلیسی جابه‌جا شو. جهت چیدمان خودکار تغییر می‌کند.",
    footerTagline: "برای یک دور دیگر.", privacyNote: "محلی و خصوصی. بدون حساب کاربری. بازی روی همین دستگاه می‌ماند.",
    packLabel: "پک", featured: "چند پیشنهاد برای شروع", browsePack: "دیدن پک",
    notFoundTitle: "این حرکت روی صفحه نیست.", notFoundDescription: "شاید صفحه جابه‌جا شده یا نشانی اشتباه است.",
    goHome: "بازگشت به خانه",
  },
};

export function getMessages(locale: AppLocale): UiMessages {
  return messages[locale];
}

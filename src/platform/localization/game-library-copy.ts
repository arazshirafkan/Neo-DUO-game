import type { AppLocale } from "../settings/app-settings";

export interface GameLibraryCopy {
  readonly navHome: string;
  readonly navLibrary: string;
  readonly navSettings: string;
  readonly languageToggle: string;
  readonly allGames: string;
  readonly allPacks: string;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly clearSearch: string;
  readonly sortBy: string;
  readonly sortRecommended: string;
  readonly sortName: string;
  readonly sortDuration: string;
  readonly favoritesOnly: string;
  readonly allGamesFilter: string;
  readonly addFavorite: string;
  readonly removeFavorite: string;
  readonly favoriteEmpty: string;
  readonly clearFilters: string;
  readonly onboardingTitle: string;
  readonly onboardingIntro: string;
  readonly onboardingStepOne: string;
  readonly onboardingStepTwo: string;
  readonly onboardingStepThree: string;
  readonly onboardingStart: string;
  readonly offlineBanner: string;
  readonly storageBanner: string;
  readonly skipToContent: string;
  readonly noResults: string;
  readonly gamesCount: string;
  readonly packLabel: string;
  readonly comingSoon: string;
  readonly playable: string;
  readonly playNow: string;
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
  readonly featured: string;
  readonly browsePack: string;
  readonly boardDescription: string;
  readonly minuteShort: string;
  readonly storageUnavailable: string;
  readonly notFoundTitle: string;
  readonly notFoundDescription: string;
  readonly goHome: string;
}

const en: GameLibraryCopy = {
  navHome: "Home", navLibrary: "Game library", navSettings: "Settings", languageToggle: "فارسی",
  allGames: "All games", allPacks: "All packs", searchLabel: "Search the collection",
  searchPlaceholder: "Search games, packs, or ideas…", clearSearch: "Clear search",
  sortBy: "Sort games", sortRecommended: "Recommended", sortName: "Name: A to Z", sortDuration: "Shortest first",
  favoritesOnly: "Favorites", allGamesFilter: "All games", addFavorite: "Add to favorites", removeFavorite: "Remove from favorites",
  favoriteEmpty: "No favorites yet. Use the heart on a game card to save one here.", clearFilters: "Clear filters",
  onboardingTitle: "Make room for a rematch.", onboardingIntro: "ARAZ DUO is built for two people sharing one screen. Here is how to get started.",
  onboardingStepOne: "Choose a game pack or search the full library.", onboardingStepTwo: "Set your language, theme, sound, and motion preferences.",
  onboardingStepThree: "Take turns on one device. Your local preferences stay on this device.", onboardingStart: "Let’s play",
  offlineBanner: "You are offline. Locally available games and saved preferences remain on this device.",
  storageBanner: "Browser storage is unavailable. Preferences and favorites may not persist after this session.",
  skipToContent: "Skip to main content",
  noResults: "No games match that search. Try another name or pack.", gamesCount: "games",
  packLabel: "PACK", comingSoon: "Coming soon", playable: "Playable", playNow: "Play now", inDevelopment: "In development",
  viewDetails: "View details", backToLibrary: "Back to library", aboutGame: "About this game",
  players: "players", duration: "typical session", localPlay: "Local two-player",
  launchUnavailable: "This game is not playable yet. Its complete rules engine and gameplay experience will be delivered in its dedicated development phase.",
  settingsTitle: "Make it yours.", settingsDescription: "Tune the arcade to the way you like to play.",
  appearance: "Appearance", theme: "Colour theme", themeSystem: "Use device setting",
  themeDark: "Midnight", themeLight: "Daylight", sound: "Sound effects",
  soundDescription: "Allow optional game sounds when they are introduced.",
  motion: "Motion", motionSystem: "Follow device setting", motionReduced: "Reduced motion", motionFull: "Full motion",
  languageTitle: "Language", languageDescription: "Switch between Persian and English. Layout direction updates automatically.",
  featured: "A few to get you started", browsePack: "Explore pack",
  boardDescription: "Backgammon, Ludo, and Chess with independent board, piece, and environment themes.",
  minuteShort: "min", storageUnavailable: "Settings are only saved for this session because browser storage is unavailable.",
  notFoundTitle: "That move isn't on the board.", notFoundDescription: "The page may have moved, or the link may be wrong.",
  goHome: "Return home",
};

const fa: GameLibraryCopy = {
  navHome: "خانه", navLibrary: "کتابخانه بازی‌ها", navSettings: "تنظیمات", languageToggle: "English",
  allGames: "همه بازی‌ها", allPacks: "همه پک‌ها", searchLabel: "جست‌وجو در مجموعه",
  searchPlaceholder: "نام بازی، پک یا ایده را جست‌وجو کن…", clearSearch: "پاک کردن جست‌وجو",
  sortBy: "مرتب‌سازی بازی‌ها", sortRecommended: "پیشنهادی", sortName: "نام: الف تا ی", sortDuration: "کوتاه‌ترین اول",
  favoritesOnly: "علاقه‌مندی‌ها", allGamesFilter: "همه بازی‌ها", addFavorite: "افزودن به علاقه‌مندی‌ها", removeFavorite: "حذف از علاقه‌مندی‌ها",
  favoriteEmpty: "هنوز بازی‌ای ذخیره نکرده‌ای. با دکمه قلب روی کارت بازی، آن را به علاقه‌مندی‌ها اضافه کن.", clearFilters: "پاک کردن فیلترها",
  onboardingTitle: "برای یک دور دیگر آماده شو.", onboardingIntro: "ARAZ DUO برای دو نفر و یک صفحه ساخته شده. شروع کار به همین سادگی است.",
  onboardingStepOne: "یک پک انتخاب کن یا در کتابخانه همه بازی‌ها جست‌وجو کن.", onboardingStepTwo: "زبان، پوسته، صدا و میزان حرکت را تنظیم کن.",
  onboardingStepThree: "روی یک دستگاه نوبتی بازی کنید. تنظیمات محلی روی همین دستگاه می‌مانند.", onboardingStart: "شروع کنیم",
  offlineBanner: "اتصال اینترنت قطع است. بازی‌های محلی و تنظیمات ذخیره‌شده روی همین دستگاه در دسترس می‌مانند.",
  storageBanner: "حافظه مرورگر در دسترس نیست. تنظیمات و علاقه‌مندی‌ها ممکن است پس از پایان این نشست ذخیره نمانند.",
  skipToContent: "رفتن به محتوای اصلی",
  noResults: "بازی‌ای با این جست‌وجو پیدا نشد. نام یا پک دیگری را امتحان کن.", gamesCount: "بازی",
  packLabel: "پک", comingSoon: "به‌زودی", playable: "قابل بازی", playNow: "شروع بازی", inDevelopment: "در حال توسعه",
  viewDetails: "جزئیات بازی", backToLibrary: "بازگشت به کتابخانه", aboutGame: "درباره بازی",
  players: "بازیکن", duration: "مدت معمول بازی", localPlay: "دونفره محلی",
  launchUnavailable: "این بازی هنوز قابل اجرا نیست. موتور قوانین و تجربه کامل آن در فاز اختصاصی خودش ساخته و آزمایش می‌شود.",
  settingsTitle: "شخصی‌سازی کن.", settingsDescription: "آرکید را مطابق سلیقه و شیوه بازی خودت تنظیم کن.",
  appearance: "ظاهر", theme: "پوسته رنگی", themeSystem: "هماهنگ با دستگاه",
  themeDark: "نیمه‌شب", themeLight: "روشن", sound: "افکت‌های صوتی",
  soundDescription: "با اضافه شدن صداها در بازی‌ها، امکان پخش آن‌ها را فعال کن.",
  motion: "حرکت و انیمیشن", motionSystem: "هماهنگ با دستگاه", motionReduced: "حرکت کمتر", motionFull: "حرکت کامل",
  languageTitle: "زبان", languageDescription: "بین فارسی و انگلیسی جابه‌جا شو. جهت چیدمان خودکار تغییر می‌کند.",
  featured: "چند پیشنهاد برای شروع", browsePack: "دیدن پک",
  boardDescription: "تخته‌نرد، منچ و شطرنج با تم‌های مستقل برای تخته، مهره‌ها و محیط.",
  minuteShort: "دقیقه", storageUnavailable: "به‌دلیل در دسترس نبودن حافظه مرورگر، تنظیمات فقط در همین نشست نگه داشته می‌شوند.",
  notFoundTitle: "این حرکت روی صفحه نیست.", notFoundDescription: "شاید صفحه جابه‌جا شده یا نشانی اشتباه است.",
  goHome: "بازگشت به خانه",
};

export const gameLibraryCopy: Record<AppLocale, GameLibraryCopy> = { en, fa };

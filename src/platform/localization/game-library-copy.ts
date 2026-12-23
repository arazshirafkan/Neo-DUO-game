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
  readonly noResults: string;
  readonly gamesCount: string;
  readonly packLabel: string;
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
  readonly featured: string;
  readonly browsePack: string;
  readonly boardDescription: string;
  readonly minuteShort: string;
  readonly storageUnavailable: string;
  readonly notFoundTitle: string;
  readonly notFoundDescription: string;
  readonly goHome: string;
  readonly sortLabel: string;
  readonly sortRecommended: string;
  readonly sortTitleAsc: string;
  readonly sortDurationAsc: string;
  readonly sortDurationDesc: string;
  readonly favoritesOnly: string;
  readonly favorite: string;
  readonly removeFavorite: string;
  readonly noFavorites: string;
  readonly onboardingTitle: string;
  readonly onboardingDescription: string;
  readonly onboardingLocal: string;
  readonly onboardingPrivacy: string;
  readonly onboardingContinue: string;
  readonly onboardingSkip: string;
  readonly offlineTitle: string;
  readonly offlineDescription: string;
  readonly onlineRestored: string;
  readonly unexpectedErrorTitle: string;
  readonly unexpectedErrorDescription: string;
  readonly reloadApp: string;
}

const en: GameLibraryCopy = {
  navHome: "Home", navLibrary: "Game library", navSettings: "Settings", languageToggle: "فارسی",
  allGames: "All games", allPacks: "All packs", searchLabel: "Search the collection",
  searchPlaceholder: "Search games, packs, or ideas…", clearSearch: "Clear search",
  noResults: "No games match that search. Try another name or pack.", gamesCount: "games",
  packLabel: "PACK", comingSoon: "Coming soon", inDevelopment: "In development",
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
  sortLabel: "Sort by", sortRecommended: "Recommended", sortTitleAsc: "Name (A–Z)",
  sortDurationAsc: "Shortest first", sortDurationDesc: "Longest first",
  favoritesOnly: "Favorites only", favorite: "Add to favorites", removeFavorite: "Remove from favorites",
  noFavorites: "You haven't saved any favorites yet. Tap the star on a game to keep it close.",
  onboardingTitle: "Your next favorite game starts here.",
  onboardingDescription: "ARAZ DUO is a local two-player arcade. Pick a game, share one screen, and play together.",
  onboardingLocal: "No account or online match is required. Both players use the same device.",
  onboardingPrivacy: "Your settings, favorites, and game progress stay in this browser.",
  onboardingContinue: "Explore the games", onboardingSkip: "Skip introduction",
  offlineTitle: "You're offline", offlineDescription: "Previously loaded games and saved local progress remain available.",
  onlineRestored: "Connection restored", unexpectedErrorTitle: "Something went wrong",
  unexpectedErrorDescription: "The page hit an unexpected error. Your saved local progress is kept.",
  reloadApp: "Reload ARAZ DUO",
};

const fa: GameLibraryCopy = {
  navHome: "خانه", navLibrary: "کتابخانه بازی‌ها", navSettings: "تنظیمات", languageToggle: "English",
  allGames: "همه بازی‌ها", allPacks: "همه پک‌ها", searchLabel: "جست‌وجو در مجموعه",
  searchPlaceholder: "نام بازی، پک یا ایده را جست‌وجو کن…", clearSearch: "پاک کردن جست‌وجو",
  noResults: "بازی‌ای با این جست‌وجو پیدا نشد. نام یا پک دیگری را امتحان کن.", gamesCount: "بازی",
  packLabel: "پک", comingSoon: "به‌زودی", inDevelopment: "در حال توسعه",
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
  sortLabel: "مرتب‌سازی", sortRecommended: "پیشنهادی", sortTitleAsc: "نام (الف تا ی)",
  sortDurationAsc: "کوتاه‌ترین اول", sortDurationDesc: "طولانی‌ترین اول",
  favoritesOnly: "فقط علاقه‌مندی‌ها", favorite: "افزودن به علاقه‌مندی‌ها", removeFavorite: "حذف از علاقه‌مندی‌ها",
  noFavorites: "هنوز بازی‌ای را ذخیره نکرده‌ای. با ستاره کنار هر بازی آن را به علاقه‌مندی‌ها اضافه کن.",
  onboardingTitle: "بازی بعدی موردعلاقه‌ات از اینجا شروع می‌شود.",
  onboardingDescription: "ARAZ DUO یک آرکید دونفره محلی است. بازی را انتخاب کنید، یک صفحه را به اشتراک بگذارید و با هم بازی کنید.",
  onboardingLocal: "به حساب کاربری یا مسابقه آنلاین نیازی نیست. هر دو بازیکن از یک دستگاه استفاده می‌کنند.",
  onboardingPrivacy: "تنظیمات، علاقه‌مندی‌ها و پیشرفت بازی‌ها در همین مرورگر باقی می‌مانند.",
  onboardingContinue: "دیدن بازی‌ها", onboardingSkip: "رد کردن معرفی",
  offlineTitle: "اتصال اینترنت قطع است", offlineDescription: "بازی‌هایی که قبلاً بارگذاری شده‌اند و پیشرفت ذخیره‌شده محلی همچنان در دسترس‌اند.",
  onlineRestored: "اتصال دوباره برقرار شد", unexpectedErrorTitle: "مشکلی پیش آمد",
  unexpectedErrorDescription: "صفحه با خطای پیش‌بینی‌نشده روبه‌رو شد. پیشرفت ذخیره‌شده محلی حفظ شده است.",
  reloadApp: "بارگذاری دوباره ARAZ DUO",
};

export const gameLibraryCopy: Record<AppLocale, GameLibraryCopy> = { en, fa };

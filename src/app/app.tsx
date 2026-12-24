import { lazy, Suspense, useEffect, useState } from "react";
import { Grid2X2, Home, Settings, Globe2, Moon, Sun, Cloud } from "lucide-react";
import { useAppSettings } from "./providers/use-app-settings";
import { translate, type MessageKey } from "../platform/localization/messages";
import { gameLibraryCopy } from "../platform/localization/game-library-copy";
import { getGame, getPack } from "../catalog/game-catalog";
import { Button, IconButton } from "../shared/ui";
import { GameDetailPage, HomePage, LibraryPage, NotFoundPage, PackPage, SettingsPage } from "./pages";
import { OnboardingDialog } from "./onboarding-dialog";










import { AppErrorBoundary } from "./app-error-boundary";







const PuzzlePartnersPage = lazy(async () => { const module = await import("../games/coop-chaos/puzzle-partners-page"); return { default: module.PuzzlePartnersPage }; });
const TwinControlPage = lazy(async () => { const module = await import("../games/coop-chaos/twin-control-page"); return { default: module.TwinControlPage }; });
const DrawingDuelPage = lazy(async () => { const module = await import("../games/coop-chaos/drawing-duel-page"); return { default: module.DrawingDuelPage }; });
const LuckyBattlePage = lazy(async () => { const module = await import("../games/coop-chaos/lucky-battle-page"); return { default: module.LuckyBattlePage }; });
const CrazyChoicesPage = lazy(async () => { const module = await import("../games/coop-chaos/crazy-choices-page"); return { default: module.CrazyChoicesPage }; });
const SharedMissionPage = lazy(async () => { const module = await import("../games/coop-chaos/shared-mission-page"); return { default: module.SharedMissionPage }; });
const RandomChallengePage = lazy(async () => { const module = await import("../games/coop-chaos/random-challenge-page"); return { default: module.RandomChallengePage }; });
const EscapeTogetherPage = lazy(async () => { const module = await import("../games/coop-chaos/escape-together-page"); return { default: module.EscapeTogetherPage }; });
const RockPaperScissorsArenaPage = lazy(async () => { const module = await import("../games/coop-chaos/rock-paper-scissors-arena-page"); return { default: module.RockPaperScissorsArenaPage }; });
const MemoryPartnersPage = lazy(async () => { const module = await import("../games/coop-chaos/memory-partners-page"); return { default: module.MemoryPartnersPage }; });
const StrategyGamePage = lazy(async () => { const module = await import("../games/strategy/strategy-pages"); return { default: module.StrategyGamePage }; });
const WhoKnowsWhoPage = lazy(async () => { const module = await import("../games/social/who-knows-who-page"); return { default: module.WhoKnowsWhoPage }; });
const SocialGamePage = lazy(async () => { const module = await import("../games/social/social-game-page"); return { default: module.SocialGamePage }; });
const WordBattlePage = lazy(async () => { const module = await import("../games/social/word-battle-page"); return { default: module.WordBattlePage }; });
const GuessThePicturePage = lazy(async () => { const module = await import("../games/social/guess-the-picture-page"); return { default: module.GuessThePicturePage }; });
const TwoTruthsOneLiePage = lazy(async () => { const module = await import("../games/social/two-truths-one-lie-page"); return { default: module.TwoTruthsOneLiePage }; });
const OurMemoriesPage = lazy(async () => { const module = await import("../games/social/our-memories-page"); return { default: module.OurMemoriesPage }; });
const TruthOrDarePage = lazy(async () => { const module = await import("../games/social/truth-or-dare-page"); return { default: module.TruthOrDarePage }; });
const HowWellDoYouKnowMePage = lazy(async () => { const module = await import("../games/social/how-well-do-you-know-me-page"); return { default: module.HowWellDoYouKnowMePage }; });
const RelationshipChallengesPage = lazy(async () => { const module = await import("../games/social/relationship-challenges-page"); return { default: module.RelationshipChallengesPage }; });
const ReactionDuelPage = lazy(async () => { const module = await import("../games/reflex/reaction-duel/reaction-duel-page"); return { default: module.ReactionDuelPage }; });
const SpeedClickPage = lazy(async () => { const module = await import("../games/reflex/speed-click/speed-click-page"); return { default: module.SpeedClickPage }; });
const ColorRushPage = lazy(async () => { const module = await import("../games/reflex/color-rush/color-rush-page"); return { default: module.ColorRushPage }; });
const MemoryFlashPage = lazy(async () => { const module = await import("../games/reflex/memory-flash/memory-flash-page"); return { default: module.MemoryFlashPage }; });
const TimedChallengePage = lazy(async () => { const module = await import("../games/reflex/shared/timed-challenge-page"); return { default: module.TimedChallengePage }; });
const BackgammonPage = lazy(async () => { const module = await import("../games/board-games/backgammon/backgammon-page"); return { default: module.BackgammonPage }; });
const LudoPage = lazy(async () => { const module = await import("../games/board-games/ludo/ludo-page"); return { default: module.LudoPage }; });
const OnlineHubPage = lazy(async () => { const module = await import("../features/online/online-hub-page"); return { default: module.OnlineHubPage }; });
const ChessPage = lazy(async () => {
  const module = await import("../games/board-games/chess/chess-page");
  return { default: module.ChessPage };
});

type Route =
  | { readonly name: "home" }
  | { readonly name: "library" }
  | { readonly name: "settings" }
  | { readonly name: "online" }
  | { readonly name: "pack"; readonly id: string }
  | { readonly name: "game"; readonly id: string }
  | { readonly name: "play"; readonly id: string }
  | { readonly name: "not-found" };

function parseRoute(hash: string): Route {
  if (!hash || hash === "#/" || hash === "#home" || hash === "#packs" || hash === "#board-games") return { name: "home" };
  const path = hash.startsWith("#") ? hash.slice(1) : hash;
  if (path === "/games") return { name: "library" };
  if (path === "/settings") return { name: "settings" };
  if (path === "/online") return { name: "online" };
  const packMatch = path.match(/^\/packs\/([a-z0-9-]+)$/);
  if (packMatch?.[1]) return { name: "pack", id: packMatch[1] };
  const gameMatch = path.match(/^\/games\/([a-z0-9-]+)$/);
  if (gameMatch?.[1]) return { name: "game", id: gameMatch[1] };
  const playMatch = path.match(/^\/play\/([a-z0-9-]+)$/);
  if (playMatch?.[1]) return { name: "play", id: playMatch[1] };
  return { name: "not-found" };
}

export function App() {
  const { settings, updateSettings, storageAvailable, isLoaded } = useAppSettings();
  const t = (key: MessageKey) => translate(settings.locale, key);
  const copy = gameLibraryCopy[settings.locale];
  const isPersian = settings.locale === "fa";
  const [hash, setHash] = useState(() => window.location.hash);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const route = parseRoute(hash);
  const routeId = "id" in route ? route.id : "";
  const isDark = document.documentElement.dataset["theme"] !== "light";

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    if (!window.location.hash) window.history.replaceState(null, "", "#/");
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    let pageTitle = isPersian ? "آرکید دونفره" : "Two-player arcade";
    if (route.name === "library") pageTitle = copy.allGames;
    if (route.name === "settings") pageTitle = copy.navSettings;
    if (route.name === "online") pageTitle = isPersian ? "قابلیت‌های آنلاین" : "Online hub";
    if (route.name === "pack") pageTitle = getPack(routeId)?.title[settings.locale] ?? pageTitle;
    if (route.name === "game" || route.name === "play") pageTitle = getGame(routeId)?.title[settings.locale] ?? pageTitle;
    if (route.name === "not-found") pageTitle = isPersian ? "صفحه پیدا نشد" : "Page not found";
    document.title = `${pageTitle} | ARAZ DUO`;
    const main = document.getElementById("main-content");
    main?.focus({ preventScroll: true });
    main?.scrollIntoView?.({
      block: "start",
      behavior: settings.motion === "reduced" ? "auto" : "smooth",
    });
  }, [route.name, routeId, settings.locale, settings.motion, copy.allGames, copy.navSettings, isPersian]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const navItems = [
    { href: "#/", label: isPersian ? "خانه" : "Home", icon: Home, active: route.name === "home" },
    { href: "#/games", label: copy.navLibrary, icon: Grid2X2, active: route.name === "library" || (route.name === "pack" && route.id !== "board-games") || ((route.name === "game" || route.name === "play") && !["backgammon", "ludo", "chess"].includes(route.id)) },
    { href: "#/packs/board-games", label: t("navBoardGames"), icon: Grid2X2, active: (route.name === "pack" && route.id === "board-games") || ((route.name === "game" || route.name === "play") && ["backgammon", "ludo", "chess"].includes(route.id)) },
    { href: "#/online", label: isPersian ? "آنلاین" : "Online", icon: Cloud, active: route.name === "online" },
    { href: "#/settings", label: copy.navSettings, icon: Settings, active: route.name === "settings" },
  ];

  return (
    <div className={isPersian ? "app app--rtl" : "app"} dir={isPersian ? "rtl" : "ltr"} data-storage-available={storageAvailable}>
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById("main-content")?.focus(); }}>{copy.skipToContent}</a>
      <header className="topbar">
        <a className="brand" href="#/" aria-label={t("brand") + " home"}>
          <span className="brand-mark">A<span>+</span></span><span>ARAZ <strong>DUO</strong></span>
        </a>
        <nav className="top-nav" aria-label={isPersian ? "ناوبری اصلی" : "Main navigation"}>
          {navItems.map((item) => <a key={item.href} href={item.href} className={item.active ? "is-active" : ""} aria-current={item.active ? "page" : undefined}>
            <item.icon size={15} aria-hidden="true" />{item.label}
          </a>)}
        </nav>
        <div className="header-actions">
          <IconButton
            label={isDark ? t("themeToLight") : t("themeToDark")}
            icon={isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            onClick={() => updateSettings({ theme: isDark ? "light" : "dark" })}
          />
          <Button variant="ghost" size="md" className="language-toggle" onClick={() => updateSettings({ locale: isPersian ? "en" : "fa" })}>
            <Globe2 size={16} aria-hidden="true" />{copy.languageToggle}
          </Button>
        </div>
      </header>

      {!isOnline && <div className="status-banner status-banner--offline" role="status">{copy.offlineBanner}</div>}
      {!storageAvailable && <div className="status-banner status-banner--storage" role="status">{copy.storageBanner}</div>}
      <main id="main-content" className="app-content" dir={isPersian ? "rtl" : "ltr"} tabIndex={-1}>
        <AppErrorBoundary>
          {route.name === "home" && <HomePage />}
          {route.name === "library" && <LibraryPage />}
          {route.name === "settings" && <SettingsPage />}
          {route.name === "online" && <Suspense fallback={<p role="status">{isPersian ? "در حال بارگذاری…" : "Loading…"}</p>}><OnlineHubPage /></Suspense>}
          {route.name === "pack" && <PackPage packId={route.id} />}
          {route.name === "game" && <GameDetailPage gameId={route.id} />}
          {route.name === "play" && <Suspense fallback={<p role="status">{isPersian ? "در حال بارگذاری بازی…" : "Loading game…"}</p>}>{route.id === "reaction-duel" ? <ReactionDuelPage /> : route.id === "speed-click" ? <SpeedClickPage /> : route.id === "color-rush" ? <ColorRushPage /> : route.id === "memory-flash" ? <MemoryFlashPage /> : route.id === "quick-math-duel" ? <TimedChallengePage kind="math" /> : route.id === "pattern-race" ? <TimedChallengePage kind="pattern" /> : route.id === "backgammon" ? <BackgammonPage /> : route.id === "ludo" ? <LudoPage /> : route.id === "escape-together" ? <EscapeTogetherPage /> : route.id === "puzzle-partners" ? <PuzzlePartnersPage /> : route.id === "twin-control" ? <TwinControlPage /> : route.id === "drawing-duel" ? <DrawingDuelPage /> : route.id === "shared-mission" ? <SharedMissionPage /> : route.id === "lucky-battle" ? <LuckyBattlePage /> : route.id === "crazy-choices" ? <CrazyChoicesPage /> : route.id === "random-challenge" ? <RandomChallengePage /> : route.id === "memory-partners" ? <MemoryPartnersPage /> : route.id === "rock-paper-scissors-arena" ? <RockPaperScissorsArenaPage /> : route.id === "chess" ? <ChessPage /> : ["tic-tac-toe-pro", "connect-four", "dots-and-boxes", "reversi", "battleship", "nim"].includes(route.id) ? <StrategyGamePage gameId={route.id} /> : route.id === "who-knows-who" ? <WhoKnowsWhoPage /> : route.id === "word-battle" ? <WordBattlePage /> : route.id === "guess-the-picture" ? <GuessThePicturePage /> : route.id === "two-truths-one-lie" ? <TwoTruthsOneLiePage /> : route.id === "our-memories" ? <OurMemoriesPage /> : route.id === "truth-or-dare" ? <TruthOrDarePage /> : route.id === "how-well-do-you-know-me" ? <HowWellDoYouKnowMePage /> : route.id === "couple-quiz" ? <HowWellDoYouKnowMePage gameId="couple-quiz" /> : route.id === "relationship-challenges" ? <RelationshipChallengesPage /> : ["would-you-rather","this-or-that","deep-questions"].includes(route.id) ? <SocialGamePage gameId={route.id as import("../games/social/shared/content").SocialGameId} /> : <NotFoundPage />}</Suspense>}
          {route.name === "not-found" && <NotFoundPage />}
        </AppErrorBoundary>
      </main>

      <footer className="footer">
        <a className="brand" href="#/"><span className="brand-mark">A<span>+</span></span><span>ARAZ <strong>DUO</strong></span></a>
        <small>{t("footer")}</small><small>© {new Date().getFullYear()} ARAZ DUO</small>
        <span className="footer-privacy"><span className="privacy-dot" />{isPersian ? "بدون حساب کاربری؛ داده‌ها روی دستگاه می‌مانند." : "No account. Your play stays on this device."}</span>
      </footer>

      <nav className="mobile-nav" aria-label={isPersian ? "ناوبری موبایل" : "Mobile navigation"}>
        {navItems.filter((item) => item.href !== "#/packs/board-games").map((item) => <a key={item.href} href={item.href} className={item.active ? "is-active" : ""} aria-current={item.active ? "page" : undefined}>
          <item.icon size={19} aria-hidden="true" /><span>{item.label}</span>
        </a>)}
      </nav>
      {isLoaded && !settings.onboardingCompleted && (
        <OnboardingDialog copy={copy} onComplete={() => updateSettings({ onboardingCompleted: true })} />
      )}
    </div>
  );
}

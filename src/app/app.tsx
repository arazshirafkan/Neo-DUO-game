import { useEffect, useState } from "react";
import { Grid2X2, Home, Settings, Globe2 } from "lucide-react";
import { getMessages } from "../localization/messages";
import { AppSettingsProvider } from "./settings-provider";
import { useAppSettings } from "./use-app-settings";
import { Brand } from "./components/ui";
import { GameDetailPage, HomePage, LibraryPage, NotFoundPage, PackPage, SettingsPage } from "./pages";

type Route =
  | { readonly name: "home" }
  | { readonly name: "library" }
  | { readonly name: "settings" }
  | { readonly name: "pack"; readonly id: string }
  | { readonly name: "game"; readonly id: string }
  | { readonly name: "not-found" };

function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/" || path === "") return { name: "home" };
  if (path === "/games") return { name: "library" };
  if (path === "/settings") return { name: "settings" };
  const packMatch = path.match(/^\/packs\/([a-z0-9-]+)$/);
  if (packMatch?.[1]) return { name: "pack", id: packMatch[1] };
  const gameMatch = path.match(/^\/games\/([a-z0-9-]+)$/);
  if (gameMatch?.[1]) return { name: "game", id: gameMatch[1] };
  return { name: "not-found" };
}

function AppShell() {
  const [hash, setHash] = useState(() => window.location.hash);
  const { settings, ready, updateSettings } = useAppSettings();
  const t = getMessages(settings.locale);
  const route = parseRoute(hash);

  useEffect(() => {
    const updateRoute = () => setHash(window.location.hash);
    window.addEventListener("hashchange", updateRoute);
    if (!window.location.hash) window.history.replaceState(null, "", "#/");
    return () => window.removeEventListener("hashchange", updateRoute);
  }, []);

  const navItems = [
    { href: "#/", label: t.navHome, icon: Home, active: route.name === "home" },
    { href: "#/games", label: t.navLibrary, icon: Grid2X2, active: route.name === "library" || route.name === "pack" || route.name === "game" },
    { href: "#/settings", label: t.navSettings, icon: Settings, active: route.name === "settings" },
  ];

  return (
    <div className="app-shell" data-settings-ready={ready ? "true" : "false"}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <Brand />
        <nav className="desktop-nav" aria-label={settings.locale === "fa" ? "ناوبری اصلی" : "Main navigation"}>
          {navItems.map((item) => <a key={item.href} href={item.href} className={item.active ? "nav-link is-active" : "nav-link"} aria-current={item.active ? "page" : undefined}>
            <item.icon size={16} aria-hidden="true" />{item.label}
          </a>)}
        </nav>
        <div className="topbar-actions">
          <button type="button" className="language-toggle" onClick={() => updateSettings({ locale: settings.locale === "en" ? "fa" : "en" })} aria-label={t.language}>
            <Globe2 size={16} aria-hidden="true" /><span>{t.language}</span>
          </button>
          <a className="topbar-settings" href="#/settings" aria-label={t.navSettings}><Settings size={17} /></a>
        </div>
      </header>

      <main id="main-content" className="main-content" dir={settings.locale === "fa" ? "rtl" : "ltr"}>
        {route.name === "home" && <HomePage />}
        {route.name === "library" && <LibraryPage />}
        {route.name === "settings" && <SettingsPage />}
        {route.name === "pack" && <PackPage packId={route.id} />}
        {route.name === "game" && <GameDetailPage gameId={route.id} />}
        {route.name === "not-found" && <NotFoundPage />}
      </main>

      <footer className="site-footer">
        <Brand />
        <span>{t.footerTagline}</span>
        <small>© {new Date().getFullYear()} ARAZ DUO</small>
        <span className="footer-privacy"><span className="privacy-dot" />{t.privacyNote}</span>
      </footer>

      <nav className="mobile-nav" aria-label={settings.locale === "fa" ? "ناوبری موبایل" : "Mobile navigation"}>
        {navItems.map((item) => <a key={item.href} href={item.href} className={item.active ? "mobile-nav-link is-active" : "mobile-nav-link"} aria-current={item.active ? "page" : undefined}>
          <item.icon size={19} aria-hidden="true" /><span>{item.label}</span>
        </a>)}
      </nav>
    </div>
  );
}

export function App() {
  return <AppSettingsProvider><AppShell /></AppSettingsProvider>;
}

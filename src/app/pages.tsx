import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, Search,
  Settings2, Sparkles, Volume2, VolumeX,
} from "lucide-react";
import { GAME_CATALOG, GAME_PACK_CATALOG, getGame, getGamesByPack, getPack } from "../catalog/game-catalog";
import { getMessages } from "../localization/messages";
import type { AppLocale, MotionPreference, ThemePreference } from "../platform/settings/app-settings";
import { useAppSettings } from "./use-app-settings";
import { GameCard, GameGlyph, PackCard, SectionHeading, StatChip } from "./components/ui";

export function HomePage() {
  const { settings } = useAppSettings();
  const t = getMessages(settings.locale);
  const featured = GAME_CATALOG.slice(0, 3);
  const boards = GAME_CATALOG.filter((entry) => entry.pack === "board-games");
  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />{t.heroEyebrow}</span>
          <h1>{t.heroTitle}<br /><span>{t.heroAccent}</span></h1>
          <p>{t.heroDescription}</p>
          <a className="button button-primary" href="#/games">{t.exploreGames}<ArrowUpRight size={17} aria-hidden="true" /></a>
          <div className="hero-footnote"><span className="player-pips"><i>1</i><i>2</i></span>{t.madeForTwo}</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-player hero-player-one"><Sparkles size={26} /><small>{settings.locale === "fa" ? "بازیکن" : "PLAYER"}</small><strong>01</strong></div>
          <div className="hero-player hero-player-two"><SwordsIcon /><small>{settings.locale === "fa" ? "بازیکن" : "PLAYER"}</small><strong>02</strong></div>
          <span className="hero-versus">VS</span>
          <span className="hero-star hero-star-one">✦</span><span className="hero-star hero-star-two">✳</span>
        </div>
        <div className="hero-index"><span>01</span><span> / </span><span>07</span><span className="hero-index-line" /></div>
      </section>

      <section className="content-section">
        <SectionHeading eyebrow={t.collectionEyebrow} title={t.collectionTitle} description={t.collectionDescription}
          action={<a className="text-link" href="#/games">{t.allGames}<ArrowUpRight size={16} /></a>} />
        <div className="pack-grid">
          {GAME_PACK_CATALOG.filter((pack) => pack.id !== "board-games").map((pack) => <PackCard key={pack.id} pack={pack} />)}
        </div>
      </section>

      <section className="content-section">
        <SectionHeading eyebrow={t.featured} title={settings.locale === "fa" ? "از اینجا شروع کن." : "A good place to start."}
          action={<a className="text-link" href="#/games">{t.allGames}<ArrowUpRight size={16} /></a>} />
        <div className="game-grid">{featured.map((entry) => <GameCard key={entry.id} game={entry} />)}</div>
      </section>

      <section className="board-feature">
        <div className="board-feature-copy">
          <span className="eyebrow">{t.boardEyebrow}</span>
          <h2>{t.boardTitle}</h2>
          <p>{t.boardDescription}</p>
          <a className="button button-secondary" href="#/packs/board-games">{t.browsePack}<ArrowUpRight size={16} /></a>
        </div>
        <div className="board-feature-cards">
          {boards.map((entry, index) => (
            <a className={`board-mini board-mini-${index + 1}`} href={`#/games/${entry.id}`} key={entry.id}>
              <span className="board-mini-number">0{index + 1}</span>
              <GameGlyph name={entry.icon} size={26} />
              <strong>{entry.title[settings.locale]}</strong>
              <ArrowUpRight size={15} />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

export function LibraryPage() {
  const { settings } = useAppSettings();
  const t = getMessages(settings.locale);
  const [query, setQuery] = useState("");
  const [packFilter, setPackFilter] = useState("all");
  const filtered = useMemo(() => GAME_CATALOG.filter((entry) => {
    const text = `${entry.title[settings.locale]} ${entry.description[settings.locale]} ${entry.id}`.toLocaleLowerCase(settings.locale);
    return (packFilter === "all" || entry.pack === packFilter) && text.includes(query.trim().toLocaleLowerCase(settings.locale));
  }), [packFilter, query, settings.locale]);
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">{t.collectionEyebrow}</span>
        <h1>{t.allGames}<span className="heading-period">.</span></h1>
        <p>{t.collectionDescription}</p>
      </section>
      <section className="library-toolbar" aria-label={t.searchLabel}>
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">{t.searchLabel}</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchPlaceholder} />
          {query && <button type="button" className="clear-search" onClick={() => setQuery("")} aria-label={t.clearSearch}>×</button>}
        </label>
        <label className="filter-field">
          <span className="sr-only">{t.allPacks}</span>
          <select value={packFilter} onChange={(event) => setPackFilter(event.target.value)}>
            <option value="all">{t.allPacks}</option>
            {GAME_PACK_CATALOG.map((pack) => <option value={pack.id} key={pack.id}>{pack.title[settings.locale]}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
        <span className="result-count">{filtered.length} {t.gamesCount}</span>
      </section>
      {filtered.length > 0
        ? <div className="game-grid">{filtered.map((entry) => <GameCard key={entry.id} game={entry} />)}</div>
        : <div className="empty-state"><Search size={26} /><strong>{t.noResults}</strong></div>}
    </div>
  );
}

export function PackPage({ packId }: { readonly packId: string }) {
  const { settings } = useAppSettings();
  const t = getMessages(settings.locale);
  const pack = getPack(packId);
  if (!pack) return <NotFoundPage />;
  const games = getGamesByPack(pack.id);
  return (
    <div className="page-stack">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{t.backToLibrary}</a>
      <section className={`pack-hero pack-hero--${pack.accent}`}>
        <span className="pack-hero-symbol">{pack.symbol}</span>
        <span className="eyebrow">{t.packLabel} · {pack.id.toUpperCase()}</span>
        <h1>{pack.title[settings.locale]}</h1>
        <p>{pack.description[settings.locale]}</p>
        <span className="pack-hero-count">{games.length.toString().padStart(2, "0")} {t.gamesCount}</span>
      </section>
      <div className="game-grid">{games.map((entry) => <GameCard key={entry.id} game={entry} />)}</div>
    </div>
  );
}

export function GameDetailPage({ gameId }: { readonly gameId: string }) {
  const { settings } = useAppSettings();
  const t = getMessages(settings.locale);
  const entry = getGame(gameId);
  if (!entry) return <NotFoundPage />;
  const pack = getPack(entry.pack);
  return (
    <div className="page-stack">
      <a className="back-link" href={`#/packs/${entry.pack}`}><ArrowLeft size={16} />{t.backToLibrary}</a>
      <section className={`game-detail-hero game-art--${entry.pack}`}>
        <div className="game-detail-art"><GameGlyph name={entry.icon} size={54} /></div>
        <div className="game-detail-copy">
          <span className="eyebrow">{pack?.title[settings.locale]}</span>
          <h1>{entry.title[settings.locale]}</h1>
          <p>{entry.description[settings.locale]}</p>
          <div className="detail-stats">
            <StatChip icon="users" label={`2 ${t.players}`} />
            <StatChip label={`~${entry.estimatedMinutes} ${t.minuteShort} · ${t.duration}`} />
            <span className="status-pill">{t.inDevelopment}</span>
          </div>
        </div>
      </section>
      <section className="detail-content">
        <div>
          <span className="eyebrow">{t.aboutGame}</span>
          <h2>{entry.title[settings.locale]}</h2>
          <p>{entry.description[settings.locale]}</p>
          <p>{t.launchUnavailable}</p>
        </div>
        <aside className="launch-card">
          <span className="launch-icon"><GameGlyph name={entry.icon} size={25} /></span>
          <strong>{entry.title[settings.locale]}</strong>
          <span>{t.localPlay}</span>
          <button className="button button-disabled" type="button" disabled>{t.inDevelopment}</button>
        </aside>
      </section>
    </div>
  );
}

export function SettingsPage() {
  const { settings, updateSettings } = useAppSettings();
  const t = getMessages(settings.locale);
  const themeOptions: { value: ThemePreference; label: string }[] = [
    { value: "system", label: t.themeSystem }, { value: "dark", label: t.themeDark }, { value: "light", label: t.themeLight },
  ];
  const motionOptions: { value: MotionPreference; label: string }[] = [
    { value: "system", label: t.motionSystem }, { value: "reduced", label: t.motionReduced }, { value: "full", label: t.motionFull },
  ];
  const localeOptions: { value: AppLocale; label: string }[] = [
    { value: "en", label: "English" }, { value: "fa", label: "فارسی" },
  ];
  return (
    <div className="page-stack settings-page">
      <section className="page-intro">
        <span className="eyebrow">{t.navSettings}</span>
        <h1>{t.settingsTitle}</h1>
        <p>{t.settingsDescription}</p>
      </section>
      <div className="settings-layout">
        <section className="settings-card">
          <div className="settings-card-heading"><span className="settings-icon"><Settings2 size={20} /></span><div><h2>{t.appearance}</h2><p>{t.theme}</p></div></div>
          <div className="option-grid">
            {themeOptions.map((option) => <button type="button" className={`option-card ${settings.theme === option.value ? "is-selected" : ""}`} aria-pressed={settings.theme === option.value} onClick={() => updateSettings({ theme: option.value })} key={option.value}>
              <span className="option-symbol">{option.value === "system" ? <Globe2 /> : option.value === "dark" ? <span>◐</span> : <span>☼</span>}</span><strong>{option.label}</strong>{settings.theme === option.value && <Check size={16} />}
            </button>)}
          </div>
          <div className="settings-divider" />
          <div className="setting-row"><div><strong>{t.sound}</strong><p>{t.soundDescription}</p></div>
            <button type="button" role="switch" aria-checked={settings.soundEnabled} className={`switch ${settings.soundEnabled ? "is-on" : ""}`} onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}>
              <span />{settings.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
          <div className="settings-divider" />
          <div className="setting-row"><div><strong>{t.motion}</strong><p>{t.motionSystem}</p></div>
            <select className="settings-select" value={settings.motion} onChange={(event) => updateSettings({ motion: event.target.value as MotionPreference })}>
              {motionOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
            </select>
          </div>
        </section>
        <section className="settings-card">
          <div className="settings-card-heading"><span className="settings-icon"><Globe2 size={20} /></span><div><h2>{t.languageTitle}</h2><p>{t.languageDescription}</p></div></div>
          <div className="language-options">
            {localeOptions.map((option) => <button type="button" className={`language-option ${settings.locale === option.value ? "is-selected" : ""}`} aria-pressed={settings.locale === option.value} key={option.value} onClick={() => updateSettings({ locale: option.value })}>
              <span className="language-flag">{option.value === "fa" ? "فا" : "EN"}</span><strong>{option.label}</strong>{settings.locale === option.value && <Check size={17} />}
            </button>)}
          </div>
        </section>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const { settings } = useAppSettings();
  const t = getMessages(settings.locale);
  return <section className="not-found"><span className="not-found-mark">404</span><h1>{t.notFoundTitle}</h1><p>{t.notFoundDescription}</p><a className="button button-primary" href="#/">{t.goHome}<ArrowRight size={16} /></a></section>;
}

function SwordsIcon() {
  return <span className="hero-swords" aria-hidden="true">✦</span>;
}

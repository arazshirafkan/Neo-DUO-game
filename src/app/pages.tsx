import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, Heart, Search,
  Settings2, Volume2, VolumeX, Users, Timer,
} from "lucide-react";
import { GAME_CATALOG, GAME_PACK_CATALOG, getGame, getGamesByPack, getPack } from "../catalog/game-catalog";
import { gameLibraryCopy } from "../platform/localization/game-library-copy";
import type { AppLocale, MotionPreference, ThemePreference } from "../platform/settings/app-settings";
import { useAppSettings } from "./providers/use-app-settings";
import { Button, Card, SectionHeading } from "../shared/ui";

export function GameGlyph({ name, size = 25 }: { readonly name: string; readonly size?: number }) {
  const glyphs: Record<string, string> = {
    "reaction-duel": "⚡", "speed-click": "⌁", "color-rush": "◉", "memory-flash": "▦",
    "quick-math-duel": "∑", "pattern-race": "⌘", "tic-tac-toe-pro": "▦",
    "connect-four": "▤", "dots-and-boxes": "⊞", "reversi": "◐", "battleship": "⌁", nim: "Ⅲ",
    "backgammon": "⚄", ludo: "●", chess: "♟",
  };
  return <span className="game-glyph" style={{ fontSize: size }} aria-hidden="true">{glyphs[name] ?? "✦"}</span>;
}

export function PackCard({ pack }: { readonly pack: (typeof GAME_PACK_CATALOG)[number] }) {
  const { settings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  return (
    <a className="pack-card-link" href={`#/packs/${pack.id}`}>
      <Card className={`pack-card pack-card--${pack.accent}`} interactive>
        <span className="pack-symbol">{pack.symbol}</span>
        <div className="pack-copy">
          <span className="pack-number">{t.packLabel} · {pack.id.toUpperCase()}</span>
          <h3>{pack.title[settings.locale]}</h3>
          <p>{pack.description[settings.locale]}</p>
        </div>
        <ArrowUpRight className="pack-arrow" size={18} aria-hidden="true" />
      </Card>
    </a>
  );
}

export function GameCard({ game }: { readonly game: (typeof GAME_CATALOG)[number] }) {
  const { settings, updateSettings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  const isFavorite = settings.favoriteGameIds.includes(game.id);
  const toggleFavorite = () => updateSettings({
    favoriteGameIds: isFavorite
      ? settings.favoriteGameIds.filter((id) => id !== game.id)
      : [...settings.favoriteGameIds, game.id],
  });
  return (
    <div className="game-card-shell">
      <a className="game-card-link" href={`#/games/${game.id}`}>
        <Card className="game-card" interactive>
          <div className={`game-art game-art--${game.pack}`}>
            <span className="game-art-glow" />
            <GameGlyph name={game.id} size={38} />
            <span className="game-art-index">{game.id.slice(0, 2).toUpperCase()}</span>
          </div>
          <div className="game-card-body">
            <div className="game-card-meta">
              <span>{game.estimatedMinutes} {t.minuteShort}</span>
              <span className="status-pill">{game.status === "playable" ? t.playable : t.comingSoon}</span>
            </div>
            <h3>{game.title[settings.locale]}</h3>
            <p>{game.description[settings.locale]}</p>
            <span className="game-card-action">{game.status === "playable" ? t.playNow : t.viewDetails}<ArrowUpRight size={15} /></span>
          </div>
        </Card>
      </a>
      <button
        type="button"
        className={`favorite-toggle ${isFavorite ? "is-favorite" : ""}`}
        aria-label={isFavorite ? t.removeFavorite : t.addFavorite}
        aria-pressed={isFavorite}
        onClick={toggleFavorite}
      >
        <Heart size={17} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
      </button>
    </div>
  );
}

export function HomePage() {
  const { settings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  const featured = GAME_CATALOG.slice(0, 3);
  const boards = GAME_CATALOG.filter((game) => game.pack === "board-games");
  const isPersian = settings.locale === "fa";
  return (
    <>
      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" />{isPersian ? "آرکید دونفره" : "THE TWO-PLAYER ARCADE"}</div>
          <h1>{isPersian ? "لحظه‌های خوب." : "Good times."}<br /><span>{isPersian ? "دو بازیکن." : "Two players."}</span><br />{isPersian ? "یک صفحه." : "One screen."}</h1>
          <p className="hero-intro">{isPersian ? "مجموعه‌ای حساب‌شده از رقابت‌های هوشمندانه، ماجراجویی‌های مشترک و مسابقه‌های دوباره." : "A considered collection of clever duels, shared adventures, and unforgettable rematches."}</p>
          <a className="primary-link" href="#/games">{isPersian ? "دیدن مجموعه بازی‌ها" : "Explore the collection"}<ArrowUpRight size={18} aria-hidden="true" /></a>
          <div className="hero-note"><span className="player-pips"><i>1</i><i>2</i></span>{isPersian ? "ساخته‌شده برای دو نفر" : "MADE FOR TWO"}</div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="visual-orbit visual-orbit--one" /><div className="visual-orbit visual-orbit--two" />
          <div className="player-tile player-tile--one"><span>✳</span><small>{isPersian ? "بازیکن" : "PLAYER"}</small><strong>01</strong></div>
          <div className="player-tile player-tile--two"><span>✦</span><small>{isPersian ? "بازیکن" : "PLAYER"}</small><strong>02</strong></div>
          <div className="versus">VS</div><span className="visual-spark visual-spark--one">✦</span><span className="visual-spark visual-spark--two">✳</span>
        </div>
      </section>

      <section className="content-section">
        <SectionHeading eyebrow={isPersian ? "شش روش برای بازی" : "SIX WAYS TO PLAY"} title={isPersian ? "سبک بازی‌ات را انتخاب کن" : "Find your playstyle"} description={isPersian ? "یک صفحه، دو بازیکن، کلی احتمال." : "One screen. Two players. Endless possibilities."} />
        <div className="pack-grid">
          {GAME_PACK_CATALOG.filter((pack) => pack.id !== "board-games").map((pack) => <PackCard key={pack.id} pack={pack} />)}
        </div>
      </section>

      <section className="content-section">
        <SectionHeading eyebrow={t.featured} title={isPersian ? "از اینجا شروع کن." : "A good place to start."} />
        <div className="game-grid">{featured.map((game) => <GameCard key={game.id} game={game} />)}</div>
      </section>

      <section className="board-feature" id="board-games">
        <div className="board-feature-copy">
          <span className="eyebrow">{isPersian ? "بازی‌های کلاسیک تخته‌ای" : "CLASSIC BOARD GAMES"}</span>
          <h2>{isPersian ? "کلاسیک‌ها، با امضای تو." : "Classics, your way."}</h2>
          <p>{t.boardDescription}</p>
          <a className="button button-secondary" href="#/packs/board-games">{t.browsePack}<ArrowUpRight size={16} /></a>
        </div>
        <div className="board-feature-cards">
          {boards.map((game, index) => <a className={`board-mini board-mini-${index + 1}`} href={`#/games/${game.id}`} key={game.id}>
            <span className="board-mini-number">0{index + 1}</span><GameGlyph name={game.id} size={30} /><strong>{game.title[settings.locale]}</strong><ArrowUpRight size={15} />
          </a>)}
        </div>
      </section>
    </>
  );
}

export function LibraryPage() {
  const { settings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  const [query, setQuery] = useState("");
  const [packFilter, setPackFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const filtered = useMemo(() => {
    const matches = GAME_CATALOG.filter((game) => {
      const pack = GAME_PACK_CATALOG.find((candidate) => candidate.id === game.pack);
      const searchable = [
        game.title.en, game.title.fa,
        game.description.en, game.description.fa,
        game.id, ...(game.tags ?? []),
        pack?.title.en, pack?.title.fa,
      ].filter(Boolean).join(" ").toLocaleLowerCase();
      return (packFilter === "all" || game.pack === packFilter) &&
        (!favoritesOnly || settings.favoriteGameIds.includes(game.id)) &&
        searchable.includes(query.trim().toLocaleLowerCase());
    });
    if (sortBy === "name") matches.sort((a, b) => a.title[settings.locale].localeCompare(b.title[settings.locale], settings.locale));
    if (sortBy === "duration") matches.sort((a, b) => (a.estimatedMinutes ?? Number.POSITIVE_INFINITY) - (b.estimatedMinutes ?? Number.POSITIVE_INFINITY) || a.title.en.localeCompare(b.title.en));
    return matches;
  }, [packFilter, query, favoritesOnly, settings.favoriteGameIds, settings.locale, sortBy]);
  const clearFilters = () => {
    setQuery("");
    setPackFilter("all");
    setSortBy("recommended");
    setFavoritesOnly(false);
  };
  return (
    <div className="page-stack">
      <section className="page-intro"><span className="eyebrow">{settings.locale === "fa" ? "مجموعه بازی‌ها" : "THE COLLECTION"}</span><h1>{t.allGames}<span>.</span></h1><p>{settings.locale === "fa" ? "تمام بازی‌ها، در یک کتابخانه قابل جست‌وجو." : "Every game and pack, together in one searchable library."}</p></section>
      <section className="library-toolbar" aria-label={t.searchLabel}>
        <label className="search-field"><Search size={18} aria-hidden="true" /><span className="sr-only">{t.searchLabel}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchPlaceholder} />{query && <button type="button" className="clear-search" onClick={() => setQuery("")} aria-label={t.clearSearch}>×</button>}</label>
        <label className="filter-field"><span className="sr-only">{t.allPacks}</span><select aria-label={t.allPacks} value={packFilter} onChange={(event) => setPackFilter(event.target.value)}><option value="all">{t.allPacks}</option>{GAME_PACK_CATALOG.map((pack) => <option value={pack.id} key={pack.id}>{pack.title[settings.locale]}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></label>
        <label className="filter-field"><span className="sr-only">{t.sortBy}</span><select aria-label={t.sortBy} value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="recommended">{t.sortRecommended}</option><option value="name">{t.sortName}</option><option value="duration">{t.sortDuration}</option></select><ChevronDown size={16} aria-hidden="true" /></label>
        <button type="button" className={`favorite-filter ${favoritesOnly ? "is-active" : ""}`} aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly((value) => !value)}><Heart size={15} fill={favoritesOnly ? "currentColor" : "none"} aria-hidden="true" />{t.favoritesOnly}</button>
        <span className="result-count">{filtered.length} {t.gamesCount}</span>
      </section>
      {filtered.length ? <div className="game-grid">{filtered.map((game) => <GameCard key={game.id} game={game} />)}</div> : <div className="empty-state"><Search size={27} /><strong>{favoritesOnly && settings.favoriteGameIds.length === 0 ? t.favoriteEmpty : t.noResults}</strong>{(query || packFilter !== "all" || favoritesOnly) && <Button variant="secondary" onClick={clearFilters}>{t.clearFilters}</Button>}</div>}
    </div>
  );
}

export function PackPage({ packId }: { readonly packId: string }) {
  const { settings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  const pack = getPack(packId);
  if (!pack) return <NotFoundPage />;
  const games = getGamesByPack(pack.id);
  return <div className="page-stack"><a className="back-link" href="#/games"><ArrowLeft size={16} />{t.backToLibrary}</a>
    <section className={`pack-hero pack-hero--${pack.accent}`}><span className="pack-hero-symbol">{pack.symbol}</span><span className="eyebrow">{t.packLabel} · {pack.id.toUpperCase()}</span><h1>{pack.title[settings.locale]}</h1><p>{pack.description[settings.locale]}</p><span className="pack-hero-count">{games.length.toString().padStart(2, "0")} {t.gamesCount}</span></section>
    <div className="game-grid">{games.map((game) => <GameCard key={game.id} game={game} />)}</div>
  </div>;
}

export function GameDetailPage({ gameId }: { readonly gameId: string }) {
  const { settings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  const game = getGame(gameId);
  if (!game) return <NotFoundPage />;
  const pack = getPack(game.pack);
  return <div className="page-stack"><a className="back-link" href={`#/packs/${game.pack}`}><ArrowLeft size={16} />{t.backToLibrary}</a>
    <section className={`game-detail-hero game-art--${game.pack}`}><div className="game-detail-art"><GameGlyph name={game.id} size={55} /></div><div className="game-detail-copy"><span className="eyebrow">{pack?.title[settings.locale]}</span><h1>{game.title[settings.locale]}</h1><p>{game.description[settings.locale]}</p><div className="detail-stats"><span className="stat-chip"><Users size={14} />2 {t.players}</span><span className="stat-chip"><Timer size={14} />~{game.estimatedMinutes} {t.minuteShort} · {t.duration}</span><span className="status-pill">{game.status === "playable" ? t.playable : t.inDevelopment}</span></div></div></section>
    <section className="detail-content"><div><span className="eyebrow">{t.aboutGame}</span><h2>{game.title[settings.locale]}</h2><p>{game.description[settings.locale]}</p>{game.status === "playable" ? null : <p>{t.launchUnavailable}</p>}</div><aside className="launch-card"><span className="launch-icon"><GameGlyph name={game.id} size={26} /></span><strong>{game.title[settings.locale]}</strong><span>{t.localPlay}</span>{game.status === "playable" ? <a className="button button-primary" href={`#/play/${game.id}`}>{t.playNow}<ArrowUpRight size={16} /></a> : <Button disabled className="button-disabled">{t.inDevelopment}</Button>}</aside></section>
  </div>;
}

export function SettingsPage() {
  const { settings, updateSettings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  const themes: { value: ThemePreference; label: string }[] = [{ value: "system", label: t.themeSystem }, { value: "dark", label: t.themeDark }, { value: "light", label: t.themeLight }];
  const motions: { value: MotionPreference; label: string }[] = [{ value: "system", label: t.motionSystem }, { value: "reduced", label: t.motionReduced }, { value: "full", label: t.motionFull }];
  const languages: { value: AppLocale; label: string }[] = [{ value: "en", label: "English" }, { value: "fa", label: "فارسی" }];
  return <div className="page-stack settings-page"><section className="page-intro"><span className="eyebrow">{t.navSettings}</span><h1>{t.settingsTitle}</h1><p>{t.settingsDescription}</p></section>
    <div className="settings-layout"><section className="settings-card"><div className="settings-card-heading"><span className="settings-icon"><Settings2 size={20} /></span><div><h2>{t.appearance}</h2><p>{t.theme}</p></div></div>
      <div className="option-grid">{themes.map((option) => <button type="button" className={`option-card ${settings.theme === option.value ? "is-selected" : ""}`} aria-pressed={settings.theme === option.value} onClick={() => updateSettings({ theme: option.value })} key={option.value}><span className="option-symbol">{option.value === "system" ? <Globe2 /> : option.value === "dark" ? "◐" : "☼"}</span><strong>{option.label}</strong>{settings.theme === option.value && <Check size={16} />}</button>)}</div>
      <div className="settings-divider" /><div className="setting-row"><div><strong>{t.sound}</strong><p>{t.soundDescription}</p></div><button type="button" role="switch" aria-checked={settings.soundEnabled} className={`switch ${settings.soundEnabled ? "is-on" : ""}`} onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}><span />{settings.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}</button></div>
      <div className="settings-divider" /><div className="setting-row"><div><strong>{t.motion}</strong><p>{t.motionSystem}</p></div><select className="settings-select" value={settings.motion} onChange={(event) => updateSettings({ motion: event.target.value as MotionPreference })}>{motions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></div>
    </section><section className="settings-card"><div className="settings-card-heading"><span className="settings-icon"><Globe2 size={20} /></span><div><h2>{t.languageTitle}</h2><p>{t.languageDescription}</p></div></div><div className="language-options">{languages.map((option) => <button type="button" className={`language-option ${settings.locale === option.value ? "is-selected" : ""}`} aria-pressed={settings.locale === option.value} key={option.value} onClick={() => updateSettings({ locale: option.value })}><span className="language-flag">{option.value === "fa" ? "فا" : "EN"}</span><strong>{option.label}</strong>{settings.locale === option.value && <Check size={17} />}</button>)}</div></section></div>
  </div>;
}

export function NotFoundPage() {
  const { settings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  return <section className="not-found"><span className="not-found-mark">404</span><h1>{t.notFoundTitle}</h1><p>{t.notFoundDescription}</p><a className="button button-primary" href="#/">{t.goHome}<ArrowRight size={16} /></a></section>;
}

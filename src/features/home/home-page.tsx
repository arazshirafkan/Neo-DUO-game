import type { MouseEvent } from "react";
import { ArrowDownRight, ArrowUpRight, Globe2, Moon, Sparkles, Sun, Swords } from "lucide-react";
import { Link } from "react-router";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { translate, type MessageKey } from "../../platform/localization/messages";
import { Button, Card, IconButton, SectionHeading } from "../../shared/ui";

const packKeys: readonly MessageKey[] = ["packReflex", "packStrategy", "packParty", "packCoop", "packChaos", "packCouples"];
const boardKeys: readonly MessageKey[] = ["boardBackgammon", "boardLudo", "boardChess"];
const packSymbols = ["↯", "⌘", "✳", "◉", "✦", "♡"];
const packColors = ["lime", "violet", "pink", "blue", "orange", "rose"];

export function HomePage() {
  const { settings, updateSettings, storageAvailable } = useAppSettings();
  const t = (key: MessageKey) => translate(settings.locale, key);
  const isPersian = settings.locale === "fa";
  const isDark = settings.theme === "dark" ||
    (settings.theme === "system" && document.documentElement.dataset["theme"] !== "light");
  const scrollTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: settings.motion === "reduced" ? "auto" : "smooth" });
  };

  return (
    <main className={isPersian ? "app app--rtl" : "app"} dir={isPersian ? "rtl" : "ltr"}>
      <header className="topbar">
        <Link className="brand" to="/" aria-label={t("brand") + " home"}>
          <span className="brand-mark">A<span>+</span></span><span>ARAZ <strong>DUO</strong></span>
        </Link>
        <nav className="top-nav" aria-label={isPersian ? "ناوبری اصلی" : "Main navigation"}>
          <a href="#packs" onClick={(event) => scrollTo(event, "packs")}>{t("navGames")}</a>
          <a href="#board-games" onClick={(event) => scrollTo(event, "board-games")}>{t("navBoardGames")}</a>
        </nav>
        <div className="header-actions">
          <IconButton
            label={isDark ? t("themeToLight") : t("themeToDark")}
            icon={isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            onClick={() => updateSettings({ theme: isDark ? "light" : "dark" })}
          />
          <Button variant="ghost" size="md" className="language-toggle" onClick={() => updateSettings({ locale: isPersian ? "en" : "fa" })}>
            <Globe2 size={16} aria-hidden="true" />{t("languageToggle")}
          </Button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" />{t("heroEyebrow")}</div>
          <h1>{t("heroTitleTop")}<br /><span>{t("heroTitleAccent")}</span><br />{t("heroTitleBottom")}</h1>
          <p className="hero-intro">{t("heroIntro")}</p>
          <a className="primary-link" href="#packs" onClick={(event) => scrollTo(event, "packs")}>{t("explore")}<ArrowDownRight size={18} aria-hidden="true" /></a>
          <div className="hero-note"><span className="player-pips"><i>1</i><i>2</i></span>{t("madeFor")}</div>
        </div>
        <div className="hero-visual" role="img" aria-label={isPersian ? "تصویر گرافیکی دو بازیکن" : "Abstract two-player artwork"}>
          <div className="visual-orbit visual-orbit--one" /><div className="visual-orbit visual-orbit--two" />
          <div className="player-tile player-tile--one"><span>✳</span><small>{t("playerLabel")}</small><strong>01</strong></div>
          <div className="player-tile player-tile--two"><span>✦</span><small>{t("playerLabel")}</small><strong>02</strong></div>
          <div className="versus">VS</div><span className="visual-spark visual-spark--one">✦</span><span className="visual-spark visual-spark--two">✳</span>
        </div>
      </section>

      <section className="content-section" id="packs">
        <SectionHeading eyebrow={t("packSectionEyebrow")} title={t("packSectionTitle")} description={t("packSectionDescription")} />
        <div className="pack-grid">
          {packKeys.map((key, index) => (
            <Card className="pack-card" key={key}>
              <span className={`pack-symbol pack-symbol--${packColors[index]}`}>{packSymbols[index]}</span>
              <div className="pack-card__body">
                <span className="pack-number">0{index + 1} / PACK</span><h3>{t(key)}</h3>
                {index === 0
                  ? <Link className="pack-play-link" to="/play/reaction-duel">{t("playReactionDuel")}<ArrowUpRight size={14} aria-hidden="true" /></Link>
                  : <span className="pack-coming-soon">{t("comingSoon")}</span>}
              </div>
              {index !== 0 ? <ArrowUpRight className="pack-arrow" size={18} aria-hidden="true" /> : null}
            </Card>
          ))}
        </div>
      </section>

      <section className="board-section" id="board-games">
        <div className="board-heading">
          <div className="eyebrow">{t("boardSectionEyebrow")}</div><h2>{t("boardSectionTitle")}<span>.</span></h2>
          <Swords size={28} aria-hidden="true" />
        </div>
        <div className="board-grid">
          {boardKeys.map((key, index) => (
            <Card className="board-card" key={key}><span>0{index + 1}</span><strong>{t(key)}</strong><Sparkles size={16} aria-hidden="true" /></Card>
          ))}
        </div>
      </section>

      <section className="preview-banner">
        <span className="preview-icon"><Sparkles size={22} aria-hidden="true" /></span>
        <div><div className="eyebrow">{t("previewEyebrow")}</div><p>{t("previewBody")}</p></div>
      </section>

      <footer className="footer">
        <Link className="brand" to="/"><span className="brand-mark">A<span>+</span></span><span>ARAZ <strong>DUO</strong></span></Link>
        <small>{t("footer")}</small><small>© {new Date().getFullYear()} ARAZ DUO</small>
      </footer>
      <p className="sr-only" aria-live="polite">{storageAvailable ? "" : t("storageUnavailable")}</p>
    </main>
  );
}

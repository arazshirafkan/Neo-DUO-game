import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Globe2, Sparkles, Swords } from "lucide-react";

type Locale = "en" | "fa";
type Messages = {
  eyebrow: string; titleTop: string; titleAccent: string; titleBottom: string;
  intro: string; explore: string; madeFor: string; footer: string; language: string;
  preview: string; previewBody: string; packs: string[]; boards: string[]; boardLabel: string;
};
const copy: Record<Locale, Messages> = {
  en: {
    eyebrow:"THE TWO-PLAYER ARCADE",titleTop:"Good times.",titleAccent:"Two players.",titleBottom:"One screen.",
    intro:"A growing collection of clever duels, shared adventures, and unforgettable rematches.",
    explore:"Explore the collection",madeFor:"MADE FOR TWO",footer:"BUILT FOR THE REMATCH.",language:"فارسی",
    preview:"THE ARCADE IS TAKING SHAPE",previewBody:"The foundation is in place. The games are being built with care, one complete experience at a time.",
    packs:["Reflex & Speed","Strategy & Mind","Party","Co-op","Chaos & Fun","Couples"],
    boards:["Backgammon","Ludo","Chess"],boardLabel:"CLASSIC BOARD GAMES"
  },
  fa: {
    eyebrow:"آرکید دونفره",titleTop:"لحظه‌های خوب.",titleAccent:"دو بازیکن.",titleBottom:"یک صفحه.",
    intro:"مجموعه‌ای رو به رشد از رقابت‌های هوشمندانه، ماجراجویی‌های مشترک و مسابقه‌های دوباره.",
    explore:"دیدن مجموعه بازی‌ها",madeFor:"ساخته‌شده برای دو نفر",footer:"برای یک دور دیگر.",language:"English",
    preview:"آرکید در حال شکل‌گیری است",previewBody:"زیرساخت اولیه آماده شده است. بازی‌ها با دقت و به‌صورت تجربه‌های کامل ساخته می‌شوند.",
    packs:["سرعت و واکنش","استراتژی و ذهن","مهمانی","همکاری","آشوب و سرگرمی","زوج‌ها"],
    boards:["تخته‌نرد","منچ","شطرنج"],boardLabel:"بازی‌های کلاسیک تخته‌ای"
  }
};
const packSymbols=["↯","⌘","✳","◉","✦","♡"];
const packColors=["lime","violet","pink","blue","orange","rose"];

export function App() {
  const [locale,setLocale]=useState<Locale>("en");
  const t=copy[locale];
  const isPersian=locale==="fa";
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isPersian ? "rtl" : "ltr";
  }, [isPersian, locale]);
  return (
    <main className={isPersian?"app app--rtl":"app"} dir={isPersian?"rtl":"ltr"}>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="ARAZ DUO home">
          <span className="brand-mark">A<span>+</span></span><span>ARAZ <strong>DUO</strong></span>
        </a>
        <nav className="top-nav" aria-label={isPersian?"ناوبری اصلی":"Main navigation"}>
          <a href="#packs">{isPersian?"بازی‌ها":"The games"}</a><a href="#board-games">{isPersian?"تخته‌ای":"Board games"}</a>
        </nav>
        <button className="language-toggle" type="button" onClick={()=>setLocale(isPersian?"en":"fa")}>
          <Globe2 size={16} aria-hidden="true"/>{t.language}
        </button>
      </header>
      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot"/>{t.eyebrow}</div>
          <h1>{t.titleTop}<br/><span>{t.titleAccent}</span><br/>{t.titleBottom}</h1>
          <p className="hero-intro">{t.intro}</p>
          <a className="primary-link" href="#packs">{t.explore}<ArrowDownRight size={18} aria-hidden="true"/></a>
          <div className="hero-note"><span className="player-pips"><i>1</i><i>2</i></span>{t.madeFor}</div>
        </div>
        <div className="hero-visual" aria-label={isPersian?"تصویر گرافیکی دو بازیکن":"Abstract two-player artwork"}>
          <div className="visual-orbit visual-orbit--one"/><div className="visual-orbit visual-orbit--two"/>
          <div className="player-tile player-tile--one"><span>✳</span><small>PLAYER</small><strong>01</strong></div>
          <div className="player-tile player-tile--two"><span>✦</span><small>PLAYER</small><strong>02</strong></div>
          <div className="versus">VS</div><span className="visual-spark visual-spark--one">✦</span><span className="visual-spark visual-spark--two">✳</span>
        </div>
      </section>
      <section className="content-section" id="packs">
        <div className="section-heading">
          <div><div className="eyebrow">{isPersian?"شش روش برای بازی":"SIX WAYS TO PLAY"}</div><h2>{isPersian?"سبک بازی‌ات را انتخاب کن":"Find your playstyle"}<span>.</span></h2></div>
          <p>{isPersian?"یک صفحه، دو بازیکن، کلی احتمال.":"One screen. Two players. Endless possibilities."}</p>
        </div>
        <div className="pack-grid">
          {t.packs.map((pack,index)=><article className="pack-card" key={pack}>
            <span className={`pack-symbol pack-symbol--${packColors[index]}`}>{packSymbols[index]}</span>
            <div><span className="pack-number">0{index+1} / PACK</span><h3>{pack}</h3></div>
            <ArrowUpRight className="pack-arrow" size={18} aria-hidden="true"/>
          </article>)}
        </div>
      </section>
      <section className="board-section" id="board-games">
        <div className="board-heading">
          <div><div className="eyebrow">{t.boardLabel}</div><h2>{isPersian?"کلاسیک‌ها، با امضای تو":"Classics, your way"}<span>.</span></h2></div>
          <Swords size={28} aria-hidden="true"/>
        </div>
        <div className="board-grid">
          {t.boards.map((board,index)=><div className="board-card" key={board}><span>0{index+1}</span><strong>{board}</strong><Sparkles size={16} aria-hidden="true"/></div>)}
        </div>
      </section>
      <section className="preview-banner">
        <span className="preview-icon"><Sparkles size={22} aria-hidden="true"/></span>
        <div><div className="eyebrow">{t.preview}</div><p>{t.previewBody}</p></div>
      </section>
      <footer className="footer">
        <a className="brand" href="#home"><span className="brand-mark">A<span>+</span></span><span>ARAZ <strong>DUO</strong></span></a>
        <small>{t.footer}</small><small>© {new Date().getFullYear()} ARAZ DUO</small>
      </footer>
    </main>
  );
}
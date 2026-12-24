import { useState } from "react";
import { ArrowLeft, RefreshCw, SkipForward, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { selectNextCard, type SocialContentCard } from "./shared/content";
import { SOCIAL_GAME_CONTENT } from "./social-game-content";
import "./social-game.css";

type Player = "player-1" | "player-2";
type Mode = "truth" | "dare";
type Phase = "ready" | "choosing" | "prompt" | "finished";

export function TruthOrDarePage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const cards = SOCIAL_GAME_CONTENT["truth-or-dare"];
  const [names, setNames] = useState({ "player-1": fa ? "بازیکن اول" : "Player 1", "player-2": fa ? "بازیکن دوم" : "Player 2" });
  const [phase, setPhase] = useState<Phase>("ready");
  const [active, setActive] = useState<Player>("player-1");
  const [round, setRound] = useState(1);
  const [card, setCard] = useState<SocialContentCard | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [completed, setCompleted] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const [intensityFilter, setIntensityFilter] = useState<"all" | "light" | "medium" | "deep">("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "lighthearted" | "growth">("all");
  const [skipBehavior, setSkipBehavior] = useState<"count" | "quiet">("count");
  const availableCards = cards.filter((item) => (intensityFilter === "all" || item.intensity === intensityFilter) && (categoryFilter === "all" || item.category === categoryFilter));
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    intro: fa ? "بازیکن فعال حقیقت یا جرئت را انتخاب می‌کند. انجام هر چالش اختیاری است؛ رد کردن یا پایان دادن همیشه مجاز است." : "The active player chooses Truth or Dare. Every prompt is optional, and skipping or ending is always allowed.",
    start: fa ? "شروع بازی" : "Start game",
    truth: fa ? "حقیقت" : "Truth",
    dare: fa ? "جرئت" : "Dare",
    choose: fa ? "حقیقت یا جرئت؟" : "Truth or Dare?",
    round: fa ? "دور" : "Round",
    turn: fa ? "نوبت" : "Turn",
    complete: fa ? "انجام شد" : "Completed",
    skip: fa ? "رد کردن" : "Skip",
    stop: fa ? "پایان بازی" : "End game",
    next: fa ? "نوبت بعدی" : "Next turn",
    finished: fa ? "نتیجه بازی" : "Game results",
    rematch: fa ? "بازی دوباره" : "Play again",
    safety: fa ? "هیچ‌کس مجبور به پاسخ‌گویی یا انجام چالش نیست." : "No one is required to answer or complete a challenge.",
    intensity: fa ? "سطح محتوا" : "Content intensity", all: fa ? "همه" : "All", light: fa ? "سبک" : "Light", medium: fa ? "متوسط" : "Medium", deep: fa ? "عمیق" : "Deep",
    category: fa ? "دسته محتوا" : "Content category", skipBehavior: fa ? "رفتار رد کردن" : "Skip behavior", countSkips: fa ? "ثبت تعداد ردها" : "Count skipped prompts", quietSkip: fa ? "رد کردن بدون ثبت" : "Skip without tracking", lighthearted: fa ? "سرگرم‌کننده" : "Lighthearted", growth: fa ? "رشد و ارتباط" : "Growth & connection", noPrompts: fa ? "برای این فیلترها محتوایی نیست." : "No prompts match these filters.",
  };
  const begin = () => {
    setActive("player-1");
    setRound(1);
    setCard(null);
    setMode(null);
    setUsedIds([]);
    setCompleted(0);
    setSkipped(0);
    setPhase("choosing");
  };
  const choose = (nextMode: Mode) => {
    const deck = availableCards.filter((item) => item.id.startsWith(`tod-${nextMode}-`));
    const selection = selectNextCard(deck, usedIds);
    if (!selection) {
      setPhase("finished");
      return;
    }
    setMode(nextMode);
    setCard(selection.card);
    setUsedIds(selection.usedIds);
    setPhase("prompt");
  };
  const finishTurn = (didComplete: boolean) => {
    if (didComplete) setCompleted((value) => value + 1);
    else if (skipBehavior === "count") setSkipped((value) => value + 1);
    if (round >= 8) {
      setPhase("finished");
      setCard(null);
      return;
    }
    setRound((value) => value + 1);
    setActive((value) => value === "player-1" ? "player-2" : "player-1");
    setMode(null);
    setCard(null);
    setPhase("choosing");
  };
  const reset = () => {
    setPhase("ready");
    setCard(null);
    setUsedIds([]);
    setCompleted(0);
    setSkipped(0);
  };

  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی مهمانی · دونفره" : "PARTY GAME · TWO PLAYERS"}</span><h1 id="social-game-title">{fa ? "حقیقت یا جرئت" : "Truth or Dare"}</h1><p>{copy.intro}</p></header>
    {phase === "ready" && <div className="social-game-panel">
      <div className="social-player-fields">
        <label>{fa ? "بازیکن اول" : "Player 1"}<input maxLength={24} value={names["player-1"]} onChange={(e)=>setNames(v=>({...v,"player-1":e.target.value}))}/></label>
        <label>{fa ? "بازیکن دوم" : "Player 2"}<input maxLength={24} value={names["player-2"]} onChange={(e)=>setNames(v=>({...v,"player-2":e.target.value}))}/></label>
      </div>
      <p>{copy.safety}</p><fieldset className="social-game-actions"><legend>{copy.intensity}</legend>{(["all","light","medium","deep"] as const).map((value)=><button key={value} type="button" className={intensityFilter===value?"button button-primary":"button button-secondary"} onClick={()=>setIntensityFilter(value)}>{copy[value]}</button>)}</fieldset><fieldset className="social-game-actions"><legend>{copy.category}</legend>{(["all","lighthearted","growth"] as const).map((value)=><button key={value} type="button" className={categoryFilter===value?"button button-primary":"button button-secondary"} onClick={()=>setCategoryFilter(value)}>{copy[value]}</button>)}</fieldset><fieldset className="social-game-actions"><legend>{copy.skipBehavior}</legend><button type="button" className={skipBehavior==="count"?"button button-primary":"button button-secondary"} onClick={()=>setSkipBehavior("count")}>{copy.countSkips}</button><button type="button" className={skipBehavior==="quiet"?"button button-primary":"button button-secondary"} onClick={()=>setSkipBehavior("quiet")}>{copy.quietSkip}</button></fieldset>{availableCards.length===0 && <p role="status">{copy.noPrompts}</p>}<button className="button button-primary" type="button" disabled={availableCards.length===0} onClick={begin}>{copy.start}</button>
    </div>}
    {phase === "choosing" && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {round} / 8</span><span>{copy.turn}: {names[active]}</span></div>
      <h2>{copy.choose}</h2><div className="social-game-actions">
        <button className="button button-primary" type="button" onClick={()=>choose("truth")}>{copy.truth}</button>
        <button className="button button-secondary" type="button" onClick={()=>choose("dare")}>{copy.dare}</button>
        <button className="button button-ghost" type="button" onClick={()=>setPhase("finished")}><X size={16}/>{copy.stop}</button>
      </div>
    </div>}
    {phase === "prompt" && card && mode && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {round} / 8</span><span>{names[active]}</span></div>
      <span className="eyebrow">{mode === "truth" ? copy.truth : copy.dare} · {copy[card.intensity]}</span><h2>{card.prompt[settings.locale]}</h2><p>{copy.safety}</p>
      <div className="social-game-actions">
        <button className="button button-primary" type="button" onClick={()=>finishTurn(true)}>{copy.complete}</button>
        <button className="button button-secondary" type="button" onClick={()=>finishTurn(false)}><SkipForward size={16}/>{copy.skip}</button>
        <button className="button button-ghost" type="button" onClick={()=>setPhase("finished")}><X size={16}/>{copy.stop}</button>
      </div>
    </div>}
    {phase === "finished" && <div className="social-game-panel social-game-results"><span className="eyebrow">{copy.finished}</span><div className="social-final-score"><strong>{copy.complete}: {completed}</strong><strong>{copy.skip}: {skipped}</strong></div><button className="button button-primary" type="button" onClick={reset}><RefreshCw size={16}/>{copy.rematch}</button></div>}
  </section>;
}

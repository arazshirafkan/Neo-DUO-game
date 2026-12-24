import { useReducer, useState } from "react";
import { ArrowLeft, SkipForward, X, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { createSocialSession, reduceSocialSession } from "./shared/session";
import { SOCIAL_GAME_CONTENT } from "./social-game-content";
import type { SocialGameId } from "./shared/content";
import "./social-game.css";

interface Props { gameId: SocialGameId }
type ChoiceCategory = "all" | "travel" | "lifestyle" | "time" | "learning" | "food" | "entertainment" | "habits" | "daily" | "hobbies" | "future";
export function SocialGamePage({ gameId }: Props) {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame(gameId);
  const cards = SOCIAL_GAME_CONTENT[gameId];
  const [session, dispatch] = useReducer(reduceSocialSession, gameId, (id) => createSocialSession(id, 4));
  const [answer, setAnswer] = useState("");
  const [handoff, setHandoff] = useState(false);
  const [truthDareMode, setTruthDareMode] = useState<"mixed" | "truth" | "dare">("mixed");
  const [deepFilter, setDeepFilter] = useState<"all" | "light" | "medium" | "deep">("all");
  const [deepCategory, setDeepCategory] = useState<"all" | "growth" | "support" | "future" | "daily">("all");
  const [choiceCategory, setChoiceCategory] = useState<ChoiceCategory>("all");
  const [choiceIntensity, setChoiceIntensity] = useState<"all" | "light" | "medium" | "deep">("all");
  const [choiceStats, setChoiceStats] = useState({ matches: 0, differences: 0 });
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [names, setNames] = useState({ "player-1": fa ? "بازیکن اول" : "Player 1", "player-2": fa ? "بازیکن دوم" : "Player 2" });
  const copy = {
    start: fa ? "شروع بازی" : "Start game", round: fa ? "دور" : "Round",
    turn: fa ? "نوبت" : "Turn", submit: fa ? "ثبت پاسخ خصوصی" : "Submit private answer",
    placeholder: fa ? "پاسخ خود را بنویسید…" : "Write your answer…",
    pass: fa ? "دستگاه را به نفر بعد بدهید" : "Pass the device to the next player",
    passBody: fa ? "پاسخ قبلی پنهان است. نفر بعدی می‌تواند پاسخ خودش را ثبت کند." : "The previous answer is hidden. The next player can now submit.",
    continue: fa ? "ادامه" : "Continue", reveal: fa ? "پاسخ‌ها" : "Answers revealed",
    next: fa ? "دور بعد" : "Next round", skip: fa ? "رد کردن" : "Skip",
    stop: fa ? "پایان بازی" : "End game", done: fa ? "بازی تمام شد" : "Game complete",
    again: fa ? "شروع دوباره" : "Play again", back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    player1: fa ? "بازیکن اول" : "Player 1", player2: fa ? "بازیکن دوم" : "Player 2",
    safety: fa ? "هر دو نفر می‌توانند هر پرسشی را رد کنند یا بازی را متوقف کنند. پاسخ‌ها فقط روی همین دستگاه نمایش داده می‌شوند." : "Either player can skip any prompt or stop. Answers are handled only on this device.",
    deckMode: fa ? "نوع کارت" : "Prompt type", truth: fa ? "حقیقت" : "Truth", dare: fa ? "جرئت" : "Dare", mixed: fa ? "ترکیبی" : "Mixed",
    matched: fa ? "هر دو یک گزینه را انتخاب کردید." : "You both chose the same option.", different: fa ? "انتخاب‌ها متفاوت بود؛ هر دو پاسخ معتبرند." : "You chose differently. Both answers are valid.",
    intensity: fa ? "عمق پرسش" : "Question depth", all: fa ? "همه" : "All", light: fa ? "سبک" : "Light", medium: fa ? "متوسط" : "Medium", deep: fa ? "عمیق" : "Deep",
    noPrompts: fa ? "برای این ترکیب فیلتر، کارتی وجود ندارد. فیلترها را تغییر دهید." : "No prompts match this filter combination. Change a filter to continue.",
    category: fa ? "دسته‌بندی" : "Category",
    discussionButton: fa ? "پرسش برای گفت‌وگو" : "Open discussion prompt",
    discussion: fa ? "چه چیزی باعث شد این گزینه را انتخاب کنید؟ آیا انتخاب طرف مقابل غافلگیرتان کرد؟" : "What made you choose that option? Did your partner’s choice surprise you?",
    summary: fa ? "خلاصه انتخاب‌ها" : "Choice summary", matches: fa ? "انتخاب یکسان" : "Same choices", differences: fa ? "انتخاب متفاوت" : "Different choices",
    travel: fa ? "سفر" : "Travel", lifestyle: fa ? "سبک زندگی" : "Lifestyle", time: fa ? "زمان" : "Time", learning: fa ? "یادگیری" : "Learning", food: fa ? "خوراکی" : "Food", entertainment: fa ? "سرگرمی" : "Entertainment", habits: fa ? "عادت‌ها" : "Habits", growth: fa ? "رشد فردی" : "Personal growth", support: fa ? "حمایت" : "Support", daily: fa ? "زندگی روزمره" : "Daily life", hobbies: fa ? "سرگرمی‌ها" : "Hobbies", future: fa ? "برنامه‌های آینده" : "Future plans",
  };
  if (!game || !cards.length) return null;
  const choiceGame = gameId === "would-you-rather" || gameId === "this-or-that";
  const choiceCategories: readonly ChoiceCategory[] = gameId === "would-you-rather" ? ["all","travel","lifestyle","time","learning"] : ["all","food","travel","entertainment","daily","hobbies","future"];
  const sessionCards = gameId === "truth-or-dare" && truthDareMode !== "mixed" ? cards.filter((item) => item.id.startsWith(`tod-${truthDareMode}-`)) : gameId === "deep-questions" ? cards.filter((item) => (deepFilter === "all" || item.intensity === deepFilter) && (deepCategory === "all" || item.category === deepCategory)) : choiceGame ? cards.filter((item) => (choiceCategory === "all" || item.category === choiceCategory) && (choiceIntensity === "all" || item.intensity === choiceIntensity)) : cards;
  const activeName = session.activePlayer === "player-1" ? names["player-1"] : names["player-2"];
  const submit = (value: string) => {
    if (!value.trim()) return;
    const first = session.answers["player-1"] === undefined && session.answers["player-2"] === undefined;
    if (choiceGame && session.answers[session.activePlayer === "player-1" ? "player-2" : "player-1"] !== undefined) {
      const previous = session.answers[session.activePlayer === "player-1" ? "player-2" : "player-1"];
      setChoiceStats((stats) => previous === value ? { ...stats, matches: stats.matches + 1 } : { ...stats, differences: stats.differences + 1 });
    }
    dispatch({ type: "submit", player: session.activePlayer, answer: value });
    setAnswer("");
    if (first) setHandoff(true);
  };
  const reset = () => { dispatch({ type: "reset" }); setAnswer(""); setHandoff(false); setChoiceStats({ matches: 0, differences: 0 }); setShowDiscussion(false); };
  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی اجتماعی · دونفره" : "SOCIAL GAME · TWO PLAYERS"}</span><h1 id="social-game-title">{game.title[settings.locale]}</h1><p>{game.description[settings.locale]}</p></header>
    {session.phase === "ready" && <div className="social-game-panel">
      <h2>{fa ? "آماده‌اید؟" : "Ready to play?"}</h2><p>{copy.safety}</p>
      <div className="social-player-fields">
        <label>{copy.player1}<input maxLength={24} value={names["player-1"]} onChange={e=>setNames(v=>({...v,"player-1":e.target.value}))}/></label>
        <label>{copy.player2}<input maxLength={24} value={names["player-2"]} onChange={e=>setNames(v=>({...v,"player-2":e.target.value}))}/></label>
      </div>
      {gameId === "truth-or-dare" && <fieldset className="social-game-actions"><legend>{copy.deckMode}</legend><button type="button" className={truthDareMode === "mixed" ? "button button-primary" : "button button-secondary"} onClick={()=>setTruthDareMode("mixed")}>{copy.mixed}</button><button type="button" className={truthDareMode === "truth" ? "button button-primary" : "button button-secondary"} onClick={()=>setTruthDareMode("truth")}>{copy.truth}</button><button type="button" className={truthDareMode === "dare" ? "button button-primary" : "button button-secondary"} onClick={()=>setTruthDareMode("dare")}>{copy.dare}</button></fieldset>}
      {gameId === "deep-questions" && <><fieldset className="social-game-actions"><legend>{copy.intensity}</legend><button type="button" className={deepFilter === "all" ? "button button-primary" : "button button-secondary"} onClick={()=>setDeepFilter("all")}>{copy.all}</button><button type="button" className={deepFilter === "light" ? "button button-primary" : "button button-secondary"} onClick={()=>setDeepFilter("light")}>{copy.light}</button><button type="button" className={deepFilter === "medium" ? "button button-primary" : "button button-secondary"} onClick={()=>setDeepFilter("medium")}>{copy.medium}</button><button type="button" className={deepFilter === "deep" ? "button button-primary" : "button button-secondary"} onClick={()=>setDeepFilter("deep")}>{copy.deep}</button></fieldset><fieldset className="social-game-actions"><legend>{copy.category}</legend>{(["all","growth","support","future","daily"] as const).map((value)=><button key={value} type="button" className={deepCategory===value?"button button-primary":"button button-secondary"} onClick={()=>setDeepCategory(value)}>{copy[value]}</button>)}</fieldset></>}
      {choiceGame && <><fieldset className="social-game-actions"><legend>{copy.category}</legend>{choiceCategories.map((value)=><button key={value} type="button" className={choiceCategory===value?"button button-primary":"button button-secondary"} onClick={()=>setChoiceCategory(value)}>{copy[value]}</button>)}</fieldset><fieldset className="social-game-actions"><legend>{copy.intensity}</legend>{(["all","light","medium","deep"] as const).map((value)=><button key={value} type="button" className={choiceIntensity===value?"button button-primary":"button button-secondary"} onClick={()=>setChoiceIntensity(value)}>{copy[value]}</button>)}</fieldset></>}
      {sessionCards.length===0 && <p role="status">{copy.noPrompts}</p>}
      <button className="button button-primary" type="button" disabled={sessionCards.length===0} onClick={()=>dispatch({type:"start",cards:sessionCards,rounds:Math.min(gameId==="deep-questions"?5:4,sessionCards.length)})}>{copy.start}</button>
    </div>}
    {session.phase === "answering" && session.currentCard && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {session.round} / {session.rounds}</span><span>{copy.turn}: {activeName}</span></div>
      {handoff ? <div className="social-handoff" role="status"><h2>{copy.pass}</h2><p>{copy.passBody}</p><button className="button button-primary" type="button" onClick={()=>setHandoff(false)}>{copy.continue}</button></div> : <>
        <span className="eyebrow">{session.currentCard.intensity === "deep" ? (fa ? "عمیق" : "DEEP") : session.currentCard.intensity === "medium" ? (fa ? "متوسط" : "MEDIUM") : (fa ? "سبک" : "LIGHT")}</span>
        <h2>{session.currentCard.prompt[settings.locale]}</h2>
        {session.currentCard.choices?.length ? <div className="social-game-actions">{session.currentCard.choices.map(option=><button key={option.id} className={answer===option.id?"button button-primary":"button button-secondary"} type="button" onClick={()=>setAnswer(option.id)}>{option.label[settings.locale]}</button>)}</div> : null}
        <label className="social-answer-label"><span>{activeName}</span><input autoComplete="off" maxLength={500} value={session.currentCard.choices?.find(c=>c.id===answer)?.label[settings.locale] ?? answer} readOnly={Boolean(session.currentCard.choices?.length)} onChange={e=>setAnswer(e.target.value)} placeholder={copy.placeholder} onKeyDown={e=>{if(e.key==="Enter")submit(answer)}}/></label>
        <div className="social-game-actions">
          <button className="button button-primary" type="button" disabled={!answer.trim() || Boolean(session.currentCard.choices?.length && !session.currentCard.choices.some((item) => item.id === answer))} onClick={()=>submit(session.currentCard?.choices?.find(c=>c.id===answer)?.label[settings.locale] ?? answer)}>{copy.submit}</button>
          <button className="button button-secondary" type="button" onClick={()=>{dispatch({type:"skip",cards:sessionCards});setAnswer("");setHandoff(false)}}><SkipForward size={16}/>{copy.skip}</button>
          <button className="button button-ghost" type="button" onClick={()=>{dispatch({type:"finish"});setAnswer("");setHandoff(false)}}><X size={16}/>{copy.stop}</button>
        </div>
      </>}
    </div>}
    {session.phase === "revealed" && <div className="social-game-panel"><h2>{copy.reveal}</h2>
      <div className="social-answer-reveal"><div><small>{names["player-1"]}</small><strong>{session.answers["player-1"]}</strong></div><div><small>{names["player-2"]}</small><strong>{session.answers["player-2"]}</strong></div></div>
      {(gameId === "would-you-rather" || gameId === "this-or-that") && <p role="status">{session.answers["player-1"] === session.answers["player-2"] ? copy.matched : copy.different}</p>}
      {choiceGame && <div className="social-game-actions"><button className="button button-secondary" type="button" onClick={()=>setShowDiscussion((visible)=>!visible)}>{copy.discussionButton}</button>{showDiscussion && <p role="status">{copy.discussion}</p>}</div>}
      <button className="button button-primary" type="button" onClick={()=>{dispatch({type:"next",cards:sessionCards});setAnswer("");setShowDiscussion(false);}}>{copy.next}</button>
    </div>}
    {session.phase === "finished" && <div className="social-game-panel social-game-results"><span className="eyebrow">{copy.done}</span><h2>{game.title[settings.locale]}</h2><p>{fa ? "ممنون که با هم بازی کردید." : "Thanks for playing together."}</p>{choiceGame && <div className="social-final-score"><strong>{copy.matches}: {choiceStats.matches}</strong><strong>{copy.differences}: {choiceStats.differences}</strong></div>}<button className="button button-primary" type="button" onClick={reset}><RefreshCw size={16}/>{copy.again}</button></div>}
  </section>;
}

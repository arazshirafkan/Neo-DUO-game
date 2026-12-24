import { useReducer, useState } from "react";
import { ArrowLeft, RefreshCw, SkipForward, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { getGame } from "../../catalog/game-catalog";
import { createSocialSession, reduceSocialSession } from "./shared/session";
import { SOCIAL_GAME_CONTENT } from "./social-game-content";
import { normalizeSocialAnswer } from "./shared/normalize-answer";
import "./social-game.css";

type Player = "player-1" | "player-2";
type QuizGameId = "how-well-do-you-know-me" | "couple-quiz";
type QuizCategory = "all" | "preferences" | "travel" | "habits" | "planning" | "shared";
interface Props { gameId?: QuizGameId }

export function HowWellDoYouKnowMePage({ gameId = "how-well-do-you-know-me" }: Props) {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame(gameId);
  const cards = SOCIAL_GAME_CONTENT[gameId];
  const [category, setCategory] = useState<QuizCategory>("all");
  const [scoreMode, setScoreMode] = useState<"score" | "conversation">("score");
  const sessionCards = gameId === "couple-quiz" && category !== "all" ? cards.filter((card) => card.category === category) : cards;
  const [session, dispatch] = useReducer(reduceSocialSession, gameId, (id) => createSocialSession(id, 5));
  const [names, setNames] = useState({ "player-1": fa ? "بازیکن اول" : "Player 1", "player-2": fa ? "بازیکن دوم" : "Player 2" });
  const [answer, setAnswer] = useState("");
  const [handoff, setHandoff] = useState(false);
  const [scores, setScores] = useState<Record<Player, number>>({ "player-1": 0, "player-2": 0 });
  const author: Player = session.round % 2 === 1 ? "player-1" : "player-2";
  const guesser: Player = author === "player-1" ? "player-2" : "player-1";
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    intro: gameId === "couple-quiz" ? (fa ? "از دسته‌های مختلف سؤال انتخاب کنید. یک نفر پاسخ واقعی را خصوصی می‌نویسد و دیگری حدس می‌زند؛ سپس نقش‌ها عوض می‌شوند." : "Choose from themed question categories. One player privately answers, the other predicts, and roles then switch.") : (fa ? "صاحب پاسخ ابتدا جواب واقعی خودش را خصوصی می‌نویسد؛ نفر دوم حدس می‌زند. بعد از آشکارسازی، نقش‌ها عوض می‌شوند." : "The answer owner privately enters their real answer first. The other player predicts it. Roles switch after each reveal."),
    start: gameId === "couple-quiz" ? (fa ? "شروع آزمون" : "Start quiz") : (fa ? "شروع پنج دور" : "Start five rounds"),
    author: fa ? "صاحب پاسخ" : "Answer owner",
    guesser: fa ? "حدس‌زننده" : "Predictor",
    prompt: fa ? "پرسش" : "Question",
    placeholder: fa ? "پاسخ خود را بنویسید…" : "Write your answer…",
    submit: fa ? "ثبت پاسخ خصوصی" : "Submit private answer",
    handoff: fa ? "دستگاه را به نفر بعد بدهید" : "Pass the device to the next player",
    handoffBody: fa ? "پاسخ واقعی پنهان است. نفر بعدی حدس خودش را ثبت کند." : "The real answer stays hidden. The next player can now submit a prediction.",
    continue: fa ? "ادامه" : "Continue",
    reveal: fa ? "مقایسه پاسخ‌ها" : "Answer comparison",
    match: fa ? "حدس درست بود! یک امتیاز." : "Correct prediction! One point.",
    miss: fa ? "این بار حدس متفاوت بود." : "The answers did not match this time.",
    next: fa ? "دور بعد" : "Next round",
    skip: fa ? "رد کردن" : "Skip question",
    stop: fa ? "پایان بازی" : "End game",
    result: fa ? "نتیجه نهایی" : "Final results",
    rematch: fa ? "بازی دوباره" : "Play again",
    category: fa ? "دسته سؤال‌ها" : "Question category", all: fa ? "همه" : "All", preferences: fa ? "سلیقه‌ها" : "Preferences", travel: fa ? "سفر" : "Travel", habits: fa ? "عادت‌ها" : "Habits", planning: fa ? "برنامه‌ریزی آینده" : "Future plans", shared: fa ? "تجربه‌های مشترک" : "Shared experiences",
    scoreMode: fa ? "حالت بازی" : "Game mode", scored: fa ? "امتیازدهی" : "Scored quiz", conversation: fa ? "گفت‌وگوی بدون امتیاز" : "No-score conversation", matchConversation: fa ? "پاسخ‌ها هماهنگ بود؛ درباره دلیل انتخاب‌ها صحبت کنید." : "Your answers matched. Talk about why you chose them.",
  };
  const submit = () => {
    if (!answer.trim() || !session.currentCard) return;
    const first = session.answers["player-1"] === undefined && session.answers["player-2"] === undefined;
    const isSecond = session.answers[session.activePlayer === "player-1" ? "player-2" : "player-1"] !== undefined;
    const firstValue = session.answers[author];
    dispatch({ type: "submit", player: session.activePlayer, answer });
    if (scoreMode === "score" && isSecond && firstValue !== undefined && normalizeSocialAnswer(firstValue) === normalizeSocialAnswer(answer)) {
      setScores((value) => ({ ...value, [guesser]: value[guesser] + 1 }));
    }
    setAnswer("");
    if (first) setHandoff(true);
  };
  const reset = () => {
    dispatch({ type: "reset" });
    setAnswer("");
    setHandoff(false);
    setScores({ "player-1": 0, "player-2": 0 });
  };
  const isMatch = session.phase === "revealed" && normalizeSocialAnswer(session.answers[author] ?? "") === normalizeSocialAnswer(session.answers[guesser] ?? "");

  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی زوج‌ها · دونفره" : "COUPLES GAME · TWO PLAYERS"}</span><h1 id="social-game-title">{game?.title[settings.locale]}</h1><p>{copy.intro}</p></header>
    {session.phase === "ready" && <div className="social-game-panel">
      <div className="social-player-fields">
        <label>{fa ? "بازیکن اول" : "Player 1"}<input maxLength={24} value={names["player-1"]} onChange={(e)=>setNames(v=>({...v,"player-1":e.target.value}))}/></label>
        <label>{fa ? "بازیکن دوم" : "Player 2"}<input maxLength={24} value={names["player-2"]} onChange={(e)=>setNames(v=>({...v,"player-2":e.target.value}))}/></label>
      </div>
      {(gameId === "couple-quiz" || gameId === "how-well-do-you-know-me") && <fieldset className="social-game-actions"><legend>{copy.scoreMode}</legend><button type="button" className={scoreMode==="score"?"button button-primary":"button button-secondary"} onClick={()=>setScoreMode("score")}>{copy.scored}</button><button type="button" className={scoreMode==="conversation"?"button button-primary":"button button-secondary"} onClick={()=>setScoreMode("conversation")}>{copy.conversation}</button></fieldset>}
      {gameId === "couple-quiz" && <fieldset className="social-game-actions"><legend>{copy.category}</legend>{(["all","preferences","travel","habits","planning","shared"] as const).map((value)=><button key={value} type="button" className={category===value?"button button-primary":"button button-secondary"} onClick={()=>setCategory(value)}>{copy[value]}</button>)}</fieldset>}
      <p>{fa ? "پاسخ‌ها فقط در همین دستگاه پردازش می‌شوند و پس از پایان بازی پاک می‌شوند." : "Answers stay on this device and are cleared when the game ends."}</p>
      <button className="button button-primary" type="button" onClick={()=>dispatch({type:"start",cards:sessionCards,rounds:gameId==="couple-quiz"?Math.min(5,sessionCards.length):5})}>{copy.start}</button>
    </div>}
    {session.phase === "answering" && session.currentCard && <div className="social-game-panel">
      <div className="social-game-topline"><span>{fa ? "دور" : "Round"} {session.round} / {session.rounds}</span><span>{names[session.activePlayer]}</span></div>
      {handoff ? <div className="social-handoff" role="status"><h2>{copy.handoff}</h2><p>{copy.handoffBody}</p><button className="button button-primary" type="button" onClick={()=>setHandoff(false)}>{copy.continue}</button></div> : <>
        <span className="eyebrow">{session.activePlayer===author?copy.author:copy.guesser}</span><h2>{session.currentCard.prompt[settings.locale]}</h2>
        <label className="social-answer-label"><span>{names[session.activePlayer]}</span><input autoComplete="off" maxLength={300} value={answer} onChange={(e)=>setAnswer(e.target.value)} placeholder={copy.placeholder} onKeyDown={(e)=>{if(e.key==="Enter")submit();}}/></label>
        <div className="social-game-actions">
          <button className="button button-primary" type="button" disabled={!answer.trim()} onClick={submit}>{copy.submit}</button>
          <button className="button button-secondary" type="button" onClick={()=>{dispatch({type:"skip",cards:sessionCards});setAnswer("");setHandoff(false)}}><SkipForward size={16}/>{copy.skip}</button>
          <button className="button button-ghost" type="button" onClick={()=>{dispatch({type:"finish"});setAnswer("");setHandoff(false)}}><X size={16}/>{copy.stop}</button>
        </div>
      </>}
    </div>}
    {session.phase === "revealed" && <div className="social-game-panel">
      <span className="eyebrow">{copy.reveal}</span><div className="social-answer-reveal"><div><small>{copy.author} · {names[author]}</small><strong>{session.answers[author]}</strong></div><div><small>{copy.guesser} · {names[guesser]}</small><strong>{session.answers[guesser]}</strong></div></div>
      <p role="status">{isMatch?((gameId==="couple-quiz"||gameId==="how-well-do-you-know-me")&&scoreMode==="conversation"?copy.matchConversation:copy.match):copy.miss}</p>{scoreMode==="score" && <div className="social-game-topline"><span>{names["player-1"]}: {scores["player-1"]}</span><span>{names["player-2"]}: {scores["player-2"]}</span></div>}
      <button className="button button-primary" type="button" onClick={()=>dispatch({type:"next",cards:sessionCards})}>{copy.next}</button>
    </div>}
    {session.phase === "finished" && <div className="social-game-panel social-game-results"><span className="eyebrow">{copy.result}</span>{scoreMode==="score" ? <div className="social-final-score"><strong>{names["player-1"]}: {scores["player-1"]}</strong><strong>{names["player-2"]}: {scores["player-2"]}</strong></div> : <p>{copy.conversation}</p>}<button className="button button-primary" type="button" onClick={reset}><RefreshCw size={16}/>{copy.rematch}</button></div>}
  </section>;
}

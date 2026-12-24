import { useEffect, useState } from "react";
import { ArrowLeft, Lightbulb, RefreshCw, SkipForward, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { isCorrectPictureGuess, selectPictureRiddle, type PictureRiddle } from "./guess-the-picture";
import "./social-game.css";

type Player = "player-1" | "player-2";
type Phase = "ready" | "playing" | "revealed" | "finished";

export function GuessThePicturePage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const locale = settings.locale;
  const [names, setNames] = useState({ "player-1": fa ? "بازیکن اول" : "Player 1", "player-2": fa ? "بازیکن دوم" : "Player 2" });
  const [phase, setPhase] = useState<Phase>("ready");
  const [card, setCard] = useState<PictureRiddle | null>(null);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [active, setActive] = useState<Player>("player-1");
  const [round, setRound] = useState(0);
  const [remaining, setRemaining] = useState(30);
  const [hintsShown, setHintsShown] = useState(0);
  const [guess, setGuess] = useState("");
  const [wasCorrect, setWasCorrect] = useState(false);
  const [scores, setScores] = useState<Record<Player, number>>({ "player-1": 0, "player-2": 0 });

  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    intro: fa ? "معمای تصویری را حل کنید. هر بازیکن شش دور فرصت دارد؛ سرنخ بیشتر یعنی امتیاز کمتر." : "Solve the visual riddles. Each player gets three turns; using more hints means fewer points.",
    start: fa ? "شروع بازی" : "Start game",
    round: fa ? "دور" : "Round",
    guesser: fa ? "حدس‌زننده" : "Guesser",
    seconds: fa ? "ثانیه" : "seconds",
    placeholder: fa ? "حدس خود را بنویسید…" : "Enter your guess…",
    submit: fa ? "ثبت حدس" : "Submit guess",
    hint: fa ? "نمایش سرنخ" : "Reveal hint",
    skip: fa ? "رد کردن معما" : "Skip riddle",
    stop: fa ? "پایان بازی" : "End game",
    reveal: fa ? "پاسخ معما" : "Riddle answer",
    correct: fa ? "درست حدس زدی!" : "Correct guess!",
    incorrect: fa ? "این پاسخ درست نبود." : "That was not the answer.",
    timeout: fa ? "زمان تمام شد." : "Time ran out.",
    next: fa ? "معمای بعدی" : "Next riddle",
    finished: fa ? "نتیجه نهایی" : "Final results",
    rematch: fa ? "بازی دوباره" : "Play again",
    noHints: fa ? "همه سرنخ‌ها نمایش داده شده‌اند." : "All hints have been revealed.",
  };
  const points = Math.max(1, 3 - hintsShown);

  const reveal = (correct: boolean) => {
    setWasCorrect(correct);
    if (correct) setScores((value) => ({ ...value, [active]: value[active] + points }));
    setPhase("revealed");
  };
  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setRemaining((value) => {
        if (value <= 1) {
          setPhase("revealed");
          setWasCorrect(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const draw = (nextRound: number, previousIds: readonly string[]) => {
    const selection = selectPictureRiddle(previousIds);
    setCard(selection.card);
    setUsedIds(selection.usedIds);
    setRound(nextRound);
    setActive(nextRound % 2 === 1 ? "player-1" : "player-2");
    setRemaining(30);
    setHintsShown(0);
    setGuess("");
    setWasCorrect(false);
    setPhase("playing");
  };
  const start = () => {
    setScores({ "player-1": 0, "player-2": 0 });
    setUsedIds([]);
    draw(1, []);
  };
  const next = () => {
    if (round >= 6) {
      setPhase("finished");
      setCard(null);
      return;
    }
    draw(round + 1, usedIds);
  };
  const reset = () => {
    setPhase("ready");
    setCard(null);
    setUsedIds([]);
    setRound(0);
    setScores({ "player-1": 0, "player-2": 0 });
    setGuess("");
  };
  const skip = () => reveal(false);

  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی مهمانی · دونفره" : "PARTY GAME · TWO PLAYERS"}</span><h1 id="social-game-title">{fa ? "حدس تصویر" : "Guess the Picture"}</h1><p>{copy.intro}</p></header>
    {phase === "ready" && <div className="social-game-panel">
      <div className="social-player-fields">
        <label>{fa ? "بازیکن اول" : "Player 1"}<input maxLength={24} value={names["player-1"]} onChange={(e)=>setNames(v=>({...v,"player-1":e.target.value}))}/></label>
        <label>{fa ? "بازیکن دوم" : "Player 2"}<input maxLength={24} value={names["player-2"]} onChange={(e)=>setNames(v=>({...v,"player-2":e.target.value}))}/></label>
      </div>
      <p>{fa ? "هر پاسخ درست تا ۳ امتیاز دارد؛ با هر سرنخ، امتیاز کمتر می‌شود." : "A correct answer is worth up to 3 points. Each revealed hint reduces the reward."}</p>
      <button className="button button-primary" type="button" onClick={start}>{copy.start}</button>
    </div>}
    {phase === "playing" && card && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {round} / 6</span><span>{names["player-1"]} {scores["player-1"]} – {scores["player-2"]} {names["player-2"]}</span></div>
      <div className="social-player-badge">{copy.guesser}: <strong>{names[active]}</strong></div>
      <h2 aria-live="off">{remaining} {copy.seconds}</h2>
      <div className="social-picture-riddle" role="img" aria-label={card.alt[locale]} style={{fontSize:"clamp(52px,12vw,92px)",textAlign:"center",padding:"18px"}}>{card.emoji}</div>
      {hintsShown > 0 && <ol>{card.hints[locale].slice(0,hintsShown).map((hint,index)=><li key={index}>{hint}</li>)}</ol>}
      <label className="social-answer-label"><span>{copy.guesser}</span><input autoComplete="off" maxLength={80} value={guess} onChange={(e)=>setGuess(e.target.value)} placeholder={copy.placeholder} onKeyDown={(e)=>{if(e.key==="Enter"&&guess.trim())reveal(isCorrectPictureGuess(card,guess,locale));}}/></label>
      <div className="social-game-actions">
        <button className="button button-primary" type="button" disabled={!guess.trim()} onClick={()=>reveal(isCorrectPictureGuess(card,guess,locale))}>{copy.submit}</button>
        <button className="button button-secondary" type="button" disabled={hintsShown>=card.hints[locale].length} onClick={()=>setHintsShown((value)=>value+1)}><Lightbulb size={16}/>{copy.hint}</button>
        <button className="button button-secondary" type="button" onClick={skip}><SkipForward size={16}/>{copy.skip}</button>
        <button className="button button-ghost" type="button" onClick={()=>setPhase("finished")}><X size={16}/>{copy.stop}</button>
      </div>
    </div>}
    {phase === "revealed" && card && <div className="social-game-panel">
      <span className="eyebrow">{copy.reveal}</span><h2>{card.aliases[locale][0]}</h2>
      <p role="status">{wasCorrect ? copy.correct : remaining === 0 ? copy.timeout : copy.incorrect}</p>
      <div className="social-game-topline"><span>{names["player-1"]}: {scores["player-1"]}</span><span>{names["player-2"]}: {scores["player-2"]}</span></div>
      <button className="button button-primary" type="button" onClick={next}>{copy.next}</button>
    </div>}
    {phase === "finished" && <div className="social-game-panel social-game-results">
      <span className="eyebrow">{copy.finished}</span><div className="social-final-score"><strong>{names["player-1"]}: {scores["player-1"]}</strong><strong>{names["player-2"]}: {scores["player-2"]}</strong></div>
      <button className="button button-primary" type="button" onClick={reset}><RefreshCw size={16}/>{copy.rematch}</button>
    </div>}
  </section>;
}

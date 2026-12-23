import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { getWordBank, getWordBattleWinner, validateWordEntry, type WordBattleCategory, type WordBattleDifficulty } from "./word-battle";
import "./social-game.css";

type Player = "player-1" | "player-2";
const CATEGORIES: readonly WordBattleCategory[] = ["animals", "cities", "food", "objects"];

export function WordBattlePage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const [names, setNames] = useState({ "player-1": fa ? "بازیکن اول" : "Player 1", "player-2": fa ? "بازیکن دوم" : "Player 2" });
  const [category, setCategory] = useState<WordBattleCategory>("animals");
  const [difficulty, setDifficulty] = useState<WordBattleDifficulty>("easy");
  const [turnDuration, setTurnDuration] = useState(15);
  const [active, setActive] = useState<Player>("player-1");
  const [used, setUsed] = useState<string[]>([]);
  const [entry, setEntry] = useState("");
  const [remaining, setRemaining] = useState(15);
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [reason, setReason] = useState<"timeout" | "invalid" | "duplicate" | null>(null);
  const [scores, setScores] = useState<Record<Player, number>>({ "player-1": 0, "player-2": 0 });
  const [round, setRound] = useState(1);
  const words = getWordBank(settings.locale, category, difficulty);
  const other = getWordBattleWinner(active);

  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    intro: fa ? "به‌نوبت یک واژه معتبر از دسته انتخاب‌شده وارد کنید. واژه تکراری یا نامعتبر و تمام‌شدن زمان، دور را به حریف می‌دهد." : "Take turns entering a valid word from the selected category. An invalid or repeated word, or running out of time, awards the round to the other player.",
    category: fa ? "دسته‌بندی" : "Category",
    difficulty: fa ? "سختی واژه‌ها" : "Word difficulty", easy: fa ? "آسان" : "Easy", hard: fa ? "سخت" : "Hard", timer: fa ? "زمان هر نوبت" : "Turn timer",
    start: fa ? "شروع دور" : "Start round",
    round: fa ? "دور" : "Round",
    turn: fa ? "نوبت" : "Turn",
    seconds: fa ? "ثانیه" : "seconds",
    placeholder: fa ? "یک واژه وارد کن…" : "Enter one word…",
    submit: fa ? "ثبت واژه" : "Submit word",
    words: fa ? "واژه‌های استفاده‌شده" : "Used words",
    stop: fa ? "پایان بازی" : "End game",
    again: fa ? "دور بعد" : "Next round",
    rematch: fa ? "بازی دوباره" : "Rematch",
    finished: fa ? "نتیجه نهایی" : "Final score",
    timeout: fa ? "زمان تمام شد." : "Time ran out.",
    invalid: fa ? "این واژه در فهرست این دسته نیست." : "That word is not in this category's word bank.",
    duplicate: fa ? "این واژه قبلاً استفاده شده است." : "That word has already been used.",
    winner: fa ? "برنده این دور" : "Round winner",
    ready: fa ? "نبرد واژه‌ها" : "Word Battle",
    bank: fa ? "واژه‌های آفلاین" : "Offline word bank",
  };
  const categoryLabel: Record<WordBattleCategory, string> = fa
    ? { animals: "حیوانات", cities: "شهرها", food: "خوراکی‌ها", objects: "اشیا" }
    : { animals: "Animals", cities: "Cities", food: "Food", objects: "Objects" };

  useEffect(() => {
    if (!running || winner) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setRemaining((value) => {
        if (value <= 1) {
          setWinner(getWordBattleWinner(active));
          setReason("timeout");
          setRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, winner, active]);

  const start = () => {
    setActive("player-1");
    setUsed([]);
    setEntry("");
    setRemaining(turnDuration);
    setReason(null);
    setWinner(null);
    setEnded(false);
    setRunning(true);
  };
  const submit = () => {
    if (!running || winner) return;
    const validation = validateWordEntry(entry, settings.locale, category, used, difficulty);
    if (!validation.valid) {
      setWinner(other);
      setReason(validation.reason === "duplicate" ? "duplicate" : "invalid");
      setRunning(false);
      return;
    }
    const nextUsed = [...used, validation.normalized];
    setUsed(nextUsed);
    setEntry("");
    if (nextUsed.length >= words.length) {
      setWinner(active);
      setRunning(false);
      return;
    }
    setActive(other);
    setRemaining(turnDuration);
  };
  const nextRound = () => {
    setRound((value) => value + 1);
    start();
  };
  const reset = () => {
    setRound(1);
    setScores({ "player-1": 0, "player-2": 0 });
    setRunning(false);
    setWinner(null);
    setEnded(false);
    setReason(null);
    setUsed([]);
    setEntry("");
    setRemaining(turnDuration);
  };
  const continueRound = () => {
    if (!winner) return;
    setScores((value) => ({ ...value, [winner]: value[winner] + 1 }));
    nextRound();
  };
  const finish = () => {
    setWinner(null);
    setRunning(false);
    setEntry("");
    setEnded(true);
  };

  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی مهمانی · دونفره" : "PARTY GAME · TWO PLAYERS"}</span><h1 id="social-game-title">{copy.ready}</h1><p>{copy.intro}</p></header>
    {!running && !winner && !ended && <div className="social-game-panel">
      <div className="social-player-fields">
        <label>{fa ? "بازیکن اول" : "Player 1"}<input maxLength={24} value={names["player-1"]} onChange={(e)=>setNames(v=>({...v,"player-1":e.target.value}))}/></label>
        <label>{fa ? "بازیکن دوم" : "Player 2"}<input maxLength={24} value={names["player-2"]} onChange={(e)=>setNames(v=>({...v,"player-2":e.target.value}))}/></label>
      </div>
      <label>{copy.category}<select value={category} onChange={(e)=>setCategory(e.target.value as WordBattleCategory)}>{CATEGORIES.map((item)=><option key={item} value={item}>{categoryLabel[item]}</option>)}</select></label>
      <label>{copy.difficulty}<select value={difficulty} onChange={(e)=>setDifficulty(e.target.value as WordBattleDifficulty)}><option value="easy">{copy.easy}</option><option value="hard">{copy.hard}</option></select></label>
      <label>{copy.timer}<select value={turnDuration} onChange={(e)=>setTurnDuration(Number(e.target.value))}><option value={10}>10 {copy.seconds}</option><option value={15}>15 {copy.seconds}</option><option value={30}>30 {copy.seconds}</option></select></label>
      <p>{copy.bank}: {words.length} {fa ? "واژه در این دسته و سطح" : "words in this category and difficulty"}</p>
      <button className="button button-primary" type="button" onClick={start}>{copy.start}</button>
    </div>}
    {running && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {round}</span><span>{names["player-1"]} {scores["player-1"]} – {scores["player-2"]} {names["player-2"]}</span></div>
      <div className="social-player-badge">{copy.turn}: <strong>{names[active]}</strong></div>
      <h2 aria-live="off">{remaining} {copy.seconds}</h2>
      <label className="social-answer-label"><span>{copy.category}: {categoryLabel[category]}</span><input autoComplete="off" maxLength={32} value={entry} onChange={(e)=>setEntry(e.target.value)} placeholder={copy.placeholder} onKeyDown={(e)=>{if(e.key==="Enter")submit();}}/></label>
      <button className="button button-primary" type="button" disabled={!entry.trim()} onClick={submit}>{copy.submit}</button>
      <div><strong>{copy.words}</strong><p>{used.join(" · ") || "—"}</p></div>
      <button className="button button-ghost" type="button" onClick={finish}><X size={16}/>{copy.stop}</button>
    </div>}
    {ended && <div className="social-game-panel social-game-results"><span className="eyebrow">{copy.finished}</span><div className="social-final-score"><strong>{names["player-1"]}: {scores["player-1"]}</strong><strong>{names["player-2"]}: {scores["player-2"]}</strong></div><button className="button button-primary" type="button" onClick={reset}>{copy.rematch}</button></div>}
    {winner && <div className="social-game-panel social-game-results">
      <span className="eyebrow">{copy.winner}</span><h2>{names[winner]}</h2>
      <p role="status">{reason === "timeout" ? copy.timeout : reason === "duplicate" ? copy.duplicate : reason === "invalid" ? copy.invalid : (fa ? "همه واژه‌ها استفاده شدند." : "The word bank was exhausted.")}</p>
      <div className="social-final-score"><strong>{names["player-1"]}: {scores["player-1"] + (winner === "player-1" ? 1 : 0)}</strong><strong>{names["player-2"]}: {scores["player-2"] + (winner === "player-2" ? 1 : 0)}</strong></div>
      <button className="button button-primary" type="button" onClick={continueRound}>{copy.again}<RefreshCw size={16}/></button>
      <button className="button button-secondary" type="button" onClick={reset}>{copy.rematch}</button>
    </div>}
  </section>;
}

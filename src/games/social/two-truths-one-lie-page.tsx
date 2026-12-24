import { useState } from "react";
import { ArrowLeft, RefreshCw, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { prepareLieRound, scoreLieGuess, type PreparedLieRound } from "./two-truths-one-lie";
import "./social-game.css";

type Player = "player-1" | "player-2";
type Phase = "ready" | "authoring" | "handoff" | "guessing" | "revealed" | "finished";

export function TwoTruthsOneLiePage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const [names, setNames] = useState({ "player-1": fa ? "بازیکن اول" : "Player 1", "player-2": fa ? "بازیکن دوم" : "Player 2" });
  const [phase, setPhase] = useState<Phase>("ready");
  const [round, setRound] = useState(1);
  const [statements, setStatements] = useState(["", "", ""]);
  const [lieIndex, setLieIndex] = useState(0);
  const [prepared, setPrepared] = useState<PreparedLieRound | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [explanation, setExplanation] = useState("");
  const [scores, setScores] = useState<Record<Player, number>>({ "player-1": 0, "player-2": 0 });
  const author: Player = round % 2 === 1 ? "player-1" : "player-2";
  const guesser: Player = author === "player-1" ? "player-2" : "player-1";
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    intro: fa ? "یک نفر سه جمله می‌نویسد و یکی را به‌عنوان دروغ مشخص می‌کند. جمله‌ها جابه‌جا می‌شوند و نفر دیگر حدس می‌زند." : "One player writes three statements and marks the lie. They are shuffled before the other player guesses.",
    start: fa ? "شروع پنج دور" : "Start five rounds",
    round: fa ? "دور" : "Round",
    author: fa ? "نویسنده" : "Author",
    explanation: fa ? "توضیح اختیاری" : "Optional explanation",
    guesser: fa ? "حدس‌زننده" : "Guesser",
    statement: fa ? "جمله" : "Statement",
    lie: fa ? "این جمله دروغ است" : "This statement is the lie",
    submit: fa ? "ثبت خصوصی جمله‌ها" : "Submit private statements",
    handoff: fa ? "دستگاه را به حدس‌زننده بدهید" : "Pass the device to the guesser",
    handoffBody: fa ? "جمله‌ها و پاسخ درست پنهان هستند. نفر بعدی برای حدس آماده شود." : "The statements and correct answer are hidden. The next player can take over.",
    continue: fa ? "نمایش جمله‌ها" : "Show statements",
    choose: fa ? "کدام جمله دروغ است؟" : "Which statement is the lie?",
    reveal: fa ? "پاسخ درست" : "The lie was",
    correct: fa ? "درست حدس زدی! یک امتیاز." : "Correct! One point.",
    wrong: fa ? "این بار حدس درست نبود." : "Not this time.",
    next: fa ? "دور بعد" : "Next round",
    skip: fa ? "رد کردن" : "Skip",
    stop: fa ? "پایان بازی" : "End game",
    finished: fa ? "نتیجه نهایی" : "Final results",
    rematch: fa ? "بازی دوباره" : "Play again",
    clearConfirm: fa ? "با پایان بازی، جمله‌های خصوصی این جلسه پاک می‌شوند. ادامه می‌دهید؟" : "Ending the game clears this session’s private statements. Continue?",
  };
  const submitStatements = () => {
    const result = prepareLieRound(statements, lieIndex);
    if (!result) return;
    setPrepared(result);
    setSelected(null);
    setPhase("handoff");
  };
  const reveal = (position: number | null) => {
    if (!prepared) return;
    setSelected(position);
    if (position !== null && scoreLieGuess(position, prepared.liePosition)) {
      setScores((value) => ({ ...value, [guesser]: value[guesser] + 1 }));
    }
    setPhase("revealed");
  };
  const next = () => {
    if (round >= 5) {
      if (!window.confirm(copy.clearConfirm)) return;
      setPrepared(null);
      setStatements(["", "", ""]);
      setExplanation("");
      setSelected(null);
      setPhase("finished");
      return;
    }
    setRound((value) => value + 1);
    setStatements(["", "", ""]);
    setExplanation("");
    setLieIndex(0);
    setPrepared(null);
    setSelected(null);
    setPhase("authoring");
  };
  const finish = () => {
    if ((statements.some((value) => value.trim()) || prepared || explanation.trim()) && !window.confirm(copy.clearConfirm)) return;
    setPrepared(null);
    setStatements(["", "", ""]);
    setExplanation("");
    setSelected(null);
    setPhase("finished");
  };
  const reset = () => {
    setPhase("ready");
    setRound(1);
    setStatements(["", "", ""]);
    setExplanation("");
    setLieIndex(0);
    setPrepared(null);
    setSelected(null);
    setScores({ "player-1": 0, "player-2": 0 });
  };
  const valid = statements.every((value) => value.trim().length > 0 && value.trim().length <= 160) && new Set(statements.map((value) => value.trim().toLocaleLowerCase())).size === 3;

  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی مهمانی · دونفره" : "PARTY GAME · TWO PLAYERS"}</span><h1 id="social-game-title">{fa ? "دو حقیقت و یک دروغ" : "Two Truths and a Lie"}</h1><p>{copy.intro}</p></header>
    {phase === "ready" && <div className="social-game-panel">
      <div className="social-player-fields">
        <label>{fa ? "بازیکن اول" : "Player 1"}<input maxLength={24} value={names["player-1"]} onChange={(e)=>setNames(v=>({...v,"player-1":e.target.value}))}/></label>
        <label>{fa ? "بازیکن دوم" : "Player 2"}<input maxLength={24} value={names["player-2"]} onChange={(e)=>setNames(v=>({...v,"player-2":e.target.value}))}/></label>
      </div>
      <p>{fa ? "پاسخ‌ها روی همین دستگاه می‌مانند و پس از پایان بازی پاک می‌شوند." : "Statements stay on this device and are cleared when the game ends."}</p>
      <button className="button button-primary" type="button" onClick={()=>setPhase("authoring")}>{copy.start}</button>
    </div>}
    {phase === "authoring" && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {round} / 5</span><span>{copy.author}: {names[author]}</span></div>
      <h2>{fa ? "سه جمله درباره خودت بنویس" : "Write three statements about yourself"}</h2>
      {statements.map((value,index)=><label className="social-answer-label" key={index}><span>{copy.statement} {index+1}<input maxLength={160} value={value} onChange={(e)=>setStatements(current=>current.map((item,i)=>i===index?e.target.value:item))}/></span><span><input type="radio" name="lie-index" checked={lieIndex===index} onChange={()=>setLieIndex(index)}/>{copy.lie}</span></label>)}
      <label className="social-answer-label"><span>{copy.explanation}</span><textarea rows={2} maxLength={300} value={explanation} onChange={(e)=>setExplanation(e.target.value)}/></label>
      <button className="button button-primary" type="button" disabled={!valid} onClick={submitStatements}>{copy.submit}</button>
      <button className="button button-ghost" type="button" onClick={finish}><X size={16}/>{copy.stop}</button>
    </div>}
    {phase === "handoff" && <div className="social-game-panel social-handoff" role="status"><h2>{copy.handoff}</h2><p>{copy.handoffBody}</p><button className="button button-primary" type="button" onClick={()=>setPhase("guessing")}>{copy.continue}</button></div>}
    {phase === "guessing" && prepared && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {round} / 5</span><span>{copy.guesser}: {names[guesser]}</span></div>
      <h2>{copy.choose}</h2>
      <div className="social-statement-list">{prepared.statements.map((item)=><label className="social-answer-reveal" key={item.id}><input type="radio" name="selected-lie" checked={selected===item.position} onChange={()=>setSelected(item.position)}/><strong>{item.position+1}. {item.text}</strong></label>)}</div>
      <button className="button button-primary" type="button" disabled={selected===null} onClick={()=>reveal(selected)}>{fa ? "ثبت حدس" : "Lock in guess"}</button>
      <button className="button button-secondary" type="button" onClick={()=>reveal(null)}>{copy.skip}</button>
      <button className="button button-ghost" type="button" onClick={()=>setPhase("finished")}><X size={16}/>{copy.stop}</button>
    </div>}
    {phase === "revealed" && prepared && <div className="social-game-panel">
      <span className="eyebrow">{copy.reveal}</span><h2>{prepared.statements[prepared.liePosition]?.text}</h2>
      <p role="status">{selected===null ? (fa ? "این دور رد شد." : "This round was skipped.") : scoreLieGuess(selected,prepared.liePosition) ? copy.correct : copy.wrong}</p>
      {explanation.trim() && <p>{copy.explanation}: {explanation}</p>}
      <div className="social-game-topline"><span>{names["player-1"]}: {scores["player-1"]}</span><span>{names["player-2"]}: {scores["player-2"]}</span></div>
      <button className="button button-primary" type="button" onClick={next}>{copy.next}</button>
    </div>}
    {phase === "finished" && <div className="social-game-panel social-game-results"><span className="eyebrow">{copy.finished}</span><div className="social-final-score"><strong>{names["player-1"]}: {scores["player-1"]}</strong><strong>{names["player-2"]}: {scores["player-2"]}</strong></div><button className="button button-primary" type="button" onClick={reset}><RefreshCw size={16}/>{copy.rematch}</button></div>}
  </section>;
}

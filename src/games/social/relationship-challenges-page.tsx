import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, RefreshCw, SkipForward, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { selectRelationshipChallenge, type RelationshipChallenge } from "./relationship-challenges";
import "./social-game.css";

type Phase = "ready" | "active" | "expired" | "finished";

export function RelationshipChallengesPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const locale = settings.locale;
  const [phase, setPhase] = useState<Phase>("ready");
  const [challenge, setChallenge] = useState<RelationshipChallenge | null>(null);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [remaining, setRemaining] = useState(180);
  const [completed, setCompleted] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    intro: fa ? "چالش‌های کوچک و همکاری‌محور را با زمان و معیار پایان روشن انجام دهید. هیچ چالشی اجباری نیست." : "Complete small cooperative challenges with a clear time limit and finish criteria. Nothing is mandatory.",
    start: fa ? "شروع پنج چالش" : "Start five challenges",
    round: fa ? "چالش" : "Challenge",
    remaining: fa ? "زمان باقی‌مانده" : "Time remaining",
    minutes: fa ? "دقیقه" : "min",
    seconds: fa ? "ثانیه" : "sec",
    criteria: fa ? "معیار تکمیل" : "Completion criteria",
    complete: fa ? "با هم انجام شد" : "Completed together",
    skip: fa ? "رد کردن چالش" : "Skip challenge",
    stop: fa ? "پایان بازی" : "End game",
    expired: fa ? "زمان این چالش تمام شد." : "Time for this challenge has expired.",
    next: fa ? "چالش بعدی" : "Next challenge",
    result: fa ? "نتیجه همکاری" : "Team results",
    rematch: fa ? "بازی دوباره" : "Play again",
  };
  const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  useEffect(() => {
    if (phase !== "active") return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setRemaining((value) => {
        if (value <= 1) {
          setPhase("expired");
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const draw = (nextRound: number, previousIds: readonly string[]) => {
    const selection = selectRelationshipChallenge(previousIds);
    setChallenge(selection.challenge);
    setUsedIds(selection.usedIds);
    setRound(nextRound);
    setRemaining(selection.challenge.durationSeconds);
    setPhase("active");
  };
  const start = () => {
    setCompleted(0);
    setSkipped(0);
    setUsedIds([]);
    draw(1, []);
  };
  const advance = (didComplete: boolean) => {
    if (didComplete) setCompleted((value) => value + 1);
    else setSkipped((value) => value + 1);
    if (round >= 5) {
      setPhase("finished");
      setChallenge(null);
      return;
    }
    draw(round + 1, usedIds);
  };
  const reset = () => {
    setPhase("ready");
    setChallenge(null);
    setUsedIds([]);
    setRound(0);
    setCompleted(0);
    setSkipped(0);
  };

  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی زوج‌ها · همکاری" : "COUPLES GAME · CO-OP"}</span><h1 id="social-game-title">{fa ? "چالش‌های رابطه" : "Relationship Challenges"}</h1><p>{copy.intro}</p></header>
    {phase === "ready" && <div className="social-game-panel"><p>{fa ? "پنج چالش کوتاه؛ بدون امتیاز منفی و بدون اجبار." : "Five short challenges, no penalties, and no pressure."}</p><button className="button button-primary" type="button" onClick={start}>{copy.start}</button></div>}
    {(phase === "active" || phase === "expired") && challenge && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.round} {round} / 5</span><span>{copy.remaining}: {time} {copy.minutes}</span></div>
      <h2>{challenge.prompt[locale]}</h2>
      <div className="social-memory-card"><div><strong>{copy.criteria}</strong><p>{challenge.completionCriteria[locale]}</p></div></div>
      {phase === "expired" && <p role="status">{copy.expired}</p>}
      <div className="social-game-actions">
        <button className="button button-primary" type="button" disabled={phase !== "active"} onClick={()=>advance(true)}><CheckCircle2 size={16}/>{copy.complete}</button>
        <button className="button button-secondary" type="button" onClick={()=>advance(false)}><SkipForward size={16}/>{phase === "expired" ? copy.next : copy.skip}</button>
        <button className="button button-ghost" type="button" onClick={()=>setPhase("finished")}><X size={16}/>{copy.stop}</button>
      </div>
    </div>}
    {phase === "finished" && <div className="social-game-panel social-game-results"><span className="eyebrow">{copy.result}</span><div className="social-final-score"><strong>{copy.complete}: {completed}</strong><strong>{copy.skip}: {skipped}</strong></div><button className="button button-primary" type="button" onClick={reset}><RefreshCw size={16}/>{copy.rematch}</button></div>}
  </section>;
}

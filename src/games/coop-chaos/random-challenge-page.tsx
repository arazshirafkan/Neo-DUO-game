import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Pause, Play, RefreshCw, SkipForward, Square } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  completeRandomChallenge,
  createRandomChallengeSession,
  getChallengeHistoryCount,
  pauseRandomChallenge,
  resumeRandomChallenge,
  skipRandomChallenge,
  startRandomChallenge,
  stopRandomChallenge,
  type ChallengeCategory,
  type ChallengeFilter,
  type RandomChallengeSession,
} from "./random-challenge";
import "./coop-chaos.css";

const CATEGORIES: readonly ChallengeFilter[] = ["all", "creative", "observation", "memory", "wordplay", "teamwork", "movement"];

export function RandomChallengePage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("random-challenge");
  const [session, setSession] = useState<RandomChallengeSession | null>(null);
  const [filter, setFilter] = useState<ChallengeFilter>("all");
  const [duration, setDuration] = useState(45);
  const [remaining, setRemaining] = useState(45);
  const remainingRef = useRef(45);
  const [timerRunning, setTimerRunning] = useState(false);
  const [seed, setSeed] = useState(() => Date.now() >>> 0);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "یک چالش تصادفی انتخاب کن" : "Pick a random challenge",
    intro: fa ? "چالش‌ها کوتاه، کم‌خطر و دونفره‌اند. برای هر کارت یک زمان انتخاب کنید. اگر انجام یک فعالیت حرکتی مناسب نیست، جایگزین دسترس‌پذیر همان کارت را ببینید." : "Challenges are short, low-risk and designed for two. Choose a timer for each card. If a movement activity does not suit you, use that card's accessible alternative.",
    category: fa ? "دسته‌بندی" : "Category",
    duration: fa ? "زمان هر چالش" : "Challenge timer",
    start: fa ? "شروع چالش‌ها" : "Start challenges",
    all: fa ? "همه دسته‌ها" : "All categories",
    creative: fa ? "خلاقیت" : "Creative",
    observation: fa ? "مشاهده" : "Observation",
    memory: fa ? "حافظه" : "Memory",
    wordplay: fa ? "بازی با کلمات" : "Wordplay",
    teamwork: fa ? "همکاری" : "Teamwork",
    movement: fa ? "حرکت" : "Movement",
    completed: fa ? "انجام‌شده" : "Completed",
    skipped: fa ? "ردشده" : "Skipped",
    startTimer: fa ? "شروع زمان‌سنج" : "Start timer",
    pauseTimer: fa ? "مکث" : "Pause",
    resumeTimer: fa ? "ادامه زمان‌سنج" : "Resume timer",
    timeUp: fa ? "زمان این کارت تمام شد. می‌توانید نتیجه را ثبت یا کارت را رد کنید." : "Time is up. Mark the challenge complete or skip it.",
    complete: fa ? "ثبت انجام چالش" : "Mark complete",
    skip: fa ? "چالش بعدی" : "Skip challenge",
    stop: fa ? "پایان مجموعه" : "Stop session",
    alternative: fa ? "جایگزین دسترس‌پذیر" : "Accessible alternative",
    finished: fa ? "مجموعه چالش‌ها تمام شد" : "Challenge set complete",
    again: fa ? "مجموعه تازه" : "New challenge set",
    hiddenPause: fa ? "با پنهان شدن صفحه، زمان‌سنج متوقف می‌شود." : "The timer pauses when this tab is hidden.",
    timer: fa ? "زمان باقی‌مانده" : "Time remaining",
  };
  const categoryName = (category: ChallengeCategory) => copy[category];
  const formatTime = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
  const setRemainingValue = (value: number) => {
    remainingRef.current = value;
    setRemaining(value);
  };
  const start = () => {
    setTimerRunning(false);
    setRemainingValue(duration);
    setSession(startRandomChallenge(createRandomChallengeSession(seed, filter)));
  };
  const runTimer = () => {
    if (remainingRef.current <= 0) setRemainingValue(duration);
    setSession((current) => current ? resumeRandomChallenge(current) : current);
    setTimerRunning(true);
  };
  const complete = () => {
    setTimerRunning(false);
    setRemainingValue(duration);
    setSession((current) => current ? completeRandomChallenge(resumeRandomChallenge(current)) : current);
  };
  const skip = () => {
    setTimerRunning(false);
    setRemainingValue(duration);
    setSession((current) => current ? skipRandomChallenge(current) : current);
  };
  const stop = () => {
    setTimerRunning(false);
    setSession((current) => current ? stopRandomChallenge(current) : current);
  };
  const newSet = () => {
    setSeed((value) => (value + 1) >>> 0);
    setSession(null);
    setTimerRunning(false);
    setRemainingValue(duration);
  };

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      const next = Math.max(0, remainingRef.current - 1);
      remainingRef.current = next;
      setRemaining(next);
      if (next === 0) setTimerRunning(false);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) setTimerRunning(false);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  if (!game) return null;
  const card = session?.currentCard ?? null;
  const isActive = session?.phase === "active";
  const isPaused = session?.phase === "paused";
  const timeUp = isActive && remaining === 0;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "آشوب و سرگرمی · چالش‌های کوتاه" : "CHAOS & FUN · QUICK CHALLENGES"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!session && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p>
        <label>{copy.category}
          <select value={filter} onChange={(event) => setFilter(event.target.value as ChallengeFilter)}>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category === "all" ? copy.all : categoryName(category)}</option>)}
          </select>
        </label>
        <label>{copy.duration}
          <select value={duration} onChange={(event) => { const value = Number(event.target.value); setDuration(value); setRemainingValue(value); }}>
            <option value={30}>30 {fa ? "ثانیه" : "seconds"}</option>
            <option value={45}>45 {fa ? "ثانیه" : "seconds"}</option>
            <option value={60}>60 {fa ? "ثانیه" : "seconds"}</option>
            <option value={90}>90 {fa ? "ثانیه" : "seconds"}</option>
          </select>
        </label>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {session && card && <div className="coop-game-panel">
        <div className="coop-round-topline">
          <span>{categoryName(card.category)}</span>
          <span>{copy.completed}: {getChallengeHistoryCount(session, "completed")} · {copy.skipped}: {getChallengeHistoryCount(session, "skipped")}</span>
        </div>
        <h2>{card.title[settings.locale]}</h2>
        <p>{card.instruction[settings.locale]}</p>
        <details className="coop-accessible-alternative">
          <summary>{copy.alternative}</summary>
          <p>{card.accessibleAlternative[settings.locale]}</p>
        </details>
        <div className="coop-round-result">
          <span className="eyebrow">{copy.timer}</span>
          <strong className="challenge-timer" role="timer" aria-label={copy.timer}>{formatTime(remaining)}</strong>
          {timeUp && <p role="status">{copy.timeUp}</p>}
          {isPaused && <p role="status">{copy.pauseTimer}</p>}
          <div className="coop-game-actions">
            {!timerRunning && <button type="button" className="button button-primary" onClick={runTimer}><Play size={16} />{remaining === duration ? copy.startTimer : copy.resumeTimer}</button>}
            {timerRunning && <button type="button" className="button button-secondary" onClick={() => { setTimerRunning(false); setSession((current) => current ? pauseRandomChallenge(current) : current); }}><Pause size={16} />{copy.pauseTimer}</button>}
            <button type="button" className="button button-secondary" onClick={complete}><Check size={16} />{copy.complete}</button>
            <button type="button" className="button button-secondary" onClick={skip}><SkipForward size={16} />{copy.skip}</button>
            <button type="button" className="button button-secondary" onClick={stop}><Square size={16} />{copy.stop}</button>
          </div>
          <p className="memory-progress">{copy.hiddenPause}</p>
        </div>
      </div>}
      {session?.phase === "complete" && <div className="coop-game-panel">
        <h2>{copy.finished}</h2>
        <p>{copy.completed}: {getChallengeHistoryCount(session, "completed")}</p>
        <p>{copy.skipped}: {getChallengeHistoryCount(session, "skipped")}</p>
        <button type="button" className="button button-primary" onClick={newSet}><RefreshCw size={16} />{copy.again}</button>
      </div>}
    </section>
  );
}

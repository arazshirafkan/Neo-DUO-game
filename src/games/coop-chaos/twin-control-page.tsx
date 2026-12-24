import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  TWIN_GOAL_X,
  createTwinControl,
  getTwinResult,
  getTwinStage,
  nextTwinStage,
  pauseTwinControl,
  resumeTwinControl,
  startTwinControl,
  stepTwinControl,
  type TwinAxisInput,
  type TwinControlState,
  type TwinInput,
} from "./twin-control";
import "./coop-chaos.css";

type TwinAxis = "horizontal" | "vertical";

const ZERO_INPUT: TwinInput = { horizontal: 0, vertical: 0 };
const BEST_SCORE_KEY = "araz-duo:twin-control:best-score";

function readBestScore(): number {
  if (typeof window === "undefined") return 0;
  try {
    const value = Number(window.localStorage.getItem(BEST_SCORE_KEY) ?? 0);
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  } catch {
    return 0;
  }
}

export function TwinControlPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("twin-control");
  const [state, setState] = useState<TwinControlState | null>(null);
  const [seed, setSeed] = useState(() => Date.now() >>> 0);
  const [bestScore, setBestScore] = useState(readBestScore);
  const inputRef = useRef<TwinInput>(ZERO_INPUT);
  const pressedKeys = useRef(new Set<string>());
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "یک آواتار، دو کنترل‌کننده" : "One avatar, two controllers",
    intro: fa ? "بازیکن اول فقط محور افقی را کنترل می‌کند و بازیکن دوم فقط محور عمودی را. هم‌زمان حرکت کنید، از موانع دوری کنید و به خروجی هر مرحله برسید." : "Player one controls only the horizontal axis; player two controls only the vertical axis. Move together, avoid obstacles and reach each stage exit.",
    start: fa ? "شروع حرکت" : "Start moving",
    stage: fa ? "مرحله" : "Stage",
    score: fa ? "امتیاز" : "Score",
    bestScore: fa ? "بهترین امتیاز محلی" : "Local best",
    health: fa ? "سلامت" : "Health",
    collisions: fa ? "برخوردها" : "Collisions",
    horizontal: fa ? "بازیکن اول · محور افقی" : "Player 1 · Horizontal axis",
    vertical: fa ? "بازیکن دوم · محور عمودی" : "Player 2 · Vertical axis",
    left: fa ? "چپ" : "Left",
    right: fa ? "راست" : "Right",
    up: fa ? "بالا" : "Up",
    down: fa ? "پایین" : "Down",
    keyboard: fa ? "صفحه‌کلید: A/D یا ←/→ برای بازیکن اول؛ W/S یا ↑/↓ برای بازیکن دوم." : "Keyboard: A/D or ←/→ for player one; W/S or ↑/↓ for player two.",
    touch: fa ? "روی دکمه‌ها نگه دارید تا آواتار حرکت کند." : "Hold the touch buttons to move the avatar.",
    pause: fa ? "مکث" : "Pause",
    resume: fa ? "ادامه" : "Resume",
    paused: fa ? "بازی مکث شده است." : "Game paused.",
    next: fa ? "مرحله بعد" : "Next stage",
    stageComplete: fa ? "مرحله با موفقیت تمام شد!" : "Stage cleared!",
    success: fa ? "هر سه مرحله را با همکاری تمام کردید!" : "You cleared every stage together!",
    failed: fa ? "سه برخورد! وسیله از کار افتاد." : "Three collisions! The machine broke down.",
    retry: fa ? "تلاش دوباره" : "Try again",
    rules: fa ? "برخورد با مانع یک واحد سلامت کم می‌کند و آواتار به نقطه شروع برمی‌گردد. برای رسیدن به خروجی، هر دو محور را با هم هماهنگ کنید." : "A collision costs one health and returns the avatar to the start. Coordinate both axes to reach the exit.",
    ticks: fa ? "گام‌های حرکت" : "Movement ticks",
    goal: fa ? "خروجی" : "Exit",
  };
  const setTwinInput = (next: TwinInput) => {
    inputRef.current = next;
  };
  const setAxis = (axis: TwinAxis, value: TwinAxisInput) => {
    setTwinInput({ ...inputRef.current, [axis]: value });
  };
  const update = (transform: (current: TwinControlState) => TwinControlState) => setState((current) => current ? transform(current) : current);
  const start = () => {
    if (state?.phase === "complete" && state.score > bestScore) setBestScore(state.score);
    setTwinInput(ZERO_INPUT);
    pressedKeys.current.clear();
    const nextSeed = seed;
    setSeed((value) => (value + 1) >>> 0);
    setState(startTwinControl(createTwinControl(nextSeed, 3)));
  };
  const stage = state ? getTwinStage(state) : null;
  const result = state ? getTwinResult(state) : null;

  useEffect(() => {
    const keys = pressedKeys.current;
    const readKeys = () => {
      const horizontal: TwinAxisInput = keys.has("a") || keys.has("arrowleft") ? -1 : keys.has("d") || keys.has("arrowright") ? 1 : 0;
      const vertical: TwinAxisInput = keys.has("w") || keys.has("arrowup") ? -1 : keys.has("s") || keys.has("arrowdown") ? 1 : 0;
      inputRef.current = { horizontal, vertical };
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (!["a", "d", "w", "s", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) return;
      event.preventDefault();
      keys.add(key);
      readKeys();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      keys.delete(event.key.toLowerCase());
      readKeys();
    };
    const onBlur = () => {
      keys.clear();
      inputRef.current = ZERO_INPUT;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      keys.clear();
    };
  }, []);

  useEffect(() => {
    if (state?.phase !== "playing") return;
    let frame = 0;
    let previousTime = 0;
    let accumulator = 0;
    const tickMs = 100;
    const loop = (time: number) => {
      if (previousTime === 0) previousTime = time;
      accumulator += Math.min(100, time - previousTime);
      previousTime = time;
      while (accumulator >= tickMs) {
        setState((current) => current ? stepTwinControl(current, inputRef.current) : current);
        accumulator -= tickMs;
      }
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, [state?.phase]);

  useEffect(() => {
    if (state?.phase !== "complete" || state.score <= bestScore) return;
    try { window.localStorage.setItem(BEST_SCORE_KEY, String(state.score)); } catch { /* Local best is optional when storage is unavailable. */ }
  }, [state?.phase, state?.score, bestScore]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        setTwinInput(ZERO_INPUT);
        pressedKeys.current.clear();
        setState((current) => current ? pauseTwinControl(current) : current);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const setTouchAxis = (axis: TwinAxis, value: TwinAxisInput) => ({
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => { event.preventDefault(); setAxis(axis, value); try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Synthetic pointer events may not have an active browser pointer. */ } },
    onPointerUp: () => setAxis(axis, 0),
    onPointerCancel: () => setAxis(axis, 0),
    onLostPointerCapture: () => setAxis(axis, 0),
  });

  if (!game) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "همکاری دونفره · کنترل هم‌زمان" : "CO-OP · SHARED CONTROL"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!state && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p><p>{copy.rules}</p>
        <p>{copy.keyboard}</p><p>{copy.touch}</p>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {state && stage && <div className="coop-game-panel">
        <div className="coop-round-topline">
          <span>{copy.stage}: {state.stageIndex + 1} / {state.stages.length} · {stage.title[settings.locale]}</span>
          <span>{copy.score}: {state.score} · {copy.bestScore}: {Math.max(bestScore, state.score)}</span>
        </div>
        <div className="coop-round-topline">
          <span>{copy.health}: {"♥".repeat(state.health)}{"♡".repeat(3 - state.health)}</span>
          <span>{copy.collisions}: {state.collisions}</span>
        </div>
        <div className="twin-arena" role="img" aria-label={fa ? "میدان حرکت آواتار مشترک" : "Shared avatar movement arena"}>
          <div className="twin-goal" style={{ left: `${TWIN_GOAL_X}%`, top: `${stage.goalY}%` }} aria-label={copy.goal}>◎</div>
          {stage.obstacles.map((obstacle) => <span key={obstacle.id} className="twin-obstacle" style={{ left: `${obstacle.x}%`, top: `${obstacle.y}%`, width: `${obstacle.radius * 2}%` }} aria-hidden="true" />)}
          <span className="twin-avatar" style={{ left: `${state.x}%`, top: `${state.y}%` }} aria-label="Shared avatar">◆</span>
        </div>
        <div className="twin-controls-grid">
          <section className="twin-control-group" aria-label={copy.horizontal}>
            <h3>{copy.horizontal}</h3>
            <div className="twin-control-buttons">
              <button type="button" disabled={state.phase !== "playing"} aria-label={copy.left} {...setTouchAxis("horizontal", -1)}>←</button>
              <button type="button" disabled={state.phase !== "playing"} aria-label={copy.right} {...setTouchAxis("horizontal", 1)}>→</button>
            </div>
          </section>
          <section className="twin-control-group" aria-label={copy.vertical}>
            <h3>{copy.vertical}</h3>
            <div className="twin-control-buttons">
              <button type="button" disabled={state.phase !== "playing"} aria-label={copy.up} {...setTouchAxis("vertical", -1)}>↑</button>
              <button type="button" disabled={state.phase !== "playing"} aria-label={copy.down} {...setTouchAxis("vertical", 1)}>↓</button>
            </div>
          </section>
        </div>
        <p className="memory-progress">{copy.keyboard} {copy.touch}</p>
        {state.phase === "playing" && <button type="button" className="button button-secondary" onClick={() => { setTwinInput(ZERO_INPUT); pressedKeys.current.clear(); update(pauseTwinControl); }}><Pause size={16} />{copy.pause}</button>}
        {state.phase === "paused" && <div className="coop-game-handoff" role="status">
          <h2>{copy.paused}</h2>
          <button type="button" className="button button-primary" onClick={() => { setTwinInput(ZERO_INPUT); pressedKeys.current.clear(); update(resumeTwinControl); }}><Play size={16} />{copy.resume}</button>
        </div>}
        {state.phase === "stage-complete" && <div className="coop-round-result" role="status">
          <h2>{copy.stageComplete}</h2>
          <p>{copy.score}: {state.score} · {copy.ticks}: {state.totalTicks}</p>
          <button type="button" className="button button-primary" onClick={() => { setTwinInput(ZERO_INPUT); pressedKeys.current.clear(); update(nextTwinStage); }}>{copy.next}</button>
        </div>}
        {result === "success" && <div className="coop-round-result" role="status">
          <h2>{copy.success}</h2><p>{copy.score}: {state.score} · {copy.ticks}: {state.totalTicks}</p>
          <button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.retry}</button>
        </div>}
        {result === "needs-retry" && <div className="coop-round-result" role="status">
          <h2>{copy.failed}</h2><p>{copy.score}: {state.score} · {copy.collisions}: {state.collisions}</p>
          <button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.retry}</button>
        </div>}
      </div>}
    </section>
  );
}

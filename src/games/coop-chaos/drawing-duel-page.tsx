import { useEffect, useState } from "react";
import { ArrowLeft, Eraser, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  createDrawingDuel,
  getDrawingPrompt,
  isDrawingGuessCorrect,
  nextDrawingRound,
  passDrawingToGuesser,
  resolveDrawingGuess,
  revealDrawingAnswer,
  skipDrawingRound,
  startDrawingDuel,
  startDrawingGuess,
  type DrawingDuelState,
} from "./drawing-duel";
import "./coop-chaos.css";

interface Point { readonly x: number; readonly y: number }
interface Stroke { readonly points: readonly Point[] }

type ClueMode = "draw" | "text";

const ROUND_SECONDS = 60;

export function DrawingDuelPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("drawing-duel");
  const [state, setState] = useState<DrawingDuelState | null>(null);
  const [clueMode, setClueMode] = useState<ClueMode>("draw");
  const [strokes, setStrokes] = useState<readonly Stroke[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [textClue, setTextClue] = useState("");
  const [guess, setGuess] = useState("");
  const [wrongGuess, setWrongGuess] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);

  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "نقاشی کن، حدس بزن، امتیاز بگیر" : "Draw, guess, score",
    intro: fa ? "بازیکن اول واژه را می‌بیند و آن را نقاشی می‌کند یا با یک سرنخ متنی توصیف می‌کند. سپس بازیکن دوم در ۶۰ ثانیه حدس می‌زند." : "Player one sees a secret word and draws it or writes a short clue. Player two then has 60 seconds to guess.",
    mode: fa ? "روش ارائه سرنخ" : "Clue method",
    drawMode: fa ? "نقاشی" : "Draw",
    textMode: fa ? "سرنخ متنی (جایگزین دسترس‌پذیر)" : "Text clue (accessible alternative)",
    start: fa ? "شروع دوئل" : "Start duel",
    round: fa ? "دور" : "Round",
    score: fa ? "امتیاز" : "Score",
    artist: fa ? "بازیکن اول · هنرمند" : "Player 1 · Artist",
    prompt: fa ? "این واژه را نمایش بده، اما آن را ننویس!" : "Draw this word, but don't write it!",
    clear: fa ? "پاک کردن بوم" : "Clear canvas",
    textLabel: fa ? "یک سرنخ کوتاه بنویس، نه خود جواب را." : "Write a short clue, not the answer itself.",
    textPlaceholder: fa ? "مثلاً: وسیله‌ای برای دیدن ستاره‌ها" : "For example: A tool for looking at stars",
    textCannotBeAnswer: fa ? "سرنخ نباید خود واژه یا جواب دقیق آن باشد." : "Your clue cannot be the secret word or its exact answer.",
    pass: fa ? "تحویل به بازیکن دوم" : "Pass to player two",
    skip: fa ? "رد کردن دور" : "Skip round",
    handoff: fa ? "نوبت حدس‌زننده" : "Guesser's turn",
    handoffBody: fa ? "واژه پنهان شد. دستگاه را به بازیکن دوم بدهید." : "The secret word is hidden. Pass the device to player two.",
    beginGuess: fa ? "شروع حدس زدن" : "Start guessing",
    guesser: fa ? "بازیکن دوم · حدس‌زننده" : "Player 2 · Guesser",
    timer: fa ? "زمان باقی‌مانده" : "Time left",
    guess: fa ? "حدس تو" : "Your guess",
    guessPlaceholder: fa ? "چه چیزی کشیده شده؟" : "What was drawn?",
    submit: fa ? "ثبت حدس" : "Submit guess",
    wrong: fa ? "هنوز درست نیست. دوباره تلاش کن." : "Not quite. Try another guess.",
    hint: fa ? "راهنمایی" : "Hint",
    reveal: fa ? "نمایش جواب" : "Reveal answer",
    correct: fa ? "درست حدس زدی! یک امتیاز برای تیم." : "Correct guess! One point for the team.",
    answer: fa ? "جواب این دور" : "The answer",
    timeUp: fa ? "زمان تمام شد." : "Time is up.",
    skipped: fa ? "این دور رد شد." : "This round was skipped.",
    next: fa ? "دور بعد" : "Next round",
    complete: fa ? "دوئل تمام شد!" : "Duel complete!",
    summary: fa ? "نتیجه نهایی" : "Final result",
    skippedCount: fa ? "دورهای ردشده" : "Rounds skipped",
    restart: fa ? "بازی دوباره" : "Play again",
    privacy: fa ? "نقاشی و سرنخ‌ها فقط در حافظه همین نشست می‌مانند و ذخیره یا ارسال نمی‌شوند." : "Drawings and clues stay in this session's memory. They are not saved or sent anywhere.",
  };
  const update = (transform: (current: DrawingDuelState) => DrawingDuelState) => setState((current) => current ? transform(current) : current);
  const prompt = state ? getDrawingPrompt(state) : null;
  const lastRound = state?.phase === "revealed" || (state?.phase === "guessing" && timeLeft === 0);
  const start = () => {
    setState(startDrawingDuel(createDrawingDuel(Date.now() >>> 0, 5)));
    setStrokes([]);
    setTextClue("");
    setGuess("");
    setWrongGuess(false);
    setTimeLeft(ROUND_SECONDS);
  };

  useEffect(() => {
    if (state?.phase !== "guessing" || timeLeft <= 0) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state?.phase, timeLeft]);

  const pointFromCoordinates = (clientX: number, clientY: number, element: HTMLElement): Point => {
    const bounds = element.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(600, ((clientX - bounds.left) / bounds.width) * 600)),
      y: Math.max(0, Math.min(360, ((clientY - bounds.top) / bounds.height) * 360)),
    };
  };
  const appendPoint = (point: Point) => setStrokes((current) => current.map((stroke, index) => index === current.length - 1 ? { points: [...stroke.points, point] } : stroke));
  const beginStroke = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" || state?.phase !== "drawing" || clueMode !== "draw") return;
    const point = pointFromCoordinates(event.clientX, event.clientY, event.currentTarget);
    setIsDrawing(true);
    setStrokes((current) => [...current, { points: [point] }]);
  };
  const continueStroke = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" || !isDrawing || state?.phase !== "drawing") return;
    appendPoint(pointFromCoordinates(event.clientX, event.clientY, event.currentTarget));
  };
  const beginMouseStroke = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (state?.phase !== "drawing" || clueMode !== "draw") return;
    const point = pointFromCoordinates(event.clientX, event.clientY, event.currentTarget);
    setIsDrawing(true);
    setStrokes((current) => [...current, { points: [point] }]);
  };
  const continueMouseStroke = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!isDrawing || state?.phase !== "drawing") return;
    appendPoint(pointFromCoordinates(event.clientX, event.clientY, event.currentTarget));
  };
  const finishStroke = () => setIsDrawing(false);
  const addTapPoint = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (state?.phase !== "drawing" || clueMode !== "draw" || strokes.length > 0) return;
    setStrokes([{ points: [pointFromCoordinates(event.clientX, event.clientY, event.currentTarget)] }]);
  };
  const pathFor = (stroke: Stroke) => stroke.points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  const pass = () => {
    setIsDrawing(false);
    update(passDrawingToGuesser);
    setGuess("");
    setWrongGuess(false);
  };
  const beginGuess = () => {
    setTimeLeft(ROUND_SECONDS);
    update(startDrawingGuess);
  };
  const submitGuess = () => {
    if (!state || !prompt) return;
    const next = resolveDrawingGuess(state, prompt, guess);
    if (next === state) setWrongGuess(true);
    else { setWrongGuess(false); setState(next); }
  };
  const nextRound = () => {
    setState((current) => {
      if (!current) return current;
      const revealed = current.phase === "guessing" && timeLeft === 0 ? revealDrawingAnswer(current, "time-up") : current;
      return nextDrawingRound(revealed);
    });
    setStrokes([]);
    setTextClue("");
    setGuess("");
    setWrongGuess(false);
    setTimeLeft(ROUND_SECONDS);
  };

  if (!game) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "آشوب و سرگرمی · خلاقیت" : "CHAOS & FUN · CREATIVE"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!state && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p>
        <label>{copy.mode}
          <select value={clueMode} onChange={(event) => setClueMode(event.target.value as ClueMode)}>
            <option value="draw">{copy.drawMode}</option>
            <option value="text">{copy.textMode}</option>
          </select>
        </label>
        <p>{copy.privacy}</p>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {state && prompt && <div className="coop-game-panel">
        <div className="memory-progress">
          <span>{copy.round}: {state.round} / {state.rounds}</span>
          <span>{copy.score}: {state.score}</span>
        </div>
        {state.phase === "drawing" && <>
          <h2>{copy.artist}</h2>
          <div className="coop-round-result"><span className="eyebrow">{copy.prompt}</span><strong>{prompt.text[settings.locale]}</strong></div>
          {clueMode === "draw" ? <>
            <button type="button" className="drawing-duel-canvas" aria-label={fa ? "بوم نقاشی بازیکن اول" : "Player one's drawing canvas"} onPointerDown={beginStroke} onPointerMove={continueStroke} onPointerUp={finishStroke} onPointerCancel={finishStroke} onPointerLeave={finishStroke} onMouseDown={beginMouseStroke} onMouseMove={continueMouseStroke} onMouseUp={finishStroke} onMouseLeave={finishStroke} onClick={addTapPoint}>
              <svg viewBox="0 0 600 360" aria-hidden="true"><rect x="0" y="0" width="600" height="360" rx="14" className="drawing-duel-paper" />
              {strokes.map((stroke, index) => <path key={index} d={pathFor(stroke)} className="drawing-duel-stroke" />)}</svg>
            </button>
            <button type="button" className="button button-secondary" onClick={() => setStrokes([])}><Eraser size={16} />{copy.clear}</button>
          </> : <><label>{copy.textLabel}<textarea rows={3} maxLength={160} value={textClue} onChange={(event) => setTextClue(event.target.value)} placeholder={copy.textPlaceholder} /></label>
            {isDrawingGuessCorrect(prompt, textClue) && <p role="alert">{copy.textCannotBeAnswer}</p>}</>}
          <div className="coop-game-actions">
            <button type="button" className="button button-primary" disabled={clueMode === "text" && (textClue.trim().length < 3 || isDrawingGuessCorrect(prompt, textClue))} onClick={pass}>{copy.pass}</button>
            <button type="button" className="button button-secondary" onClick={() => update(skipDrawingRound)}>{copy.skip}</button>
          </div>
        </>}
        {state.phase === "handoff" && <div className="coop-game-handoff" role="status">
          <h2>{copy.handoff}</h2><p>{copy.handoffBody}</p>
          <button type="button" className="button button-primary" onClick={beginGuess}>{copy.beginGuess}</button>
        </div>}
        {state.phase === "guessing" && timeLeft > 0 && <>
          <h2>{copy.guesser}</h2>
          <div className="drawing-duel-timer" role="timer" aria-label={copy.timer}>{Math.floor(timeLeft / 60).toString().padStart(2, "0")}:{(timeLeft % 60).toString().padStart(2, "0")}</div>
          {clueMode === "draw" ? <div className="drawing-duel-canvas drawing-duel-readonly" role="img" aria-label={fa ? "نقاشی بازیکن اول" : "Player one's drawing"}><svg viewBox="0 0 600 360" aria-hidden="true"><rect x="0" y="0" width="600" height="360" rx="14" className="drawing-duel-paper" />{strokes.map((stroke, index) => <path key={index} d={pathFor(stroke)} className="drawing-duel-stroke" />)}</svg></div> : <div className="coop-round-result">{textClue}</div>}
          <label>{copy.guess}
            <input value={guess} onChange={(event) => setGuess(event.target.value)} placeholder={copy.guessPlaceholder} maxLength={80} onKeyDown={(event) => { if (event.key === "Enter") submitGuess(); }} />
          </label>
          {wrongGuess && <p role="alert">{copy.wrong}</p>}
          <p className="caption">{copy.hint}: {prompt.hint[settings.locale]}</p>
          <div className="coop-game-actions">
            <button type="button" className="button button-primary" disabled={!guess.trim()} onClick={submitGuess}>{copy.submit}</button>
            <button type="button" className="button button-secondary" onClick={() => update(revealDrawingAnswer)}>{copy.reveal}</button>
            <button type="button" className="button button-secondary" onClick={() => update(skipDrawingRound)}>{copy.skip}</button>
          </div>
        </>}
        {lastRound && <>
          <h2>{copy.answer}: {prompt.text[settings.locale]}</h2>
          <div className="coop-round-result" role="status">
            {state.outcome === "correct" ? copy.correct : state.outcome === "time-up" || timeLeft === 0 ? copy.timeUp : copy.skipped}
          </div>
          {(state.phase === "revealed" || timeLeft === 0) && <button type="button" className="button button-primary" onClick={nextRound}>{copy.next}</button>}
        </>}
        {state.phase === "complete" && <>
          <h2>{copy.complete}</h2>
          <div className="coop-round-result">{copy.summary}: {state.score} / {state.rounds} · {copy.skippedCount}: {state.skipped}</div>
          <button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.restart}</button>
        </>}
      </div>}
    </section>
  );
}

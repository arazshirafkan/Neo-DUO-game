import { useState } from "react";
import { ArrowLeft, RefreshCw, Undo2 } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  beginPuzzleSolve,
  createPuzzleSession,
  getCurrentPuzzleRound,
  getPuzzleRoles,
  getPuzzleRounds,
  getPuzzleScore,
  nextPuzzleRound,
  passPuzzleClue,
  removeLastPuzzleSymbol,
  selectPuzzleSymbol,
  setPuzzleTextAnswer,
  startPuzzleSession,
  submitPuzzleAnswer,
  togglePuzzleCell,
  usePuzzleHint,
  type PuzzleDifficulty,
  type PuzzlePlayer,
  type PuzzleSessionState,
} from "./puzzle-partners";
import "./coop-chaos.css";

export function PuzzlePartnersPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const gameDefinition = getGame("puzzle-partners");
  const [difficulty, setDifficulty] = useState<PuzzleDifficulty>("quick");
  const [session, setSession] = useState<PuzzleSessionState | null>(null);
  const round = session ? getCurrentPuzzleRound(session) : null;
  const roles = session ? getPuzzleRoles(session) : null;
  const rounds = session ? getPuzzleRounds(session.difficulty) : [];
  const score = session ? getPuzzleScore(session) : 0;

  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "یک مأموریت فکری دونفره" : "A two-player thinking mission",
    intro: fa ? "یک نفر الگو یا سرنخ را می‌بیند و با توضیح دادن به هم‌تیمی‌اش کمک می‌کند. نقش‌ها در هر دور عوض می‌شوند." : "One player studies a pattern or clue and guides their partner. Roles switch every round.",
    difficulty: fa ? "طول مأموریت" : "Mission length",
    quick: fa ? "مسیر کوتاه · ۳ معما" : "Quick route · 3 puzzles",
    full: fa ? "مسیر کامل · ۵ معما" : "Full route · 5 puzzles",
    start: fa ? "شروع مأموریت" : "Start mission",
    round: fa ? "معما" : "Puzzle",
    score: fa ? "امتیاز تیم" : "Team score",
    clue: fa ? "بازیکن راهنما" : "Clue holder",
    solver: fa ? "بازیکن حل‌کننده" : "Solver",
    pass: fa ? "تحویل دستگاه" : "Pass device",
    handoff: fa ? "دستگاه را به هم‌تیمی بدهید تا بدون دیدن سرنخ پاسخ دهد." : "Pass the device to your partner so they can solve without seeing the clue.",
    ready: fa ? "آماده‌ام، شروع حل معما" : "Ready to solve",
    sequence: fa ? "توالی را بازسازی کنید" : "Recreate the sequence",
    grid: fa ? "خانه‌های روشن را انتخاب کنید" : "Select the lit cells",
    logic: fa ? "پاسخ معما را وارد کنید" : "Enter the puzzle answer",
    choose: fa ? "انتخاب" : "Choose",
    remove: fa ? "حذف آخرین نماد" : "Undo last symbol",
    selected: fa ? "انتخاب‌های شما" : "Your selections",
    submit: fa ? "ثبت پاسخ" : "Submit answer",
    wrong: fa ? "هنوز درست نیست. با هم دوباره تلاش کنید." : "Not quite. Work together and try again.",
    hint: fa ? "راهنمایی" : "Use a hint",
    hintLabel: fa ? "راهنمای معما:" : "Puzzle hint:",
    solved: fa ? "معما حل شد. همکاری خوبی بود!" : "Puzzle solved. Great teamwork!",
    next: fa ? "معمای بعدی" : "Next puzzle",
    complete: fa ? "مأموریت را کامل کردید!" : "You completed the mission!",
    restart: fa ? "شروع دوباره" : "Start again",
    player1: fa ? "بازیکن اول" : "Player 1",
    player2: fa ? "بازیکن دوم" : "Player 2",
    cells: fa ? "خانه" : "Cell",
    count: fa ? "خانه انتخاب‌شده" : "Cells selected",
  };
  const playerName = (player: PuzzlePlayer) => player === "player-1" ? copy.player1 : copy.player2;
  const start = () => setSession(startPuzzleSession(createPuzzleSession(difficulty)));
  const update = (transform: (state: PuzzleSessionState) => PuzzleSessionState) => {
    setSession((current) => current ? transform(current) : current);
  };

  if (!gameDefinition) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "بازی همکاری · معمای نامتقارن" : "CO-OP GAME · ASYMMETRIC PUZZLES"}</span>
        <h1 id="coop-game-title">{gameDefinition.title[settings.locale]}</h1>
        <p>{gameDefinition.description[settings.locale]}</p>
      </header>
      {!session && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p>
        <label>{copy.difficulty}
          <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as PuzzleDifficulty)}>
            <option value="quick">{copy.quick}</option>
            <option value="full">{copy.full}</option>
          </select>
        </label>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {session && round && roles && <div className="coop-game-panel">
        <div className="memory-progress" role="status" aria-live="polite">
          <span>{copy.round} {session.roundIndex + 1} / {rounds.length}</span>
          <span>{copy.score}: {score}</span>
        </div>
        {session.phase === "clue" && <>
          <h2>{round.title[settings.locale]}</h2>
          <p>{copy.clue}: {playerName(roles.clueHolder)}</p>
          <div className="coop-round-result">{round.clue[settings.locale]}</div>
          {round.kind === "sequence" && <div className="puzzle-sequence" role="img" aria-label={round.sequence.join(" ")}>{round.sequence.map((symbol, index) => <span key={index} aria-hidden="true">{symbol}{index < round.sequence.length - 1 ? " " : ""}</span>)}</div>}
          {round.kind === "grid" && <div className="puzzle-grid" role="group" aria-label={fa ? "الگوی شبکه" : "Grid pattern"}>{Array.from({ length: 9 }, (_, index) => <span key={index} role="img" className={round.gridCells.includes(index) ? "puzzle-cell puzzle-cell-active" : "puzzle-cell"} aria-label={copy.cells + " " + (index + 1) + (round.gridCells.includes(index) ? (fa ? " روشن" : " highlighted") : (fa ? " خالی" : " empty"))}>{round.gridCells.includes(index) ? "●" : ""}</span>)}</div>}
          <button type="button" className="button button-primary" onClick={() => update(passPuzzleClue)}>{copy.pass}</button>
        </>}
        {session.phase === "handoff" && <div className="coop-game-handoff" role="status"><h2>{playerName(roles.solver)}</h2><p>{copy.handoff}</p><button type="button" className="button button-primary" onClick={() => update(beginPuzzleSolve)}>{copy.ready}</button></div>}
        {session.phase === "solve" && <>
          <h2>{round.title[settings.locale]}</h2>
          <p>{copy.solver}: {playerName(roles.solver)}</p>
          {round.kind === "sequence" && <>
            <p>{copy.sequence}</p>
            <div className="coop-choice-grid">{round.choices.map((symbol) => <button key={symbol} type="button" className="coop-choice" aria-label={copy.choose + " " + symbol} onClick={() => update((state) => selectPuzzleSymbol(state, symbol))}><span aria-hidden="true">{symbol}</span></button>)}</div>
            <p>{copy.selected}: {session.selectedSymbols.join(" ") || "—"}</p>
            <button type="button" className="button button-secondary" disabled={session.selectedSymbols.length === 0} onClick={() => update(removeLastPuzzleSymbol)}><Undo2 size={16} />{copy.remove}</button>
          </>}
          {round.kind === "grid" && <>
            <p>{copy.grid} · {copy.count}: {session.selectedCells.length}</p>
            <div className="puzzle-grid puzzle-grid-input" role="group" aria-label={fa ? "شبکه پاسخ" : "Answer grid"}>{Array.from({ length: 9 }, (_, index) => {
              const selected = session.selectedCells.includes(index);
              return <button key={index} type="button" className={selected ? "puzzle-cell puzzle-cell-selected" : "puzzle-cell"} aria-label={copy.cells + " " + (index + 1)} aria-pressed={selected} onClick={() => update((state) => togglePuzzleCell(state, index))}>{selected ? "●" : ""}</button>;
            })}</div>
          </>}
          {round.kind === "logic" && <label>{copy.logic}<input type="text" value={session.textAnswer} onChange={(event) => update((state) => setPuzzleTextAnswer(state, event.target.value))} /></label>}
          {session.lastAttemptCorrect === false && <p className="coop-round-result" role="alert">{copy.wrong}</p>}
          {session.hintUsed && <p className="coop-round-result" role="status">{copy.hintLabel} {round.hint[settings.locale]}</p>}
          <div className="coop-game-actions">
            <button type="button" className="button button-primary" onClick={() => update(submitPuzzleAnswer)}>{copy.submit}</button>
            {!session.hintUsed && <button type="button" className="button button-secondary" onClick={() => update(usePuzzleHint)}>{copy.hint}</button>}
          </div>
        </>}
        {session.phase === "solved" && <><h2>{copy.solved}</h2><button type="button" className="button button-primary" onClick={() => update(nextPuzzleRound)}>{copy.next}</button></>}
        {session.phase === "complete" && <><h2>{copy.complete}</h2><p>{copy.score}: {score}</p><button type="button" className="button button-primary" onClick={() => setSession(null)}><RefreshCw size={16} />{copy.restart}</button></>}
      </div>}
    </section>
  );
}

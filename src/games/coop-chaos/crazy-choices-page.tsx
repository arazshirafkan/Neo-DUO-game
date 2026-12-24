import { useState } from "react";
import { ArrowLeft, RefreshCw, SkipForward, Square } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  CRAZY_CHOICE_CARDS,
  continueCrazyHandoff,
  createCrazyChoices,
  finishCrazyChoices,
  getCrazyChoiceLabel,
  getCrazyRoundOutcome,
  nextCrazyRound,
  skipCrazyRound,
  startCrazyChoices,
  submitCrazyChoice,
  type CrazyChoiceId,
  type CrazyChoicesState,
  type CrazyPlayer,
} from "./crazy-choices";
import "./coop-chaos.css";

const CHOICES: readonly CrazyChoiceId[] = ["a", "b"];

export function CrazyChoicesPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("crazy-choices");
  const [state, setState] = useState<CrazyChoicesState | null>(null);
  const [rounds, setRounds] = useState(5);
  const [noScore, setNoScore] = useState(false);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "برای چند انتخاب غیرمنتظره آماده‌اید؟" : "Ready for a few unexpected choices?",
    intro: fa ? "هر دو نفر مخفیانه بین دو گزینه انتخاب می‌کنند. انتخاب‌ها فقط بعد از نوبت هر دو نفر آشکار می‌شود. اگر انتخابتان یکی باشد امتیاز هماهنگی می‌گیرید؛ اگر نه، نتیجه‌ای بامزه منتظرتان است." : "Both players secretly choose between two options. Choices are revealed only after both turns. Matching earns sync points; different choices trigger a playful result.",
    start: fa ? "شروع بازی" : "Start game",
    round: fa ? "دور" : "Round",
    score: fa ? "امتیاز هماهنگی" : "Sync score",
    choose: fa ? "انتخاب خودت را ثبت کن" : "Lock in your choice",
    p1: fa ? "بازیکن اول" : "Player 1",
    p2: fa ? "بازیکن دوم" : "Player 2",
    handoff: fa ? "نوبت بازیکن دوم" : "Player 2's turn",
    handoffBody: fa ? "انتخاب بازیکن اول پنهان است. دستگاه را به بازیکن دوم بدهید." : "Player one's choice is hidden. Pass the device to player two.",
    continue: fa ? "ادامه" : "Continue",
    reveal: fa ? "نتیجه انتخاب‌ها" : "Choice reveal",
    matched: fa ? "انتخاب‌ها یکی بود! هماهنگی عالی." : "You matched! Excellent sync.",
    different: fa ? "انتخاب‌ها متفاوت بود. این هم یک مسیر تازه!" : "Different choices. A new direction it is!",
    points: fa ? "امتیاز این دور" : "Round points",
    next: fa ? "دور بعد" : "Next round",
    complete: fa ? "بازی تمام شد" : "Game complete",
    total: fa ? "امتیاز نهایی" : "Final sync score",
    skipped: fa ? "دور ردشده" : "Rounds skipped",
    rematch: fa ? "بازی دوباره" : "Play again",
    noScore: fa ? "حالت گفت‌وگو، بدون امتیاز" : "Conversation mode, no scoring",
    rounds: fa ? "تعداد دورها" : "Number of rounds",
    skip: fa ? "رد کردن این دور" : "Skip this round",
    stop: fa ? "پایان بازی" : "Stop game",
    eventLog: fa ? "گزارش دورها" : "Round log",
    matchedConsequence: fa ? "نتیجه هماهنگی" : "Matching outcome",
    differentConsequence: fa ? "نتیجه تفاوت" : "Different-choice outcome",
  };
  const playerName = (player: CrazyPlayer) => player === "player-1" ? copy.p1 : copy.p2;
  const action = (transform: (current: CrazyChoicesState) => CrazyChoicesState) => setState((current) => current ? transform(current) : current);
  const start = () => setState(startCrazyChoices(createCrazyChoices(Date.now() >>> 0, rounds, noScore)));
  const currentPlayer: CrazyPlayer = state?.phase === "player-2-selecting" ? "player-2" : "player-1";
  const outcome = state ? getCrazyRoundOutcome(state) : null;
  const isActive = state !== null && ["player-1-selecting", "handoff", "player-2-selecting"].includes(state.phase);

  if (!game) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "آشوب و سرگرمی · انتخاب‌های دونفره" : "CHAOS & FUN · TWO-PLAYER CHOICES"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!state && <div className="coop-game-panel">
        <h2>{copy.setup}</h2>
        <p>{copy.intro}</p>
        <label>{copy.rounds}
          <select value={rounds} onChange={(event) => setRounds(Number(event.target.value))}>
            <option value={5}>5</option><option value={8}>8</option><option value={12}>12</option>
          </select>
        </label>
        <label className="coop-inline-check">
          <input type="checkbox" checked={noScore} onChange={(event) => setNoScore(event.target.checked)} />
          {copy.noScore}
        </label>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {state && <div className="coop-game-panel">
        <div className="coop-round-topline">
          <span>{copy.round} {state.round || 1} / {state.rounds}</span>
          <span>{copy.score}: {state.scores["player-1"]}</span>
        </div>
        {state.currentCard && state.phase !== "complete" && <div className="coop-round-result">
          <span className="eyebrow">{state.currentCard.category.toUpperCase()}</span>
          <h2>{state.currentCard.prompt[settings.locale]}</h2>
        </div>}
        {(state.phase === "player-1-selecting" || state.phase === "player-2-selecting") && <>
          <h2>{playerName(currentPlayer)} · {copy.choose}</h2>
          <div className="coop-choice-grid crazy-choice-grid">
            {CHOICES.map((choice) => <button key={choice} type="button" className="coop-choice" aria-label={playerName(currentPlayer) + ": " + getCrazyChoiceLabel(state.currentCard!, choice, settings.locale)} onClick={() => action((current) => submitCrazyChoice(current, currentPlayer, choice))}>
              <span aria-hidden="true">{choice === "a" ? "🅰️" : "🅱️"}</span>
              <strong>{getCrazyChoiceLabel(state.currentCard!, choice, settings.locale)}</strong>
            </button>)}
          </div>
          <div className="coop-game-actions">
            <button type="button" className="button button-secondary" onClick={() => action(skipCrazyRound)}><SkipForward size={16} />{copy.skip}</button>
            <button type="button" className="button button-secondary" onClick={() => action(finishCrazyChoices)}><Square size={16} />{copy.stop}</button>
          </div>
        </>}
        {state.phase === "handoff" && <>
          <div className="coop-game-handoff" role="status">
            <h2>{copy.handoff}</h2><p>{copy.handoffBody}</p>
            <button type="button" className="button button-primary" onClick={() => action(continueCrazyHandoff)}>{copy.continue}</button>
          </div>
          <div className="coop-game-actions">
            <button type="button" className="button button-secondary" onClick={() => action(skipCrazyRound)}><SkipForward size={16} />{copy.skip}</button>
            <button type="button" className="button button-secondary" onClick={() => action(finishCrazyChoices)}><Square size={16} />{copy.stop}</button>
          </div>
        </>}
        {state.phase === "revealed" && outcome && <>
          <h2>{copy.reveal}</h2>
          <div className="coop-choice-reveal">
            <div><small>{copy.p1}</small><strong>{getCrazyChoiceLabel(state.currentCard!, outcome.choices["player-1"], settings.locale)}</strong></div>
            <div><small>{copy.p2}</small><strong>{getCrazyChoiceLabel(state.currentCard!, outcome.choices["player-2"], settings.locale)}</strong></div>
          </div>
          <div className="coop-round-result" role="status">
            <strong>{outcome.matched ? copy.matched : copy.different}</strong>
            <p>{outcome.consequence[settings.locale]}</p>
            <small>{copy.points}: +{outcome.points}</small>
          </div>
          <div className="coop-game-actions">
            <button type="button" className="button button-primary" onClick={() => action(nextCrazyRound)}>{copy.next}</button>
            <button type="button" className="button button-secondary" onClick={() => action(finishCrazyChoices)}><Square size={16} />{copy.stop}</button>
          </div>
        </>}
        {state.history.length > 0 && <section className="coop-round-result" aria-label={copy.eventLog}>
          <h3>{copy.eventLog}</h3>
          <ol>{state.history.map((entry) => {
            const card = CRAZY_CHOICE_CARDS.find((item) => item.id === entry.cardId);
            return <li key={entry.round}>
              <strong>{copy.round} {entry.round}: {card?.prompt[settings.locale] ?? entry.cardId}</strong>
              <p>{copy.p1}: {card ? getCrazyChoiceLabel(card, entry.choices["player-1"], settings.locale) : entry.choices["player-1"]}</p>
              <p>{copy.p2}: {card ? getCrazyChoiceLabel(card, entry.choices["player-2"], settings.locale) : entry.choices["player-2"]}</p>
              <p>{entry.consequence[settings.locale]} (+{entry.points})</p>
            </li>;
          })}</ol>
        </section>}
        {state.phase === "complete" && <>
          <h2>{copy.complete}</h2>
          <p role="status">{copy.total}: {state.scores["player-1"]}</p>
          <p>{copy.skipped}: {state.skipped}</p>
          <button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.rematch}</button>
        </>}
        {isActive && <div className="memory-progress"><span>{copy.skipped}: {state.skipped}</span><span>{state.noScore ? copy.noScore : copy.score + ": " + state.scores["player-1"]}</span></div>}
      </div>}
    </section>
  );
}

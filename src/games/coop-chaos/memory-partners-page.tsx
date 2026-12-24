import { useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  createMemoryGame,
  flipMemoryCard,
  hideMemoryMismatch,
  isMemoryCardVisible,
  isMemoryMismatch,
  type MemoryGameState,
} from "./memory-partners";
import "./coop-chaos.css";

const SYMBOLS = ["🌙", "🌻", "🎈", "🐢", "🚀", "🍋", "🎧", "🏰"] as const;

export function MemoryPartnersPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const gameDefinition = getGame("memory-partners");
  const [pairCount, setPairCount] = useState(6);
  const [seed, setSeed] = useState(0);
  const [game, setGame] = useState<MemoryGameState | null>(null);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "یک مأموریت حافظه مشترک" : "A shared memory mission",
    intro: fa ? "با همکاری هم جفت‌های یکسان را پیدا کنید. نوبت‌بندی و محدودیت زمانی وجود ندارد؛ هدف، کامل کردن صفحه با کمترین حرکت است." : "Work together to find matching pairs. There are no turns or time pressure; complete the board in as few moves as you can.",
    pairs: fa ? "تعداد جفت‌ها" : "Number of pairs",
    start: fa ? "شروع بازی" : "Start game",
    moves: fa ? "حرکت‌ها" : "Moves",
    matched: fa ? "جفت‌های پیدا شده" : "Pairs found",
    hide: fa ? "پنهان کردن کارت‌ها" : "Hide cards",
    mismatch: fa ? "این دو کارت یکسان نیستند. حالا با هم کارت‌ها را پنهان کنید و ادامه دهید." : "These cards do not match. Hide them together, then keep going.",
    won: fa ? "همه جفت‌ها را پیدا کردید. کار تیمی عالی بود!" : "You found every pair. Excellent teamwork!",
    rematch: fa ? "بازی دوباره" : "Play again",
    reveal: fa ? "نمایش کارت" : "Reveal card",
    matchedCard: fa ? "کارت آشکارشده" : "Visible card",
  };
  const start = () => {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    setGame(createMemoryGame(SYMBOLS.slice(0, pairCount), nextSeed));
  };
  if (!gameDefinition) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "بازی همکاری · دونفره" : "CO-OP GAME · TWO PLAYERS"}</span>
        <h1 id="coop-game-title">{gameDefinition.title[settings.locale]}</h1>
        <p>{gameDefinition.description[settings.locale]}</p>
      </header>
      {!game && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p>
        <label>{copy.pairs}
          <select value={pairCount} onChange={(event) => setPairCount(Number(event.target.value))}>
            <option value={6}>{fa ? "۶ جفت" : "6 pairs"}</option>
            <option value={8}>{fa ? "۸ جفت" : "8 pairs"}</option>
          </select>
        </label>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {game && <div className="coop-game-panel">
        <div className="memory-progress" role="status" aria-live="polite">
          <span>{copy.moves}: {game.moves}</span>
          <span>{copy.matched}: {game.matchedPairIds.length} / {game.cards.length / 2}</span>
        </div>
        {game.phase === "won" ? <><h2>{copy.won}</h2><button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.rematch}</button></> : <>
          <div className="memory-card-grid" role="group" aria-label={fa ? "صفحه کارت‌ها" : "Memory card board"}>
            {game.cards.map((card, index) => {
              const visible = isMemoryCardVisible(game, card);
              return <button key={card.id} type="button" className="memory-card" aria-label={visible ? (copy.matchedCard + " " + (index + 1) + ": " + card.symbol) : (copy.reveal + " " + (index + 1))} aria-pressed={visible} disabled={visible || game.openCardIds.length === 2} onClick={() => setGame((current) => current ? flipMemoryCard(current, card.id) : current)}>
                <span aria-hidden="true">{visible ? card.symbol : "?"}</span>
              </button>;
            })}
          </div>
          {isMemoryMismatch(game) && <div className="coop-round-result" role="status"><p>{copy.mismatch}</p><button type="button" className="button button-primary" onClick={() => setGame((current) => current ? hideMemoryMismatch(current) : current)}>{copy.hide}</button></div>}
        </>}
      </div>}
    </section>
  );
}

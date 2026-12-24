import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  createMemoryGame,
  flipMemoryCard,
  hideMemoryMismatch,
  isMemoryCardVisible,
  isMemoryMismatch,
  type MemoryGameMode,
  type MemoryGameState,
  type MemoryPlayer,
} from "./memory-partners";
import "./coop-chaos.css";

const SYMBOLS = ["🌙", "🌻", "🎈", "🐢", "🚀", "🍋", "🎧", "🏰", "🌊", "🦋", "⚽", "🎨"] as const;

export function MemoryPartnersPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const gameDefinition = getGame("memory-partners");
  const [pairCount, setPairCount] = useState(6);
  const [mode, setMode] = useState<MemoryGameMode>("shared");
  const [timeLimit, setTimeLimit] = useState<0 | 60>(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerRun, setTimerRun] = useState(0);
  const [seed, setSeed] = useState(0);
  const [game, setGame] = useState<MemoryGameState | null>(null);

  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "یک مأموریت حافظه مشترک" : "A shared memory mission",
    intro: fa ? "با همکاری هم جفت‌های یکسان را پیدا کنید. در حالت آزاد هر دو نفر هماهنگ انتخاب می‌کنند؛ در حالت نوبتی پس از هر تلاش نوبت عوض می‌شود." : "Work together to find matching pairs. Free mode lets both players coordinate; relay mode switches players after each pair attempt.",
    pairs: fa ? "اندازه صفحه و سختی" : "Board size and difficulty",
    coordinationMode: fa ? "حالت همکاری" : "Coordination mode",
    sharedMode: fa ? "همکاری آزاد" : "Free collaboration",
    relayMode: fa ? "نوبت‌های متناوب" : "Relay turns",
    timeMode: fa ? "زمان بازی" : "Time mode",
    noTimer: fa ? "بدون محدودیت زمان" : "No timer",
    timed: fa ? "چالش ۶۰ ثانیه‌ای" : "60-second challenge",
    timeLeft: fa ? "زمان باقی‌مانده" : "Time left",
    timeUp: fa ? "زمان تمام شد. دوباره تلاش کنید." : "Time is up. Try again.",
    turn: fa ? "نوبت" : "Turn",
    player1: fa ? "بازیکن اول" : "Player 1",
    player2: fa ? "بازیکن دوم" : "Player 2",
    start: fa ? "شروع بازی" : "Start game",
    moves: fa ? "حرکت‌ها" : "Moves",
    matched: fa ? "جفت‌های پیدا شده" : "Pairs found",
    hide: fa ? "پنهان کردن کارت‌ها" : "Hide cards",
    mismatch: fa ? "این دو کارت یکسان نیستند. حالا با هم کارت‌ها را پنهان کنید و ادامه دهید." : "These cards do not match. Hide them together, then keep going.",
    won: fa ? "همه جفت‌ها را پیدا کردید. کار تیمی عالی بود!" : "You found every pair. Excellent teamwork!",
    rematch: fa ? "بازی دوباره" : "Play again",
    reveal: fa ? "نمایش کارت" : "Reveal card",
    visibleCard: fa ? "کارت آشکارشده" : "Visible card",
    easy: fa ? "۶ جفت · آسان" : "6 pairs · Easy",
    normal: fa ? "۸ جفت · متوسط" : "8 pairs · Normal",
    hard: fa ? "۱۰ جفت · سخت" : "10 pairs · Hard",
    expert: fa ? "۱۲ جفت · حرفه‌ای" : "12 pairs · Expert",
  };
  const playerName = (player: MemoryPlayer) => player === "player-1" ? copy.player1 : copy.player2;
  const gamePhase = game?.phase;
  const isTimeUp = Boolean(game && gamePhase === "playing" && timeLimit > 0 && timeLeft <= 0);

  useEffect(() => {
    if (gamePhase !== "playing" || timeLimit === 0 || timerRun === 0) return;
    let previous = Date.now();
    let timer = 0;
    timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = document.hidden ? 0 : Math.max(0, now - previous) / 1000;
      previous = now;
      setTimeLeft((current) => {
        if (current <= 0) {
          window.clearInterval(timer);
          return 0;
        }
        return Math.max(0, current - elapsed);
      });
    }, 250);
    const handleVisibilityChange = () => { previous = Date.now(); };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [gamePhase, timeLimit, timerRun]);

  const start = () => {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    setTimeLeft(timeLimit);
    setTimerRun((current) => current + 1);
    setGame(createMemoryGame(SYMBOLS.slice(0, pairCount), nextSeed, mode));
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
            <option value={6}>{copy.easy}</option>
            <option value={8}>{copy.normal}</option>
            <option value={10}>{copy.hard}</option>
            <option value={12}>{copy.expert}</option>
          </select>
        </label>
        <label>{copy.coordinationMode}
          <select value={mode} onChange={(event) => setMode(event.target.value as MemoryGameMode)}>
            <option value="shared">{copy.sharedMode}</option>
            <option value="relay">{copy.relayMode}</option>
          </select>
        </label>
        <label>{copy.timeMode}
          <select value={timeLimit} onChange={(event) => setTimeLimit(Number(event.target.value) as 0 | 60)}>
            <option value={0}>{copy.noTimer}</option>
            <option value={60}>{copy.timed}</option>
          </select>
        </label>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {game && <div className="coop-game-panel">
        <div className="memory-progress" role="status" aria-live="polite">
          <span>{copy.moves}: {game.moves}</span>
          <span>{copy.matched}: {game.matchedPairIds.length} / {game.cards.length / 2}</span>
          {game.mode === "relay" && <span>{copy.turn}: {playerName(game.activePlayer)}</span>}
          {timeLimit > 0 && <span>{copy.timeLeft}: {Math.ceil(timeLeft)}s</span>}
        </div>
        {game.phase === "won" ? <><h2>{copy.won}</h2><button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.rematch}</button></> : isTimeUp ? <><h2 role="status">{copy.timeUp}</h2><button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.rematch}</button></> : <>
          <div className="memory-card-grid" role="group" aria-label={fa ? "صفحه کارت‌ها" : "Memory card board"}>
            {game.cards.map((card, index) => {
              const visible = isMemoryCardVisible(game, card);
              return <button key={card.id} type="button" className="memory-card" aria-label={visible ? (copy.visibleCard + " " + (index + 1) + ": " + card.symbol) : (copy.reveal + " " + (index + 1))} aria-pressed={visible} disabled={visible || game.openCardIds.length === 2 || isTimeUp} onClick={() => setGame((current) => current ? flipMemoryCard(current, card.id) : current)}>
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

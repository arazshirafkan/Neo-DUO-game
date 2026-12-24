import { useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  createRpsRound,
  getSeriesTarget,
  getSeriesWinner,
  startRpsPlayerTwo,
  submitRpsChoice,
  type RpsChoice,
  type RpsMatchLength,
  type RpsPlayer,
  type RpsRoundState,
} from "./rock-paper-scissors-arena";
import "./coop-chaos.css";

const CHOICES: readonly { readonly id: RpsChoice; readonly emoji: string }[] = [
  { id: "rock", emoji: "✊" },
  { id: "paper", emoji: "✋" },
  { id: "scissors", emoji: "✌️" },
];

export function RockPaperScissorsArenaPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("rock-paper-scissors-arena");
  const [started, setStarted] = useState(false);
  const [bestOf, setBestOf] = useState<RpsMatchLength>(3);
  const [round, setRound] = useState<RpsRoundState>(() => createRpsRound());
  const [roundNumber, setRoundNumber] = useState(1);
  const [scores, setScores] = useState<Record<RpsPlayer, number>>({ "player-1": 0, "player-2": 0 });
  const [winner, setWinner] = useState<RpsPlayer | null>(null);

  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "مسابقه را تنظیم کنید" : "Set up the match",
    intro: fa ? "هر بازیکن انتخابش را پنهانی ثبت می‌کند. انتخاب اول تا زمانی که نفر دوم انتخاب کند مخفی می‌ماند." : "Each player locks in a private choice. Player one's choice stays hidden until player two has chosen.",
    matchLength: fa ? "تعداد دورهای مسابقه" : "Match length",
    start: fa ? "شروع مسابقه" : "Start match",
    firstTurn: fa ? "بازیکن اول، انتخاب کن" : "Player 1, make your choice",
    secondTurn: fa ? "بازیکن دوم، انتخاب کن" : "Player 2, make your choice",
    handoff: fa ? "نوبت بازیکن دوم" : "Player 2's turn",
    handoffBody: fa ? "انتخاب بازیکن اول پنهان است. دستگاه را به بازیکن دوم بدهید." : "Player one's choice is hidden. Pass the device to player two.",
    continue: fa ? "ادامه" : "Continue",
    rock: fa ? "سنگ" : "Rock",
    paper: fa ? "کاغذ" : "Paper",
    scissors: fa ? "قیچی" : "Scissors",
    round: fa ? "دور" : "Round",
    score: fa ? "امتیاز" : "Score",
    draw: fa ? "مساوی شد؛ امتیازی ثبت نمی‌شود." : "It's a draw. No point is awarded.",
    player1WinsRound: fa ? "بازیکن اول این دور را برد." : "Player 1 wins this round.",
    player2WinsRound: fa ? "بازیکن دوم این دور را برد." : "Player 2 wins this round.",
    player1WinsMatch: fa ? "بازیکن اول برنده مسابقه شد!" : "Player 1 wins the match!",
    player2WinsMatch: fa ? "بازیکن دوم برنده مسابقه شد!" : "Player 2 wins the match!",
    next: fa ? "دور بعد" : "Next round",
    rematch: fa ? "مسابقه دوباره" : "Play again",
    choose: fa ? "انتخاب" : "Choose",
    target: fa ? "امتیاز لازم برای برد" : "Points needed to win",
  };
  const choiceName = (choice: RpsChoice) => choice === "rock" ? copy.rock : choice === "paper" ? copy.paper : copy.scissors;
  const playerName = (player: RpsPlayer) => player === "player-1" ? (fa ? "بازیکن اول" : "Player 1") : (fa ? "بازیکن دوم" : "Player 2");
  const start = () => {
    setStarted(true);
    setRound(createRpsRound());
    setRoundNumber(1);
    setScores({ "player-1": 0, "player-2": 0 });
    setWinner(null);
  };
  const choose = (choice: RpsChoice) => {
    const player: RpsPlayer = round.phase === "player-1-selecting" ? "player-1" : "player-2";
    const next = submitRpsChoice(round, player, choice);
    if (next === round) return;
    if (next.phase === "revealed" && next.outcome && next.outcome !== "draw") {
      const nextScores = { ...scores, [next.outcome]: scores[next.outcome] + 1 };
      setScores(nextScores);
      setWinner(getSeriesWinner(nextScores, bestOf));
    }
    setRound(next);
  };
  const startNextRound = () => {
    setRound(createRpsRound());
    setRoundNumber((current) => current + 1);
  };

  if (!game) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "بازی رقابتی · دونفره" : "CHAOS & FUN · TWO PLAYERS"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!started && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p>
        <label>{copy.matchLength}
          <select value={bestOf} onChange={(event) => setBestOf(Number(event.target.value) as RpsMatchLength)}>
            <option value={3}>{fa ? "بهترین از ۳" : "Best of 3"}</option>
            <option value={5}>{fa ? "بهترین از ۵" : "Best of 5"}</option>
            <option value={7}>{fa ? "بهترین از ۷" : "Best of 7"}</option>
          </select>
        </label>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {started && <div className="coop-game-panel">
        <div className="coop-round-topline"><span>{copy.round} {roundNumber}</span><span>{copy.score}: {scores["player-1"]} – {scores["player-2"]}</span></div>
        <p>{copy.target}: {getSeriesTarget(bestOf)}</p>
        {round.phase === "player-1-selecting" && <>
          <h2>{copy.firstTurn}</h2>
          <div className="coop-choice-grid">{CHOICES.map((choice) => <button key={choice.id} type="button" className="coop-choice" aria-label={playerName("player-1") + ": " + choiceName(choice.id)} onClick={() => choose(choice.id)}><span aria-hidden="true">{choice.emoji}</span><span>{choiceName(choice.id)}</span></button>)}</div>
        </>}
        {round.phase === "handoff" && <div className="coop-game-handoff" role="status"><h2>{copy.handoff}</h2><p>{copy.handoffBody}</p><button type="button" className="button button-primary" onClick={() => setRound(startRpsPlayerTwo(round))}>{copy.continue}</button></div>}
        {round.phase === "player-2-selecting" && <>
          <h2>{copy.secondTurn}</h2>
          <div className="coop-choice-grid">{CHOICES.map((choice) => <button key={choice.id} type="button" className="coop-choice" aria-label={playerName("player-2") + ": " + choiceName(choice.id)} onClick={() => choose(choice.id)}><span aria-hidden="true">{choice.emoji}</span><span>{choiceName(choice.id)}</span></button>)}</div>
        </>}
        {round.phase === "revealed" && <>
          <h2>{fa ? "نتیجه دور" : "Round reveal"}</h2>
          <div className="coop-choice-reveal">
            <div><small>{playerName("player-1")}</small><strong>{CHOICES.find((item) => item.id === round.choices["player-1"])?.emoji} {choiceName(round.choices["player-1"]!)}</strong></div>
            <div><small>{playerName("player-2")}</small><strong>{CHOICES.find((item) => item.id === round.choices["player-2"])?.emoji} {choiceName(round.choices["player-2"]!)}</strong></div>
          </div>
          <p className="coop-round-result" role="status">{round.outcome === "draw" ? copy.draw : round.outcome === "player-1" ? copy.player1WinsRound : copy.player2WinsRound}</p>
          {winner ? <><h2>{winner === "player-1" ? copy.player1WinsMatch : copy.player2WinsMatch}</h2><button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.rematch}</button></> : <button type="button" className="button button-primary" onClick={startNextRound}>{copy.next}</button>}
        </>}
      </div>}
    </section>
  );
}

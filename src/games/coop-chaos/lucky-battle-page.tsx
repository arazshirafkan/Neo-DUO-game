import { useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  continueLuckyHandoff,
  createLuckyBattle,
  getLuckyEvent,
  getLuckyLegalActions,
  getLuckyWinner,
  LUCKY_EVENTS,
  nextLuckyRound,
  startLuckyBattle,
  submitLuckyAction,
  type LuckyAction,
  type LuckyBattleState,
  type LuckyPlayer,
} from "./lucky-battle";
import "./coop-chaos.css";

const ACTIONS: readonly LuckyAction[] = ["brace", "adapt", "boost"];

export function LuckyBattlePage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("lucky-battle");
  const [state, setState] = useState<LuckyBattleState | null>(null);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "آماده رقابت شانسی-استراتژیک؟" : "Ready for a strategy-meets-luck duel?",
    intro: fa ? "در هر دور یک رویداد مشترک و قابل مشاهده رخ می‌دهد. هر بازیکن مخفیانه واکنش خود را انتخاب می‌کند. انرژی محدود است، پس زمان درست برای ریسک را انتخاب کنید." : "A shared, visible event appears each round. Each player secretly chooses a response. Energy is limited, so choose when to take a risk.",
    start: fa ? "شروع نبرد" : "Start battle",
    round: fa ? "دور" : "Round",
    event: fa ? "رویداد این دور" : "Round event",
    score: fa ? "امتیاز" : "Score",
    energy: fa ? "انرژی" : "Energy",
    choose: fa ? "واکنش خود را انتخاب کن" : "Choose your response",
    p1: fa ? "بازیکن اول" : "Player 1",
    p2: fa ? "بازیکن دوم" : "Player 2",
    handoff: fa ? "نوبت بازیکن دوم" : "Player 2's turn",
    handoffBody: fa ? "انتخاب بازیکن اول پنهان است. دستگاه را به بازیکن دوم بدهید." : "Player one's choice is hidden. Pass the device to player two.",
    continue: fa ? "ادامه" : "Continue",
    brace: fa ? "دفاع" : "Brace",
    adapt: fa ? "سازگاری" : "Adapt",
    boost: fa ? "شتاب" : "Boost",
    braceHint: fa ? "بدون مصرف انرژی؛ یک واحد انرژی بازیابی می‌کند." : "Costs no energy and restores one energy.",
    adaptHint: fa ? "یک انرژی مصرف می‌کند." : "Costs one energy.",
    boostHint: fa ? "دو انرژی مصرف می‌کند؛ پرریسک و پربازده." : "Costs two energy; high risk, high reward.",
    reveal: fa ? "نتیجه دور" : "Round results",
    points: fa ? "امتیاز این دور" : "Round points",
    draw: fa ? "این دور مساوی شد." : "This round is a draw.",
    p1Wins: fa ? "بازیکن اول این دور را برد." : "Player 1 wins this round.",
    p2Wins: fa ? "بازیکن دوم این دور را برد." : "Player 2 wins this round.",
    next: fa ? "دور بعد" : "Next round",
    complete: fa ? "نبرد تمام شد" : "Battle complete",
    p1Champion: fa ? "بازیکن اول برنده شد!" : "Player 1 wins!",
    p2Champion: fa ? "بازیکن دوم برنده شد!" : "Player 2 wins!",
    overallDraw: fa ? "مسابقه مساوی شد!" : "The battle is a draw!",
    rematch: fa ? "نبرد دوباره" : "Play again",
    rules: fa ? "وزن رویدادها شفاف است؛ هیچ امتیاز یا نتیجه‌ای به پرداخت یا خرید وابسته نیست." : "Event weights are transparent. No score or outcome is tied to payment or purchases.",
    eventLog: fa ? "گزارش رویدادها" : "Event log",
  };
  const actionName = (action: LuckyAction) => action === "brace" ? copy.brace : action === "adapt" ? copy.adapt : copy.boost;
  const playerName = (player: LuckyPlayer) => player === "player-1" ? copy.p1 : copy.p2;
  const update = (transform: (current: LuckyBattleState) => LuckyBattleState) => setState((current) => current ? transform(current) : current);
  const start = () => setState(startLuckyBattle(createLuckyBattle((Date.now() >>> 0), 5)));
  const choose = (player: LuckyPlayer, action: LuckyAction) => update((current) => submitLuckyAction(current, player, action));
  const event = state ? getLuckyEvent(state) : null;
  const winner = state ? getLuckyWinner(state) : null;
  const currentPlayer: LuckyPlayer = state?.phase === "player-2-selecting" ? "player-2" : "player-1";
  const currentEnergy = state?.energy[currentPlayer] ?? 0;
  const legalActions = getLuckyLegalActions(currentEnergy);

  if (!game) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "آشوب و سرگرمی · رقابت استراتژیک" : "CHAOS & FUN · STRATEGY DUEL"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!state && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p><p>{copy.rules}</p>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {state && <div className="coop-game-panel">
        <div className="coop-round-topline">
          <span>{copy.round} {state.round || 1} / {state.rounds}</span>
          <span>{copy.score}: {state.scores["player-1"]} – {state.scores["player-2"]}</span>
        </div>
        <div className="coop-round-topline">
          <span>{copy.p1} · {copy.energy}: {state.energy["player-1"]}</span>
          <span>{copy.p2} · {copy.energy}: {state.energy["player-2"]}</span>
        </div>
        {event && state.phase !== "complete" && <div className="coop-round-result">
          <span className="eyebrow">{copy.event}</span>
          <h2>{event.title[settings.locale]}</h2>
          <p>{event.description[settings.locale]}</p>
        </div>}
        {(state.phase === "player-1-selecting" || state.phase === "player-2-selecting") && <>
          <h2>{playerName(currentPlayer)} · {copy.choose}</h2>
          <div className="coop-choice-grid">
            {ACTIONS.map((action) => {
              const cost = action === "boost" ? 2 : action === "adapt" ? 1 : 0;
              const disabled = !legalActions.includes(action);
              const hint = action === "brace" ? copy.braceHint : action === "adapt" ? copy.adaptHint : copy.boostHint;
              return <button key={action} type="button" className="coop-choice" disabled={disabled} aria-label={playerName(currentPlayer) + ": " + actionName(action)} onClick={() => choose(currentPlayer, action)}>
                <span aria-hidden="true">{action === "brace" ? "🛡️" : action === "adapt" ? "🧭" : "⚡"}</span>
                <strong>{actionName(action)}</strong>
                <small>{hint}</small>
                <small>{fa ? "هزینه انرژی" : "Energy cost"}: {cost}</small>
              </button>;
            })}
          </div>
        </>}
        {state.phase === "handoff" && <div className="coop-game-handoff" role="status">
          <h2>{copy.handoff}</h2><p>{copy.handoffBody}</p>
          <button type="button" className="button button-primary" onClick={() => update(continueLuckyHandoff)}>{copy.continue}</button>
        </div>}
        {state.phase === "revealed" && state.history.length > 0 && <>
          <h2>{copy.reveal}</h2>
          <div className="coop-choice-reveal">
            {ACTIONS.includes(state.history[state.history.length - 1]!.choices["player-1"]) && <div><small>{copy.p1}</small><strong>{actionName(state.history[state.history.length - 1]!.choices["player-1"])}</strong><span>{copy.points}: +{state.history[state.history.length - 1]!.points["player-1"]}</span></div>}
            <div><small>{copy.p2}</small><strong>{actionName(state.history[state.history.length - 1]!.choices["player-2"])}</strong><span>{copy.points}: +{state.history[state.history.length - 1]!.points["player-2"]}</span></div>
          </div>
          <p className="coop-round-result" role="status">{state.history[state.history.length - 1]!.roundWinner === "draw" ? copy.draw : state.history[state.history.length - 1]!.roundWinner === "player-1" ? copy.p1Wins : copy.p2Wins}</p>
          <button type="button" className="button button-primary" onClick={() => update(nextLuckyRound)}>{copy.next}</button>
        </>}
        {state.history.length > 0 && <section className="coop-round-result" aria-label={copy.eventLog}>
          <h3>{copy.eventLog}</h3>
          <ol>
            {state.history.map((entry) => {
              const loggedEvent = LUCKY_EVENTS.find((item) => item.id === entry.eventId);
              return <li key={entry.round}>
                <strong>{copy.round} {entry.round}: {loggedEvent?.title[settings.locale] ?? entry.eventId}</strong>
                <p>{copy.p1}: {actionName(entry.choices["player-1"])} (+{entry.points["player-1"]}) · {copy.energy}: {entry.energy["player-1"]}</p>
                <p>{copy.p2}: {actionName(entry.choices["player-2"])} (+{entry.points["player-2"]}) · {copy.energy}: {entry.energy["player-2"]}</p>
              </li>;
            })}
          </ol>
        </section>}
        {state.phase === "complete" && <>
          <h2>{copy.complete}</h2>
          <p role="status">{winner === "draw" ? copy.overallDraw : winner === "player-1" ? copy.p1Champion : copy.p2Champion}</p>
          <p>{copy.score}: {state.scores["player-1"]} – {state.scores["player-2"]}</p>
          <button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.rematch}</button>
        </>}
      </div>}
    </section>
  );
}

import { useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  chooseTwinLane,
  chooseTwinSystem,
  createTwinControl,
  getTwinHazard,
  getTwinResult,
  nextTwinSector,
  passTwinControl,
  startTwinControl,
  type TwinControlState,
  type TwinLane,
  type TwinSystem,
} from "./twin-control";
import "./coop-chaos.css";

const LANES: readonly TwinLane[] = ["left", "center", "right"];
const SYSTEMS: readonly TwinSystem[] = ["shield", "scan", "boost"];

export function TwinControlPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("twin-control");
  const [state, setState] = useState<TwinControlState | null>(null);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "یک وسیله، دو کنترل‌کننده" : "One machine. Two controllers.",
    intro: fa ? "بازیکن اول مسیر را هدایت می‌کند و بازیکن دوم سیستم مناسب را انتخاب می‌کند. برای عبور از پنج منطقه، هماهنگ تصمیم بگیرید." : "Player one steers the route. Player two operates the machine systems. Coordinate your decisions to cross five sectors.",
    start: fa ? "شروع مأموریت" : "Start mission",
    sector: fa ? "منطقه" : "Sector",
    health: fa ? "سلامت وسیله" : "Machine health",
    score: fa ? "امتیاز تیم" : "Team score",
    hazard: fa ? "مانع پیش رو" : "Upcoming hazard",
    navigator: fa ? "بازیکن اول · هدایتگر" : "Player 1 · Navigator",
    engineer: fa ? "بازیکن دوم · مهندس سیستم" : "Player 2 · Systems engineer",
    chooseLane: fa ? "مسیر حرکت را انتخاب کن" : "Choose the route",
    left: fa ? "چپ" : "Left",
    center: fa ? "مرکز" : "Center",
    right: fa ? "راست" : "Right",
    handoff: fa ? "نوبت مهندس سیستم" : "Systems engineer's turn",
    handoffBody: fa ? "انتخاب مسیر ثبت شد. دستگاه را به بازیکن دوم بدهید تا سیستم مناسب را انتخاب کند." : "The route is locked in. Pass the device to player two to operate the systems.",
    continue: fa ? "تحویل گرفتم" : "Take control",
    chooseSystem: fa ? "سیستم مناسب را فعال کن" : "Choose a system",
    shield: fa ? "سپر" : "Shield",
    scan: fa ? "اسکن" : "Scan",
    boost: fa ? "شتاب" : "Boost",
    shieldHint: fa ? "ضربه و برخورد را مهار می‌کند." : "Absorbs impact and stabilizes crossings.",
    scanHint: fa ? "سیگنال‌ها و الگوهای پنهان را می‌خواند." : "Reads hidden signals and patterns.",
    boostHint: fa ? "از مسیرهای انرژی و پنجره‌های زمانی عبور می‌کند." : "Crosses energy gates and timed openings.",
    resolved: fa ? "نتیجه همکاری" : "Team result",
    avoided: fa ? "مسیر خطر را دور زدید. عبور امن!" : "You avoided the hazard. Safe passage!",
    overcome: fa ? "هماهنگی عالی! مانع را با موفقیت پشت سر گذاشتید." : "Perfect coordination! You overcame the hazard.",
    hit: fa ? "انتخاب سیستم مناسب نبود و وسیله آسیب دید." : "The system was not the right match. The machine took damage.",
    next: fa ? "منطقه بعدی" : "Next sector",
    success: fa ? "مأموریت با موفقیت تمام شد!" : "Mission complete!",
    successBody: fa ? "با همکاری هم از تمام مناطق عبور کردید." : "You coordinated every sector and made it through together.",
    failed: fa ? "وسیله از کار افتاد" : "The machine broke down",
    failedBody: fa ? "سلامت وسیله تمام شد. مسیر دیگری انتخاب کنید و دوباره تلاش کنید." : "The machine ran out of health. Try a different route and coordinate your systems.",
    retry: fa ? "تلاش دوباره" : "Try again",
    rules: fa ? "هر منطقه یک مسیر خطرناک و یک پاسخ سیستمی مناسب دارد. می‌توانید مسیر خطر را دور بزنید یا با سیستم درست از آن عبور کنید." : "Every sector has one hazardous lane and one matching system response. Avoid the lane or coordinate the correct system to overcome it.",
    resultScore: fa ? "امتیاز نهایی" : "Final score",
    resultHealth: fa ? "سلامت باقی‌مانده" : "Health remaining",
  };
  const laneName = (lane: TwinLane) => lane === "left" ? copy.left : lane === "center" ? copy.center : copy.right;
  const systemName = (system: TwinSystem) => system === "shield" ? copy.shield : system === "scan" ? copy.scan : copy.boost;
  const systemHint = (system: TwinSystem) => system === "shield" ? copy.shieldHint : system === "scan" ? copy.scanHint : copy.boostHint;
  const update = (transform: (current: TwinControlState) => TwinControlState) => setState((current) => current ? transform(current) : current);
  const start = () => setState(startTwinControl(createTwinControl(Date.now() >>> 0)));
  const hazard = state ? getTwinHazard(state) : null;
  const result = state ? getTwinResult(state) : null;
  const lastResult = state?.history[state.history.length - 1];

  if (!game) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "همکاری دونفره · هماهنگی" : "CO-OP · COORDINATION"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!state && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p><p>{copy.rules}</p>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {state && <div className="coop-game-panel">
        <div className="memory-progress" aria-live="polite">
          <span>{copy.sector}: {Math.min(state.sector, state.sectors.length)} / {state.sectors.length}</span>
          <span>{copy.score}: {state.score}</span>
          <span>{copy.health}: {"♥".repeat(state.health)}{"♡".repeat(3 - state.health)}</span>
        </div>
        {hazard && state.phase !== "complete" && state.phase !== "failed" && <div className="coop-round-result">
          <span className="eyebrow">{copy.hazard}</span>
          <h2>{hazard.title[settings.locale]}</h2>
          <p>{hazard.description[settings.locale]}</p>
        </div>}
        {state.phase === "navigator-selecting" && <>
          <h2>{copy.navigator}</h2><p>{copy.chooseLane}</p>
          <div className="coop-choice-grid twin-lane-grid">
            {LANES.map((lane) => <button key={lane} type="button" className="coop-choice" onClick={() => update((current) => chooseTwinLane(current, lane))}>
              <span aria-hidden="true">{lane === "left" ? "⬅️" : lane === "center" ? "⬆️" : "➡️"}</span><strong>{laneName(lane)}</strong>
            </button>)}
          </div>
        </>}
        {state.phase === "handoff" && <div className="coop-game-handoff" role="status">
          <h2>{copy.handoff}</h2><p>{copy.handoffBody}</p>
          <button type="button" className="button button-primary" onClick={() => update(passTwinControl)}>{copy.continue}</button>
        </div>}
        {state.phase === "engineer-selecting" && <>
          <h2>{copy.engineer}</h2><p>{copy.chooseSystem}</p>
          <div className="coop-choice-grid">
            {SYSTEMS.map((system) => <button key={system} type="button" className="coop-choice" onClick={() => update((current) => chooseTwinSystem(current, system))}>
              <span aria-hidden="true">{system === "shield" ? "🛡️" : system === "scan" ? "📡" : "⚡"}</span>
              <strong>{systemName(system)}</strong><small>{systemHint(system)}</small>
            </button>)}
          </div>
        </>}
        {state.phase === "resolved" && lastResult && <>
          <h2>{copy.resolved}</h2>
          <div className="coop-round-result" role="status">
            <p>{lastResult.outcome === "avoided" ? copy.avoided : lastResult.outcome === "overcome" ? copy.overcome : copy.hit}</p>
            <p>{copy.resultScore}: +{lastResult.points}</p>
            <p>{copy.health}: {lastResult.health} / 3</p>
          </div>
          <button type="button" className="button button-primary" onClick={() => update(nextTwinSector)}>{copy.next}</button>
        </>}
        {result === "success" && <>
          <h2>{copy.success}</h2><p>{copy.successBody}</p>
          <div className="coop-round-result">{copy.resultScore}: {state.score} · {copy.resultHealth}: {state.health} / 3</div>
          <button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.retry}</button>
        </>}
        {result === "needs-retry" && <>
          <h2>{copy.failed}</h2><p>{copy.failedBody}</p>
          <div className="coop-round-result">{copy.resultScore}: {state.score}</div>
          <button type="button" className="button button-primary" onClick={start}><RefreshCw size={16} />{copy.retry}</button>
        </>}
      </div>}
    </section>
  );
}

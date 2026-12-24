import { useState } from "react";
import { ArrowLeft, Flag, RefreshCw, Square } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  MISSION_DEFINITIONS,
  MISSION_EVENTS,
  continueSharedMission,
  createSharedMission,
  getLegalMissionActions,
  getMissionDefinition,
  startSharedMission,
  stopSharedMission,
  submitMissionAction,
  type MissionAction,
  type MissionId,
  type MissionPlayer,
  type SharedMissionState,
} from "./shared-mission";
import "./coop-chaos.css";

const ACTIONS: readonly MissionAction[] = ["scout", "build", "repair", "coordinate", "rest"];

export function SharedMissionPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("shared-mission");
  const [state, setState] = useState<SharedMissionState | null>(null);
  const [missionId, setMissionId] = useState<MissionId>("lighthouse");
  const [seed, setSeed] = useState(() => Date.now() >>> 0);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "برای یک مأموریت تیمی آماده‌اید؟" : "Ready for a team mission?",
    intro: fa ? "یک هدف مشترک انتخاب کنید. در شش نوبت، بازیکنان به‌نوبت از انرژی، تدارکات و روحیه تیم استفاده می‌کنند. رویدادهای تصادفی وزن و اثر مشخص دارند و تمام اتفاق‌ها در گزارش ثبت می‌شوند." : "Choose a shared objective. Across six turns, players take alternating actions using team energy, supplies and morale. Random events have published weights and visible effects; every turn is logged.",
    start: fa ? "شروع مأموریت" : "Start mission",
    mission: fa ? "انتخاب مأموریت" : "Choose a mission",
    player1: fa ? "بازیکن اول" : "Player 1",
    player2: fa ? "بازیکن دوم" : "Player 2",
    turn: fa ? "نوبت" : "Turn",
    remaining: fa ? "اقدام باقی‌مانده" : "Actions remaining",
    progress: fa ? "پیشرفت" : "Progress",
    supplies: fa ? "تدارکات" : "Supplies",
    energy: fa ? "انرژی" : "Energy",
    morale: fa ? "روحیه" : "Morale",
    choose: fa ? "اقدام بعدی تیم را انتخاب کن" : "Choose the team's next action",
    scout: fa ? "شناسایی" : "Scout",
    scoutHint: fa ? "۱ انرژی مصرف می‌کند و ۲ پیشرفت می‌دهد." : "Costs 1 energy and adds 2 progress.",
    build: fa ? "ساخت‌وساز" : "Build",
    buildHint: fa ? "۲ تدارکات مصرف می‌کند و ۳ پیشرفت می‌دهد." : "Costs 2 supplies and adds 3 progress.",
    repair: fa ? "تعمیر" : "Repair",
    repairHint: fa ? "۱ تدارکات مصرف می‌کند، ۱ پیشرفت و ۱ روحیه می‌دهد." : "Costs 1 supply, adds 1 progress and 1 morale.",
    coordinate: fa ? "هماهنگی" : "Coordinate",
    coordinateHint: fa ? "۱ انرژی و ۱ روحیه مصرف می‌کند و ۳ پیشرفت می‌دهد." : "Costs 1 energy and 1 morale; adds 3 progress.",
    rest: fa ? "استراحت" : "Rest",
    restHint: fa ? "۲ انرژی و ۱ روحیه بازیابی می‌کند." : "Restores 2 energy and 1 morale.",
    next: fa ? "ادامه مأموریت" : "Continue mission",
    lastTurn: fa ? "گزارش اقدام" : "Turn report",
    event: fa ? "رویداد" : "Event",
    success: fa ? "مأموریت با موفقیت انجام شد!" : "Mission accomplished!",
    failed: fa ? "زمان تمام شد؛ مأموریت کامل نشد." : "The action budget ran out. Mission incomplete.",
    stopped: fa ? "مأموریت متوقف شد." : "Mission stopped.",
    log: fa ? "گزارش کامل مأموریت" : "Mission log",
    stop: fa ? "توقف مأموریت" : "Stop mission",
    again: fa ? "مأموریت جدید" : "New mission",
    weights: fa ? "وزن رویدادها: مسیر باز ۳، ذخیره تدارکات ۲، روحیه تیمی ۲، خستگی ۱." : "Event weights: Clear route 3, Supply cache 2, Team spirit 2, Long shift 1.",
  };
  const actionName = (action: MissionAction) => action === "scout" ? copy.scout : action === "build" ? copy.build : action === "repair" ? copy.repair : action === "coordinate" ? copy.coordinate : copy.rest;
  const actionHint = (action: MissionAction) => action === "scout" ? copy.scoutHint : action === "build" ? copy.buildHint : action === "repair" ? copy.repairHint : action === "coordinate" ? copy.coordinateHint : copy.restHint;
  const playerName = (player: MissionPlayer) => player === "player-1" ? copy.player1 : copy.player2;
  const update = (transform: (current: SharedMissionState) => SharedMissionState) => setState((current) => current ? transform(current) : current);
  const start = () => {
    const next = startSharedMission(createSharedMission(seed, missionId));
    setState(next);
  };
  const currentPlayer: MissionPlayer = state?.activePlayer ?? "player-1";
  const mission = state ? getMissionDefinition(state.missionId) : null;
  const legal = state ? getLegalMissionActions(state) : [];
  const lastEvent = state?.lastRecord ? MISSION_EVENTS.find((event) => event.id === state.lastRecord?.event) : null;

  if (!game) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "همکاری و آشوب · برنامه‌ریزی تیمی" : "CO-OP & CHAOS · TEAM STRATEGY"}</span>
        <h1 id="coop-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>
      {!state && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p>
        <label>{copy.mission}
          <select value={missionId} onChange={(event) => setMissionId(event.target.value as MissionId)}>
            {MISSION_DEFINITIONS.map((item) => <option key={item.id} value={item.id}>{item.title[settings.locale]}</option>)}
          </select>
        </label>
        <p>{getMissionDefinition(missionId).brief[settings.locale]}</p>
        <p>{copy.weights}</p>
        <button type="button" className="button button-primary" onClick={start}><Flag size={16} />{copy.start}</button>
      </div>}
      {state && mission && <div className="coop-game-panel">
        <div className="coop-round-topline">
          <span>{mission.title[settings.locale]}</span>
          <span>{copy.remaining}: {state.actionsRemaining}</span>
        </div>
        <div className="coop-round-topline">
          <span>{copy.progress}: {state.progress} / {state.target}</span>
          <span>{copy.supplies}: {state.supplies} · {copy.energy}: {state.energy} · {copy.morale}: {state.morale}</span>
        </div>
        {state.phase === "player-1-selecting" || state.phase === "player-2-selecting" ? <>
          <h2>{playerName(currentPlayer)} · {copy.choose}</h2>
          <div className="coop-choice-grid">
            {ACTIONS.map((action) => <button key={action} type="button" className="coop-choice" disabled={!legal.includes(action)} aria-label={actionName(action)} onClick={() => update((current) => submitMissionAction(current, currentPlayer, action))}>
              <span aria-hidden="true">{action === "scout" ? "🧭" : action === "build" ? "🧱" : action === "repair" ? "🛠️" : action === "coordinate" ? "🤝" : "🌿"}</span>
              <strong>{actionName(action)}</strong>
              <small>{actionHint(action)}</small>
            </button>)}
          </div>
        </> : null}
        {state.phase === "resolved" && state.lastRecord && <div className="coop-round-result" role="status">
          <span className="eyebrow">{copy.lastTurn} · {copy.turn} {state.lastRecord.turn}</span>
          <h2>{playerName(state.lastRecord.player)}: {actionName(state.lastRecord.action)}</h2>
          {lastEvent && <><strong>{copy.event}: {lastEvent.title[settings.locale]}</strong><p>{lastEvent.description[settings.locale]}</p></>}
          <p>{copy.progress}: {state.lastRecord.progress} / {state.target} · {copy.supplies}: {state.lastRecord.supplies} · {copy.energy}: {state.lastRecord.energy} · {copy.morale}: {state.lastRecord.morale}</p>
          <button type="button" className="button button-primary" onClick={() => update(continueSharedMission)}>{copy.next}</button>
        </div>}
        {state.phase === "complete" && <>
          <h2>{state.result === "success" ? copy.success : state.result === "failed" ? copy.failed : copy.stopped}</h2>
          <p role="status">{copy.progress}: {state.progress} / {state.target}</p>
          <p>{copy.remaining}: {state.actionsRemaining}</p>
          <button type="button" className="button button-primary" onClick={() => { setSeed((value) => (value + 1) >>> 0); setState(null); }}><RefreshCw size={16} />{copy.again}</button>
        </>}
        {state.history.length > 0 && <section className="coop-round-result" aria-label={copy.log}>
          <h3>{copy.log}</h3>
          <ol>{state.history.map((record) => {
            const event = MISSION_EVENTS.find((item) => item.id === record.event);
            return <li key={record.turn}>
              <strong>{copy.turn} {record.turn} · {playerName(record.player)} · {actionName(record.action)}</strong>
              <p>{event?.title[settings.locale]}: {event?.description[settings.locale]}</p>
              <p>{copy.progress}: {record.progress} · {copy.supplies}: {record.supplies} · {copy.energy}: {record.energy} · {copy.morale}: {record.morale}</p>
            </li>;
          })}</ol>
        </section>}
        {state.phase !== "complete" && <button type="button" className="button button-secondary" onClick={() => update(stopSharedMission)}><Square size={16} />{copy.stop}</button>}
      </div>}
    </section>
  );
}

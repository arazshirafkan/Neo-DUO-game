import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import {
  createEscapeSession,
  getCurrentEscapeRoom,
  getEscapeRooms,
  getEscapeScore,
  nextEscapeRoom,
  openEscapeLock,
  passEscapeClue,
  restoreEscapeSession,
  serializeEscapeSession,
  setEscapeCode,
  startEscapeSession,
  submitEscapeCode,
  useEscapeHint,
  type EscapeDifficulty,
  type EscapeSessionState,
} from "./escape-together";
import "./coop-chaos.css";

const STORAGE_KEY = "araz-duo:escape-together:v1";

function readSavedSession(): { session: EscapeSessionState | null; restored: boolean } {
  try {
    const session = restoreEscapeSession(localStorage.getItem(STORAGE_KEY));
    return { session, restored: Boolean(session) };
  } catch {
    return { session: null, restored: false };
  }
}

export function EscapeTogetherPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const gameDefinition = getGame("escape-together");
  const [difficulty, setDifficulty] = useState<EscapeDifficulty>("quick");
  const [initialSession] = useState(readSavedSession);
  const [session, setSession] = useState<EscapeSessionState | null>(() => initialSession.session);
  const [restored, setRestored] = useState(() => initialSession.restored);

  useEffect(() => {
    try {
      if (session) localStorage.setItem(STORAGE_KEY, serializeEscapeSession(session));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The room remains playable in memory if browser storage is unavailable.
    }
  }, [session]);

  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    setup: fa ? "تیم فرار را آماده کنید" : "Prepare your escape team",
    intro: fa ? "هر بازیکن یک سرنخ جداگانه می‌بیند. سرنخ‌ها را با هم ترکیب کنید تا قفل هر اتاق را باز کنید." : "Each player receives a separate clue. Share what you learn and combine both clues to unlock each room.",
    difficulty: fa ? "طول مأموریت" : "Challenge length",
    quick: fa ? "مسیر کوتاه · ۳ اتاق" : "Quick route · 3 rooms",
    full: fa ? "مسیر کامل · ۵ اتاق" : "Full route · 5 rooms",
    start: fa ? "شروع مأموریت" : "Start escape",
    player1: fa ? "سرنخ بازیکن اول" : "Player 1's clue",
    player2: fa ? "سرنخ بازیکن دوم" : "Player 2's clue",
    pass: fa ? "تحویل دستگاه به بازیکن دوم" : "Pass device to player 2",
    openLock: fa ? "رفتن به قفل" : "Open the lock",
    lock: fa ? "رمز دو رقمی" : "Two-digit lock code",
    unlock: fa ? "باز کردن قفل" : "Unlock",
    wrong: fa ? "این رمز درست نیست. دوباره با هم فکر کنید." : "That code is not correct. Work together and try again.",
    hint: fa ? "دریافت راهنمایی" : "Use a hint",
    hintUsed: fa ? "راهنمای این اتاق:" : "Room hint:",
    solved: fa ? "قفل باز شد. تیم عالی عمل کرد!" : "Lock opened. Great teamwork!",
    next: fa ? "اتاق بعدی" : "Next room",
    complete: fa ? "همه اتاق‌ها را با موفقیت پشت سر گذاشتید!" : "You escaped every room together!",
    score: fa ? "امتیاز تیم" : "Team score",
    room: fa ? "اتاق" : "Room",
    restart: fa ? "شروع دوباره" : "Start over",
    progress: fa ? "پیشرفت ذخیره‌شده بازیابی شد." : "Saved progress restored.",
  };
  const room = session ? getCurrentEscapeRoom(session) : null;
  const rooms = session ? getEscapeRooms(session.difficulty) : [];
  const score = session ? getEscapeScore(session) : 0;

  const start = () => {
    setRestored(false);
    setSession(startEscapeSession(createEscapeSession(difficulty)));
  };
  const update = (transform: (state: EscapeSessionState) => EscapeSessionState) => {
    setSession((current) => current ? transform(current) : current);
  };

  if (!gameDefinition) return null;
  return (
    <section className="coop-game page-stack" aria-labelledby="coop-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="coop-game-header">
        <span className="eyebrow">{fa ? "بازی همکاری · حل معما" : "CO-OP GAME · PUZZLE ESCAPE"}</span>
        <h1 id="coop-game-title">{gameDefinition.title[settings.locale]}</h1>
        <p>{gameDefinition.description[settings.locale]}</p>
      </header>
      {!session && <div className="coop-game-panel">
        <h2>{copy.setup}</h2><p>{copy.intro}</p>
        <label>{copy.difficulty}
          <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as EscapeDifficulty)}>
            <option value="quick">{copy.quick}</option>
            <option value="full">{copy.full}</option>
          </select>
        </label>
        <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
      </div>}
      {session && room && <div className="coop-game-panel">
        <div className="memory-progress" role="status" aria-live="polite">
          <span>{copy.room} {session.roomIndex + 1} / {rooms.length}</span>
          <span>{copy.score}: {score}</span>
        </div>
        {session.phase === "ready" && <button type="button" className="button button-primary" onClick={() => update(startEscapeSession)}>{copy.start}</button>}
        {session.phase === "player-1-clue" && <>
          <h2>{room.title[settings.locale]}</h2>
          <p>{copy.player1}</p>
          <div className="coop-round-result">{room.player1Clue[settings.locale]}</div>
          <button type="button" className="button button-primary" onClick={() => update(passEscapeClue)}>{copy.pass}</button>
        </>}
        {session.phase === "player-2-clue" && <>
          <h2>{room.title[settings.locale]}</h2>
          <p>{copy.player2}</p>
          <div className="coop-round-result">{room.player2Clue[settings.locale]}</div>
          <button type="button" className="button button-primary" onClick={() => update(openEscapeLock)}>{copy.openLock}</button>
        </>}
        {session.phase === "solving" && <>
          <h2>{room.title[settings.locale]}</h2>
          <label>{copy.lock}
            <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={2} value={session.codeInput} onChange={(event) => update((state) => setEscapeCode(state, event.target.value))} />
          </label>
          {session.lastAttemptCorrect === false && <p className="coop-round-result" role="alert">{copy.wrong}</p>}
          {session.hintUsed && <p className="coop-round-result" role="status">{copy.hintUsed} {room.hint[settings.locale]}</p>}
          <div className="coop-game-actions">
            <button type="button" className="button button-primary" disabled={session.codeInput.length !== 2} onClick={() => update(submitEscapeCode)}>{copy.unlock}</button>
            {!session.hintUsed && <button type="button" className="button button-secondary" onClick={() => update(useEscapeHint)}>{copy.hint}</button>}
          </div>
        </>}
        {session.phase === "solved" && <>
          <h2>{copy.solved}</h2>
          <button type="button" className="button button-primary" onClick={() => update(nextEscapeRoom)}>{copy.next}</button>
        </>}
        {session.phase === "complete" && <>
          <h2>{copy.complete}</h2>
          <p>{copy.score}: {score}</p>
          <button type="button" className="button button-primary" onClick={() => { setRestored(false); setSession(null); }}><RefreshCw size={16} />{copy.restart}</button>
        </>}
      </div>}
      {restored && session && <p className="caption">{copy.progress}</p>}
    </section>
  );
}

import { useReducer, useState } from "react";
import { ArrowLeft, CheckCircle2, RefreshCw, SkipForward, X } from "lucide-react";
import { getGame } from "../../catalog/game-catalog";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { createSocialSession, reduceSocialSession } from "./shared/session";
import { WHO_KNOWS_WHO_CARDS } from "./who-knows-who-content";
import { normalizeSocialAnswer } from "./shared/normalize-answer";
import "./social-game.css";

const initialSession = () => createSocialSession("who-knows-who", 5);

export function WhoKnowsWhoPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const game = getGame("who-knows-who");
  const [session, dispatch] = useReducer(reduceSocialSession, undefined, initialSession);
  const [answer, setAnswer] = useState("");
  const [lastSubmitted, setLastSubmitted] = useState("");
  const [roundCount, setRoundCount] = useState(5);
  const [handoffReady, setHandoffReady] = useState(false);
  const [scores, setScores] = useState({ "player-1": 0, "player-2": 0 });
  const [playerNames, setPlayerNames] = useState({ "player-1": fa ? "بازیکن اول" : "Player 1", "player-2": fa ? "بازیکن دوم" : "Player 2" });
  const copy = {
    setup: fa ? "ببینید چقدر همدیگر را می‌شناسید" : "Find out how well you know each other",
    intro: fa ? "یک نفر حدس می‌زند و نفر دیگر پاسخ واقعی خودش را می‌نویسد. پاسخ‌ها فقط بعد از ثبت هر دو نفر آشکار می‌شوند." : "One player predicts. The other gives their own answer. Neither answer is revealed until both players submit.",
    start: fa ? "شروع بازی" : "Start game",
    round: fa ? "دور" : "Round",
    predictor: fa ? "حدس‌زننده" : "Predictor",
    subject: fa ? "صاحب پاسخ" : "Answer owner",
    yourTurn: fa ? "نوبت شماست" : "Your turn",
    prompt: fa ? "پرسش" : "Prompt",
    placeholder: fa ? "پاسخ خود را بنویسید…" : "Write your answer…",
    submit: fa ? "ثبت پاسخ خصوصی" : "Submit private answer",
    editAnswer: fa ? "ویرایش پاسخ من" : "Edit my answer",
    rounds: fa ? "تعداد دورها" : "Round count",
    handoff: fa ? "دستگاه را به نفر بعد بدهید" : "Pass the device to the next player",
    handoffBody: fa ? "پاسخ نفر قبلی پنهان می‌ماند. نفر بعدی می‌تواند بدون دیدن آن پاسخ خودش را ثبت کند." : "The previous answer stays hidden. The next player can submit without seeing it.",
    reveal: fa ? "نتیجه این دور" : "Round reveal",
    matched: fa ? "حدس درست بود! یک امتیاز." : "Correct prediction! One point.",
    missed: fa ? "این بار متفاوت بود. دور بعدی فرصت تازه‌ای است." : "Not a match this time. There is always another round.",
    next: fa ? "دور بعد" : "Next round",
    skip: fa ? "رد کردن پرسش" : "Skip prompt",
    stop: fa ? "پایان بازی" : "End game",
    finished: fa ? "بازی تمام شد" : "Game complete",
    rematch: fa ? "بازی دوباره" : "Play again",
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    score: fa ? "امتیاز" : "Score",
    player1: fa ? "بازیکن اول" : "Player 1",
    player2: fa ? "بازیکن دوم" : "Player 2",
  };
  const predictor = session.round % 2 === 1 ? "player-1" : "player-2";
  const subject = predictor === "player-1" ? "player-2" : "player-1";
  const activeName = session.activePlayer === "player-1" ? playerNames["player-1"] : playerNames["player-2"];
  const visibleAnswers = session.answers;
  const isMatch = session.phase === "revealed" && normalizeSocialAnswer(session.answers[predictor] ?? "") === normalizeSocialAnswer(session.answers[subject] ?? "");

  const start = () => {
    setScores({ "player-1": 0, "player-2": 0 });
    setAnswer("");
    setLastSubmitted("");
    setHandoffReady(false);
    dispatch({ type: "start", cards: WHO_KNOWS_WHO_CARDS, rounds: roundCount });
  };
  const submit = () => {
    if (!answer.trim()) return;
    const isFirstSubmission = session.answers["player-1"] === undefined && session.answers["player-2"] === undefined;
    const wasSecond = session.answers[predictor] !== undefined;
    dispatch({ type: "submit", player: session.activePlayer, answer });
    if (wasSecond && normalizeSocialAnswer(session.answers[predictor] ?? "") === normalizeSocialAnswer(answer)) {
      setScores((current) => ({ ...current, [predictor]: current[predictor] + 1 }));
    }
    setHandoffReady(isFirstSubmission);
    setLastSubmitted(isFirstSubmission ? answer : "");
    setAnswer("");
  };
  const editAnswer = () => {
    if (!lastSubmitted) return;
    dispatch({ type: "edit", player: predictor });
    setAnswer(lastSubmitted);
    setLastSubmitted("");
    setHandoffReady(false);
  };
  const next = () => {
    dispatch({ type: "next", cards: WHO_KNOWS_WHO_CARDS });
    setAnswer("");
    setLastSubmitted("");
    setHandoffReady(false);
  };
  const rematch = () => {
    dispatch({ type: "reset" });
    setScores({ "player-1": 0, "player-2": 0 });
    setAnswer("");
    setLastSubmitted("");
    setHandoffReady(false);
  };

  if (!game) return null;
  return (
    <section className="social-game page-stack" aria-labelledby="social-game-title">
      <a className="back-link" href="#/games"><ArrowLeft size={16} />{copy.back}</a>
      <header className="social-game-header">
        <span className="eyebrow">{fa ? "بازی مهمانی · دونفره" : "PARTY GAME · TWO PLAYERS"}</span>
        <h1 id="social-game-title">{game.title[settings.locale]}</h1>
        <p>{game.description[settings.locale]}</p>
      </header>

      {session.phase === "ready" && (
        <div className="social-game-panel">
          <h2>{copy.setup}</h2><p>{copy.intro}</p>
          <div className="social-player-fields">
            <label>{copy.player1}<input value={playerNames["player-1"]} maxLength={24} onChange={(event) => setPlayerNames((current) => ({ ...current, "player-1": event.target.value }))} /></label>
            <label>{copy.player2}<input value={playerNames["player-2"]} maxLength={24} onChange={(event) => setPlayerNames((current) => ({ ...current, "player-2": event.target.value }))} /></label>
            <label>{copy.rounds}<input aria-label={copy.rounds} type="number" min={1} max={WHO_KNOWS_WHO_CARDS.length} value={roundCount} onChange={(event) => setRoundCount(Math.max(1, Math.min(WHO_KNOWS_WHO_CARDS.length, Number(event.target.value) || 1)))} /></label>
          </div>
          <button type="button" className="button button-primary" onClick={start}>{copy.start}</button>
        </div>
      )}

      {session.phase === "answering" && session.currentCard && (
        <div className="social-game-panel">
          <div className="social-game-topline"><span>{copy.round} {session.round} / {session.rounds}</span><span>{copy.score}: {scores["player-1"]} – {scores["player-2"]}</span></div>
          {handoffReady ? (
            <div className="social-handoff" role="status">
              <h2>{copy.handoff}</h2><p>{copy.handoffBody}</p>
              <div className="social-game-actions"><button type="button" className="button button-primary" onClick={() => { setLastSubmitted(""); setHandoffReady(false); }}>{fa ? "ادامه" : "Continue"}</button><button type="button" className="button button-secondary" onClick={editAnswer}>{copy.editAnswer}</button></div>
            </div>
          ) : (
            <>
              <div className="social-player-badge">{copy.yourTurn}: <strong>{activeName}</strong></div>
              <span className="eyebrow">{copy.prompt}</span>
              <h2>{session.currentCard.prompt[settings.locale]}</h2>
              <p>{session.activePlayer === predictor ? copy.predictor : copy.subject}</p>
              <label className="social-answer-label">
                <span>{activeName}</span>
                <input autoComplete="off" maxLength={500} value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder={copy.placeholder} onKeyDown={(event) => { if (event.key === "Enter") submit(); }} />
              </label>
              <div className="social-game-actions">
                <button type="button" className="button button-primary" onClick={submit} disabled={!answer.trim()}>{copy.submit}</button>
                <button type="button" className="button button-secondary" onClick={() => { dispatch({ type: "skip", cards: WHO_KNOWS_WHO_CARDS }); setHandoffReady(false); setAnswer(""); setLastSubmitted(""); }}><SkipForward size={16} />{copy.skip}</button>
                <button type="button" className="button button-ghost" onClick={() => { dispatch({ type: "finish" }); setHandoffReady(false); setAnswer(""); setLastSubmitted(""); }}><X size={16} />{copy.stop}</button>
              </div>
            </>
          )}
        </div>
      )}

      {session.phase === "revealed" && (
        <div className="social-game-panel">
          <div className="social-game-topline"><span>{copy.round} {session.round} / {session.rounds}</span><span>{copy.score}: {scores["player-1"]} – {scores["player-2"]}</span></div>
          <h2>{copy.reveal}</h2>
          <div className="social-answer-reveal"><div><small>{copy.predictor} · {playerNames[predictor]}</small><strong>{visibleAnswers[predictor]}</strong></div><div><small>{copy.subject} · {playerNames[subject]}</small><strong>{visibleAnswers[subject]}</strong></div></div>
          <p className={isMatch ? "social-result social-result--match" : "social-result"} role="status">{isMatch ? <CheckCircle2 size={18} /> : null}{isMatch ? copy.matched : copy.missed}</p>
          <button type="button" className="button button-primary" onClick={next}>{copy.next}</button>
        </div>
      )}

      {session.phase === "finished" && (
        <div className="social-game-panel social-game-results">
          <span className="eyebrow">{copy.finished}</span><h2>{copy.score}</h2>
          <div className="social-final-score"><strong>{playerNames["player-1"]}: {scores["player-1"]}</strong><strong>{playerNames["player-2"]}: {scores["player-2"]}</strong></div>
          <button type="button" className="button button-primary" onClick={rematch}>{copy.rematch}<RefreshCw size={16} /></button>
        </div>
      )}
    </section>
  );
}

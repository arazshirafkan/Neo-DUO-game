import { useEffect, useState } from "react";
import { ArrowLeft, Download, Pencil, Plus, Trash2, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { normalizeSocialAnswer } from "./shared/normalize-answer";
import "./social-game.css";

type Player = "player-1" | "player-2";
type ChallengePhase = "idle" | "author" | "handoff" | "guess" | "reveal";
interface MemoryEntry {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}
const STORAGE_KEY = "araz-duo:our-memories:v1";
function loadMemories(): MemoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is MemoryEntry => {
      if (typeof item !== "object" || item === null) return false;
      const memory = item as MemoryEntry;
      return typeof memory.id === "string" && memory.id.length <= 100 &&
        typeof memory.title === "string" && memory.title.length > 0 && memory.title.length <= 80 &&
        typeof memory.detail === "string" && memory.detail.length > 0 && memory.detail.length <= 1200 &&
        typeof memory.createdAt === "string" && Number.isFinite(Date.parse(memory.createdAt)) &&
        typeof memory.updatedAt === "string" && Number.isFinite(Date.parse(memory.updatedAt));
    });
  } catch {
    return [];
  }
}

export function OurMemoriesPage() {
  const { settings } = useAppSettings();
  const fa = settings.locale === "fa";
  const [memories, setMemories] = useState<MemoryEntry[]>(loadMemories);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [challengePhase, setChallengePhase] = useState<ChallengePhase>("idle");
  const [activeMemory, setActiveMemory] = useState<MemoryEntry | null>(null);
  const [author, setAuthor] = useState<Player>("player-1");
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [challengeGuess, setChallengeGuess] = useState("");
  const [challengeRounds, setChallengeRounds] = useState(0);
  const copy = {
    back: fa ? "بازگشت به بازی‌ها" : "Back to games",
    intro: fa ? "خاطره‌های مشترک را فقط روی همین دستگاه ثبت کنید. این اطلاعات به سرور ارسال نمی‌شوند." : "Save shared memories on this device only. Nothing is sent to a server.",
    title: fa ? "عنوان خاطره" : "Memory title",
    detail: fa ? "جزئیات خاطره" : "Memory details",
    add: fa ? "ذخیره خاطره" : "Save memory",
    update: fa ? "به‌روزرسانی" : "Update memory",
    edit: fa ? "ویرایش" : "Edit",
    delete: fa ? "حذف" : "Delete",
    export: fa ? "خروجی JSON" : "Export JSON",
    empty: fa ? "هنوز خاطره‌ای ثبت نشده است." : "No memories saved yet.",
    confirm: fa ? "این خاطره حذف شود؟" : "Delete this memory?",
    cancel: fa ? "لغو ویرایش" : "Cancel edit",
    count: fa ? "خاطره ثبت‌شده" : "saved memories",
    playMemory: fa ? "بازی با این خاطره" : "Play this memory",
    challenge: fa ? "چالش خاطره" : "Memory challenge",
    authorPrompt: fa ? "یک جزئیات به‌یادماندنی از این خاطره را خصوصی بنویس." : "Privately write one memorable detail from this memory.",
    handoff: fa ? "دستگاه را به نفر بعد بدهید" : "Pass the device to the next player",
    handoffBody: fa ? "پاسخ نویسنده پنهان است. نفر بعدی حدس خودش را ثبت کند." : "The answer is hidden. The next player can now make a guess.",
    guessPrompt: fa ? "فکر می‌کنی جزئیات انتخاب‌شده چه بود؟" : "What detail do you think they chose?",
    reveal: fa ? "مقایسه پاسخ‌ها" : "Answer comparison",
    match: fa ? "حدس درست بود!" : "Correct guess!",
    miss: fa ? "این بار پاسخ‌ها متفاوت بود." : "The answers were different this time.",
    continue: fa ? "ادامه" : "Continue",
    submit: fa ? "ثبت پاسخ خصوصی" : "Submit private answer",
    endChallenge: fa ? "پایان چالش" : "End challenge",
    author: fa ? "نویسنده" : "Author",
    guesser: fa ? "حدس‌زننده" : "Guesser",
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
    } catch {
      // The UI remains usable for the current session when storage is unavailable.
    }
  }, [memories]);

  const save = () => {
    const cleanTitle = title.trim();
    const cleanDetail = detail.trim();
    if (!cleanTitle || !cleanDetail || cleanTitle.length > 80 || cleanDetail.length > 1200) return;
    const now = new Date().toISOString();
    if (editingId) {
      setMemories((items) => items.map((item) => item.id === editingId ? { ...item, title: cleanTitle, detail: cleanDetail, updatedAt: now } : item));
    } else {
      setMemories((items) => [{ id: `memory-${Date.now()}-${items.length}`, title: cleanTitle, detail: cleanDetail, createdAt: now, updatedAt: now }, ...items]);
    }
    setTitle("");
    setDetail("");
    setEditingId(null);
  };
  const edit = (memory: MemoryEntry) => {
    setEditingId(memory.id);
    setTitle(memory.title);
    setDetail(memory.detail);
  };
  const remove = (id: string) => {
    if (!window.confirm(copy.confirm)) return;
    setMemories((items) => items.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setTitle("");
      setDetail("");
    }
    if (activeMemory?.id === id) {
      setActiveMemory(null);
      setChallengeAnswer("");
      setChallengeGuess("");
      setChallengePhase("idle");
    }
  };
  const startChallenge = (memory: MemoryEntry) => {
    setActiveMemory(memory);
    setAuthor(challengeRounds % 2 === 0 ? "player-1" : "player-2");
    setChallengeAnswer("");
    setChallengeGuess("");
    setChallengePhase("author");
  };
  const clearChallenge = () => {
    setActiveMemory(null);
    setChallengeAnswer("");
    setChallengeGuess("");
    setChallengePhase("idle");
  };
  const exportMemories = () => {
    const blob = new Blob([JSON.stringify({ schemaVersion: 1, exportedAt: new Date().toISOString(), memories }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "araz-duo-memories.json";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <section className="social-game page-stack" aria-labelledby="social-game-title">
    <a className="back-link" href="#/games"><ArrowLeft size={16}/>{copy.back}</a>
    <header className="social-game-header"><span className="eyebrow">{fa ? "بازی زوج‌ها · محلی" : "COUPLES GAME · LOCAL ONLY"}</span><h1 id="social-game-title">{fa ? "خاطرات ما" : "Our Memories"}</h1><p>{copy.intro}</p></header>
    <div className="social-game-panel">
      <h2>{editingId ? copy.update : copy.add}</h2>
      <label className="social-answer-label"><span>{copy.title}</span><input maxLength={80} value={title} onChange={(e)=>setTitle(e.target.value)}/></label>
      <label className="social-answer-label"><span>{copy.detail}</span><textarea maxLength={1200} rows={4} value={detail} onChange={(e)=>setDetail(e.target.value)}/></label>
      <div className="social-game-actions">
        <button className="button button-primary" type="button" disabled={!title.trim()||!detail.trim()} onClick={save}><Plus size={16}/>{editingId ? copy.update : copy.add}</button>
        {editingId && <button className="button button-secondary" type="button" onClick={()=>{setEditingId(null);setTitle("");setDetail("");}}><X size={16}/>{copy.cancel}</button>}
        <button className="button button-secondary" type="button" disabled={memories.length===0} onClick={exportMemories}><Download size={16}/>{copy.export}</button>
      </div>
    </div>
    <div className="social-game-panel">
      <div className="social-game-topline"><h2>{fa ? "آرشیو خاطره‌ها" : "Memory archive"}</h2><span>{memories.length} {copy.count}</span></div>
      {memories.length===0 ? <p>{copy.empty}</p> : memories.map((memory)=><article className="social-memory-card" key={memory.id}>
        <div><h3>{memory.title}</h3><p>{memory.detail}</p><small>{new Date(memory.updatedAt).toLocaleDateString(settings.locale==="fa"?"fa-IR":"en-GB")}</small></div>
        <div className="social-game-actions"><button className="button button-secondary" type="button" onClick={()=>startChallenge(memory)}>{copy.playMemory}</button><button className="button button-secondary" type="button" onClick={()=>edit(memory)}><Pencil size={15}/>{copy.edit}</button><button className="button button-ghost" type="button" onClick={()=>remove(memory.id)}><Trash2 size={15}/>{copy.delete}</button></div>
      </article>)}
    </div>
    {challengePhase !== "idle" && activeMemory && <div className="social-game-panel">
      <div className="social-game-topline"><span>{copy.challenge}</span><span>{activeMemory.title}</span></div>
      {challengePhase === "author" && <>
        <span className="eyebrow">{copy.author} · {author === "player-1" ? (fa ? "بازیکن اول" : "Player 1") : (fa ? "بازیکن دوم" : "Player 2")}</span>
        <h2>{copy.authorPrompt}</h2>
        <label className="social-answer-label"><span>{copy.detail}</span><textarea rows={3} maxLength={500} value={challengeAnswer} onChange={(e)=>setChallengeAnswer(e.target.value)}/></label>
        <button className="button button-primary" type="button" disabled={!challengeAnswer.trim()} onClick={()=>setChallengePhase("handoff")}>{copy.submit}</button>
      </>}
      {challengePhase === "handoff" && <div className="social-handoff" role="status"><h2>{copy.handoff}</h2><p>{copy.handoffBody}</p><button className="button button-primary" type="button" onClick={()=>setChallengePhase("guess")}>{copy.continue}</button></div>}
      {challengePhase === "guess" && <>
        <span className="eyebrow">{copy.guesser}</span><h2>{copy.guessPrompt}</h2>
        <label className="social-answer-label"><span>{copy.guesser}</span><textarea rows={3} maxLength={500} value={challengeGuess} onChange={(e)=>setChallengeGuess(e.target.value)}/></label>
        <button className="button button-primary" type="button" disabled={!challengeGuess.trim()} onClick={()=>{setChallengePhase("reveal");setChallengeRounds((value)=>value+1);}}>{copy.submit}</button>
      </>}
      {challengePhase === "reveal" && <><span className="eyebrow">{copy.reveal}</span><div className="social-answer-reveal"><div><small>{copy.author}</small><strong>{challengeAnswer}</strong></div><div><small>{copy.guesser}</small><strong>{challengeGuess}</strong></div></div><p role="status">{normalizeSocialAnswer(challengeAnswer)===normalizeSocialAnswer(challengeGuess)?copy.match:copy.miss}</p></>}
      <button className="button button-ghost" type="button" onClick={clearChallenge}><X size={16}/>{copy.endChallenge}</button>
    </div>}
  </section>;
}

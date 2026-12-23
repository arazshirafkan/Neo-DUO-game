import { useEffect, useState } from "react";
import { ArrowLeft, Download, Pencil, Plus, Trash2, X } from "lucide-react";
import { useAppSettings } from "../../app/providers/use-app-settings";
import "./social-game.css";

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
        <div className="social-game-actions"><button className="button button-secondary" type="button" onClick={()=>edit(memory)}><Pencil size={15}/>{copy.edit}</button><button className="button button-ghost" type="button" onClick={()=>remove(memory.id)}><Trash2 size={15}/>{copy.delete}</button></div>
      </article>)}
    </div>
  </section>;
}

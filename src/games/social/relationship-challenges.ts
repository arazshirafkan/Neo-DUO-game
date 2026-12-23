export interface RelationshipChallenge {
  readonly id: string;
  readonly prompt: { readonly fa: string; readonly en: string };
  readonly completionCriteria: { readonly fa: string; readonly en: string };
  readonly durationSeconds: number;
}

export const RELATIONSHIP_CHALLENGES: readonly RelationshipChallenge[] = [
  { id: "shared-weekend", prompt: { fa: "با هم یک برنامه کم‌هزینه و لذت‌بخش برای آخر هفته طراحی کنید.", en: "Plan an enjoyable, low-cost activity for the weekend." }, completionCriteria: { fa: "به یک فعالیت، زمان تقریبی و سقف هزینه مشترک برسید.", en: "Agree on one activity, an approximate time, and a shared spending limit." }, durationSeconds: 180 },
  { id: "gratitude", prompt: { fa: "هر نفر یک ویژگی کوچک و ارزشمند طرف مقابل را بیان کند.", en: "Each person names one small quality they appreciate in the other." }, completionCriteria: { fa: "هر دو نفر یک ویژگی مشخص و یک مثال واقعی بیان کرده باشند.", en: "Both people have named one specific quality and one real example." }, durationSeconds: 120 },
  { id: "memory-rebuild", prompt: { fa: "در سه دقیقه یک خاطره مشترک را با جزئیات بازسازی کنید.", en: "Recreate a shared memory together, adding as many details as you can." }, completionCriteria: { fa: "هر دو نفر دست‌کم دو جزئیات متفاوت از آن خاطره اضافه کنند.", en: "Each person contributes at least two distinct details about the memory." }, durationSeconds: 180 },
  { id: "solve-together", prompt: { fa: "یک مسئله روزمره کم‌اهمیت انتخاب کنید و دو راه‌حل مشترک پیدا کنید.", en: "Choose a low-stakes everyday problem and find two solutions together." }, completionCriteria: { fa: "دو راه‌حل عملی بنویسید و یکی را برای امتحان انتخاب کنید.", en: "Write down two practical solutions and choose one to try." }, durationSeconds: 180 },
  { id: "dream-board", prompt: { fa: "یک تجربه تازه و ساده را که دوست دارید با هم امتحان کنید انتخاب کنید.", en: "Choose a simple new experience you would like to try together." }, completionCriteria: { fa: "یک تجربه مشخص، اولین قدم و زمان احتمالی آن را تعیین کنید.", en: "Agree on one specific experience, the first step, and a possible time." }, durationSeconds: 180 },
];

export function selectRelationshipChallenge(
  usedIds: readonly string[],
  random: () => number = Math.random,
): { challenge: RelationshipChallenge; usedIds: string[]; deckReset: boolean } {
  const available = RELATIONSHIP_CHALLENGES.filter((item) => !usedIds.includes(item.id));
  const deckReset = available.length === 0;
  const pool = deckReset ? RELATIONSHIP_CHALLENGES : available;
  const raw = random();
  const safe = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999999) : 0;
  const challenge = pool[Math.floor(safe * pool.length)]!;
  return { challenge, usedIds: [...(deckReset ? [] : usedIds), challenge.id], deckReset };
}

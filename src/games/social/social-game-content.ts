import type { SocialContentCard, SocialGameId } from "./shared/content";

const card = (id: string, gameId: SocialGameId, fa: string, en: string, intensity: "light" | "medium" | "deep" = "light", type: SocialContentCard["type"] = "question", choices?: SocialContentCard["choices"], category = "general"): SocialContentCard => ({
  id, gameId, prompt: { fa, en }, type, category, intensity, choices,
  safetyTags: ["skip-allowed", "stop-allowed", "local-only"], contentVersion: 1, reviewStatus: "reviewed",
});
const choice = (id: string, fa: string, en: string) => ({ id, label: { fa, en } });

export const SOCIAL_GAME_CONTENT: Readonly<Record<SocialGameId, readonly SocialContentCard[]>> = {
  "who-knows-who": [],
  "truth-or-dare": [
    card("tod-truth-1","truth-or-dare","یک عادت کوچک و بامزه‌ات که کمتر کسی می‌داند چیست؟","What is a small, funny habit of yours that few people know?","light","question",undefined,"lighthearted"),
    card("tod-truth-2","truth-or-dare","کدام مهارت را دوست داری یاد بگیری؟","What skill would you love to learn?","light","question",undefined,"lighthearted"),
    card("tod-dare-1","truth-or-dare","در ۲۰ ثانیه یک تبلیغ خلاقانه برای یک وسیله معمولی اجرا کن.","Act out a creative 20-second advert for an ordinary object.","light","challenge",undefined,"lighthearted"),
    card("tod-dare-2","truth-or-dare","یک داستان کوتاه را با صدای گوینده مستند تعریف کن.","Tell a short story in a dramatic documentary voice.","light","challenge",undefined,"lighthearted"),
    card("tod-truth-3","truth-or-dare","کدام هدف کوچک را مدام عقب می‌اندازی و اولین قدمش چیست؟","What small goal do you keep postponing, and what is its first step?","medium","question",undefined,"growth"),
    card("tod-truth-4","truth-or-dare","کدام ارزش شخصی را حتی در روزهای سخت می‌خواهی حفظ کنی؟","Which personal value do you want to protect even on difficult days?","deep","question",undefined,"growth"),
    card("tod-dare-3","truth-or-dare","در یک دقیقه یک پرتره بامزه از نفر مقابل بکشید.","Draw a playful one-minute portrait of the other player.","medium","challenge",undefined,"growth"),
    card("tod-dare-4","truth-or-dare","یک تعریف صادقانه و مشخص از نفر مقابل بگو و دلیلش را توضیح بده.","Give the other player a sincere, specific compliment and explain why.","deep","challenge",undefined,"growth"),
  ],
  "word-battle": [
    card("word-food","word-battle","در نوبت خود یک خوراکی با حرف «م» نام ببر؛ تکرار ممنوع.","Name a food beginning with M on your turn. No repeats."),
    card("word-city","word-battle","یک شهر با حرف «ب» نام ببر؛ نوبت‌ها را ادامه دهید.","Name a city beginning with B. Alternate turns."),
    card("word-animal","word-battle","یک حیوان با حرف «س» نام ببر؛ واژه تکراری قبول نیست.","Name an animal beginning with S. No repeated words."),
    card("word-object","word-battle","یک وسیله با حرف «ک» نام ببر؛ واژه تکراری قبول نیست.","Name an object beginning with C. No repeated words."),
  ],
  "guess-the-picture": [
    card("picture-sun","guess-the-picture","معمای تصویری: ☀️ + 🌻. چه چیزی را تداعی می‌کند؟","Picture riddle: ☀️ + 🌻. What does it suggest?"),
    card("picture-book","guess-the-picture","معمای تصویری: 📚 + 🐛. پاسخ را حدس بزن.","Picture riddle: 📚 + 🐛. Guess the answer."),
    card("picture-rain","guess-the-picture","معمای تصویری: 🌧️ + ☂️. پاسخ را حدس بزن.","Picture riddle: 🌧️ + ☂️. Guess the answer."),
    card("picture-star","guess-the-picture","معمای تصویری: ⭐ + 🌙. چه مفهومی می‌سازد؟","Picture riddle: ⭐ + 🌙. What idea does it form?"),
  ],
  "two-truths-one-lie": [
    card("ttl-1","two-truths-one-lie","سه جمله درباره خودت بنویس: دو حقیقت و یک دروغ. طرف مقابل دروغ را حدس می‌زند.","Write three statements about yourself: two truths and one lie. The other player guesses."),
    card("ttl-2","two-truths-one-lie","سه خاطره کوتاه بساز؛ دو مورد واقعی و یکی ساختگی. کدام ساختگی است؟","Share three short memories, two real and one invented. Which is invented?"),
    card("ttl-3","two-truths-one-lie","سه ادعا درباره سلیقه‌هایت بنویس؛ یکی را عمداً نادرست انتخاب کن.","Write three claims about your preferences; make one deliberately false."),
    card("ttl-4","two-truths-one-lie","سه واقعیت کوتاه درباره دوران کودکی‌ات بنویس؛ یکی را ساختگی کن.","Share three short claims about your childhood; make one up."),
  ],
  "would-you-rather": [
    card("wyr-trip","would-you-rather","یک سفر طولانی با قطار یا یک سفر کوتاه با هواپیما؟","A long train journey or a short flight?","light","choice",[choice("a","سفر با قطار","Train journey"),choice("b","پرواز کوتاه","Short flight")],"travel"),
    card("wyr-home","would-you-rather","خانه‌ای کوچک در طبیعت یا آپارتمانی بزرگ در مرکز شهر؟","A small home in nature or a large city apartment?","medium","choice",[choice("a","خانه در طبیعت","Home in nature"),choice("b","آپارتمان شهری","City apartment")],"lifestyle"),
    card("wyr-time","would-you-rather","یک ساعت وقت آزاد اضافه در روز یا یک روز تعطیل اضافه در ماه؟","An extra free hour every day or an extra day off each month?","medium","choice",[choice("a","یک ساعت روزانه","Extra daily hour"),choice("b","یک روز ماهانه","Extra monthly day")],"time"),
    card("wyr-learn","would-you-rather","یادگیری یک زبان تازه یا نواختن یک ساز تازه؟","Learn a new language or a new musical instrument?","deep","choice",[choice("a","زبان تازه","New language"),choice("b","ساز تازه","New instrument")],"learning"),
  ],
  "how-well-do-you-know-me": [
    card("hwk-comfort","how-well-do-you-know-me","غذای آرامش‌بخش موردعلاقه من چیست؟","What is my favorite comfort food?"),
    card("hwk-weekend","how-well-do-you-know-me","آخر هفته ایده‌آل من چه شکلی است؟","What does my ideal weekend look like?"),
    card("hwk-gift","how-well-do-you-know-me","کدام هدیه بیشتر خوشحالم می‌کند؟","Which kind of gift would make me happiest?"),
    card("hwk-dream","how-well-do-you-know-me","کدام تجربه تازه را بیشتر دوست دارم امتحان کنم؟","What new experience would I most like to try?"),
  ],
  "our-memories": [
    card("memory-first","our-memories","یک خاطره مشترک را انتخاب کنید و هر نفر نسخه خودش را خصوصی بنویسد.","Choose a shared memory and have each player privately write their version."),
    card("memory-laugh","our-memories","کدام لحظه مشترک هنوز هم خنده‌دارتان می‌کند؟","Which shared moment still makes you laugh?"),
    card("memory-small","our-memories","یک جزئیات کوچک از یک روز خوب مشترک را تعریف کنید.","Describe one small detail from a good day you shared."),
    card("memory-proud","our-memories","کدام تجربه مشترک باعث شد به خودتان افتخار کنید؟","Which shared experience made you feel proud?","medium"),
  ],
  "couple-quiz": [
    card("quiz-drink","couple-quiz","نوشیدنی انتخابی من برای یک عصر آرام چیست؟","What drink would I choose for a quiet evening?","light","question",undefined,"preferences"),
    card("quiz-travel","couple-quiz","برای تعطیلات، طبیعت را ترجیح می‌دهم یا شهر؟","For a holiday, would I prefer nature or a city?","light","question",undefined,"travel"),
    card("quiz-morning","couple-quiz","من صبح زود را ترجیح می‌دهم یا شب‌زنده‌داری؟","Do I prefer early mornings or late nights?","light","question",undefined,"habits"),
    card("quiz-plan","couple-quiz","برای برنامه‌ریزی، جزئیات دقیق را دوست دارم یا انعطاف؟","Do I prefer detailed plans or flexibility?","light","question",undefined,"planning"),
    card("quiz-shared","couple-quiz","کدام تجربه مشترک را بیشتر دوست دارم دوباره تکرار کنیم؟","Which shared experience would I most like us to repeat?","medium","question",undefined,"shared"),
  ],
  "this-or-that": [
    card("tot-tea","this-or-that","چای یا قهوه؟","Tea or coffee?","light","choice",[choice("a","چای","Tea"),choice("b","قهوه","Coffee")],"food"),
    card("tot-sea","this-or-that","دریا یا کوهستان؟","Sea or mountains?","light","choice",[choice("a","دریا","Sea"),choice("b","کوهستان","Mountains")],"travel"),
    card("tot-movie","this-or-that","فیلم یا کتاب؟","A movie or a book?","medium","choice",[choice("a","فیلم","Movie"),choice("b","کتاب","Book")],"entertainment"),
    card("tot-plan","this-or-that","برنامه‌ریزی آخر هفته یا تصمیم‌گیری در لحظه؟","Plan the weekend ahead or decide as you go?","deep","choice",[choice("a","برنامه‌ریزی","Plan ahead"),choice("b","بداهه","Spontaneously")],"daily"),
    card("tot-hobby","this-or-that","پیاده‌روی در طبیعت یا نقاشی در خانه؟","A nature hike or painting at home?","medium","choice",[choice("a","پیاده‌روی","Nature hike"),choice("b","نقاشی","Painting")],"hobbies"),
    card("tot-future","this-or-that","پس‌انداز برای سفر یا بهتر کردن فضای خانه؟","Save for a future trip or improve your home?","deep","choice",[choice("a","پس‌انداز سفر","Save for a trip"),choice("b","بهبود خانه","Improve the home")],"future"),
  ],
  "deep-questions": [
    card("deep-success","deep-questions","موفقیت برای تو بیشتر به چه معناست؟","What does success mean most to you?","medium","question",undefined,"growth"),
    card("deep-support","deep-questions","وقتی روز سختی داری، چه نوع حمایتی برایت مفیدتر است؟","When you have a hard day, what kind of support helps most?","medium","question",undefined,"support"),
    card("deep-growth","deep-questions","در یک سال گذشته درباره خودت چه چیزی یاد گرفته‌ای؟","What have you learned about yourself over the past year?","medium","question",undefined,"growth"),
    card("deep-future","deep-questions","دوست داری زندگی روزمره‌ات در چند سال آینده چه تغییری کند؟","What would you like to change about your everyday life in a few years?","deep","question",undefined,"future"),
    card("deep-calm","deep-questions","چه کار ساده‌ای در یک روز معمولی حالت را بهتر می‌کند؟","What simple thing can make an ordinary day better for you?","light","question",undefined,"daily"),
  ],
  "relationship-challenges": [
    card("challenge-plan","relationship-challenges","با هم یک برنامه کم‌هزینه و لذت‌بخش برای آخر هفته طراحی کنید.","Plan an enjoyable, low-cost weekend activity together.","light","challenge"),
    card("challenge-gratitude","relationship-challenges","هر نفر یک ویژگی کوچک و ارزشمند طرف مقابل را بیان کند.","Each player names one small quality they appreciate in the other.","light","challenge"),
    card("challenge-memory","relationship-challenges","در سه دقیقه یک خاطره مشترک را با جزئیات بازسازی کنید.","Recreate a shared memory together in three minutes.","light","challenge"),
    card("challenge-team","relationship-challenges","یک مسئله روزمره بی‌اهمیت انتخاب کنید و برایش دو راه‌حل مشترک پیدا کنید.","Pick a low-stakes everyday problem and find two solutions together.","medium","challenge"),
  ],
};

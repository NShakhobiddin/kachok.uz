// Telegram Serverless ma'lumotlar bazasi (SQLite): do'stlar lentasi.
// Sxema o'zgarsa: push → `npx tgcloud migrate` (CI'da --safe). Tashqi kalitlar yo'q — bog'lanish kodda (lib/social.js).
import { table, integer, text, index, uniqueIndex, primaryKey, sql } from 'sdk/db';

/** Telegram foydalanuvchisi; ichki id do'stlarga ko'rinadi, Telegram id — yo'q */
export const users = table('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tgId: integer('tg_id').notNull().unique(),
  name: text('name').notNull().default(''),
  friendCode: text('friend_code').unique(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  /** Telegram orqali ulashilgan raqam (requestContact → bot chatiga kontakt); do'stlarga ko'rinmaydi */
  phone: text('phone'),
  /** ro'yxatdan o'tgan vaqt (unix ms): bulutga saqlash shundan keyin yoqiladi */
  registeredAt: integer('registered_at'),
  /** botdan eslatma: mashg'ulot kuni ertalab va dushanba — haftalik natija */
  remind: integer('remind').notNull().default(0),
  /** soat mintaqasi, UTC dan daqiqa (Toshkent — 300) */
  tzOffset: integer('tz_offset').notNull().default(300),
  /** eslatma soati (mahalliy) */
  remindHour: integer('remind_hour').notNull().default(8),
  /** Telegram ilovasi qo'llaydigan Bot API versiyasi: 10.1 → 1001 (0 — noma'lum); kun kartasi shunga qarab chiziladi */
  tgVer: integer('tg_ver').notNull().default(0),
});

/** Do'stlik ikki tomonlama: (a, b) va (b, a) */
export const friendships = table(
  'friendships',
  {
    userId: integer('user_id').notNull(),
    friendId: integer('friend_id').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.friendId] }),
    friendIdx: index('idx_friendships_friend').on(t.friendId),
  }),
);

/** Lentadagi yozuv: tugagan mashg'ulot yoki hafta natijasi; bir clientId — bitta yozuv */
export const posts = table(
  'posts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').notNull(),
    clientId: text('client_id').notNull(),
    kind: text('kind').notNull(),
    data: text('data').notNull(),
    /** unix ms */
    createdAt: integer('created_at').notNull(),
  },
  (t) => ({
    clientUq: uniqueIndex('uq_posts_user_client').on(t.userId, t.clientId),
    timeIdx: index('idx_posts_user_time').on(t.userId, t.createdAt),
  }),
);

/** «💪» */
export const kudos = table(
  'kudos',
  {
    postId: integer('post_id').notNull(),
    userId: integer('user_id').notNull(),
    createdAt: integer('created_at').notNull(),
    /** reaksiya: muscle (💪, eski yozuvlarda NULL), fire (🔥), clap (👏) — bitta foydalanuvchi bitta yozuvga bittasini qo'yadi */
    emoji: text('emoji'),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.postId, t.userId] }),
    userIdx: index('idx_kudos_user').on(t.userId),
  }),
);

/** Oddiy so'rov cheklovchi: kalit bo'yicha oyna boshidagi vaqt va son */
export const hits = table('hits', {
  key: text('key').primaryKey(),
  windowStart: integer('window_start').notNull(),
  count: integer('count').notNull(),
});

/** Bulutdagi ilova ma'lumotlari (sinxronlash): profil, dastur, mashg'ulotlar, vazn, ovqat, sozlamalar */
export const docs = table(
  'docs',
  {
    userId: integer('user_id').notNull(),
    kind: text('kind').notNull(),
    docId: text('doc_id').notNull(),
    /** JSON; o'chirilgan hujjatda null */
    data: text('data'),
    /** unix ms — ziddiyatda eng yangisi yutadi */
    updatedAt: integer('updated_at').notNull(),
    deleted: integer('deleted').notNull().default(0),
    /** foydalanuvchi bo'yicha o'sib boruvchi o'zgarish raqami (kursor) */
    seq: integer('seq').notNull(),
    size: integer('size').notNull().default(0),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.kind, t.docId] }),
    seqIdx: index('idx_docs_user_seq').on(t.userId, t.seq),
  }),
);

/** Yuborilgan eslatmalar: bir kunda bir marta (rejalashtiruvchi ikki marta ishlasa ham) */
export const notified = table(
  'notified',
  {
    userId: integer('user_id').notNull(),
    kind: text('kind').notNull(),
    day: text('day').notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.kind, t.day] }),
  }),
);

/** «Kunlik savol» (dam kuni kartasi): kuniga bitta javob — birinchisi hisoblanadi; ketma-ket to'g'ri javoblar seriyasi shundan */
export const quizAnswers = table(
  'quiz_answers',
  {
    userId: integer('user_id').notNull(),
    day: text('day').notNull(),
    /** savol raqami (lib/quiz.js) */
    q: integer('q').notNull(),
    /** tanlangan javob */
    a: integer('a').notNull(),
    ok: integer('ok').notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.day] }),
  }),
);

/** Kun kartasi (lib/dayCard.js): har odamda bitta — chatda biriktirilgan va kun davomida tahrirlanadigan xabar */
export const dayCards = table('day_cards', {
  userId: integer('user_id').primaryKey(),
  messageId: integer('message_id').notNull(),
  /** rich | photo | text */
  kind: text('kind').notNull(),
  /** karta qaysi kunni ko'rsatyapti (foydalanuvchi soati bo'yicha) */
  day: text('day').notNull(),
  /** ko'rinishning qisqa izi: o'zgarmagan bo'lsa qayta tahrirlanmaydi */
  hash: text('hash').notNull(),
  art: text('art'),
  /** JSON: shu kunga xos gap va hisobot tugmasi */
  extra: text('extra'),
  /** o'rniga yangisi kelgan, hali chatdan olinmagan xabar */
  oldId: integer('old_id'),
  pinned: integer('pinned').notNull().default(0),
  /** shu vaqtgacha (ms) o'zi yangilanmaydi: odam cho'zilish yoki savol oynasida */
  busy: integer('busy').notNull().default(0),
  /** yangilash navbatga qo'yilgan vaqt (ms), 0 — yo'q */
  queued: integer('queued').notNull().default(0),
  /** oxirgi marta ilova yoki karta ishlatilgan vaqt (ms) */
  seenAt: integer('seen_at').notNull(),
});

/**
 * Ichki sozlamalar (kalit → qiymat), masalan GBMetrics manzili va kaliti.
 * Faqat CI'dagi bir martalik `npx tgcloud run` yozadi (scripts/tgcloud/setupMetrics.js); endpointlar faqat o'qiydi.
 */
export const settings = table('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

// ---- Ovqat AI yordamchisi (lib/foodAi.js) ----

/** AI bir marta hisoblagan ovqatlar — hammaga umumiy (kim so'ragani yozilmaydi): keyingi safar bepul va darrov topiladi */
export const aiFoods = table('ai_foods', {
  /** solishtirish kaliti (lib/foodAiCore.js aiKey) */
  key: text('key').primaryKey(),
  name: text('name').notNull(),
  /** JSON: bitta o'lchov — { unit, g, kcal, p, f, c, veg } */
  data: text('data').notNull(),
  createdAt: integer('created_at').notNull(),
});

/** AI so'rovlari: bugungi hisob va natija (kechagidan eskisi o'chiriladi). Rasm bu yerga yozilmaydi */
export const aiJobs = table(
  'ai_jobs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    tgId: integer('tg_id').notNull(),
    /** YYYY-MM-DD (Toshkent) */
    day: text('day').notNull(),
    /** text | photo — ovqat; wish | voice — «Nima qilib beray?» (lib/wishAi.js) */
    kind: text('kind').notNull(),
    /** limitdan nechta (nomlar soni; rasm — 1; natija bermasa — 0) */
    n: integer('n').notNull(),
    /** wait | run | done | fail */
    state: text('state').notNull(),
    createdAt: integer('created_at').notNull(),
    /** JSON; xatoda — { err } */
    result: text('result'),
  },
  (t) => ({
    dayIdx: index('idx_ai_jobs_day').on(t.day, t.tgId),
  }),
);

// ---- Analitika (lib/analytics.js yozadi, endpoints/admin.js o'qiydi; Mini App'dagi /admin sahifasi) ----

/** Kunlik hisoblagich: kun × event × yorliq (tugma, ekran, manba...). Anonim yig'indi — akkaunt o'chirilsa ham qoladi */
export const evDaily = table(
  'ev_daily',
  {
    day: text('day').notNull(),
    name: text('name').notNull(),
    label: text('label').notNull().default(''),
    channel: text('channel').notNull().default(''),
    count: integer('count').notNull().default(0),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.day, t.name, t.label] }),
  }),
);

/** Kim qaysi kuni faol bo'lgan (DAU/WAU/MAU, retention): app/bot — shu kanalda harakat bo'lganmi */
export const activeDays = table(
  'active_days',
  {
    tgId: integer('tg_id').notNull(),
    day: text('day').notNull(),
    app: integer('app').notNull().default(0),
    bot: integer('bot').notNull().default(0),
    events: integer('events').notNull().default(0),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.tgId, t.day] }),
    dayIdx: index('idx_active_days_day').on(t.day),
  }),
);

/** Soatlar bo'yicha faollik (Toshkent vaqti): kind — all (hamma harakat) yoki workout (tugatilgan mashg'ulot) */
export const actHourly = table(
  'act_hourly',
  {
    day: text('day').notNull(),
    hour: integer('hour').notNull(),
    kind: text('kind').notNull(),
    count: integer('count').notNull().default(0),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.day, t.hour, t.kind] }),
  }),
);

/** Harakatlar jurnali (oxirgi 90 kun): kim, qachon, nima qildi */
export const evLog = table(
  'ev_log',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    tgId: integer('tg_id').notNull(),
    /** unix ms */
    ts: integer('ts').notNull(),
    name: text('name').notNull(),
    channel: text('channel').notNull(),
    /** JSON (tugma, ekran va h.k.) */
    props: text('props').notNull().default('{}'),
  },
  (t) => ({
    tsIdx: index('idx_ev_log_ts').on(t.ts),
    userIdx: index('idx_ev_log_user').on(t.tgId, t.ts),
  }),
);

/** Har bir foydalanuvchi bo'yicha qisqacha (mijozlar ro'yxati, to'xtaganlar) */
export const ustats = table('ustats', {
  tgId: integer('tg_id').primaryKey(),
  name: text('name').notNull().default(''),
  username: text('username'),
  /** birinchi manba: instagram (src_…), site_hero (site_…), dost_taklifi (f_…), togridan */
  source: text('source').notNull().default(''),
  /** unix ms */
  firstSeen: integer('first_seen').notNull(),
  lastSeen: integer('last_seen').notNull(),
  lastWorkout: integer('last_workout'),
  workouts: integer('workouts').notNull().default(0),
  events: integer('events').notNull().default(0),
  /** botni bloklagan: oxirgi bloklash (blocked_at) botga oxirgi yozishdan (bot_seen) keyin bo'lsa — 1 */
  blocked: integer('blocked').notNull().default(0),
  blockedAt: integer('blocked_at'),
  botSeen: integer('bot_seen'),
});

/** Foydalanuvchi profili (harakatlardan yig'iladi): qurilma, til, dastur, mashg'ulot/ovqat/dars hisoblagichlari */
export const uprofile = table('uprofile', {
  tgId: integer('tg_id').primaryKey(),
  platform: text('platform'),
  language: text('language'),
  version: text('version'),
  goal: text('goal'),
  level: text('level'),
  days: integer('days'),
  method: text('method'),
  opens: integer('opens').notNull().default(0),
  durMin: integer('dur_min').notNull().default(0),
  sets: integer('sets').notNull().default(0),
  volume: integer('volume').notNull().default(0),
  prs: integer('prs').notNull().default(0),
  foods: integer('foods').notNull().default(0),
  kcal: integer('kcal').notNull().default(0),
  lessons: integer('lessons').notNull().default(0),
  friendsAdded: integer('friends_added').notNull().default(0),
});

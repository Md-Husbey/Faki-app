// The playful numbers behind the fun corner. They are worked out from the real
// laundry data, but none of them ever changes the bill.

import type { AppData } from '../types';
import type { BillSummary, OverdueInfo } from './billing';
import { workValue } from './billing';
import { todayISO } from './format';
import { t } from '../i18n';

/** [English, Bangla, believability %] */
export const EXCUSES: [string, string, number][] = [
  ['Salary has not come yet, office says tomorrow.', 'বেতন এখনো আসেনি, অফিস বলছে কাল।', 15],
  ['Forgot my bKash PIN, will pay when I remember.', 'বিকাশের পিন ভুলে গেছি, মনে পড়লেই দেব।', 8],
  ["It's Tuesday. Paying on Tuesday is bad luck.", 'আজ মঙ্গলবার, মঙ্গলবারে টাকা দেওয়া অশুভ।', 3],
  ['Spent it all on a surprise for you.', 'তোমার জন্য সারপ্রাইজ কিনতে গিয়ে টাকা শেষ।', 40],
  ['The ATM says it is not in the mood today.', 'ATM বলছে আজ ওর মন ভালো নেই।', 5],
  ['No network, the money is stuck in the sky.', 'নেটওয়ার্ক নেই, টাকা আকাশে আটকে আছে।', 6],
  ['There was a hole in my pocket, the money fell out.', 'পকেটে ছিদ্র ছিল, টাকা কোথায় পড়ে গেছে।', 10],
  ['The clothes were actually clean by themselves.', 'কাপড়গুলো আসলে নিজে নিজেই পরিষ্কার ছিল।', 1],
  ['If I pay, you will love me less.', 'টাকা দিলে তুমি আমাকে কম ভালোবাসবে।', 12],
  ['Seeing your face, I forgot everything.', 'আজ তো তোমার মুখ দেখেই সব ভুলে গেছি।', 22],
];

export function excuseText(i: number): string {
  const e = EXCUSES[i % EXCUSES.length];
  return t(e[0], e[1]);
}

/** Believability of a sent excuse message, matched by its text in either language. */
export function excuseTrust(text: string): number | null {
  const e = EXCUSES.find(([en, bn]) => text.includes(en) || text.includes(bn));
  return e ? e[2] : null;
}

export const HOROSCOPES: [string, string, string, string, string, string, string][] = [
  // sign en, sign bn, text en, text bn, colour en, colour bn, number
  ['Sagittarius', 'ধনু', 'Money will be in your pocket today, but you will forget to give it to your wife. Careful!', 'আজ আপনার পকেটে টাকা থাকবে, কিন্তু বউকে দেওয়ার কথা মনে থাকবে না। সাবধান!', 'Pink', 'গোলাপি', '500'],
  ['Aries', 'মেষ', 'Venus says: happy wife, happy home. An ice cream in the evening will help.', 'শুক্র গ্রহ বলছে: বউ খুশি তো সংসার খুশি। সন্ধ্যায় একটা আইসক্রিম কাজে দেবে।', 'White', 'সাদা', '7'],
  ['Cancer', 'কর্কট', '90% chance of a stain today. Do not wear white; if you do, wash it yourself.', 'আজ জামায় দাগ পড়ার সম্ভাবনা ৯০%। সাদা শার্ট পরবেন না, পরলে নিজে ধোবেন।', 'Brown', 'বাদামি', '2'],
  ['Leo', 'সিংহ', 'Biryani is in your stars — if the bKash goes on time. Otherwise just rice and dal.', 'ভাগ্যে বিরিয়ানি আছে — যদি বিকাশ সময়মতো যায়। নইলে শুধু ডাল-ভাত।', 'Green', 'সবুজ', '100'],
  ['Pisces', 'মীন', 'An old excuse will be caught today. Look for money, not a new excuse.', 'একটা পুরনো অজুহাত আজ ধরা পড়বে। নতুন অজুহাত না খুঁজে টাকা খুঁজুন।', 'Red', 'লাল', '0'],
  ['Taurus', 'বৃষ', 'The washing machine is looking at you today. Do not let it down.', 'আজ ওয়াশিং মেশিন আপনার দিকে তাকিয়ে আছে। মেশিনকে নিরাশ করবেন না।', 'Blue', 'নীল', '2'],
];

/** Same horoscope all day, a new one tomorrow. */
export function dailyIndex(len: number, offset = 0, d: Date = new Date()): number {
  const day = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);
  return (((day + offset) % len) + len) % len;
}

const isExcuse = (tone?: string) => tone === 'excuse';

export interface Level {
  n: number;
  en: string;
  bn: string;
  xp: number;
}

export const LEVELS: Level[] = [
  { n: 1, en: 'Stingy husband', bn: 'কিপটে স্বামী', xp: 0 },
  { n: 2, en: 'Excuse maker', bn: 'অজুহাতবাজ', xp: 150 },
  { n: 3, en: 'Half-good husband', bn: 'আধা-ভালো স্বামী', xp: 300 },
  { n: 4, en: 'Responsible husband', bn: 'দায়িত্বশীল স্বামী', xp: 500 },
  { n: 5, en: 'Dream husband', bn: 'স্বপ্নের স্বামী', xp: 1000 },
];

export const XP_RULES = {
  payment: 50, // each confirmed payment
  washedPiece: 30, // each piece washed in a verified work deal
  sweetMessage: 5, // each love message from the husband
  excuse: -10, // each excuse sent
  lateDay: -5, // each day past the due date right now
};

export function husbandXP(data: AppData, overdue: OverdueInfo): number {
  const payments = data.payments.filter((p) => p.status === 'confirmed').length;
  const pieces = data.workDeals.filter((w) => w.status === 'verified').reduce((s, w) => s + w.tasks.length, 0);
  const husband = data.messages.filter((m) => m.from === 'husband');
  const sweet = husband.filter((m) => m.tone === 'love').length;
  const excuses = husband.filter((m) => isExcuse(m.tone)).length;
  const late = overdue.overdue ? overdue.days - data.settings.dueDays : 0;
  const xp =
    payments * XP_RULES.payment +
    pieces * XP_RULES.washedPiece +
    sweet * XP_RULES.sweetMessage +
    excuses * XP_RULES.excuse +
    late * XP_RULES.lateDay;
  return Math.max(0, xp);
}

export function levelFor(xp: number): { level: Level; next: Level | null } {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  return { level: LEVELS[i], next: LEVELS[i + 1] ?? null };
}

export interface Sticker {
  id: string;
  en: string;
  bn: string;
  on: boolean;
  textEn: string;
  textBn: string;
  bg: string;
  fg: string;
  icon: string;
}

const HEART = 'M12 20 C5 14 3 11 3 8 C3 5.5 5 4 7 4 C9 4 11 5.5 12 7 C13 5.5 15 4 17 4 C19 4 21 5.5 21 8 C21 11 19 14 12 20 Z';

export function stickers(data: AppData, bill: BillSummary, overdue: OverdueInfo, xp: number): Sticker[] {
  const confirmed = data.payments.filter((p) => p.status === 'confirmed');
  const verified = data.workDeals.filter((w) => w.status === 'verified');
  const husband = data.messages.filter((m) => m.from === 'husband');
  const month = todayISO().slice(0, 7);
  const excusesThisMonth = husband.filter((m) => isExcuse(m.tone) && m.createdAt.slice(0, 7) === month).length;
  const firstDay = data.items.map((i) => i.createdAt).sort()[0];
  const ageDays = firstDay ? Math.floor((Date.now() - new Date(`${firstDay}T00:00:00`).getTime()) / 86_400_000) : 0;
  return [
    { id: 'first', en: 'First payment', bn: 'প্রথম পেমেন্ট', on: confirmed.length > 0, textEn: 'The first laundry payment ever! A historic day.', textBn: 'জীবনের প্রথম লন্ড্রি পেমেন্ট! ঐতিহাসিক দিন।', bg: 'bg-green-100', fg: '#15803D', icon: 'M3 7 H21 V19 H3 Z M3 11 H21 M7 15 H10' },
    { id: 'clear', en: 'Due-free', bn: 'বাকি-মুক্ত', on: bill.balance <= 0 && bill.grandTotal > 0, textEn: 'Not a single taka due right now. The wife is amazed!', textBn: 'এই মুহূর্তে এক টাকাও বাকি নেই। বউ অবাক!', bg: 'bg-blue-100', fg: '#1D4ED8', icon: 'M4 12 L9 17 L20 6' },
    { id: 'hero', en: 'Washing hero', bn: 'ধোয়ার হিরো', on: verified.length > 0, textEn: 'Washed clothes with his own hands. Hands still shaking.', textBn: 'নিজের হাতে কাপড় ধুয়েছে। হাত এখনো কাঁপছে।', bg: 'bg-sky-100', fg: '#0369A1', icon: 'M12 3 C8 8 6 11 6 14 A6 6 0 0 0 18 14 C18 11 16 8 12 3 Z' },
    { id: 'sweet', en: 'Sweet talker', bn: 'মিষ্টি কথার রাজা', on: husband.filter((m) => m.tone === 'love').length >= 3, textEn: 'Sent 3 or more sweet messages. Sugar level: high.', textBn: '৩টার বেশি মিষ্টি মেসেজ পাঠিয়েছে। চিনির মাত্রা: বেশি।', bg: 'bg-amber-100', fg: '#B45309', icon: 'M5 8 H16 V14 A5 5 0 0 1 11 19 H10 A5 5 0 0 1 5 14 Z M16 10 H18 A2 2 0 0 1 18 14 H16 M8 3 V5 M12 3 V5' },
    { id: 'excuse', en: 'Excuse emperor', bn: 'অজুহাত সম্রাট', on: excusesThisMonth >= 10, textEn: 'A sticker of shame! More than 10 excuses in a month.', textBn: 'লজ্জার স্টিকার! এক মাসে ১০টার বেশি অজুহাত।', bg: 'bg-pink-100', fg: '#BE185D', icon: 'M3 8 L7 12 L12 5 L17 12 L21 8 L19 19 H5 Z' },
    { id: 'biryani', en: 'Biryani bonus', bn: 'বিরিয়ানি বোনাস', on: confirmed.length > 0 && !overdue.overdue, textEn: "Reward for paying on time: the wife's biryani.", textBn: 'সময়মতো পেমেন্টের পুরস্কার: বউয়ের হাতের বিরিয়ানি।', bg: 'bg-orange-100', fg: '#C2410C', icon: 'M3 12 H21 A9 7 0 0 1 3 12 Z M8 9 Q9 6 12 7 Q15 6 16 9' },
    { id: 'dream', en: 'Dream husband', bn: 'স্বপ্নের স্বামী', on: xp >= LEVELS[4].xp, textEn: 'Unlocks at level 5. Still a long way to go…', textBn: 'লেভেল ৫ এ পৌঁছালে খুলবে। এখনো অনেক দূর…', bg: 'bg-rose-100', fg: '#BE123C', icon: HEART },
    { id: 'month', en: '30 days on time', bn: '৩০ দিন সময়মতো', on: ageDays >= 30 && !overdue.overdue && bill.balance <= 0, textEn: 'Unlocks after 30 days with nothing late.', textBn: 'টানা ৩০ দিন কিছু দেরি না হলে খুলবে।', bg: 'bg-teal-100', fg: '#0F766E', icon: 'M7 3 V6 M17 3 V6 M4 7 H20 V20 H4 Z' },
    { id: 'saved', en: 'Saved the day', bn: 'বাপের বাড়ি ঠেকানো', on: confirmed.length >= 3 && overdue.days < 9, textEn: 'Unlocks with 3 payments made before the anger meter hits 9 days.', textBn: 'রাগ মিটার ৯ দিনে পৌঁছানোর আগে ৩টা পেমেন্ট করলে খুলবে।', bg: 'bg-violet-100', fg: '#6D28D9', icon: 'M6 10 H18 V20 H6 Z M9 10 V7 H15 V10' },
  ];
}

export interface MonthStats {
  label: string;
  pieces: number;
  top: { category: string; pieces: number }[];
  billed: number;
  cash: number;
  work: number;
  workPieces: number;
  due: number;
  excuses: number;
  bestExcuse: { text: string; trust: number } | null;
  onTimePct: number;
}

/** Numbers for the monthly report: the given month (YYYY-MM). */
export function monthStats(data: AppData, bill: BillSummary, month: string): MonthStats {
  const items = data.items.filter((i) => !i.cancelled && i.createdAt.slice(0, 7) === month);
  const pieces = items.reduce((s, i) => s + i.quantity, 0);
  const cats = new Map<string, number>();
  for (const i of items) cats.set(i.category, (cats.get(i.category) ?? 0) + i.quantity);
  const top = [...cats].map(([category, n]) => ({ category, pieces: n })).sort((a, b) => b.pieces - a.pieces).slice(0, 4);
  const billed = items.reduce((s, i) => s + i.quantity * i.price, 0);
  const pays = data.payments.filter((p) => p.status === 'confirmed' && p.date.slice(0, 7) === month);
  const cash = pays.reduce((s, p) => s + p.amount, 0);
  const deals = data.workDeals.filter((w) => w.status === 'verified' && (w.verifiedAt ?? '').slice(0, 7) === month);
  const work = deals.reduce((s, w) => s + workValue(w), 0);
  const workPieces = deals.reduce((s, w) => s + w.tasks.length, 0);
  const ex = data.messages.filter((m) => m.from === 'husband' && isExcuse(m.tone) && m.createdAt.slice(0, 7) === month);
  let bestExcuse: MonthStats['bestExcuse'] = null;
  for (const m of ex) {
    const trust = excuseTrust(m.text) ?? 50;
    if (!bestExcuse || trust < bestExcuse.trust) bestExcuse = { text: m.text, trust };
  }
  const paidShare = billed > 0 ? Math.min(100, Math.round(((cash + work) / billed) * 100)) : 100;
  const [y, mo] = month.split('-').map(Number);
  return {
    label: new Date(y, mo - 1, 1).toLocaleDateString(t('en-GB', 'bn-BD'), { month: 'long', year: 'numeric' }),
    pieces,
    top,
    billed,
    cash,
    work,
    workPieces,
    due: Math.max(0, bill.balance),
    excuses: ex.length,
    bestExcuse,
    onTimePct: paidShare,
  };
}

const WHEEL_KEY = 'bous-laundry:wheel';
const GAME_KEY = 'bous-laundry:game-best';

/** Spins left today (3 a day, remembered on this phone). */
export function wheelSpinsLeft(): number {
  try {
    const v = JSON.parse(localStorage.getItem(WHEEL_KEY) ?? 'null') as { day: string; used: number } | null;
    return v && v.day === todayISO() ? Math.max(0, 3 - v.used) : 3;
  } catch {
    return 3;
  }
}

export function recordWheelSpin(): void {
  const used = 3 - wheelSpinsLeft() + 1;
  try {
    localStorage.setItem(WHEEL_KEY, JSON.stringify({ day: todayISO(), used }));
  } catch {
    /* private mode */
  }
}

export function gameBest(): number {
  return Number(localStorage.getItem(GAME_KEY) ?? 0) || 0;
}

export function saveGameBest(n: number): void {
  try {
    if (n > gameBest()) localStorage.setItem(GAME_KEY, String(n));
  } catch {
    /* private mode */
  }
}

import type { Role } from '../types';
import { getLang, num, t } from '../i18n';

export type Tone = 'friendly' | 'funny' | 'romantic' | 'gentle' | 'thanks';

export interface MessageVars {
  husband: string;
  wife: string;
  total: string; // formatted grand total
  paid: string;
  balance: string; // formatted remaining balance
  ready: number; // items ready/delivered
  days: number; // days since last payment
}

const label = (value: string, en: string, bn: string) => ({
  value,
  get label() {
    return t(en, bn);
  },
});

export const WIFE_TONES = [
  label('friendly', '😊 Friendly', '😊 মিষ্টি করে'),
  label('funny', '😂 Funny', '😂 মজা করে'),
  label('romantic', '❤️ Romantic', '❤️ রোমান্টিক'),
  label('gentle', '🙏 Gentle', '🙏 নরম করে'),
  label('thanks', '🎉 Thank you', '🎉 ধন্যবাদ'),
] as { value: Tone; label: string }[];

export type HusbandTone = 'paid' | 'promise' | 'love';
export const HUSBAND_TONES = [
  label('paid', '💸 I paid', '💸 টাকা দিয়েছি'),
  label('promise', '🤞 Promise', '🤞 কথা দিচ্ছি'),
  label('love', '🥰 Sweet talk', '🥰 মিষ্টি কথা'),
] as { value: HusbandTone; label: string }[];

type Tpl = (v: MessageVars) => string;

const WIFE_EN: Record<Tone, Tpl[]> = {
  friendly: [
    (v) => `Dear ${v.husband} ❤️, your clothes are now clean and ready! Your laundry bill is ${v.total}. Paid so far: ${v.paid}. Please clear your outstanding balance of ${v.balance}.`,
    (v) => `Hi ${v.husband}! 👋 ${v.ready} of your items are fresh and clean. Total bill: ${v.total}, remaining: ${v.balance}. Thank you! 🧺`,
    (v) => `Good news, ${v.husband}! Your laundry is done ✨ Bill: ${v.total}. Still due: ${v.balance}. Pay whenever you can today 😊`,
  ],
  funny: [
    (v) => `Breaking News! 🚨 Your clothes have received VIP washing service. But your payment is still waiting! Total due: ${v.balance} 😂`,
    (v) => `Dear Mr. ${v.husband}, your shirts are clean but your record is not 😜 Outstanding laundry bill: ${v.balance} (total ${v.total}). The washing machine is watching you 👀`,
    (v) => `⚠️ Laundry Alert ⚠️ Your socks have filed a complaint: they were washed but not paid for! Amount due: ${v.balance}. Please settle before they go on strike 🧦😂`,
    (v) => `Roses are red, your shirts are white, pay ${v.balance} and everything is alright 🌹😂`,
  ],
  romantic: [
    (v) => `My dear ${v.husband} ❤️, I washed your clothes with love. Your total laundry bill is ${v.total}, and ${v.balance} is still due. Payment is kindly requested! 💕`,
    (v) => `Every shirt I washed had a little love in it 💞 Now it is your turn to show some love: ${v.balance} please, my darling 😘`,
    (v) => `You are my favourite person and also my favourite customer 💕 Your clothes are clean and waiting. Outstanding: ${v.balance}. Love you! ❤️`,
  ],
  gentle: [
    (v) => `Hi ${v.husband}, just a small reminder 🙏 The laundry balance of ${v.balance} has been waiting for ${v.days} days. Total bill ${v.total}, paid ${v.paid}. Thank you!`,
    (v) => `A soft reminder from your laundry lady 🧺 Remaining: ${v.balance}. No rush, but please do not forget 😊`,
  ],
  thanks: [
    (v) => `Thank you, ${v.husband}! 🎉 You paid ${v.paid} and your laundry bill is all clear. Best husband award goes to you 🏆❤️`,
    (v) => `Payment received with love 💕 Total ${v.total}, all paid! Your clothes and your wife are both happy now 😊`,
  ],
};

const WIFE_BN: Record<Tone, Tpl[]> = {
  friendly: [
    (v) => `প্রিয় ${v.husband} ❤️, তোমার সব কাপড় ধোয়া শেষ, একদম ঝকঝকে! মোট বিল ${v.total}, এখন পর্যন্ত দিয়েছ ${v.paid}। বাকি ${v.balance} টা দিয়ে দিও প্লিজ।`,
    (v) => `হাই ${v.husband}! 👋 তোমার ${num(v.ready)}টা কাপড় ফ্রেশ আর পরিষ্কার। মোট বিল ${v.total}, বাকি ${v.balance}। ধন্যবাদ! 🧺`,
    (v) => `সুখবর, ${v.husband}! লন্ড্রি শেষ ✨ বিল ${v.total}। এখনো বাকি ${v.balance}। আজকের মধ্যে দিয়ে দিও 😊`,
  ],
  funny: [
    (v) => `ব্রেকিং নিউজ! 🚨 তোমার কাপড় পেয়েছে ভিআইপি ধোলাই সার্ভিস। কিন্তু টাকা এখনো আসেনি! বাকি ${v.balance} 😂`,
    (v) => `জনাব ${v.husband}, শার্ট পরিষ্কার হয়েছে কিন্তু তোমার হিসাব এখনো ময়লা 😜 বাকি বিল ${v.balance} (মোট ${v.total})। ওয়াশিং মেশিন তোমাকে দেখছে 👀`,
    (v) => `⚠️ লন্ড্রি সতর্কবার্তা ⚠️ তোমার মোজারা নালিশ করেছে: ধোয়া হয়েছে কিন্তু টাকা পায়নি! বাকি ${v.balance}। ওরা হরতাল ডাকার আগে দিয়ে দাও 🧦😂`,
    (v) => `গোলাপ লাল, শার্ট সাদা, ${v.balance} দিলে সব ঠিক, না দিলে কান্নাকাটি 🌹😂`,
  ],
  romantic: [
    (v) => `আমার প্রিয় ${v.husband} ❤️, ভালোবাসা দিয়ে তোমার কাপড় ধুয়েছি। মোট বিল ${v.total}, বাকি ${v.balance}। বিনীত অনুরোধ, টাকাটা দিয়ে দাও! 💕`,
    (v) => `প্রতিটা শার্টে একটু করে ভালোবাসা মিশিয়ে ধুয়েছি 💞 এবার তোমার পালা: ${v.balance} প্লিজ, জান 😘`,
    (v) => `তুমি আমার সবচেয়ে প্রিয় মানুষ, আবার সবচেয়ে প্রিয় কাস্টমারও 💕 কাপড় রেডি। বাকি ${v.balance}। ভালোবাসি! ❤️`,
  ],
  gentle: [
    (v) => `হাই ${v.husband}, ছোট্ট একটা মনে করিয়ে দেওয়া 🙏 লন্ড্রির ${v.balance} বাকি আছে ${num(v.days)} দিন ধরে। মোট বিল ${v.total}, দিয়েছ ${v.paid}। ধন্যবাদ!`,
    (v) => `তোমার লন্ড্রিওয়ালীর পক্ষ থেকে নরম করে মনে করিয়ে দিচ্ছি 🧺 বাকি ${v.balance}। তাড়া নেই, তবে ভুলে যেও না 😊`,
  ],
  thanks: [
    (v) => `ধন্যবাদ, ${v.husband}! 🎉 তুমি ${v.paid} দিয়েছ, বিল একদম পরিষ্কার। সেরা জামাই পুরস্কার তোমার 🏆❤️`,
    (v) => `ভালোবাসার সাথে টাকা পেয়েছি 💕 মোট ${v.total}, সব শোধ! এখন কাপড় আর বউ, দুজনেই খুশি 😊`,
  ],
};

const HUSBAND_EN: Record<HusbandTone, Tpl[]> = {
  paid: [
    (v) => `Dear ${v.wife} ❤️ I have paid my laundry bill! Please check and confirm in the app 💸`,
    (v) => `Payment sent, my queen 👑 Please confirm it, ${v.wife}. Thank you for the sparkling clean clothes!`,
  ],
  promise: [
    (v) => `My dear ${v.wife}, I saw the bill of ${v.balance} 😅 I promise to pay soon. Please do not stop washing my shirts 🙏`,
    (v) => `Salary is coming soon 🤞 ${v.balance} will be paid with interest… in hugs 🤗`,
  ],
  love: [
    (v) => `${v.wife}, my clothes have never been this clean ✨ You are the best! Payment of ${v.balance} is on the way 💕`,
    (v) => `Thank you for washing my clothes with so much love ❤️ I will pay the ${v.balance} and buy you ice cream too 🍦`,
  ],
};

const HUSBAND_BN: Record<HusbandTone, Tpl[]> = {
  paid: [
    (v) => `প্রিয় ${v.wife} ❤️ লন্ড্রির বিল দিয়ে দিয়েছি! অ্যাপে দেখে কনফার্ম করে দিও 💸`,
    (v) => `টাকা পাঠিয়ে দিয়েছি, আমার রানি 👑 ${v.wife}, একটু কনফার্ম করে দাও। ঝকঝকে কাপড়ের জন্য ধন্যবাদ!`,
  ],
  promise: [
    (v) => `প্রিয় ${v.wife}, ${v.balance} এর বিল দেখেছি 😅 কথা দিচ্ছি শিগগিরই দেব। শুধু আমার শার্ট ধোয়া বন্ধ কোরো না 🙏`,
    (v) => `বেতন আসছে 🤞 ${v.balance} সুদসহ শোধ করব… জড়িয়ে ধরে 🤗`,
  ],
  love: [
    (v) => `${v.wife}, আমার কাপড় কখনো এত পরিষ্কার ছিল না ✨ তুমি সেরা! ${v.balance} আসছে 💕`,
    (v) => `এত ভালোবাসা দিয়ে কাপড় ধোয়ার জন্য ধন্যবাদ ❤️ ${v.balance} দিয়ে দেব, সাথে আইসক্রিমও খাওয়াব 🍦`,
  ],
};

/** Pick a template for the tone, avoiding the same text twice in a row when possible. */
export function generateMessage(role: Role, tone: string, v: MessageVars, previous?: string): string {
  const bn = getLang() === 'bn';
  const WIFE = bn ? WIFE_BN : WIFE_EN;
  const HUSBAND = bn ? HUSBAND_BN : HUSBAND_EN;
  const list = role === 'wife' ? WIFE[tone as Tone] ?? WIFE.friendly : HUSBAND[tone as HusbandTone] ?? HUSBAND.paid;
  const texts = list.map((t) => t(v));
  const options = texts.length > 1 ? texts.filter((t) => t !== previous) : texts;
  return options[Math.floor(Math.random() * options.length)];
}

/** wa.me link: opens WhatsApp with the text ready; the user still presses Send. */
export function whatsappUrl(text: string, phone?: string): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  // Local BD numbers like 01712345678 → 8801712345678
  const intl = digits.startsWith('01') && digits.length === 11 ? `88${digits}` : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}

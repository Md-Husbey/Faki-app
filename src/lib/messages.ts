import type { Role } from '../types';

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

export const WIFE_TONES: { value: Tone; label: string }[] = [
  { value: 'friendly', label: '😊 Friendly' },
  { value: 'funny', label: '😂 Funny' },
  { value: 'romantic', label: '❤️ Romantic' },
  { value: 'gentle', label: '🙏 Gentle' },
  { value: 'thanks', label: '🎉 Thank you' },
];

export type HusbandTone = 'paid' | 'promise' | 'love';
export const HUSBAND_TONES: { value: HusbandTone; label: string }[] = [
  { value: 'paid', label: '💸 I paid' },
  { value: 'promise', label: '🤞 Promise' },
  { value: 'love', label: '🥰 Sweet talk' },
];

type Tpl = (v: MessageVars) => string;

const WIFE: Record<Tone, Tpl[]> = {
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

const HUSBAND: Record<HusbandTone, Tpl[]> = {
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

/** Pick a template for the tone, avoiding the same text twice in a row when possible. */
export function generateMessage(role: Role, tone: string, v: MessageVars, previous?: string): string {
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

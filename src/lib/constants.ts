import type { BillingRule, Category, Dirtiness, ItemStatus, PaymentMethod, PaymentStatus, WashMethod } from '../types';
import { bi, t } from '../i18n';

export const STATUS_ORDER: ItemStatus[] = [
  'added',
  'waiting',
  'washing',
  'washed',
  'drying',
  'ironing',
  'ready',
  'delivered',
];

export const STATUS_LABEL = bi<ItemStatus>({
  added: ['Added to Laundry', 'লন্ড্রিতে যোগ হয়েছে'],
  waiting: ['Waiting for Washing', 'ধোয়ার অপেক্ষায়'],
  washing: ['Washing in Progress', 'ধোয়া হচ্ছে'],
  washed: ['Washing Completed', 'ধোয়া শেষ'],
  drying: ['Drying', 'শুকানো হচ্ছে'],
  ironing: ['Ironing', 'ইস্ত্রি হচ্ছে'],
  ready: ['Ready for Delivery', 'দেওয়ার জন্য রেডি'],
  delivered: ['Delivered', 'দেওয়া হয়েছে'],
});

/** Tailwind classes for status badges (bg + text). */
export const STATUS_STYLE: Record<ItemStatus, string> = {
  added: 'bg-slate-100 text-slate-700',
  waiting: 'bg-amber-100 text-amber-800',
  washing: 'bg-sky-100 text-sky-800',
  washed: 'bg-teal-100 text-teal-800',
  drying: 'bg-cyan-100 text-cyan-800',
  ironing: 'bg-orange-100 text-orange-800',
  ready: 'bg-violet-100 text-violet-800',
  delivered: 'bg-emerald-100 text-emerald-800',
};

/** Suggested progress when a status is picked (the wife can still change it). */
export const STATUS_DEFAULT_PROGRESS: Record<ItemStatus, number> = {
  added: 0,
  waiting: 0,
  washing: 25,
  washed: 75,
  drying: 90,
  ironing: 100,
  ready: 100,
  delivered: 100,
};

export const DIRTINESS_ORDER: Dirtiness[] = [
  'very_clean',
  'slightly_dirty',
  'normal_dirty',
  'very_dirty',
  'extremely_dirty',
];

export const DIRTINESS_LABEL = bi<Dirtiness>({
  very_clean: ['Very Clean', 'একদম পরিষ্কার'],
  slightly_dirty: ['Slightly Dirty', 'একটু ময়লা'],
  normal_dirty: ['Normal Dirty', 'মোটামুটি ময়লা'],
  very_dirty: ['Very Dirty', 'অনেক ময়লা'],
  extremely_dirty: ['Extremely Dirty', 'ভীষণ ময়লা'],
});

export const DIRTINESS_STYLE: Record<Dirtiness, string> = {
  very_clean: 'bg-emerald-50 text-emerald-700',
  slightly_dirty: 'bg-lime-50 text-lime-700',
  normal_dirty: 'bg-amber-50 text-amber-700',
  very_dirty: 'bg-orange-50 text-orange-700',
  extremely_dirty: 'bg-rose-50 text-rose-700',
};

export const METHOD_LABEL = bi<WashMethod>({
  machine: ['Washing Machine', 'ওয়াশিং মেশিন'],
  hand: ['Hand Wash', 'হাতে ধোয়া'],
  dry: ['Dry Cleaning', 'ড্রাই ক্লিন'],
});

export const PAYMENT_METHOD_LABEL = bi<PaymentMethod>({
  cash: ['Cash', 'নগদ টাকা'],
  bank: ['Bank', 'ব্যাংক'],
  bkash: ['bKash', 'বিকাশ'],
  nagad: ['Nagad', 'নগদ (অ্যাপ)'],
  other: ['Other', 'অন্যান্য'],
});

export const PAYMENT_STATUS_LABEL = bi<PaymentStatus>({
  confirmed: ['Confirmed', 'কনফার্ম হয়েছে'],
  pending: ['Pending confirmation', 'কনফার্মের অপেক্ষায়'],
  rejected: ['Rejected', 'বাতিল'],
});

export const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  confirmed: 'bg-emerald-100 text-emerald-800',
  pending: 'bg-amber-100 text-amber-800',
  rejected: 'bg-rose-100 text-rose-800',
};

export const BILLING_RULE_LABEL = bi<BillingRule>({
  all: ['All active items (charged as soon as added)', 'সব কাপড় (যোগ করলেই বিল হবে)'],
  completed: ['Items with washing completed or later', 'ধোয়া শেষ হলে বিল হবে'],
  delivered: ['Delivered items only', 'শুধু দেওয়া কাপড়ের বিল হবে'],
});

/** Category names are stored in English; this shows them in the chosen language. */
export const CATEGORY_LABEL = bi<Category>({
  Shirt: ['Shirt', 'শার্ট'],
  'T-Shirt': ['T-Shirt', 'টি-শার্ট'],
  Pant: ['Pant', 'প্যান্ট'],
  Jeans: ['Jeans', 'জিন্স'],
  Panjabi: ['Panjabi', 'পাঞ্জাবি'],
  Saree: ['Saree', 'শাড়ি'],
  Dress: ['Dress', 'ড্রেস'],
  'Salwar Kameez': ['Salwar Kameez', 'সালোয়ার কামিজ'],
  Lungi: ['Lungi', 'লুঙ্গি'],
  Towel: ['Towel', 'তোয়ালে'],
  Bedsheet: ['Bedsheet', 'বিছানার চাদর'],
  'Pillow Cover': ['Pillow Cover', 'বালিশের কভার'],
  Blanket: ['Blanket', 'কম্বল'],
  Other: ['Other', 'অন্যান্য'],
});

/** Shows a stored category in the current language (unknown ones as typed). */
export function categoryLabel(c: string): string {
  return (CATEGORY_LABEL as Record<string, string>)[c] ?? c;
}

export function progressLabel(p: number): string {
  if (p >= 100) return t('Cleaned', 'পরিষ্কার');
  if (p >= 75) return t('Almost Clean', 'প্রায় পরিষ্কার');
  if (p >= 50) return t('Partially Cleaned', 'অর্ধেক পরিষ্কার');
  if (p >= 25) return t('Washing Started', 'ধোয়া শুরু হয়েছে');
  if (p > 0) return t('Just Started', 'সবে শুরু');
  return t('Not Washed', 'এখনো ধোয়া হয়নি');
}

/** Next step in the workflow. Ironing is optional so we skip it by default. */
export function nextStatus(s: ItemStatus): ItemStatus | null {
  const i = STATUS_ORDER.indexOf(s);
  if (i < 0 || i === STATUS_ORDER.length - 1) return null;
  const n = STATUS_ORDER[i + 1];
  return n === 'ironing' ? 'ready' : n;
}

/** What the wife does to move an item to `next`, said as a short to-do. */
export function nextStepAction(next: ItemStatus, name: string): string {
  switch (next) {
    case 'waiting':
      return t(`Put “${name}” in the wash basket`, `“${name}” ধোয়ার ঝুড়িতে রাখুন`);
    case 'washing':
      return t(`Start washing “${name}”`, `“${name}” ধোয়া শুরু করুন`);
    case 'washed':
      return t(`Finish washing “${name}”`, `“${name}” ধোয়া শেষ করুন`);
    case 'drying':
      return t(`Hang “${name}” to dry`, `“${name}” শুকাতে দিন`);
    case 'ironing':
      return t(`Iron “${name}”`, `“${name}” ইস্ত্রি করুন`);
    case 'ready':
      return t(`Fold “${name}”, it’s ready`, `“${name}” ভাঁজ করুন, রেডি`);
    case 'delivered':
      return t(`Hand over “${name}”`, `“${name}” জামাইকে দিয়ে দিন`);
    default:
      return name;
  }
}

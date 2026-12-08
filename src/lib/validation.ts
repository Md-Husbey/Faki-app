import { money, todayISO } from './format';
import { t } from '../i18n';

export type ItemErrors = Partial<Record<'name' | 'quantity' | 'price' | 'createdAt', string>>;

export function validateItem(v: { name: string; quantity: string; price: string; createdAt: string }): ItemErrors {
  const e: ItemErrors = {};
  if (!v.name.trim()) e.name = t('Please enter a name.', 'একটা নাম লিখুন।');
  else if (v.name.trim().length > 60) e.name = t('Keep the name under 60 characters.', 'নাম ৬০ অক্ষরের মধ্যে রাখুন।');
  const q = Number(v.quantity);
  if (v.quantity === '' || !Number.isInteger(q) || q < 1) e.quantity = t('Quantity must be a whole number, 1 or more.', 'সংখ্যা ১ বা তার বেশি পূর্ণ সংখ্যা হতে হবে।');
  else if (q > 999) e.quantity = t('That is a lot of clothes! Max 999.', 'এত কাপড়! সর্বোচ্চ ৯৯৯টা।');
  const p = Number(v.price);
  if (v.price === '' || Number.isNaN(p) || p < 0) e.price = t('Price must be 0 or more.', 'দাম ০ বা তার বেশি হতে হবে।');
  else if (p > 100000) e.price = t('Price looks too high.', 'দামটা অনেক বেশি মনে হচ্ছে।');
  else if (money(p) !== p) e.price = t('Use at most 2 decimal places.', 'দশমিকের পরে সর্বোচ্চ ২ ঘর।');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.createdAt)) e.createdAt = t('Pick a date.', 'একটা তারিখ বাছুন।');
  else if (v.createdAt > todayISO()) e.createdAt = t('Date cannot be in the future.', 'ভবিষ্যতের তারিখ দেওয়া যাবে না।');
  return e;
}


export interface PaymentFormValues {
  amount: string;
  date: string;
  reference: string;
}
export type PaymentErrors = Partial<Record<'amount' | 'date' | 'reference', string>>;

export function validatePayment(v: PaymentFormValues): PaymentErrors {
  const e: PaymentErrors = {};
  const a = Number(v.amount);
  if (v.amount.trim() === '' || Number.isNaN(a)) e.amount = t('Enter an amount.', 'টাকার পরিমাণ লিখুন।');
  else if (a <= 0) e.amount = t('Amount must be more than ৳0.', 'টাকা ৳০ এর বেশি হতে হবে।');
  else if (money(a) !== a) e.amount = t('Use at most 2 decimal places.', 'দশমিকের পরে সর্বোচ্চ ২ ঘর।');
  else if (a > 10_000_000) e.amount = t('Amount looks too high.', 'টাকাটা অনেক বেশি মনে হচ্ছে।');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) e.date = t('Pick a date.', 'একটা তারিখ বাছুন।');
  else if (v.date > todayISO()) e.date = t('Payment date cannot be in the future.', 'ভবিষ্যতের তারিখে টাকা দেওয়া যায় না।');
  if (v.reference.length > 60) e.reference = t('Keep the reference under 60 characters.', 'রেফারেন্স ৬০ অক্ষরের মধ্যে রাখুন।');
  return e;
}

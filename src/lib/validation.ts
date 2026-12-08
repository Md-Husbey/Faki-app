import { money, todayISO } from './format';

export type ItemErrors = Partial<Record<'name' | 'quantity' | 'price' | 'createdAt', string>>;

export function validateItem(v: { name: string; quantity: string; price: string; createdAt: string }): ItemErrors {
  const e: ItemErrors = {};
  if (!v.name.trim()) e.name = 'Please enter a name.';
  else if (v.name.trim().length > 60) e.name = 'Keep the name under 60 characters.';
  const q = Number(v.quantity);
  if (v.quantity === '' || !Number.isInteger(q) || q < 1) e.quantity = 'Quantity must be a whole number, 1 or more.';
  else if (q > 999) e.quantity = 'That is a lot of clothes! Max 999.';
  const p = Number(v.price);
  if (v.price === '' || Number.isNaN(p) || p < 0) e.price = 'Price must be 0 or more.';
  else if (p > 100000) e.price = 'Price looks too high.';
  else if (money(p) !== p) e.price = 'Use at most 2 decimal places.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.createdAt)) e.createdAt = 'Pick a date.';
  else if (v.createdAt > todayISO()) e.createdAt = 'Date cannot be in the future.';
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
  if (v.amount.trim() === '' || Number.isNaN(a)) e.amount = 'Enter an amount.';
  else if (a <= 0) e.amount = 'Amount must be more than ৳0.';
  else if (money(a) !== a) e.amount = 'Use at most 2 decimal places.';
  else if (a > 10_000_000) e.amount = 'Amount looks too high.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) e.date = 'Pick a date.';
  else if (v.date > todayISO()) e.date = 'Payment date cannot be in the future.';
  if (v.reference.length > 60) e.reference = 'Keep the reference under 60 characters.';
  return e;
}

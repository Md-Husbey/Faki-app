import type { BillingRule, Dirtiness, ItemStatus, PaymentMethod, PaymentStatus, WashMethod } from '../types';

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

export const STATUS_LABEL: Record<ItemStatus, string> = {
  added: 'Added to Laundry',
  waiting: 'Waiting for Washing',
  washing: 'Washing in Progress',
  washed: 'Washing Completed',
  drying: 'Drying',
  ironing: 'Ironing',
  ready: 'Ready for Delivery',
  delivered: 'Delivered',
};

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

export const DIRTINESS_LABEL: Record<Dirtiness, string> = {
  very_clean: 'Very Clean',
  slightly_dirty: 'Slightly Dirty',
  normal_dirty: 'Normal Dirty',
  very_dirty: 'Very Dirty',
  extremely_dirty: 'Extremely Dirty',
};

export const DIRTINESS_STYLE: Record<Dirtiness, string> = {
  very_clean: 'bg-emerald-50 text-emerald-700',
  slightly_dirty: 'bg-lime-50 text-lime-700',
  normal_dirty: 'bg-amber-50 text-amber-700',
  very_dirty: 'bg-orange-50 text-orange-700',
  extremely_dirty: 'bg-rose-50 text-rose-700',
};

export const METHOD_LABEL: Record<WashMethod, string> = {
  machine: 'Washing Machine',
  hand: 'Hand Wash',
  dry: 'Dry Cleaning',
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: 'Cash',
  bank: 'Bank',
  bkash: 'bKash',
  nagad: 'Nagad',
  other: 'Other',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  confirmed: 'Confirmed',
  pending: 'Pending confirmation',
  rejected: 'Rejected',
};

export const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  confirmed: 'bg-emerald-100 text-emerald-800',
  pending: 'bg-amber-100 text-amber-800',
  rejected: 'bg-rose-100 text-rose-800',
};

export const BILLING_RULE_LABEL: Record<BillingRule, string> = {
  all: 'All active items (charged as soon as added)',
  completed: 'Items with washing completed or later',
  delivered: 'Delivered items only',
};

export function progressLabel(p: number): string {
  if (p >= 100) return 'Cleaned';
  if (p >= 75) return 'Almost Clean';
  if (p >= 50) return 'Partially Cleaned';
  if (p >= 25) return 'Washing Started';
  if (p > 0) return 'Just Started';
  return 'Not Washed';
}

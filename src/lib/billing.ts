import type { AppData, BillingRule, ClothItem, ItemStatus, WorkDeal } from '../types';
import { STATUS_ORDER } from './constants';
import { daysBetween, money } from './format';
import { bi } from '../i18n';

export type PayState = 'unpaid' | 'partial' | 'paid' | 'credit';

export interface BillLine {
  item: ClothItem;
  total: number;
}

export interface BillSummary {
  lines: BillLine[];
  subtotal: number;
  charges: number;
  discounts: number;
  grandTotal: number;
  totalPaid: number; // confirmed money payments
  workPaid: number; // value of verified work deals
  pendingPayments: number; // recorded by husband, not yet confirmed
  balance: number; // grandTotal - totalPaid - workPaid (negative = advance/credit)
  state: PayState;
}

export function lineTotal(item: Pick<ClothItem, 'quantity' | 'price'>): number {
  return money(item.quantity * item.price);
}

function statusAtLeast(status: ItemStatus, min: ItemStatus): boolean {
  return STATUS_ORDER.indexOf(status) >= STATUS_ORDER.indexOf(min);
}

/** Cancelled items are never billed. Deleted items no longer exist, so never billed. */
export function isBillable(item: ClothItem, rule: BillingRule): boolean {
  if (item.cancelled) return false;
  if (rule === 'completed') return statusAtLeast(item.status, 'washed');
  if (rule === 'delivered') return item.status === 'delivered';
  return true;
}

export function payState(grandTotal: number, totalPaid: number): PayState {
  const balance = money(grandTotal - totalPaid);
  if (balance < 0) return 'credit';
  if (balance === 0) return 'paid'; // includes "nothing billed yet"
  if (totalPaid <= 0) return 'unpaid';
  return 'partial';
}

/** Pieces in a deal × the rate for the chosen washing method. */
export function workValue(deal: Pick<WorkDeal, 'tasks' | 'method' | 'rateMachine' | 'rateHand'>): number {
  return money(deal.tasks.length * (deal.method === 'hand' ? deal.rateHand : deal.rateMachine));
}

/**
 * Grand Total = sum(item qty × price for billable items) + charges − discounts
 * Balance     = Grand Total − confirmed payments − verified work
 */
export function computeBill(
  data: Pick<AppData, 'items' | 'adjustments' | 'payments' | 'settings'> & { workDeals?: WorkDeal[] },
): BillSummary {
  const lines = data.items
    .filter((i) => isBillable(i, data.settings.billingRule))
    .map((item) => ({ item, total: lineTotal(item) }));
  const subtotal = money(lines.reduce((s, l) => s + l.total, 0));
  const charges = money(
    data.adjustments.filter((a) => a.type === 'charge').reduce((s, a) => s + a.amount, 0),
  );
  const discounts = money(
    data.adjustments.filter((a) => a.type === 'discount').reduce((s, a) => s + a.amount, 0),
  );
  const grandTotal = money(subtotal + charges - discounts);
  const totalPaid = money(
    data.payments.filter((p) => p.status === 'confirmed').reduce((s, p) => s + p.amount, 0),
  );
  const pendingPayments = money(
    data.payments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
  );
  const workPaid = money(
    (data.workDeals ?? []).filter((w) => w.status === 'verified').reduce((s, w) => s + workValue(w), 0),
  );
  const balance = money(grandTotal - totalPaid - workPaid);
  return {
    lines,
    subtotal,
    charges,
    discounts,
    grandTotal,
    totalPaid,
    workPaid,
    pendingPayments,
    balance,
    state: payState(grandTotal, totalPaid + workPaid),
  };
}

export const PAY_STATE_LABEL = bi<PayState>({
  unpaid: ['Unpaid', 'বাকি'],
  partial: ['Partially Paid', 'কিছুটা দেওয়া হয়েছে'],
  paid: ['Fully Paid', 'সব শোধ'],
  credit: ['Paid in Advance', 'আগাম দেওয়া'],
});

export const PAY_STATE_STYLE: Record<PayState, string> = {
  unpaid: 'bg-rose-100 text-rose-800',
  partial: 'bg-amber-100 text-amber-800',
  paid: 'bg-emerald-100 text-emerald-800',
  credit: 'bg-sky-100 text-sky-800',
};

export interface OverdueInfo {
  overdue: boolean;
  days: number; // days since last payment (or first billable item)
  since: string | null;
}

/**
 * A balance is overdue when money is owed and nothing has been paid for longer
 * than `dueDays`: counted from the last confirmed payment, or from the oldest
 * billable item if nothing was ever paid.
 */
export function overdueInfo(data: AppData, bill: BillSummary, now: Date = new Date()): OverdueInfo {
  if (bill.balance <= 0) return { overdue: false, days: 0, since: null };
  const confirmed = [
    ...data.payments.filter((p) => p.status === 'confirmed').map((p) => p.date),
    ...(data.workDeals ?? []).filter((w) => w.verifiedAt).map((w) => w.verifiedAt!.slice(0, 10)),
  ];
  let since: string | null = null;
  if (confirmed.length) since = confirmed.sort().at(-1)!;
  else if (bill.lines.length) since = bill.lines.map((l) => l.item.createdAt).sort()[0];
  if (!since) return { overdue: false, days: 0, since: null };
  const days = Math.max(0, daysBetween(since, now));
  return { overdue: days > data.settings.dueDays, days, since };
}

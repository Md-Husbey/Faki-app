import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setCurrentLang, t } from '../i18n';
import { STATUS_LABEL, categoryLabel } from './constants';
import { suggestedPrice } from '../components/ItemForm';
import type { AppData, ClothItem, Payment, WorkDeal } from '../types';
import { computeBill, isBillable, lineTotal, overdueInfo, payState, workValue } from './billing';
import { husbandXP, levelFor, monthStats } from './fun';
import { validateItem, validatePayment } from './validation';
import { emptyData, migrate } from '../storage/schema';
import { groupKey, groupPeriods, inRange } from './reports';
import { whatsappUrl, generateMessage } from './messages';
import { formatBDT, money } from './format';

// The app defaults to Bangla; most tests check the English text.
setCurrentLang('en');
beforeEach(() => setCurrentLang('en'));

function item(name: string, quantity: number, price: number, extra: Partial<ClothItem> = {}): ClothItem {
  return {
    id: name,
    name,
    category: 'Shirt',
    quantity,
    price,
    dirtiness: 'normal_dirty',
    method: 'machine',
    instructions: '',
    createdAt: '2026-12-01',
    updatedAt: '2026-12-01T00:00:00Z',
    status: 'delivered',
    progress: 100,
    cancelled: false,
    history: [],
    ...extra,
  };
}

function pay(amount: number, status: Payment['status'] = 'confirmed', date = '2026-12-05'): Payment {
  return { id: `${amount}-${status}-${date}`, amount, date, method: 'cash', reference: '', note: '', status, recordedBy: 'wife', createdAt: date };
}

function data(partial: Partial<AppData>): AppData {
  return { ...emptyData(), ...partial };
}

// The example table from the spec.
const spec = [item('White Shirt', 2, 30), item('Jeans', 1, 50), item('T-Shirt', 3, 25), item('Panjabi', 1, 60)];

describe('pricing', () => {
  it('line total is quantity × price', () => {
    expect(spec.map(lineTotal)).toEqual([60, 50, 75, 60]);
  });

  it('subtotal of the spec example is ৳245', () => {
    expect(computeBill(data({ items: spec })).subtotal).toBe(245);
  });

  it('grand total = items + charges − discounts', () => {
    const b = computeBill(
      data({
        items: spec,
        adjustments: [
          { id: 'a', type: 'charge', label: 'Express', amount: 20, date: '2026-12-01' },
          { id: 'b', type: 'discount', label: 'Love', amount: 15, date: '2026-12-01' },
        ],
      }),
    );
    expect(b.charges).toBe(20);
    expect(b.discounts).toBe(15);
    expect(b.grandTotal).toBe(250);
  });

  it('updates when quantity or price changes', () => {
    const changed = spec.map((i) => (i.name === 'Jeans' ? { ...i, quantity: 3 } : i.name === 'T-Shirt' ? { ...i, price: 30 } : i));
    // 60 + 150 + 90 + 60
    expect(computeBill(data({ items: changed })).subtotal).toBe(360);
  });

  it('never bills cancelled items', () => {
    const items = [...spec, item('Old Lungi', 1, 20, { cancelled: true })];
    expect(computeBill(data({ items })).subtotal).toBe(245);
  });

  it('avoids floating point drift', () => {
    const items = [item('a', 3, 0.1), item('b', 1, 0.2)];
    expect(computeBill(data({ items })).subtotal).toBe(0.5);
    expect(money(0.1 + 0.2)).toBe(0.3);
  });

  it('respects billing rules', () => {
    const washing = item('w', 1, 10, { status: 'washing' });
    const washed = item('d', 1, 10, { status: 'washed' });
    const delivered = item('x', 1, 10, { status: 'delivered' });
    expect([washing, washed, delivered].map((i) => isBillable(i, 'all'))).toEqual([true, true, true]);
    expect([washing, washed, delivered].map((i) => isBillable(i, 'completed'))).toEqual([false, true, true]);
    expect([washing, washed, delivered].map((i) => isBillable(i, 'delivered'))).toEqual([false, false, true]);
  });
});

describe('payments', () => {
  const items = [item('Bill', 1, 500)];

  it('unpaid → partial → fully paid', () => {
    expect(computeBill(data({ items })).state).toBe('unpaid');
    const partial = computeBill(data({ items, payments: [pay(300)] }));
    expect(partial).toMatchObject({ grandTotal: 500, totalPaid: 300, balance: 200, state: 'partial' });
    const full = computeBill(data({ items, payments: [pay(300), pay(200)] }));
    expect(full).toMatchObject({ balance: 0, state: 'paid' });
  });

  it('only confirmed payments reduce the balance', () => {
    const b = computeBill(data({ items, payments: [pay(100), pay(150, 'pending'), pay(50, 'rejected')] }));
    expect(b.totalPaid).toBe(100);
    expect(b.pendingPayments).toBe(150);
    expect(b.balance).toBe(400);
  });

  it('overpayment becomes credit', () => {
    const b = computeBill(data({ items, payments: [pay(600)] }));
    expect(b.balance).toBe(-100);
    expect(b.state).toBe('credit');
  });

  it('payState edge cases', () => {
    expect(payState(0, 0)).toBe('paid');
    expect(payState(100, 0)).toBe('unpaid');
  });
});

describe('overdue', () => {
  const items = [item('Bill', 1, 500, { createdAt: '2026-11-20' })];
  const now = new Date('2026-12-08T12:00:00');

  it('counts from last confirmed payment', () => {
    const d = data({ items, payments: [pay(100, 'confirmed', '2026-11-30')] });
    const o = overdueInfo(d, computeBill(d), now);
    expect(o.days).toBe(8);
    expect(o.overdue).toBe(true); // default dueDays = 7
  });

  it('counts from oldest billable item when nothing paid', () => {
    const d = data({ items });
    expect(overdueInfo(d, computeBill(d), now).days).toBe(18);
  });

  it('never overdue when fully paid', () => {
    const d = data({ items, payments: [pay(500, 'confirmed', '2026-10-01')] });
    expect(overdueInfo(d, computeBill(d), now).overdue).toBe(false);
  });
});

describe('validation', () => {
  const ok = { name: 'Shirt', quantity: '2', price: '30', createdAt: '2026-01-01' };
  it('accepts valid items', () => expect(validateItem(ok)).toEqual({}));
  it('rejects bad items', () => {
    const e = validateItem({ name: ' ', quantity: '1.5', price: '-1', createdAt: '' });
    expect(Object.keys(e).sort()).toEqual(['createdAt', 'name', 'price', 'quantity']);
    expect(validateItem({ ...ok, price: '10.555' }).price).toBeTruthy();
    expect(validateItem({ ...ok, quantity: '0' }).quantity).toBeTruthy();
  });
  it('rejects bad payments', () => {
    expect(validatePayment({ amount: '0', date: '2026-01-01', reference: '' }).amount).toBeTruthy();
    expect(validatePayment({ amount: '', date: '2026-01-01', reference: '' }).amount).toBeTruthy();
    expect(validatePayment({ amount: '100', date: '2999-01-01', reference: '' }).date).toBeTruthy();
    expect(validatePayment({ amount: '100.50', date: '2026-01-01', reference: 'TX1' })).toEqual({});
  });
});

describe('backup import (migrate)', () => {
  it('rejects non-backups', () => {
    expect(() => migrate(null)).toThrow();
    expect(() => migrate({ foo: 1 })).toThrow();
    expect(() => migrate({ items: [], payments: 'x' })).toThrow();
    expect(() => migrate({ items: [], version: 99 })).toThrow(/newer/);
  });
  it('fills in missing fields', () => {
    const d = migrate({ items: [] });
    expect(d.settings.dueDays).toBe(7);
    expect(d.payments).toEqual([]);
  });
});

describe('reports', () => {
  it('inRange with open ends', () => {
    expect(inRange('2026-12-05', '', '')).toBe(true);
    expect(inRange('2026-12-05', '2026-12-06', '')).toBe(false);
    expect(inRange('2026-12-05', '2026-12-01', '2026-12-05')).toBe(true);
  });
  it('groups weeks from Monday', () => {
    expect(groupKey('2026-12-10', 'week').key).toBe('2026-12-07'); // Thu → Mon
    expect(groupKey('2026-12-07', 'week').key).toBe('2026-12-07');
    expect(groupKey('2026-12-10', 'month').key).toBe('2026-12');
  });
  it('sums charges and payments per period', () => {
    const rows = groupPeriods(
      [
        { item: item('a', 2, 30, { createdAt: '2026-12-01' }), total: 60 },
        { item: item('b', 1, 50, { createdAt: '2026-12-01' }), total: 50 },
      ],
      [pay(70, 'confirmed', '2026-12-01'), pay(30, 'confirmed', '2026-12-02')],
      'day',
    );
    expect(rows.find((r) => r.key === '2026-12-01')).toMatchObject({ items: 2, pieces: 3, charges: 110, payments: 70 });
    expect(rows.find((r) => r.key === '2026-12-02')).toMatchObject({ payments: 30 });
  });
});

describe('messages', () => {
  const vars = { husband: 'Rafi', wife: 'Nila', total: formatBDT(500), paid: formatBDT(300), balance: formatBDT(200), ready: 3, days: 9 };
  it('includes the real amounts', () => {
    for (let i = 0; i < 10; i++) {
      const m = generateMessage('wife', 'funny', vars);
      expect(m).toContain('৳200');
    }
    expect(generateMessage('wife', 'friendly', vars)).toMatch(/৳/);
  });
  it('builds WhatsApp links with BD numbers', () => {
    expect(whatsappUrl('hi there', '01712-345678')).toBe('https://wa.me/8801712345678?text=hi%20there');
    expect(whatsappUrl('x')).toBe('https://wa.me/?text=x');
  });
  it('formats taka', () => {
    expect(formatBDT(1250)).toBe('৳1,250');
    expect(formatBDT(-40)).toBe('-৳40');
  });
});

describe('Bangla / English', () => {
  afterEach(() => setCurrentLang('en'));

  it('picks the text for the current language', () => {
    expect(t('Clothes', 'কাপড়')).toBe('Clothes');
    setCurrentLang('bn');
    expect(t('Clothes', 'কাপড়')).toBe('কাপড়');
  });

  it('shows taka with Bangla digits in Bangla', () => {
    setCurrentLang('bn');
    expect(formatBDT(1250)).toBe('৳১,২৫০');
    expect(formatBDT(-40)).toBe('-৳৪০');
  });

  it('translates labels and categories', () => {
    expect(STATUS_LABEL.delivered).toBe('Delivered');
    expect(categoryLabel('Saree')).toBe('Saree');
    setCurrentLang('bn');
    expect(STATUS_LABEL.delivered).toBe('দেওয়া হয়েছে');
    expect(categoryLabel('Saree')).toBe('শাড়ি');
    expect(categoryLabel('Something new')).toBe('Something new');
  });

  it('writes reminders in Bangla with the real amount', () => {
    setCurrentLang('bn');
    const v = { husband: 'রাফি', wife: 'মিতু', total: formatBDT(500), paid: formatBDT(300), balance: formatBDT(200), ready: 3, days: 9 };
    for (let i = 0; i < 10; i++) expect(generateMessage('wife', 'funny', v)).toContain('৳২০০');
    expect(generateMessage('husband', 'paid', v)).toContain('মিতু');
  });
});

describe('quick add price', () => {
  it('suggests a price from the category and how dirty it is', () => {
    expect(suggestedPrice('Shirt', 'slightly_dirty')).toBe(30);
    expect(suggestedPrice('Shirt', 'very_dirty')).toBe(40);
    expect(suggestedPrice('Saree', 'normal_dirty')).toBe(85);
  });
});

describe('work deals (pay the due by washing)', () => {
  const deal = (status: WorkDeal['status'], method: WorkDeal['method'] = 'machine'): WorkDeal => ({
    id: status + method,
    tasks: [
      { id: 'a', label: 'Bedsheet', done: true },
      { id: 'b', label: 'Towel', done: true },
    ],
    method,
    rateMachine: 50,
    rateHand: 70,
    deadline: '2026-12-10',
    note: '',
    status,
    createdAt: '2026-12-08T00:00:00Z',
    updatedAt: '2026-12-08T00:00:00Z',
    verifiedAt: status === 'verified' ? '2026-12-09T00:00:00Z' : undefined,
  });

  it('values a deal by pieces × the rate of the chosen method', () => {
    expect(workValue(deal('proposed'))).toBe(100);
    expect(workValue(deal('proposed', 'hand'))).toBe(140);
  });

  it('only verified work lowers the balance', () => {
    const d = { ...emptyData(), items: [item('Shirt', 1, 500)], payments: [pay(100)] };
    for (const s of ['proposed', 'accepted', 'agreed', 'reported', 'declined'] as const) {
      expect(computeBill({ ...d, workDeals: [deal(s)] }).balance).toBe(400);
    }
    const b = computeBill({ ...d, workDeals: [deal('verified', 'hand')] });
    expect(b).toMatchObject({ totalPaid: 100, workPaid: 140, balance: 260, state: 'partial' });
  });

  it('counts verified work as the last payment for overdue', () => {
    const d: AppData = { ...emptyData(), items: [item('Shirt', 1, 500, { createdAt: '2026-11-01' })], workDeals: [deal('verified')] };
    const info = overdueInfo(d, computeBill(d), new Date('2026-12-12T12:00:00'));
    expect(info.since).toBe('2026-12-09');
    expect(info.days).toBe(3);
  });

  it('old backups without work deals still load', () => {
    const m = migrate({ version: 1, items: [] });
    expect(m.workDeals).toEqual([]);
    expect(m.version).toBe(2);
  });
});

describe('fun numbers', () => {
  it('XP: payments and washing add, excuses take away, never below zero', () => {
    const base: AppData = { ...emptyData(), payments: [pay(100), pay(50)] };
    const noLate = { overdue: false, days: 0, since: null };
    expect(husbandXP(base, noLate)).toBe(100);
    const excuses = Array.from({ length: 20 }, (_, i) => ({ id: String(i), from: 'husband' as const, text: 'x', tone: 'excuse', createdAt: '2026-12-01' }));
    expect(husbandXP({ ...base, messages: excuses }, noLate)).toBe(0);
    expect(levelFor(0).level.n).toBe(1);
    expect(levelFor(320).level.n).toBe(3);
    expect(levelFor(5000).next).toBeNull();
  });

  it('monthly report counts only that month', () => {
    const d: AppData = {
      ...emptyData(),
      items: [item('A', 2, 30, { createdAt: '2026-12-02' }), item('B', 5, 30, { createdAt: '2026-11-20' })],
      payments: [pay(40, 'confirmed', '2026-12-03'), pay(90, 'confirmed', '2026-11-25')],
    };
    const s = monthStats(d, computeBill(d), '2026-12');
    expect(s).toMatchObject({ pieces: 2, billed: 60, cash: 40, work: 0 });
  });
});

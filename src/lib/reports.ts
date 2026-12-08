import type { ClothItem, Payment } from '../types';
import { todayISO } from './format';
import { dateLocale, t } from '../i18n';

export type Grouping = 'day' | 'week' | 'month';
export type Preset = 'today' | 'week' | 'month' | 'all' | 'custom';

export function presetRange(p: Preset, now: Date = new Date()): { from: string; to: string } {
  const to = todayISO(now);
  if (p === 'today') return { from: to, to };
  if (p === 'week') {
    const d = new Date(now);
    const dow = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - dow);
    return { from: todayISO(d), to };
  }
  if (p === 'month') return { from: `${to.slice(0, 7)}-01`, to };
  return { from: '', to: '' };
}

export function inRange(day: string, from: string, to: string): boolean {
  return (!from || day >= from) && (!to || day <= to);
}

function parse(day: string): Date {
  return new Date(`${day}T00:00:00`);
}

/** Group key and readable label for a YYYY-MM-DD date. */
export function groupKey(day: string, g: Grouping): { key: string; label: string } {
  const d = parse(day);
  if (g === 'day') return { key: day, label: d.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short' }) };
  if (g === 'month') return { key: day.slice(0, 7), label: d.toLocaleDateString(dateLocale(), { month: 'short', year: 'numeric' }) };
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return { key: todayISO(monday), label: t('Week of ', 'সপ্তাহ: ') + monday.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short' }) };
}

export interface PeriodRow {
  key: string;
  label: string;
  items: number;
  pieces: number;
  charges: number;
  payments: number;
}

export function groupPeriods(
  items: { item: ClothItem; total: number }[],
  payments: Payment[],
  g: Grouping,
): PeriodRow[] {
  const map = new Map<string, PeriodRow>();
  const row = (day: string) => {
    const { key, label } = groupKey(day, g);
    let r = map.get(key);
    if (!r) {
      r = { key, label, items: 0, pieces: 0, charges: 0, payments: 0 };
      map.set(key, r);
    }
    return r;
  };
  for (const { item, total } of items) {
    const r = row(item.createdAt);
    r.items += 1;
    r.pieces += item.quantity;
    r.charges += total;
  }
  for (const p of payments) row(p.date).payments += p.amount;
  return [...map.values()].sort((a, b) => b.key.localeCompare(a.key));
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadCSV(filename: string, rows: (string | number)[][]): void {
  // BOM so Excel opens ৳ and Bangla text correctly.
  const csv = '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

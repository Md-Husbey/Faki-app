import { dateLocale, num } from '../i18n';

/** Round to paisa to avoid floating point drift (0.1 + 0.2 problems). */
export function money(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

const taka = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** ৳1,250 or -৳40 */
export function formatBDT(n: number): string {
  const v = money(n);
  return num(`${v < 0 ? '-' : ''}৳${taka.format(Math.abs(v))}`);
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** Local date as YYYY-MM-DD (not UTC, so "today" is right in Bangladesh). */
export function todayISO(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** First 10 chars of an ISO string = its local calendar day as we store it. */
export function dayOf(iso: string): string {
  return iso.slice(0, 10);
}

export function formatDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(dateLocale(), {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function daysBetween(fromISO: string, to: Date = new Date()): number {
  const from = new Date(fromISO.length === 10 ? `${fromISO}T00:00:00` : fromISO);
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.floor((b - a) / 86_400_000);
}

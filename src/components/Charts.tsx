import { useState } from 'react';
import { num, t } from '../i18n';

export interface Datum {
  label: string;
  value: number;
  display?: string; // formatted value for labels/tooltip
}

/** Horizontal bars, single hue, value labelled at the end of each bar. */
export function HBarChart({ data, empty = t('No data yet', 'এখনো কোনো তথ্য নেই') }: { data: Datum[]; empty?: string }) {
  const max = Math.max(...data.map((d) => d.value), 0);
  if (!data.length || max === 0) return <p className="py-6 text-center text-sm text-slate-400">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.label} className="grid grid-cols-[minmax(0,9.5rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-slate-600" title={d.label}>
            {d.label}
          </span>
          <div className="h-3 rounded-full bg-violet-50" title={`${d.label}: ${d.display ?? d.value}`}>
            <div
              className="h-full rounded-full bg-violet-400 transition-all duration-500"
              style={{ width: `${Math.max(2, (d.value / max) * 100)}%` }}
            />
          </div>
          <span className="min-w-12 whitespace-nowrap text-right font-bold text-slate-700 tabular-nums">{d.display ?? num(d.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Vertical columns over time with a hover/focus tooltip. */
export function ColumnChart({ data, height = 160 }: { data: Datum[]; height?: number }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 0);
  if (!data.length) return <p className="py-6 text-center text-sm text-slate-400">{t('No data yet', 'এখনো কোনো তথ্য নেই')}</p>;
  const a = active !== null ? data[active] : null;
  return (
    <div>
      <div className="mb-2 h-5 text-center text-xs font-bold text-slate-600" aria-live="polite">
        {a ? `${a.label}: ${a.display ?? a.value}` : <span className="font-normal text-slate-400">{t('Hover or tap a bar for details', 'বিস্তারিত দেখতে বারে ট্যাপ করুন')}</span>}
      </div>
      <div className="flex items-end gap-1.5 border-b border-slate-100" style={{ height }}>
        {data.map((d, i) => (
          <button
            key={d.label + i}
            type="button"
            className="group flex h-full flex-1 items-end justify-center rounded-t-md focus:outline-none"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(i)}
            aria-label={`${d.label}: ${d.display ?? d.value}`}
          >
            <div
              className={`w-full max-w-8 rounded-t-[4px] transition-all duration-500 ${
                active === i ? 'bg-violet-500' : 'bg-violet-300 group-hover:bg-violet-400'
              }`}
              style={{ height: max ? `${Math.max(d.value ? 3 : 0, (d.value / max) * 100)}%` : 0 }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {data.map((d, i) => (
          <span key={d.label + i} className="flex-1 truncate text-center text-[10px] text-slate-400">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

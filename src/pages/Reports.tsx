import { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { useData } from '../store/DataContext';
import type { WashMethod } from '../types';
import { METHOD_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, STATUS_LABEL } from '../lib/constants';
import { isBillable, lineTotal } from '../lib/billing';
import { formatBDT, formatDate, money, todayISO } from '../lib/format';
import { downloadCSV, groupPeriods, inRange, presetRange, type Grouping, type Preset } from '../lib/reports';
import { Badge, Button, EmptyState, PageHeader, Segmented, Stars } from '../components/ui';
import { ColumnChart, HBarChart } from '../components/Charts';
import { StatusBadge } from '../components/ItemBits';

export default function Reports() {
  const { data, bill } = useData();
  const [preset, setPreset] = useState<Preset>('month');
  const [range, setRange] = useState(() => presetRange('month'));
  const [grouping, setGrouping] = useState<Grouping>('day');
  const [query, setQuery] = useState('');
  const rule = data.settings.billingRule;

  function choosePreset(p: Preset) {
    setPreset(p);
    if (p !== 'custom') setRange(presetRange(p));
  }

  const q = query.trim().toLowerCase();
  const items = useMemo(
    () =>
      data.items
        .filter((i) => inRange(i.createdAt, range.from, range.to))
        .filter((i) => !q || `${i.name} ${i.category}`.toLowerCase().includes(q))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data.items, range, q],
  );
  const billable = items.filter((i) => isBillable(i, rule)).map((item) => ({ item, total: lineTotal(item) }));
  const payments = data.payments
    .filter((p) => inRange(p.date, range.from, range.to))
    .filter((p) => !q || `${p.reference} ${p.note} ${p.amount}`.toLowerCase().includes(q));
  const confirmed = payments.filter((p) => p.status === 'confirmed');
  const reviews = data.reviews.filter((r) => items.some((i) => i.id === r.itemId));

  const charges = money(billable.reduce((s, l) => s + l.total, 0));
  const paid = money(confirmed.reduce((s, p) => s + p.amount, 0));
  const pieces = items.filter((i) => !i.cancelled).reduce((s, i) => s + i.quantity, 0);
  const periods = groupPeriods(billable, confirmed, grouping);

  // Most washed categories (by pieces)
  const byCategory = new Map<string, number>();
  for (const i of items) if (!i.cancelled) byCategory.set(i.category, (byCategory.get(i.category) ?? 0) + i.quantity);
  const topCategories = [...byCategory.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value]) => ({ label, value, display: `${value} pcs` }));

  const methods = (Object.keys(METHOD_LABEL) as WashMethod[]).map((m) => {
    const v = items.filter((i) => !i.cancelled && i.method === m).reduce((s, i) => s + i.quantity, 0);
    return { label: METHOD_LABEL[m], value: v, display: `${v} pcs` };
  });

  const ratingDist = [5, 4, 3, 2, 1].map((n) => ({ label: `${n} star${n > 1 ? 's' : ''}`, value: reviews.filter((r) => r.rating === n).length }));
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const avgClean = reviews.length ? Math.round(reviews.reduce((s, r) => s + r.cleanliness, 0) / reviews.length) : 0;

  const chartData = [...periods].reverse().slice(-12).map((p) => ({ label: p.label.replace('Week of ', ''), value: p.charges, display: formatBDT(p.charges) }));

  function exportItems() {
    downloadCSV(`laundry-bills-${todayISO()}.csv`, [
      ['Date added', 'Item', 'Category', 'Qty', 'Price (BDT)', 'Total (BDT)', 'Billed', 'Status', 'Progress %', 'Method'],
      ...items.map((i) => [
        i.createdAt,
        i.name,
        i.category,
        i.quantity,
        i.price,
        lineTotal(i),
        isBillable(i, rule) ? 'yes' : 'no',
        i.cancelled ? 'Cancelled' : STATUS_LABEL[i.status],
        i.progress,
        METHOD_LABEL[i.method],
      ]),
    ]);
  }

  function exportPayments() {
    downloadCSV(`laundry-payments-${todayISO()}.csv`, [
      ['Date', 'Amount (BDT)', 'Method', 'Reference', 'Status', 'Note'],
      ...payments.map((p) => [p.date, p.amount, PAYMENT_METHOD_LABEL[p.method], p.reference, PAYMENT_STATUS_LABEL[p.status], p.note]),
    ]);
  }

  const rangeText = range.from || range.to ? `${range.from ? formatDate(range.from) : 'start'} – ${range.to ? formatDate(range.to) : 'today'}` : 'All time';

  return (
    <>
      <PageHeader
        title="Reports"
        emoji="📊"
        subtitle={`Laundry and payment history · ${rangeText}`}
        actions={
          <>
            <Button variant="secondary" onClick={exportItems} disabled={!items.length}>
              <Download className="size-4" /> Clothes CSV
            </Button>
            <Button variant="secondary" onClick={exportPayments} disabled={!payments.length}>
              <Download className="size-4" /> Payments CSV
            </Button>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="size-4" /> Print
            </Button>
          </>
        }
      />

      {/* Filters in one row above the charts */}
      <div className="card no-print mb-5 flex flex-wrap items-end gap-3 !p-4">
        <Segmented
          label="Date range"
          value={preset}
          onChange={choosePreset}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
            { value: 'all', label: 'All time' },
            { value: 'custom', label: 'Custom' },
          ]}
        />
        <label className="text-xs font-bold text-slate-500">
          From
          <input
            type="date"
            className="input mt-1 !py-1.5"
            value={range.from}
            max={range.to || undefined}
            onChange={(e) => {
              setPreset('custom');
              setRange((r) => ({ ...r, from: e.target.value }));
            }}
          />
        </label>
        <label className="text-xs font-bold text-slate-500">
          To
          <input
            type="date"
            className="input mt-1 !py-1.5"
            value={range.to}
            min={range.from || undefined}
            onChange={(e) => {
              setPreset('custom');
              setRange((r) => ({ ...r, to: e.target.value }));
            }}
          />
        </label>
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
          <input className="input !py-1.5 pl-10" placeholder="Search clothes or payments…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      {range.from && range.to && range.from > range.to && (
        <p className="mb-4 rounded-2xl bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700" role="alert">
          “From” date is after “To” date, so nothing can match.
        </p>
      )}

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Clothes washed', `${pieces} pcs`, `${items.filter((i) => !i.cancelled).length} items`],
          ['Washing charges', formatBDT(charges), 'billable items in range'],
          ['Payments received', formatBDT(paid), `${confirmed.length} confirmed`],
          ['Outstanding (now)', formatBDT(Math.max(0, bill.balance)), `of ${formatBDT(bill.grandTotal)} total`],
        ].map(([k, v, sub]) => (
          <div key={k} className="card !p-4">
            <div className="text-xs font-bold text-slate-500">{k}</div>
            <div className="font-display text-xl font-bold tabular-nums">{v}</div>
            <div className="text-[11px] text-slate-400">{sub}</div>
          </div>
        ))}
      </div>

      <section className="card mb-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Laundry by period</h2>
          <Segmented
            label="Group by"
            value={grouping}
            onChange={setGrouping}
            options={[
              { value: 'day', label: 'Daily' },
              { value: 'week', label: 'Weekly' },
              { value: 'month', label: 'Monthly' },
            ]}
          />
        </div>
        {periods.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No laundry or payments in this range.</p>
        ) : (
          <>
            <ColumnChart data={chartData} />
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-violet-50 text-left text-xs font-bold text-slate-500 uppercase">
                    <th className="py-2 pr-3">Period</th>
                    <th className="px-3 py-2 text-right">Items</th>
                    <th className="px-3 py-2 text-right">Pieces</th>
                    <th className="px-3 py-2 text-right">Charges</th>
                    <th className="py-2 pl-3 text-right">Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-violet-50 tabular-nums">
                  {periods.map((p) => (
                    <tr key={p.key}>
                      <td className="py-2 pr-3 font-semibold">{p.label}</td>
                      <td className="px-3 py-2 text-right">{p.items}</td>
                      <td className="px-3 py-2 text-right">{p.pieces}</td>
                      <td className="px-3 py-2 text-right">{formatBDT(p.charges)}</td>
                      <td className="py-2 pl-3 text-right text-emerald-600">{formatBDT(p.payments)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-violet-100 font-bold tabular-nums">
                    <td className="py-2 pr-3">Total</td>
                    <td className="px-3 py-2 text-right">{periods.reduce((s, p) => s + p.items, 0)}</td>
                    <td className="px-3 py-2 text-right">{periods.reduce((s, p) => s + p.pieces, 0)}</td>
                    <td className="px-3 py-2 text-right">{formatBDT(charges)}</td>
                    <td className="py-2 pl-3 text-right text-emerald-600">{formatBDT(paid)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </section>

      <div className="mb-5 grid gap-5 lg:grid-cols-3">
        <section className="card">
          <h2 className="mb-4 text-lg font-semibold">Most washed clothes</h2>
          <HBarChart data={topCategories} />
        </section>
        <section className="card">
          <h2 className="mb-4 text-lg font-semibold">Washing methods</h2>
          <HBarChart data={methods} />
        </section>
        <section className="card">
          <h2 className="mb-1 text-lg font-semibold">Cleanliness ratings</h2>
          <div className="mb-4 flex items-center gap-2 text-sm text-slate-500">
            {reviews.length ? (
              <>
                <Stars value={avgRating} /> <b className="text-slate-700">{avgRating.toFixed(1)}</b> · {avgClean}% clean · {reviews.length} reviews
              </>
            ) : (
              'No reviews in this range'
            )}
          </div>
          <HBarChart data={ratingDist} empty="No ratings yet" />
        </section>
      </div>

      <section className="card overflow-hidden !p-0">
        <h2 className="px-5 pt-5 text-lg font-semibold">Clothes history</h2>
        {items.length === 0 ? (
          <div className="p-5">
            <EmptyState emoji="📭" title="No clothes in this range" text="Try another date range or clear the search." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="border-y border-violet-50 bg-violet-50/50 text-left text-xs font-bold text-slate-500 uppercase">
                  <th className="px-5 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Item</th>
                  <th className="px-3 py-2.5 text-right">Qty</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-5 py-2.5">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-50">
                {items.map((i) => {
                  const r = data.reviews.find((x) => x.itemId === i.id);
                  return (
                    <tr key={i.id}>
                      <td className="px-5 py-2.5 whitespace-nowrap text-slate-500">{formatDate(i.createdAt)}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold">{i.name}</div>
                        <div className="text-xs text-slate-400">{i.category} · {METHOD_LABEL[i.method]}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{i.quantity}</td>
                      <td className={`px-3 py-2.5 text-right tabular-nums ${isBillable(i, rule) ? 'font-bold' : 'text-slate-400 line-through'}`}>
                        {formatBDT(lineTotal(i))}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge item={i} />
                      </td>
                      <td className="px-5 py-2.5">{r ? <Stars value={r.rating} /> : <Badge className="bg-slate-100 text-slate-500">—</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

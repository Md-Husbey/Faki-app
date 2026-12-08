import { useState } from 'react';
import { useData } from '../store/DataContext';
import { ScreenHeader, Pill } from '../components/Screen';
import { workValue } from '../lib/billing';
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from '../lib/constants';
import { formatBDT, formatDate, money } from '../lib/format';
import { downloadCSV } from '../lib/reports';
import { dateLocale, num, t } from '../i18n';
import type { PaymentMethod } from '../types';

type Kind = 'cash' | 'due' | 'work' | 'income';

const TAG: Record<Kind, { label: () => string; cls: string }> = {
  cash: { label: () => t('Cash', 'নগদ'), cls: 'bg-green-100 text-green-800' },
  due: { label: () => t('Due', 'বাকি'), cls: 'bg-pink-100 text-bou-dark' },
  work: { label: () => t('Work', 'কাজ'), cls: 'bg-violet-100 text-violet-800' },
  income: { label: () => t('Bill', 'আয়'), cls: 'bg-blue-100 text-blue-800' },
};

interface Row {
  kind: Kind;
  title: string;
  meta: string;
  amount: number;
  date: string;
}

const C = 2 * Math.PI * 54;

/** Screen 7: where did the bill go? Cash vs work vs still due, and every entry. */
export default function Accounts() {
  const { data, bill } = useData();
  const [tab, setTab] = useState<'all' | 'cash' | 'due' | 'work'>('all');

  const confirmed = data.payments.filter((p) => p.status === 'confirmed');
  const byMethod = (m: PaymentMethod) => money(confirmed.filter((p) => p.method === m).reduce((s, p) => s + p.amount, 0));
  const pendingBy = (m: PaymentMethod) => money(data.payments.filter((p) => p.status === 'pending' && p.method === m).reduce((s, p) => s + p.amount, 0));
  const due = Math.max(0, bill.balance);
  const total = bill.grandTotal;
  const share = (v: number) => (total > 0 ? Math.min(C, (v / total) * C) : 0);
  const cashLen = share(bill.totalPaid);
  const workLen = share(bill.workPaid);
  const dueLen = share(due);

  const methods: PaymentMethod[] = ['cash', 'bkash', 'nagad', 'bank', 'other'];
  const accounts: { name: string; sub: string; kind: Kind; bal: number }[] = [
    { name: t('Laundry bill', 'লন্ড্রি বিল'), sub: t('All clothes, charges and discounts', 'সব কাপড়, চার্জ আর ছাড়'), kind: 'income', bal: total },
    ...methods
      .filter((m) => m !== 'other' || byMethod(m) > 0 || pendingBy(m) > 0)
      .map((m) => ({
        name: PAYMENT_METHOD_LABEL[m],
        sub: pendingBy(m) > 0 ? t(`${formatBDT(pendingBy(m))} waiting for confirmation`, `${formatBDT(pendingBy(m))} নিশ্চিতের অপেক্ষায়`) : '',
        kind: 'cash' as const,
        bal: byMethod(m),
      })),
    { name: t('Paid with work', 'কাজে পরিশোধ'), sub: t('Washed clothes to pay', 'কাপড় ধুয়ে শোধ'), kind: 'work', bal: bill.workPaid },
    { name: t('Due from husband', 'স্বামীর কাছে বাকি'), sub: t('Still to be paid', 'পাওনা'), kind: 'due', bal: due },
  ];

  // Clothes are grouped by the day they were added.
  const byDay = new Map<string, { pieces: number; amount: number }>();
  for (const l of bill.lines) {
    const d = byDay.get(l.item.createdAt) ?? { pieces: 0, amount: 0 };
    d.pieces += l.item.quantity;
    d.amount += l.total;
    byDay.set(l.item.createdAt, d);
  }
  const rows: Row[] = [
    ...[...byDay].map(([day, v]) => ({
      kind: 'due' as const,
      title: t(`${v.pieces} clothes added`, `কাপড় ${num(v.pieces)}টি যোগ`),
      meta: `${formatDate(day)} · ${t('added to the bill', 'বিলে যোগ')}`,
      amount: money(v.amount),
      date: day,
    })),
    ...data.adjustments.map((a) => ({
      kind: 'due' as const,
      title: a.label,
      meta: `${formatDate(a.date)} · ${a.type === 'charge' ? t('extra charge', 'বাড়তি চার্জ') : t('discount', 'ছাড়')}`,
      amount: a.type === 'charge' ? a.amount : -a.amount,
      date: a.date,
    })),
    ...data.payments.map((p) => ({
      kind: 'cash' as const,
      title: t(`${PAYMENT_METHOD_LABEL[p.method]} payment`, `${PAYMENT_METHOD_LABEL[p.method]} পেমেন্ট`),
      meta: [formatDate(p.date), PAYMENT_STATUS_LABEL[p.status], p.reference].filter(Boolean).join(' · '),
      amount: p.amount,
      date: p.date,
    })),
    ...data.workDeals
      .filter((w) => w.status !== 'cancelled')
      .map((w) => ({
        kind: 'work' as const,
        title: t(`Work deal: ${w.tasks.length} clothes`, `কাজের চুক্তি: ${num(w.tasks.length)}টা কাপড়`),
        meta: `${formatDate((w.verifiedAt ?? w.createdAt).slice(0, 10))} · ${w.status === 'verified' ? t('verified, counted', 'যাচাই হয়েছে, গণনায় আছে') : t('not counted yet', 'এখনো গণনায় নেই')}`,
        amount: workValue(w),
        date: (w.verifiedAt ?? w.createdAt).slice(0, 10),
      })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const shown = rows.filter((r) => tab === 'all' || r.kind === tab);
  const month = new Date().toLocaleDateString(dateLocale(), { month: 'long', year: 'numeric' });

  function csv() {
    downloadCSV('bous-laundry-accounts.csv', [
      [t('Date', 'তারিখ'), t('Type', 'ধরন'), t('Entry', 'বিবরণ'), t('Details', 'তথ্য'), t('Amount (BDT)', 'টাকা')],
      ...rows.map((r) => [r.date, TAG[r.kind].label(), r.title, r.meta, r.amount]),
    ]);
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3.5 lg:max-w-3xl">
      <ScreenHeader title={t('Accounts book', 'হিসাবের খাতা')} right={<Pill className="bg-violet-100 text-violet-800">{month}</Pill>} />

      <section className="card p-4">
        <h2 className="font-display text-lg font-bold">{t('Where did the money go?', 'টাকা কোথায় গেল?')}</h2>
        <div className="mt-2 flex items-center gap-3.5">
          <svg
            viewBox="0 0 140 140"
            width="140"
            height="140"
            role="img"
            className="shrink-0"
            aria-label={t(
              `Total bill ${formatBDT(total)}: paid in money ${formatBDT(bill.totalPaid)}, paid with work ${formatBDT(bill.workPaid)}, due ${formatBDT(due)}`,
              `মোট বিল ${formatBDT(total)}: নগদে পরিশোধ ${formatBDT(bill.totalPaid)}, কাজে পরিশোধ ${formatBDT(bill.workPaid)}, বাকি ${formatBDT(due)}`,
            )}
          >
            <circle cx="70" cy="70" r="54" fill="none" stroke="#F3E8FF" strokeWidth="20" />
            <circle cx="70" cy="70" r="54" fill="none" stroke="#16A34A" strokeWidth="20" strokeDasharray={`${cashLen} ${C}`} transform="rotate(-90 70 70)" />
            <circle cx="70" cy="70" r="54" fill="none" stroke="#7C3AED" strokeWidth="20" strokeDasharray={`${workLen} ${C}`} strokeDashoffset={-cashLen} transform="rotate(-90 70 70)" />
            <circle cx="70" cy="70" r="54" fill="none" stroke="#DB2777" strokeWidth="20" strokeDasharray={`${dueLen} ${C}`} strokeDashoffset={-(cashLen + workLen)} transform="rotate(-90 70 70)" />
            <text x="70" y="64" textAnchor="middle" fontSize="11" fill="#6B5B7B">
              {t('Total bill', 'মোট বিল')}
            </text>
            <text x="70" y="86" textAnchor="middle" fontSize="20" fontWeight="800" fill="#3B2F4A" fontFamily="Baloo Da 2, sans-serif">
              {formatBDT(total)}
            </text>
          </svg>
          <div className="flex flex-1 flex-col gap-2">
            {[
              ['bg-green-600', t('Paid in money', 'নগদে পরিশোধ'), bill.totalPaid],
              ['bg-violet-600', t('Paid with work', 'কাজে পরিশোধ'), bill.workPaid],
              ['bg-bou', t('Due', 'বাকি'), due],
            ].map(([c, label, v]) => (
              <div key={label as string} className="flex items-center gap-2">
                <span className={`size-3 rounded ${c}`} />
                <span className="flex-1 text-[13px]">{label}</span>
                <strong className="text-sm">{formatBDT(v as number)}</strong>
              </div>
            ))}
            {bill.pendingPayments > 0 && (
              <p className="text-[11.5px] leading-snug text-muted">
                {t(`${formatBDT(bill.pendingPayments)} was sent but is not counted until confirmed.`, `${formatBDT(bill.pendingPayments)} জমা দেওয়া হয়েছে, কিন্তু নিশ্চিত না হওয়া পর্যন্ত গণনায় নেই।`)}
              </p>
            )}
          </div>
        </div>
        <p className={`mt-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium ${bill.balance < 0 ? 'bg-blue-50 text-blue-800' : 'bg-green-50 text-green-800'}`}>
          {bill.balance < 0
            ? t(`Paid ${formatBDT(-bill.balance)} in advance.`, `${formatBDT(-bill.balance)} আগাম দেওয়া আছে।`)
            : t(
                `Bill ${formatBDT(total)} = money ${formatBDT(bill.totalPaid)} + work ${formatBDT(bill.workPaid)} + due ${formatBDT(due)} — it adds up`,
                `বিল ${formatBDT(total)} = নগদ ${formatBDT(bill.totalPaid)} + কাজ ${formatBDT(bill.workPaid)} + বাকি ${formatBDT(due)} — হিসাব মিলেছে`,
              )}
        </p>
      </section>

      <section className="card p-4">
        <h2 className="mb-2 font-display text-lg font-bold">{t('Chart of accounts', 'চার্ট অব অ্যাকাউন্টস')}</h2>
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="text-left text-[11.5px] text-muted">
              <th className="py-1 font-semibold">{t('Account', 'খাতা')}</th>
              <th className="py-1 font-semibold">{t('Type', 'ধরন')}</th>
              <th className="py-1 text-right font-semibold">{t('Balance', 'ব্যালেন্স')}</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.name} className="border-t border-violet-50">
                <td className="py-2 font-semibold">
                  {a.name}
                  {a.sub && <span className="block text-[11px] font-normal text-muted">{a.sub}</span>}
                </td>
                <td className="py-2">
                  <Pill className={TAG[a.kind].cls}>{TAG[a.kind].label()}</Pill>
                </td>
                <td className="py-2 text-right font-bold">{formatBDT(a.bal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{t('Transactions', 'লেনদেন')}</h2>
          <button type="button" onClick={csv} className="text-[13px] font-semibold text-violet-700">
            {t('Download CSV', 'CSV ডাউনলোড')}
          </button>
        </div>
        <div className="mt-2.5 grid grid-cols-4 gap-1.5" role="group" aria-label={t('Filter', 'ফিল্টার')}>
          {(
            [
              ['all', t('All', 'সব')],
              ['cash', t('Cash', 'নগদ')],
              ['due', t('Due', 'বাকি')],
              ['work', t('Work', 'কাজ')],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className="chip min-h-10 text-[13px]">
              {label}
            </button>
          ))}
        </div>
        <ul className="mt-2 flex flex-col">
          {shown.map((r, i) => (
            <li key={i} className="flex items-center gap-2.5 border-t border-violet-50 py-2.5">
              <Pill className={TAG[r.kind].cls}>{TAG[r.kind].label()}</Pill>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{r.title}</p>
                <p className="truncate text-[11.5px] text-muted">{r.meta}</p>
              </div>
              <strong className="text-sm">{formatBDT(r.amount)}</strong>
            </li>
          ))}
          {shown.length === 0 && <li className="py-4 text-center text-sm text-muted">{t('Nothing here yet.', 'এখানে এখনো কিছু নেই।')}</li>}
        </ul>
      </section>
    </div>
  );
}

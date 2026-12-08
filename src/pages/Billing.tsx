import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Printer, Trash2 } from 'lucide-react';
import { useData } from '../store/DataContext';
import type { AdjustmentType, ClothItem } from '../types';
import { BILLING_RULE_LABEL, STATUS_LABEL } from '../lib/constants';
import { PAY_STATE_LABEL, PAY_STATE_STYLE, isBillable, lineTotal } from '../lib/billing';
import { formatBDT, formatDate, money, todayISO } from '../lib/format';
import { Badge, Button, ConfirmDialog, EmptyState, Field, IconButton, PageHeader, Segmented } from '../components/ui';
import { ItemThumb } from '../components/ItemBits';
import { num, t } from '../i18n';

/** Inline number editor that saves on blur/Enter, so totals update immediately. */
function InlineNumber({
  value,
  onSave,
  min,
  step,
  integer,
  label,
}: {
  value: number;
  onSave: (v: number) => void;
  min: number;
  step: string;
  integer?: boolean;
  label: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(value);
  const n = Number(shown);
  const invalid = shown === '' || Number.isNaN(n) || n < min || (integer && !Number.isInteger(n)) || money(n) !== n;
  function commit() {
    if (draft === null) return;
    if (!invalid && n !== value) onSave(n);
    setDraft(null);
  }
  return (
    <input
      type="number"
      aria-label={label}
      min={min}
      step={step}
      value={shown}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'Escape') setDraft(null);
      }}
      className={`input w-20 !px-2 !py-1.5 text-right tabular-nums ${invalid ? 'input-error' : ''}`}
      title={invalid ? t('Invalid value, it will not be saved', 'ভুল মান, সেভ হবে না') : undefined}
    />
  );
}

export default function Billing() {
  const { data, bill, role, updateItem, addAdjustment, deleteAdjustment } = useData();
  const isWife = role === 'wife';
  const [type, setType] = useState<AdjustmentType>('charge');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<{ label?: string; amount?: string }>({});
  const [removing, setRemoving] = useState<string | null>(null);

  const notBilled = data.items.filter((i) => !isBillable(i, data.settings.billingRule));

  function save(item: ClothItem, patch: Partial<Pick<ClothItem, 'quantity' | 'price'>>) {
    const { name, category, quantity, dirtiness, price, method, instructions, photo, createdAt } = { ...item, ...patch };
    updateItem(item.id, { name, category, quantity, dirtiness, price, method, instructions, photo, createdAt });
  }

  async function submitAdj(e: FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    const a = Number(amount);
    if (!label.trim()) errs.label = t('Describe the charge or discount.', 'চার্জ বা ছাড়ের কারণ লিখুন।');
    if (amount === '' || Number.isNaN(a) || a <= 0) errs.amount = t('Amount must be more than ৳0.', 'টাকা ৳০ এর বেশি হতে হবে।');
    else if (money(a) !== a) errs.amount = t('Use at most 2 decimal places.', 'দশমিকের পরে সর্বোচ্চ ২ ঘর।');
    else if (type === 'discount' && a > bill.subtotal + bill.charges - bill.discounts)
      errs.amount = t('Discount cannot make the total negative.', 'ছাড় মোট টাকার চেয়ে বেশি হতে পারে না।');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (await addAdjustment({ type, label: label.trim(), amount: a, date: todayISO() })) {
      setLabel('');
      setAmount('');
    }
  }

  const rows: [string, number, string?][] = [
    [t('Subtotal', 'কাপড়ের দাম'), bill.subtotal],
    [t('Additional charges', 'বাড়তি চার্জ'), bill.charges, '+'],
    [t('Discounts', 'ছাড়'), bill.discounts, '−'],
  ];

  return (
    <>
      <PageHeader
        title={t('Bill', 'বিল')}
        emoji="🧾"
        subtitle={t('Every item has its own price. Totals update automatically.', 'প্রতিটা কাপড়ের নিজের দাম। মোট নিজে থেকেই হিসাব হয়।')}
        actions={
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="size-4" /> {t('Print bill', 'বিল প্রিন্ট')}
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <section className="card overflow-hidden !p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5">
            <h2 className="text-lg font-semibold">{t('Billable items', 'বিলের কাপড়')}</h2>
            <span className="text-xs text-slate-500">
              {t('Rule', 'নিয়ম')}: {BILLING_RULE_LABEL[data.settings.billingRule]}{' '}
              {isWife && (
                <Link to="/settings" className="no-print font-bold text-violet-600 hover:underline">
                  {t('change', 'বদলান')}
                </Link>
              )}
            </span>
          </div>
          {bill.lines.length === 0 ? (
            <div className="p-5">
              <EmptyState emoji="🧾" title={t('Nothing to bill yet', 'এখনো বিলের কিছু নেই')} text={t('Billable clothes will show up here with their totals.', 'বিলযোগ্য কাপড় এখানে দাম সহ দেখাবে।')} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="mt-3 w-full text-sm">
                <thead>
                  <tr className="border-y border-violet-50 bg-violet-50/50 text-left text-xs font-bold text-slate-500">
                    <th className="px-5 py-2.5">{t('Item', 'কাপড়')}</th>
                    <th className="px-3 py-2.5 text-right">{t('Qty', 'সংখ্যা')}</th>
                    <th className="px-3 py-2.5 text-right">{t('Price', 'দাম')}</th>
                    <th className="px-5 py-2.5 text-right">{t('Total', 'মোট')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-violet-50">
                  {bill.lines.map(({ item, total }) => (
                    <tr key={item.id}>
                      <td className="px-5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <ItemThumb item={item} size="sm" />
                          <div className="min-w-0">
                            <div className="truncate font-bold">{item.name}</div>
                            <div className="text-xs text-slate-400">{STATUS_LABEL[item.status]}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {isWife ? (
                          <InlineNumber label={t(`Quantity of ${item.name}`, `${item.name}-এর সংখ্যা`)} value={item.quantity} min={1} step="1" integer onSave={(v) => save(item, { quantity: v })} />
                        ) : (
                          num(item.quantity)
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {isWife ? (
                          <InlineNumber label={t(`Price of ${item.name}`, `${item.name}-এর দাম`)} value={item.price} min={0} step="0.01" onSave={(v) => save(item, { price: v })} />
                        ) : (
                          formatBDT(item.price)
                        )}
                      </td>
                      <td className="px-5 py-2.5 text-right font-bold tabular-nums">{formatBDT(total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {notBilled.length > 0 && (
            <details className="border-t border-violet-50 px-5 py-4 text-sm">
              <summary className="cursor-pointer font-bold text-slate-500">{t('Not billed', 'বিল হয়নি')} ({num(notBilled.length)})</summary>
              <ul className="mt-2 space-y-1">
                {notBilled.map((i) => (
                  <li key={i.id} className="flex justify-between gap-2 text-slate-500">
                    <span className="truncate">
                      {i.name} <span className="text-xs">({i.cancelled ? t('cancelled', 'বাতিল') : t(`${STATUS_LABEL[i.status]}, not billable yet`, `${STATUS_LABEL[i.status]}, এখনো বিল হবে না`)})</span>
                    </span>
                    <span className="tabular-nums line-through">{formatBDT(lineTotal(i))}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>

        <div className="space-y-5">
          <section className="card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t('Summary', 'সারাংশ')}</h2>
              <Badge className={PAY_STATE_STYLE[bill.state]}>{PAY_STATE_LABEL[bill.state]}</Badge>
            </div>
            <dl className="space-y-2 text-sm">
              {rows.map(([k, v, sign]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-semibold tabular-nums">
                    {sign && v > 0 ? `${sign} ` : ''}
                    {formatBDT(v)}
                  </dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-dashed border-violet-200 pt-2 text-base">
                <dt className="font-bold">{t('Grand Total', 'সর্বমোট')}</dt>
                <dd className="font-display font-bold text-violet-700 tabular-nums">{formatBDT(bill.grandTotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">{t('Total Paid', 'মোট দেওয়া হয়েছে')}</dt>
                <dd className="font-semibold text-emerald-600 tabular-nums">{formatBDT(bill.totalPaid)}</dd>
              </div>
              {bill.workPaid > 0 && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">{t('Paid with work', 'কাজে পরিশোধ')}</dt>
                  <dd className="font-semibold text-violet-600 tabular-nums">{formatBDT(bill.workPaid)}</dd>
                </div>
              )}
              <div className="flex justify-between rounded-2xl bg-pink-50 px-3 py-2 text-base">
                <dt className="font-bold">{bill.balance < 0 ? t('Advance (credit)', 'আগাম জমা') : t('Still to pay', 'এখনো বাকি')}</dt>
                <dd className="font-display font-bold text-pink-600 tabular-nums">{formatBDT(Math.abs(bill.balance))}</dd>
              </div>
            </dl>
            {bill.pendingPayments > 0 && (
              <p className="mt-2 text-xs text-amber-700">{t(`${formatBDT(bill.pendingPayments)} in payments waiting for confirmation (not counted yet).`, `${formatBDT(bill.pendingPayments)} কনফার্মের অপেক্ষায় (এখনো ধরা হয়নি)।`)}</p>
            )}
          </section>

          <section className="card">
            <h2 className="mb-3 text-lg font-semibold">{t('Charges & discounts', 'চার্জ ও ছাড়')}</h2>
            {data.adjustments.length === 0 ? (
              <p className="mb-3 text-sm text-slate-500">{t('None added.', 'কিছু যোগ করা হয়নি।')}</p>
            ) : (
              <ul className="mb-4 divide-y divide-violet-50 text-sm">
                {data.adjustments.map((a) => (
                  <li key={a.id} className="flex items-center gap-2 py-2">
                    <span className={`grid size-6 place-items-center rounded-full ${a.type === 'charge' ? 'bg-sky-100 text-sky-700' : 'bg-pink-100 text-pink-700'}`}>
                      {a.type === 'charge' ? <Plus className="size-3.5" /> : <Minus className="size-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{a.label}</div>
                      <div className="text-xs text-slate-400">{formatDate(a.date)}</div>
                    </div>
                    <span className="font-bold tabular-nums">{formatBDT(a.amount)}</span>
                    {isWife && (
                      <IconButton label={t(`Remove ${a.label}`, `${a.label} সরান`)} tone="danger" onClick={() => setRemoving(a.id)} className="no-print">
                        <Trash2 className="size-4" />
                      </IconButton>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {isWife && (
              <form onSubmit={submitAdj} noValidate className="no-print space-y-3">
                <Segmented
                  label={t('Type', 'ধরন')}
                  value={type}
                  onChange={setType}
                  options={[
                    { value: 'charge', label: t('+ Charge', '+ চার্জ') },
                    { value: 'discount', label: t('− Discount', '− ছাড়') },
                  ]}
                />
                <Field label={t('Description', 'বিবরণ')} error={errors.label} htmlFor="adj-label">
                  <input
                    id="adj-label"
                    className={`input ${errors.label ? 'input-error' : ''}`}
                    value={label}
                    maxLength={50}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder={type === 'charge' ? t('e.g. Express service', 'যেমন: জরুরি সার্ভিস') : t('e.g. Birthday discount', 'যেমন: জন্মদিনের ছাড়')}
                  />
                </Field>
                <Field label={t('Amount (৳)', 'টাকা (৳)')} error={errors.amount} htmlFor="adj-amount">
                  <input
                    id="adj-amount"
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    className={`input ${errors.amount ? 'input-error' : ''}`}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </Field>
                <Button type="submit" variant="secondary" className="w-full">
                  {type === 'charge' ? t('Add charge', 'চার্জ যোগ করুন') : t('Add discount', 'ছাড় যোগ করুন')}
                </Button>
              </form>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={!!removing}
        title={t('Remove this entry?', 'এটা সরাবেন?')}
        message={t('The bill total will be recalculated.', 'বিলের মোট আবার হিসাব হবে।')}
        confirmLabel={t('Remove', 'সরান')}
        onCancel={() => setRemoving(null)}
        onConfirm={async () => {
          if (removing) await deleteAdjustment(removing);
          setRemoving(null);
        }}
      />
    </>
  );
}

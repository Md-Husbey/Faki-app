import { useMemo, useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useData, type PaymentInput } from '../store/DataContext';
import type { Payment, PaymentMethod, PaymentStatus } from '../types';
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, PAYMENT_STATUS_STYLE } from '../lib/constants';
import { PAY_STATE_LABEL, PAY_STATE_STYLE } from '../lib/billing';
import { formatBDT, formatDate, money, todayISO } from '../lib/format';
import { validatePayment, type PaymentErrors } from '../lib/validation';
import { Badge, Button, ConfirmDialog, EmptyState, Field, IconButton, Modal, PageHeader } from '../components/ui';
import { Confetti } from '../components/Mascot';
import { t } from '../i18n';

export default function Payments() {
  const { data, bill, role, savePayment, setPaymentStatus, deletePayment } = useData();
  const isWife = role === 'wife';
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | undefined>();
  const [deleting, setDeleting] = useState<Payment | null>(null);
  const [confirmOver, setConfirmOver] = useState<{ amount: number; remaining: number; run: () => Promise<void> } | null>(null);
  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [party, setParty] = useState(0);

  const payments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data.payments]
      .filter((p) => methodFilter === 'all' || p.method === methodFilter)
      .filter((p) => !q || `${p.reference} ${p.note} ${p.amount}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.payments, query, methodFilter]);

  /** What is still owed if `excludeId` were not counted (for edits) and pending ones were paid. */
  function remainingFor(excludeId?: string): number {
    const original = data.payments.find((p) => p.id === excludeId);
    const backConfirmed = original?.status === 'confirmed' ? original.amount : 0;
    const otherPending = data.payments.filter((p) => p.status === 'pending' && p.id !== excludeId).reduce((s, p) => s + p.amount, 0);
    return money(bill.balance + backConfirmed - otherPending);
  }

  /** Never accept more than what is owed without an explicit "yes". */
  async function guardOverpay(amount: number, remaining: number, run: () => Promise<void>) {
    if (amount > Math.max(0, remaining)) setConfirmOver({ amount, remaining: Math.max(0, remaining), run });
    else await run();
  }

  async function confirmPending(p: Payment) {
    const remaining = money(bill.balance);
    await guardOverpay(p.amount, remaining, async () => {
      if (await setPaymentStatus(p.id, 'confirmed')) setParty((n) => n + 1);
    });
  }

  return (
    <>
      <PageHeader
        title={t('Money', 'টাকা-পয়সা')}
        emoji="💰"
        subtitle={
          isWife
            ? t('Record money you received and confirm what your husband sent.', 'যে টাকা পেয়েছেন জমা করুন, জামাইয়ের পাঠানো টাকা কনফার্ম করুন।')
            : t('Pay your laundry bill. Your wife will confirm it.', 'লন্ড্রির বিল দিন। বউ কনফার্ম করবে।')
        }
        actions={
          <Button
            onClick={() => {
              setEditing(undefined);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> {isWife ? t('Record payment', 'টাকা জমা করুন') : t('I paid', 'টাকা দিয়েছি')}
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          [t('Total bill', 'মোট বিল'), formatBDT(bill.grandTotal), 'text-slate-800'],
          [t('Paid', 'দেওয়া হয়েছে'), formatBDT(bill.totalPaid), 'text-emerald-600'],
          [bill.balance < 0 ? t('Advance', 'আগাম') : t('Still to pay', 'বাকি'), formatBDT(Math.abs(bill.balance)), 'text-pink-600'],
          [t('Awaiting confirmation', 'কনফার্মের অপেক্ষায়'), formatBDT(bill.pendingPayments), 'text-amber-700'],
        ].map(([k, v, c]) => (
          <div key={k} className="card !p-4">
            <div className="text-xs font-bold text-slate-500">{k}</div>
            <div className={`font-display text-xl font-bold tabular-nums ${c}`}>{v}</div>
          </div>
        ))}
      </div>

      <div className="card relative mb-5 !p-4">
        <Confetti burst={party} />
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-bold">{t('Payment progress', 'কতটা দেওয়া হলো')}</span>
          <Badge className={PAY_STATE_STYLE[bill.state]}>{PAY_STATE_LABEL[bill.state]}</Badge>
        </div>
        <div className="flex h-3 overflow-hidden rounded-full bg-violet-50" aria-hidden>
          {bill.grandTotal > 0 && (
            <>
              <div className="h-full bg-emerald-400" style={{ width: `${Math.min(100, (bill.totalPaid / bill.grandTotal) * 100)}%` }} />
              <div
                className="h-full bg-amber-300"
                style={{ width: `${Math.min(100 - Math.min(100, (bill.totalPaid / bill.grandTotal) * 100), (bill.pendingPayments / bill.grandTotal) * 100)}%` }}
              />
            </>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-emerald-400" /> {t('Confirmed', 'কনফার্ম')} {formatBDT(bill.totalPaid)}</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-amber-300" /> {t('Pending', 'অপেক্ষায়')} {formatBDT(bill.pendingPayments)}</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-violet-100" /> {t('Remaining', 'বাকি')} {formatBDT(Math.max(0, bill.balance))}</span>
        </div>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="relative">
          <span className="sr-only">{t('Search payments', 'পেমেন্ট খুঁজুন')}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder={t('Search reference, note, amount…', 'রেফারেন্স, নোট বা টাকা দিয়ে খুঁজুন…')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>
          <span className="sr-only">{t('Payment method', 'কীভাবে দিয়েছেন')}</span>
          <select className="input" value={methodFilter} onChange={(e) => setMethodFilter(e.target.value as typeof methodFilter)}>
            <option value="all">{t('All methods', 'সব মাধ্যম')}</option>
            {(Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map((m) => (
              <option key={m} value={m}>
                {PAYMENT_METHOD_LABEL[m]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {data.payments.length === 0 ? (
        <EmptyState emoji="💸" title={t('No payments yet', 'এখনো কোনো পেমেন্ট নেই')} text={t('Payments will appear here. Partial payments are welcome!', 'পেমেন্ট এখানে দেখাবে। অল্প অল্প করে দেওয়াও চলবে!')} />
      ) : payments.length === 0 ? (
        <EmptyState emoji="🔍" title={t('No matching payments', 'মিলে এমন পেমেন্ট নেই')} />
      ) : (
        <ul className="space-y-3">
          {payments.map((p) => (
            <li key={p.id} className="card flex flex-wrap items-center gap-3 !p-4">
              <div className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-lg" aria-hidden>
                {p.method === 'bkash' ? '📱' : p.method === 'nagad' ? '📲' : p.method === 'bank' ? '🏦' : p.method === 'cash' ? '💵' : '💳'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-display text-lg font-bold tabular-nums ${p.status === 'rejected' ? 'text-slate-400 line-through' : ''}`}>
                    {formatBDT(p.amount)}
                  </span>
                  <Badge className={PAYMENT_STATUS_STYLE[p.status]}>{PAYMENT_STATUS_LABEL[p.status]}</Badge>
                </div>
                <div className="text-xs text-slate-500">
                  {formatDate(p.date)} · {PAYMENT_METHOD_LABEL[p.method]}
                  {p.reference && <> · {t('Ref', 'রেফ')}: {p.reference}</>} · {t('by', 'জমা করেছে')} {p.recordedBy === 'wife' ? data.settings.wifeName : data.settings.husbandName}
                </div>
                {p.note && <div className="mt-0.5 text-sm text-slate-600">“{p.note}”</div>}
              </div>
              <div className="flex items-center gap-1">
                {isWife && p.status === 'pending' && (
                  <>
                    <Button size="sm" variant="success" onClick={() => confirmPending(p)}>
                      <Check className="size-3.5" /> {t('Confirm', 'কনফার্ম')}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setPaymentStatus(p.id, 'rejected')}>
                      <X className="size-3.5" /> {t('Reject', 'বাতিল')}
                    </Button>
                  </>
                )}
                {(isWife || (p.recordedBy === 'husband' && p.status === 'pending')) && (
                  <>
                    <IconButton
                      label={t('Edit payment', 'পেমেন্ট বদলান')}
                      onClick={() => {
                        setEditing(p);
                        setFormOpen(true);
                      }}
                    >
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton label={t('Delete payment', 'পেমেন্ট মুছুন')} tone="danger" onClick={() => setDeleting(p)}>
                      <Trash2 className="size-4" />
                    </IconButton>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? t('Edit payment', 'পেমেন্ট বদলান') : isWife ? t('Record payment', 'টাকা জমা করুন') : t('Tell your wife you paid', 'বউকে জানান টাকা দিয়েছেন')}>
        {formOpen && (
          <PaymentForm
            payment={editing}
            isWife={isWife}
            remaining={remainingFor(editing?.id)}
            onCancel={() => setFormOpen(false)}
            onSubmit={(input) =>
              guardOverpay(input.status === 'rejected' ? 0 : input.amount, remainingFor(editing?.id), async () => {
                if (await savePayment(input, editing?.id)) {
                  setFormOpen(false);
                  if (!editing) setParty((n) => n + 1);
                }
              })
            }
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmOver}
        title={t('Payment is more than the balance', 'বাকির চেয়ে বেশি টাকা')}
        tone="primary"
        confirmLabel={t('Yes, record it', 'হ্যাঁ, জমা করুন')}
        message={
          confirmOver && (
            <>
              {t(
                `This payment of ${formatBDT(confirmOver.amount)} is more than the remaining balance of ${formatBDT(confirmOver.remaining)}. The extra ${formatBDT(confirmOver.amount - confirmOver.remaining)} will be kept as an advance (credit). Continue?`,
                `${formatBDT(confirmOver.amount)} বাকির (${formatBDT(confirmOver.remaining)}) চেয়ে বেশি। বাড়তি ${formatBDT(confirmOver.amount - confirmOver.remaining)} আগাম জমা থাকবে। চালিয়ে যাবেন?`,
              )}
            </>
          )
        }
        onCancel={() => setConfirmOver(null)}
        onConfirm={async () => {
          const c = confirmOver;
          setConfirmOver(null);
          if (c) await c.run();
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title={t('Delete this payment?', 'পেমেন্ট মুছে ফেলবেন?')}
        message={
          deleting && (
            <>
              {t(
                `The payment of ${formatBDT(deleting.amount)} on ${formatDate(deleting.date)} will be removed and the balance will go up again.`,
                `${formatDate(deleting.date)} তারিখের ${formatBDT(deleting.amount)} মুছে যাবে, বাকি আবার বাড়বে।`,
              )}
            </>
          )
        }
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) await deletePayment(deleting.id);
          setDeleting(null);
        }}
      />
    </>
  );
}

function PaymentForm({
  payment,
  isWife,
  remaining,
  onSubmit,
  onCancel,
}: {
  payment?: Payment;
  isWife: boolean;
  remaining: number;
  onSubmit: (input: PaymentInput) => void;
  onCancel: () => void;
}) {
  const [amount, setAmount] = useState(payment ? String(payment.amount) : remaining > 0 ? String(remaining) : '');
  const [date, setDate] = useState(payment?.date ?? todayISO());
  const [method, setMethod] = useState<PaymentMethod>(payment?.method ?? 'cash');
  const [reference, setReference] = useState(payment?.reference ?? '');
  const [note, setNote] = useState(payment?.note ?? '');
  const [status, setStatus] = useState<PaymentStatus>(payment?.status ?? (isWife ? 'confirmed' : 'pending'));
  const [errors, setErrors] = useState<PaymentErrors>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs = validatePayment({ amount, date, reference });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ amount: Number(amount), date, method, reference: reference.trim(), note: note.trim(), status: isWife ? status : 'pending' });
  }

  const a = Number(amount);
  const after = Number.isFinite(a) ? money(remaining - a) : remaining;

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl bg-violet-50 p-3 text-sm sm:col-span-2">
        {t('Still to pay', 'বাকি আছে')}: <b className="tabular-nums">{formatBDT(Math.max(0, remaining))}</b>
        {amount && !errors.amount && a > 0 && (
          <span className="block text-xs text-slate-500">
            {t('After this payment', 'এটা দেওয়ার পর')}:{' '}
            {after >= 0 ? t(`${formatBDT(after)} left`, `${formatBDT(after)} বাকি থাকবে`) : t(`${formatBDT(-after)} advance`, `${formatBDT(-after)} আগাম`)}
            {after > 0 && t(' (partial payment)', ' (আংশিক)')}
          </span>
        )}
      </div>
      <Field label={t('Amount (৳) *', 'টাকা (৳) *')} error={errors.amount} htmlFor="p-amount">
        <input
          id="p-amount"
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          className={`input ${errors.amount ? 'input-error' : ''}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </Field>
      <Field label={t('Payment date *', 'তারিখ *')} error={errors.date} htmlFor="p-date">
        <input id="p-date" type="date" max={todayISO()} className={`input ${errors.date ? 'input-error' : ''}`} value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="label">{t('How did you pay?', 'কীভাবে দিলেন?')}</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {(Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={method === m}
              onClick={() => setMethod(m)}
              className={`min-h-11 rounded-2xl px-2 text-sm font-bold ring-2 transition ${
                method === m ? 'bg-violet-50 text-violet-800 ring-violet-500' : 'bg-white text-slate-600 ring-violet-100 hover:bg-violet-50'
              }`}
            >
              {PAYMENT_METHOD_LABEL[m]}
            </button>
          ))}
        </div>
      </fieldset>
      <Field label={t('Reference', 'রেফারেন্স')} error={errors.reference} hint={t('Transaction ID, cheque no. … (optional)', 'ট্রানজেকশন আইডি, চেক নম্বর… (ঐচ্ছিক)')} htmlFor="p-ref">
        <input id="p-ref" className={`input ${errors.reference ? 'input-error' : ''}`} maxLength={60} value={reference} onChange={(e) => setReference(e.target.value)} />
      </Field>
      {isWife && (
        <Field label={t('Status', 'অবস্থা')} htmlFor="p-status">
          <select id="p-status" className="input" value={status} onChange={(e) => setStatus(e.target.value as PaymentStatus)}>
            {(Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[]).map((s) => (
              <option key={s} value={s}>
                {PAYMENT_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className={isWife ? '' : 'sm:col-span-2'}>
        <Field label={t('Note', 'নোট')} htmlFor="p-note">
          <input id="p-note" className="input" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('Optional', 'ঐচ্ছিক')} />
        </Field>
      </div>
      {!isWife && <p className="text-xs text-slate-500 sm:col-span-2">{t('Your wife will see this as “Pending confirmation” until she confirms it.', 'বউ কনফার্ম না করা পর্যন্ত এটা “কনফার্মের অপেক্ষায়” দেখাবে।')}</p>}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button variant="secondary" onClick={onCancel}>
          {t('Cancel', 'বাতিল')}
        </Button>
        <Button type="submit" className="min-h-11">{payment ? t('Update payment', 'আপডেট করুন') : t('Save payment', 'সেভ করুন')}</Button>
      </div>
    </form>
  );
}

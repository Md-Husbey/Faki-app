import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Plus } from 'lucide-react';
import { useData } from '../store/DataContext';
import { ScreenHeader, Pill } from '../components/Screen';
import { Modal } from '../components/ui';
import { categoryLabel } from '../lib/constants';
import { formatBDT, formatDate, todayISO } from '../lib/format';
import { num, t } from '../i18n';
import type { Category, Dirtiness, ItemStatus, WashMethod } from '../types';

const SHIRT = 'M14 8 L22 4 Q26 9 30 4 L38 8 L45 16 L38 21 L36 19 L36 44 L16 44 L16 19 L14 21 L7 16 Z';
const PANT = 'M15 4 L37 4 L39 44 L30 44 L26 17 L22 44 L13 44 Z';
const LONG = 'M15 4 L22 2 Q26 7 30 2 L37 4 L44 22 L38 24 L36 18 L37 46 L15 46 L16 18 L14 24 L8 22 Z';
const DRESS = 'M19 4 L33 4 L31 14 L42 44 L10 44 L21 14 Z';
const TOWEL = 'M10 6 H42 V42 H10 Z M10 34 H42';
const SHEET = 'M6 10 H46 V40 H6 Z M6 18 H46';

/** The catalog from the design: one tile per kind of clothing with its price. */
const CATALOG: { cat: Category; price: number; shape: string; color: string; tint: string }[] = [
  { cat: 'Shirt', price: 20, shape: SHIRT, color: '#BFDBFE', tint: 'bg-blue-50' },
  { cat: 'Pant', price: 30, shape: PANT, color: '#C4B5FD', tint: 'bg-violet-50' },
  { cat: 'T-Shirt', price: 15, shape: SHIRT, color: '#F9A8D4', tint: 'bg-pink-50' },
  { cat: 'Panjabi', price: 40, shape: LONG, color: '#FDE68A', tint: 'bg-amber-50' },
  { cat: 'Saree', price: 60, shape: DRESS, color: '#FBCFE8', tint: 'bg-pink-50' },
  { cat: 'Towel', price: 15, shape: TOWEL, color: '#A7F3D0', tint: 'bg-emerald-50' },
  { cat: 'Bedsheet', price: 50, shape: SHEET, color: '#FBCFE8', tint: 'bg-pink-50' },
  { cat: 'Jeans', price: 35, shape: PANT, color: '#93C5FD', tint: 'bg-blue-50' },
];

const DIRT: { value: Dirtiness; en: string; bn: string }[] = [
  { value: 'slightly_dirty', en: 'Light', bn: 'হালকা' },
  { value: 'normal_dirty', en: 'Medium', bn: 'মাঝারি' },
  { value: 'very_dirty', en: 'Heavy', bn: 'বেশি' },
];

const STATUSES: { value: ItemStatus; en: string; bn: string }[] = [
  { value: 'waiting', en: 'Waiting', bn: 'অপেক্ষমাণ' },
  { value: 'washing', en: 'Washing', bn: 'ধোয়া হচ্ছে' },
  { value: 'ready', en: 'Done', bn: 'সম্পন্ন' },
];

export default function QuickAdd() {
  const { data, role, addItem } = useData();
  const today = todayISO();
  const [open, setOpen] = useState<number | null>(null);
  const [dirt, setDirt] = useState<Dirtiness>('normal_dirty');
  const [method, setMethod] = useState<WashMethod>('machine');
  const [cash, setCash] = useState(false);
  const [date, setDate] = useState(today);
  const [status, setStatus] = useState<ItemStatus>('waiting');
  const [note, setNote] = useState('');
  const [price, setPrice] = useState('');
  const [saving, setSaving] = useState(false);

  // "Today" numbers: items added today, and cash taken for them today.
  const todays = data.items.filter((i) => !i.cancelled && i.createdAt === today);
  const countOf = (c: Category) => todays.filter((i) => i.category === c).reduce((s, i) => s + i.quantity, 0);
  const todayTotal = todays.reduce((s, i) => s + i.quantity * i.price, 0);
  const todayCash = data.payments
    .filter((p) => p.status === 'confirmed' && p.method === 'cash' && p.date === today && p.recordedBy === 'wife' && p.createdAt.slice(0, 10) === today)
    .reduce((s, p) => s + p.amount, 0);
  const todayCount = todays.reduce((s, i) => s + i.quantity, 0);

  // Last price used for a category wins, so prices stay as the wife set them.
  const priceFor = (c: Category, fallback: number) => data.items.find((i) => i.category === c)?.price ?? fallback;

  const cur = open == null ? null : CATALOG[open];
  const curName = cur ? categoryLabel(cur.cat) : '';

  function start(i: number) {
    setOpen(i);
    setDirt('normal_dirty');
    setMethod('machine');
    setCash(false);
    setDate(today);
    setStatus('waiting');
    setNote('');
    setPrice(String(priceFor(CATALOG[i].cat, CATALOG[i].price)));
  }

  async function save() {
    if (!cur) return;
    const p = Number(price);
    if (!(p >= 0) || price === '') return;
    setSaving(true);
    const n = countOf(cur.cat) + 1;
    const ok = await addItem(
      {
        name: t(`${curName} — item ${n}`, `${curName} — আইটেম ${num(n)}`),
        category: cur.cat,
        quantity: 1,
        dirtiness: dirt,
        price: p,
        method,
        instructions: note.trim(),
        createdAt: date,
      },
      { status, paidCash: cash },
    );
    setSaving(false);
    if (ok) setOpen(null);
  }

  if (role === 'husband') {
    return (
      <div className="mx-auto max-w-xl">
        <ScreenHeader back="/" title={t('Clothes', 'কাপড়')} />
        <div className="card text-center">
          <p className="font-semibold">{t('Only the wife adds clothes. You can see every item and its price.', 'কাপড় যোগ করে শুধু বউ। আপনি সব কাপড় আর দাম দেখতে পারবেন।')}</p>
          <Link to="/clothes" className="mt-3 inline-grid min-h-11 place-items-center rounded-2xl bg-blue-700 px-4 font-semibold text-white">
            {t('See all clothes', 'সব কাপড় দেখুন')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl lg:max-w-3xl">
      <ScreenHeader back="/" title={t('Add clothes', 'কাপড় যোগ করুন')} right={<Pill className="bg-violet-100 text-violet-800">{formatDate(today)}</Pill>} />

      <div className="flex items-center justify-between rounded-[22px] bg-bou px-4 py-3.5 text-white">
        <div>
          <p className="text-[13px] opacity-95">{t("Today's bill", 'আজকের বিল')}</p>
          <p className="font-display text-[30px] leading-tight font-extrabold">{formatBDT(todayTotal)}</p>
          <p className="mt-0.5 text-[12.5px] font-medium">
            {t(`Cash ${formatBDT(todayCash)} · Due ${formatBDT(Math.max(0, todayTotal - todayCash))}`, `নগদ ${formatBDT(todayCash)} · বাকি ${formatBDT(Math.max(0, todayTotal - todayCash))}`)}
          </p>
        </div>
        <p className="rounded-2xl bg-white/20 px-3 py-2 text-sm font-semibold">{t(`${todayCount} clothes`, `${num(todayCount)}টি কাপড়`)}</p>
      </div>

      <p className="my-3.5 text-[13px] text-muted">{t('Each piece is saved as its own item. Press + below.', 'প্রতিটি কাপড় আলাদা আইটেম হিসেবে সংরক্ষিত হয়। নিচের + চাপুন।')}</p>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {CATALOG.map((c, i) => (
          <div key={c.cat} className="flex flex-col gap-1.5 rounded-[22px] bg-white p-3 shadow-[0_4px_14px_rgb(59_47_74/0.06)]">
            <div className={`grid h-16 place-items-center rounded-2xl ${c.tint}`}>
              <svg viewBox="0 0 52 48" width="52" height="48" aria-hidden>
                <path d={c.shape} fill={c.color} stroke="#3B2F4A" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex items-center justify-between gap-1.5">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{categoryLabel(c.cat)}</p>
                <p className="text-[13px] text-muted">
                  {formatBDT(priceFor(c.cat, c.price))} · {t(`today ${countOf(c.cat)}`, `আজ ${num(countOf(c.cat))}টি`)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => start(i)}
                aria-label={t(`Add ${categoryLabel(c.cat)}`, `${categoryLabel(c.cat)} যোগ করুন`)}
                className="grid size-11 shrink-0 place-items-center rounded-2xl bg-violet-600 text-white"
              >
                <Plus className="size-[22px]" strokeWidth={2.6} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <Link to="/clothes" className="mt-3 block p-2 text-center text-sm font-semibold text-violet-700">
        {t('+ Other kinds, photos and the full list', '+ অন্য ধরনের কাপড়, ছবি আর পুরো তালিকা')}
      </Link>

      <Modal open={cur != null} onClose={() => setOpen(null)} title={cur ? t(`${curName} — item ${countOf(cur.cat) + 1}`, `${curName} — আইটেম ${num(countOf(cur.cat) + 1)}`) : ''}>
        {cur && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5 rounded-2xl bg-violet-50 px-3 py-2.5">
              <Lock className="size-5 shrink-0 text-violet-700" />
              <label className="flex flex-1 flex-wrap items-center gap-x-2 text-[13px] leading-snug text-violet-900">
                {t('Unit price', 'একক দাম')}
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-20 rounded-lg border-2 border-violet-200 bg-white px-2 py-1 font-bold"
                />
                <span className="w-full text-xs">{t('This price is saved with the item; later price changes do not change old bills.', 'এই দাম সংরক্ষিত থাকবে, পরে দাম বদলালেও পুরনো বিল বদলাবে না।')}</span>
              </label>
            </div>

            <Choice label={t('How dirty', 'ময়লার মাত্রা')}>
              {DIRT.map((d) => (
                <button key={d.value} type="button" className="chip" aria-pressed={dirt === d.value} onClick={() => setDirt(d.value)}>
                  {t(d.en, d.bn)}
                </button>
              ))}
            </Choice>
            <Choice label={t('Washing method', 'ধোয়ার পদ্ধতি')}>
              {(['machine', 'hand'] as const).map((m) => (
                <button key={m} type="button" className="chip" aria-pressed={method === m} onClick={() => setMethod(m)}>
                  {m === 'machine' ? t('Washing machine', 'ওয়াশিং মেশিন') : t('Hand wash', 'হাতে ধোয়া')}
                </button>
              ))}
            </Choice>
            <Choice
              label={t('Money', 'টাকার হিসাব')}
              hint={
                cash
                  ? t('A confirmed cash payment is made right away; the due does not go up.', 'সাথে সাথে একটি নিশ্চিত ক্যাশ পেমেন্ট তৈরি হবে, বকেয়া বাড়বে না।')
                  : t("The price is added to the bill and the husband's due goes up.", 'দাম বিলে যোগ হবে এবং স্বামীর বকেয়া বাড়বে।')
              }
            >
              <button type="button" className="chip" aria-pressed={!cash} onClick={() => setCash(false)}>
                {t('Keep as due', 'বাকিতে রাখুন')}
              </button>
              <button type="button" className="chip" aria-pressed={cash} onClick={() => setCash(true)}>
                {t('Got cash', 'নগদ পেয়েছি')}
              </button>
            </Choice>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[13px] font-semibold">
                {t('Date', 'তারিখ')}
                <input type="date" className="input" value={date} max={today} onChange={(e) => setDate(e.target.value || today)} />
              </label>
              <label className="flex flex-col gap-1 text-[13px] font-semibold">
                {t('Status', 'অবস্থা')}
                <select className="input" value={status} onChange={(e) => setStatus(e.target.value as ItemStatus)}>
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {t(s.en, s.bn)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1 text-[13px] font-semibold">
              {t('Note', 'নোট')}
              <input className="input" value={note} placeholder={t('e.g. oil stain on the collar', 'যেমন: কলারে তেলের দাগ')} onChange={(e) => setNote(e.target.value)} />
            </label>
            <button type="button" disabled={saving || price === '' || Number(price) < 0} onClick={save} className="min-h-[54px] rounded-[18px] bg-bou font-display text-[19px] font-bold text-white disabled:opacity-60">
              {t('Save', 'সংরক্ষণ করুন')}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Choice({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-[13px] font-semibold">{label}</p>
      <div className="flex gap-2">{children}</div>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

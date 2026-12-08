import { useState, type FormEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { CATEGORIES, type Category, type ClothItem, type Dirtiness, type WashMethod } from '../types';
import { CATEGORY_LABEL, DIRTINESS_LABEL, DIRTINESS_ORDER, METHOD_LABEL } from '../lib/constants';
import { formatBDT, todayISO } from '../lib/format';
import { validateItem, type ItemErrors as Errors } from '../lib/validation';
import { lineTotal } from '../lib/billing';
import { useData, type ItemInput } from '../store/DataContext';
import { num, t } from '../i18n';
import { Button, Field, Modal } from './ui';
import { PhotoInput } from './PhotoInput';
import { CATEGORY_EMOJI } from './ItemBits';

/** Suggested washing price per piece (৳). The wife can always change it. */
const BASE_PRICE: Record<Category, number> = {
  Shirt: 30,
  'T-Shirt': 25,
  Pant: 35,
  Jeans: 40,
  Panjabi: 50,
  Saree: 80,
  Dress: 45,
  'Salwar Kameez': 50,
  Lungi: 20,
  Towel: 20,
  Bedsheet: 60,
  'Pillow Cover': 15,
  Blanket: 120,
  Other: 30,
};
const DIRT_EXTRA: Record<Dirtiness, number> = {
  very_clean: 0,
  slightly_dirty: 0,
  normal_dirty: 5,
  very_dirty: 10,
  extremely_dirty: 20,
};
export function suggestedPrice(c: Category, d: Dirtiness): number {
  return BASE_PRICE[c] + DIRT_EXTRA[d];
}

/** The three big "how dirty?" buttons. The full list is under More details. */
const QUICK_DIRT: { value: Dirtiness; face: string; en: string; bn: string }[] = [
  { value: 'slightly_dirty', face: '🙂', en: 'A little', bn: 'একটু' },
  { value: 'normal_dirty', face: '😐', en: 'Normal', bn: 'মোটামুটি' },
  { value: 'very_dirty', face: '😖', en: 'Very!', bn: 'অনেক!' },
];

/** Most-used categories shown as big buttons; the rest are in the dropdown. */
const QUICK_CATS: Category[] = ['Shirt', 'Pant', 'Saree', 'Panjabi', 'Towel', 'Bedsheet'];

export function ItemForm({ open, onClose, item }: { open: boolean; onClose: () => void; item?: ClothItem }) {
  // Remount the inner form each time it opens so it starts from fresh values.
  return (
    <Modal open={open} onClose={onClose} title={item ? t(`Update “${item.name}”`, `“${item.name}” আপডেট করুন`) : t('Add clothes', 'কাপড় যোগ করুন')} wide>
      {open && <ItemFormBody item={item} onDone={onClose} />}
    </Modal>
  );
}

function ItemFormBody({ item, onDone }: { item?: ClothItem; onDone: () => void }) {
  const { addItem, updateItem } = useData();
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState<Category>(item?.category ?? 'Shirt');
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 1));
  const [dirtiness, setDirtiness] = useState<Dirtiness>(item?.dirtiness ?? 'normal_dirty');
  const [price, setPrice] = useState(String(item?.price ?? suggestedPrice('Shirt', 'normal_dirty')));
  // Once the price is typed by hand we stop suggesting one.
  const [priceTouched, setPriceTouched] = useState(!!item);
  const [method, setMethod] = useState<WashMethod>(item?.method ?? 'machine');
  const [instructions, setInstructions] = useState(item?.instructions ?? '');
  const [photo, setPhoto] = useState<string | undefined>(item?.photo);
  const [createdAt, setCreatedAt] = useState(item?.createdAt ?? todayISO());
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const total = Number(quantity) > 0 && Number(price) >= 0 ? lineTotal({ quantity: Number(quantity), price: Number(price) }) : 0;

  function pick(c: Category, d: Dirtiness) {
    setCategory(c);
    setDirtiness(d);
    if (!priceTouched) setPrice(String(suggestedPrice(c, d)));
  }

  function step(by: number) {
    const q = Number(quantity);
    setQuantity(String(Math.min(999, Math.max(1, (Number.isInteger(q) ? q : 1) + by))));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    // Name is optional: an empty name becomes the category, e.g. "শার্ট".
    const finalName = name.trim() || CATEGORY_LABEL[category];
    const errs = validateItem({ name: finalName, quantity, price, createdAt });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const input: ItemInput = {
      name: finalName,
      category,
      quantity: Number(quantity),
      price: Number(price),
      dirtiness,
      method,
      instructions: instructions.trim(),
      photo,
      createdAt,
    };
    setSaving(true);
    const ok = item ? await updateItem(item.id, input) : await addItem(input);
    setSaving(false);
    if (ok) onDone();
  }

  const hasMoreErrors = !!(errors.name || errors.price || errors.createdAt);

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-violet-700">{t('1. What is it?', '১. কী কাপড়?')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {QUICK_CATS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => pick(c, dirtiness)}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl p-2 text-sm font-bold ring-2 transition ${
                category === c ? 'bg-violet-50 text-violet-800 ring-violet-500' : 'bg-white text-slate-700 ring-violet-100 hover:bg-violet-50'
              }`}
            >
              <span className="text-2xl" aria-hidden>
                {CATEGORY_EMOJI[c]}
              </span>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <span className="shrink-0">{t('Something else:', 'অন্য কিছু:')}</span>
          <select className="input !py-2" value={category} onChange={(e) => pick(e.target.value as Category, dirtiness)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-violet-700">{t('2. How dirty?', '২. কত ময়লা?')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {QUICK_DIRT.map((d) => (
            <button
              key={d.value}
              type="button"
              aria-pressed={dirtiness === d.value}
              onClick={() => pick(category, d.value)}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl p-2 text-sm font-bold ring-2 transition ${
                dirtiness === d.value ? 'bg-violet-50 text-violet-800 ring-violet-500' : 'bg-white text-slate-700 ring-violet-100 hover:bg-violet-50'
              }`}
            >
              <span className="text-2xl" aria-hidden>
                {d.face}
              </span>
              {t(d.en, d.bn)}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-violet-50/70 p-3">
        <div>
          <div className="text-sm font-bold">{t('How many?', 'কয়টা?')}</div>
          {errors.quantity && (
            <p className="text-xs font-semibold text-rose-600" role="alert">
              {errors.quantity}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => step(-1)} aria-label={t('One less', 'একটা কম')} className="grid size-11 place-items-center rounded-2xl bg-white text-violet-700 ring-1 ring-violet-200">
            <Minus className="size-5" />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            aria-label={t('Quantity', 'সংখ্যা')}
            className={`input w-16 !px-1 text-center text-lg font-bold ${errors.quantity ? 'input-error' : ''}`}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <button type="button" onClick={() => step(1)} aria-label={t('One more', 'আরেকটা')} className="grid size-11 place-items-center rounded-2xl bg-violet-600 text-white">
            <Plus className="size-5" />
          </button>
        </div>
      </div>

      <details open={!!item || hasMoreErrors} className="rounded-2xl ring-1 ring-violet-100">
        <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-violet-700">
          {t('More details (name, price, photo…)', 'আরও তথ্য (নাম, দাম, ছবি…)')}{' '}
          <span className="font-normal text-slate-500">{t('optional', 'ঐচ্ছিক')}</span>
        </summary>
        <div className="grid gap-4 border-t border-violet-50 p-4 sm:grid-cols-2">
          <Field label={t('Name', 'নাম')} error={errors.name} hint={t('Leave empty to use the category name', 'খালি রাখলে কাপড়ের ধরনটাই নাম হবে')} htmlFor="f-name">
            <input
              id="f-name"
              className={`input ${errors.name ? 'input-error' : ''}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('e.g. White Shirt', 'যেমন: সাদা শার্ট')}
              maxLength={60}
            />
          </Field>
          <Field label={t('Price per piece (৳)', 'প্রতি পিস দাম (৳)')} error={errors.price} hint={priceTouched ? undefined : t('Filled in for you', 'নিজে থেকেই বসানো')} htmlFor="f-price">
            <input
              id="f-price"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              className={`input ${errors.price ? 'input-error' : ''}`}
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                setPriceTouched(true);
              }}
            />
          </Field>
          <Field label={t('Dirtiness level', 'ময়লার মাত্রা')} htmlFor="f-dirt">
            <select id="f-dirt" className="input" value={dirtiness} onChange={(e) => pick(category, e.target.value as Dirtiness)}>
              {DIRTINESS_ORDER.map((d) => (
                <option key={d} value={d}>
                  {DIRTINESS_LABEL[d]}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('Washing method', 'ধোয়ার পদ্ধতি')} htmlFor="f-method">
            <select id="f-method" className="input" value={method} onChange={(e) => setMethod(e.target.value as WashMethod)}>
              {(Object.keys(METHOD_LABEL) as WashMethod[]).map((m) => (
                <option key={m} value={m}>
                  {METHOD_LABEL[m]}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('Date added', 'যোগ করার তারিখ')} error={errors.createdAt} htmlFor="f-date">
            <input
              id="f-date"
              type="date"
              max={todayISO()}
              className={`input ${errors.createdAt ? 'input-error' : ''}`}
              value={createdAt}
              onChange={(e) => setCreatedAt(e.target.value)}
            />
          </Field>
          <Field label={t('Photo', 'ছবি')}>
            <PhotoInput value={photo} onChange={setPhoto} />
          </Field>
          <div className="sm:col-span-2">
            <Field label={t('Special instructions', 'বিশেষ নির্দেশনা')} htmlFor="f-ins" hint={`${num(instructions.length)}/${num(300)}`}>
              <textarea
                id="f-ins"
                rows={2}
                maxLength={300}
                className="input resize-none"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={t('e.g. Hand wash only, no bleach', 'যেমন: শুধু হাতে ধোবেন, ব্লিচ দেবেন না')}
              />
            </Field>
          </div>
        </div>
      </details>

      <div className="sticky bottom-0 -mx-5 flex gap-2 border-t border-violet-50 bg-white px-5 pt-3 pb-1">
        <Button variant="secondary" onClick={onDone}>
          {t('Cancel', 'বাতিল')}
        </Button>
        <Button type="submit" disabled={saving} className="min-h-12 flex-1 justify-between !text-base">
          <span>{saving ? t('Saving…', 'সেভ হচ্ছে…') : item ? t('Update', 'আপডেট করুন') : t('Add', 'যোগ করুন')}</span>
          <span className="rounded-xl bg-white/20 px-2.5 py-0.5 tabular-nums">{formatBDT(total)}</span>
        </Button>
      </div>
    </form>
  );
}

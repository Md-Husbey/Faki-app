import { useState, type FormEvent } from 'react';
import { CATEGORIES, type Category, type ClothItem, type Dirtiness, type WashMethod } from '../types';
import { DIRTINESS_LABEL, DIRTINESS_ORDER, METHOD_LABEL } from '../lib/constants';
import { formatBDT, todayISO } from '../lib/format';
import { validateItem, type ItemErrors as Errors } from '../lib/validation';
import { lineTotal } from '../lib/billing';
import { useData, type ItemInput } from '../store/DataContext';
import { Button, Field, Modal } from './ui';
import { PhotoInput } from './PhotoInput';

export function ItemForm({ open, onClose, item }: { open: boolean; onClose: () => void; item?: ClothItem }) {
  // Remount the inner form each time it opens so it starts from fresh values.
  return (
    <Modal open={open} onClose={onClose} title={item ? `Update “${item.name}”` : 'Add clothes to laundry'} wide>
      {open && <ItemFormBody item={item} onDone={onClose} />}
    </Modal>
  );
}

function ItemFormBody({ item, onDone }: { item?: ClothItem; onDone: () => void }) {
  const { addItem, updateItem } = useData();
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState<Category>(item?.category ?? 'Shirt');
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 1));
  const [price, setPrice] = useState(String(item?.price ?? 30));
  const [dirtiness, setDirtiness] = useState<Dirtiness>(item?.dirtiness ?? 'normal_dirty');
  const [method, setMethod] = useState<WashMethod>(item?.method ?? 'machine');
  const [instructions, setInstructions] = useState(item?.instructions ?? '');
  const [photo, setPhoto] = useState<string | undefined>(item?.photo);
  const [createdAt, setCreatedAt] = useState(item?.createdAt ?? todayISO());
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const total = Number(quantity) > 0 && Number(price) >= 0 ? lineTotal({ quantity: Number(quantity), price: Number(price) }) : 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs = validateItem({ name, quantity, price, createdAt });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const input: ItemInput = {
      name: name.trim(),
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

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Photo">
          <PhotoInput value={photo} onChange={setPhoto} />
        </Field>
      </div>
      <Field label="Clothing name *" error={errors.name} htmlFor="f-name">
        <input
          id="f-name"
          className={`input ${errors.name ? 'input-error' : ''}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. White Shirt"
          maxLength={60}
        />
      </Field>
      <Field label="Category" htmlFor="f-cat">
        <select id="f-cat" className="input" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field label="Quantity *" error={errors.quantity} htmlFor="f-qty">
        <input
          id="f-qty"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          className={`input ${errors.quantity ? 'input-error' : ''}`}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </Field>
      <Field label="Washing price per piece (৳) *" error={errors.price} htmlFor="f-price">
        <input
          id="f-price"
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          className={`input ${errors.price ? 'input-error' : ''}`}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </Field>
      <Field label="Dirtiness level" htmlFor="f-dirt">
        <select id="f-dirt" className="input" value={dirtiness} onChange={(e) => setDirtiness(e.target.value as Dirtiness)}>
          {DIRTINESS_ORDER.map((d) => (
            <option key={d} value={d}>
              {DIRTINESS_LABEL[d]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Washing method" htmlFor="f-method">
        <select id="f-method" className="input" value={method} onChange={(e) => setMethod(e.target.value as WashMethod)}>
          {(Object.keys(METHOD_LABEL) as WashMethod[]).map((m) => (
            <option key={m} value={m}>
              {METHOD_LABEL[m]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Date added" error={errors.createdAt} htmlFor="f-date">
        <input
          id="f-date"
          type="date"
          max={todayISO()}
          className={`input ${errors.createdAt ? 'input-error' : ''}`}
          value={createdAt}
          onChange={(e) => setCreatedAt(e.target.value)}
        />
      </Field>
      <div className="flex items-end">
        <div className="w-full rounded-2xl bg-gradient-to-r from-sky-50 to-violet-50 px-4 py-2.5">
          <div className="text-xs font-bold text-slate-500 uppercase">Item total</div>
          <div className="font-display text-xl font-bold text-violet-700">{formatBDT(total)}</div>
        </div>
      </div>
      <div className="sm:col-span-2">
        <Field label="Special instructions" htmlFor="f-ins" hint={`${instructions.length}/300`}>
          <textarea
            id="f-ins"
            rows={2}
            maxLength={300}
            className="input resize-none"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Hand wash only, no bleach"
          />
        </Field>
      </div>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : item ? 'Update item' : 'Add item'}
        </Button>
      </div>
    </form>
  );
}

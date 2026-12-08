import { useState, type FormEvent } from 'react';
import type { ClothItem, ItemStatus, WashMethod } from '../types';
import { METHOD_LABEL, STATUS_DEFAULT_PROGRESS, STATUS_LABEL, STATUS_ORDER, progressLabel } from '../lib/constants';
import { useData } from '../store/DataContext';
import { Button, Field, Modal, ProgressBar } from './ui';
import { num, t } from '../i18n';

export function ActivityForm({ item, onClose }: { item: ClothItem | null; onClose: () => void }) {
  return (
    <Modal open={!!item} onClose={onClose} title={item ? t(`Update status: ${item.name}`, `অবস্থা আপডেট: ${item.name}`) : ''}>
      {item && <Body item={item} onDone={onClose} />}
    </Modal>
  );
}

function Body({ item, onDone }: { item: ClothItem; onDone: () => void }) {
  const { updateActivity } = useData();
  const [status, setStatus] = useState<ItemStatus>(item.status);
  const [progress, setProgress] = useState(item.progress);
  const [method, setMethod] = useState<WashMethod>(item.method);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  function pickStatus(s: ItemStatus) {
    setStatus(s);
    // Suggest a matching progress, but never lower one the wife already set higher.
    const suggested = STATUS_DEFAULT_PROGRESS[s];
    if (STATUS_ORDER.indexOf(s) < STATUS_ORDER.indexOf(item.status)) setProgress(suggested);
    else setProgress((p) => Math.max(p, suggested));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const ok = await updateActivity(item.id, { status, progress, method, note });
    setSaving(false);
    if (ok) onDone();
  }

  const unchanged = status === item.status && progress === item.progress && method === item.method && !note.trim();

  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset>
        <legend className="label">{t('Status', 'অবস্থা')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {STATUS_ORDER.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => pickStatus(s)}
              aria-pressed={status === s}
              className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-left text-xs font-bold ring-1 transition ${
                status === s ? 'bg-violet-500 text-white ring-violet-500' : 'bg-white text-slate-600 ring-violet-100 hover:bg-violet-50'
              }`}
            >
              <span
                className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] ${
                  status === s ? 'bg-white/25' : 'bg-violet-50 text-violet-500'
                }`}
              >
                {num(i + 1)}
              </span>
              {STATUS_LABEL[s]}
              {s === 'ironing' && <span className="font-normal opacity-70">{t('(optional)', '(ঐচ্ছিক)')}</span>}
            </button>
          ))}
        </div>
      </fieldset>

      <Field label={t(`Cleanliness progress: ${progress}% · ${progressLabel(progress)}`, `কতটা পরিষ্কার: ${num(progress)}% · ${progressLabel(progress)}`)} htmlFor="a-prog">
        <input
          id="a-prog"
          type="range"
          min={0}
          max={100}
          step={5}
          value={progress}
          onChange={(e) => setProgress(Number(e.target.value))}
          className="w-full accent-violet-500"
        />
        <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
          {[0, 25, 50, 75, 100].map((p) => (
            <button key={p} type="button" onClick={() => setProgress(p)} className="hover:text-violet-600">
              {num(p)}%
            </button>
          ))}
        </div>
        <ProgressBar value={progress} className="mt-2" />
      </Field>

      <Field label={t('Washing method', 'ধোয়ার পদ্ধতি')} htmlFor="a-method">
        <select id="a-method" className="input" value={method} onChange={(e) => setMethod(e.target.value as WashMethod)}>
          {(Object.keys(METHOD_LABEL) as WashMethod[]).map((m) => (
            <option key={m} value={m}>
              {METHOD_LABEL[m]}
            </option>
          ))}
        </select>
      </Field>

      <Field label={t('Note (optional)', 'নোট (ঐচ্ছিক)')} htmlFor="a-note">
        <input
          id="a-note"
          className="input"
          maxLength={140}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t('e.g. Soaked overnight for the stain', 'যেমন: দাগের জন্য সারারাত ভিজিয়ে রেখেছি')}
        />
      </Field>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          {t('Cancel', 'বাতিল')}
        </Button>
        <Button type="submit" disabled={saving || unchanged}>
          {saving ? t('Saving…', 'সেভ হচ্ছে…') : t('Save update', 'সেভ করুন')}
        </Button>
      </div>
    </form>
  );
}

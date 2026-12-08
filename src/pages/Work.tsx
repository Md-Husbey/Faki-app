import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import { useData } from '../store/DataContext';
import { WorkDealCard, WORK_STATUS_LABEL, currentDeal, isOpenDeal } from '../components/WorkDealCard';
import { ScreenHeader, Pill } from '../components/Screen';
import { Character } from '../components/Character';
import { workValue } from '../lib/billing';
import { categoryLabel } from '../lib/constants';
import { formatBDT, formatDate, todayISO, uid } from '../lib/format';
import { num, t } from '../i18n';

function inDays(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return todayISO(d);
}

/** Wife's form: which clothes he must wash, the rates, and by when. */
function OfferForm({ onDone }: { onDone: () => void }) {
  const { data, bill, proposeWork } = useData();
  const suggestions = [
    ...new Set(
      data.items
        .filter((i) => !i.cancelled && i.status !== 'delivered' && i.status !== 'ready')
        .map((i) => categoryLabel(i.category)),
    ),
  ];
  const [tasks, setTasks] = useState<string[]>(suggestions.slice(0, 2));
  const [custom, setCustom] = useState('');
  const [rateMachine, setRateMachine] = useState('50');
  const [rateHand, setRateHand] = useState('70');
  const [deadline, setDeadline] = useState(inDays(2));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const machine = Number(rateMachine);
  const hand = Number(rateHand);

  function toggle(label: string) {
    setTasks((cur) => (cur.includes(label) ? cur.filter((x) => x !== label) : [...cur, label]));
  }

  function addCustom() {
    const v = custom.trim();
    if (v && !tasks.includes(v)) setTasks([...tasks, v]);
    setCustom('');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!tasks.length) return setError(t('Pick at least one piece of clothing.', 'অন্তত একটা কাপড় বেছে নিন।'));
    if (!(machine > 0) || !(hand > 0)) return setError(t('Rates must be more than 0.', 'রেট ০-এর বেশি হতে হবে।'));
    if (deadline < todayISO()) return setError(t('The deadline is in the past.', 'শেষ সময় পার হয়ে গেছে।'));
    setError('');
    setSaving(true);
    const ok = await proposeWork({
      tasks: tasks.map((label) => ({ id: uid(), label, done: false })),
      method: 'machine',
      rateMachine: machine,
      rateHand: hand,
      deadline,
      note: note.trim(),
    });
    setSaving(false);
    if (ok) onDone();
  }

  const all = [...new Set([...suggestions, ...tasks])];

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-[26px] bg-white p-4 shadow-[0_6px_18px_rgb(59_47_74/0.08)]">
      <div className="flex items-center gap-3">
        <Character who="wife" mood="angry" size={64} />
        <div>
          <h2 className="font-display text-xl font-bold">{t('New work offer', 'নতুন কাজের প্রস্তাব')}</h2>
          <p className="text-[13px] text-muted">
            {t(`Due now: ${formatBDT(Math.max(0, bill.balance))}. Let him wash some of it off!`, `এখন বকেয়া ${formatBDT(Math.max(0, bill.balance))}। কিছুটা ধুয়ে শোধ করুক!`)}
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-[13px] font-semibold">{t('Clothes he must wash', 'যে কাপড় ধুতে হবে')}</legend>
        <div className="flex flex-wrap gap-2">
          {all.map((label) => (
            <button key={label} type="button" aria-pressed={tasks.includes(label)} onClick={() => toggle(label)} className="chip flex-none">
              {label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <label className="sr-only" htmlFor="custom-task">
            {t('Other clothing', 'অন্য কাপড়')}
          </label>
          <input
            id="custom-task"
            className="input"
            placeholder={t('Other, e.g. Curtain', 'অন্য, যেমন: পর্দা')}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustom();
              }
            }}
          />
          <button type="button" onClick={addCustom} aria-label={t('Add', 'যোগ করুন')} className="grid size-11 shrink-0 place-items-center rounded-2xl bg-violet-600 text-white">
            <Plus className="size-5" />
          </button>
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          {t('Machine rate (৳/piece)', 'মেশিনের রেট (৳/কাপড়)')}
          <input className="input" type="number" min="1" inputMode="numeric" value={rateMachine} onChange={(e) => setRateMachine(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          {t('Hand wash rate (৳/piece)', 'হাতে ধোয়ার রেট (৳/কাপড়)')}
          <input className="input" type="number" min="1" inputMode="numeric" value={rateHand} onChange={(e) => setRateHand(e.target.value)} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-[13px] font-semibold">
        {t('Deadline', 'শেষ সময়')}
        <input className="input" type="date" value={deadline} min={todayISO()} onChange={(e) => setDeadline(e.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-[13px] font-semibold">
        {t('Message (optional)', 'মেসেজ (ইচ্ছা হলে)')}
        <textarea
          className="input"
          rows={2}
          value={note}
          placeholder={t('e.g. Wash these 2 and I will forgive some of it 😂', 'যেমন: এই ২টা ধুয়ে দাও, কিছুটা মাফ 😂')}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>

      {tasks.length > 0 && machine > 0 && hand > 0 && (
        <p className="rounded-xl bg-violet-50 px-3 py-2 text-[13px] text-violet-900">
          {t(
            `${tasks.length} pieces: ${formatBDT(machine * tasks.length)} by machine, ${formatBDT(hand * tasks.length)} by hand. He picks the method.`,
            `${num(tasks.length)}টা কাপড়: মেশিনে ${formatBDT(machine * tasks.length)}, হাতে ${formatBDT(hand * tasks.length)}। পদ্ধতি স্বামী বাছবে।`,
          )}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={saving} className="min-h-[54px] rounded-[18px] bg-bou font-display text-[19px] font-bold text-white disabled:opacity-60">
        {t('Send the offer', 'প্রস্তাব পাঠান')}
      </button>
    </form>
  );
}

export default function Work() {
  const { data, role } = useData();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const deal = currentDeal(data.workDeals);
  const open = data.workDeals.some(isOpenDeal);
  const [forceForm, setForceForm] = useState(params.get('new') === '1');
  const showForm = role === 'wife' && (forceForm || !deal || (!open && params.get('new') === '1'));
  const history = data.workDeals.filter((w) => w !== deal);

  return (
    <div className="mx-auto max-w-xl">
      <ScreenHeader
        back="/"
        title={t('Work deal', 'কাজের চুক্তি')}
        subtitle={t('Wash clothes to pay off part of the due', 'কাপড় ধুয়ে বকেয়ার কিছু অংশ শোধ')}
        right={
          role === 'wife' && deal && !showForm ? (
            <button type="button" onClick={() => setForceForm(true)} className="min-h-11 rounded-2xl bg-bou px-3 text-sm font-semibold text-white">
              {t('New offer', 'নতুন প্রস্তাব')}
            </button>
          ) : showForm && deal ? (
            <button
              type="button"
              aria-label={t('Close form', 'ফর্ম বন্ধ')}
              onClick={() => {
                setForceForm(false);
                navigate('/work', { replace: true });
              }}
              className="back-btn"
            >
              <X className="size-5" />
            </button>
          ) : undefined
        }
      />
      <div className="flex flex-col gap-4">
        {showForm && (
          <OfferForm
            onDone={() => {
              setForceForm(false);
              navigate('/work', { replace: true });
            }}
          />
        )}
        {!showForm && deal && <WorkDealCard deal={deal} />}
        {!deal && role === 'husband' && (
          <div className="card flex flex-col items-center gap-2 text-center">
            <Character who="husband" mood="dancing" size={110} />
            <p className="font-semibold">{t('No work offer right now. Enjoy it while it lasts!', 'এখন কোনো কাজের প্রস্তাব নেই। যতক্ষণ আছে উপভোগ করো!')}</p>
          </div>
        )}
        {history.length > 0 && (
          <section className="card">
            <h2 className="mb-2 font-display text-lg font-bold">{t('Earlier deals', 'আগের চুক্তি')}</h2>
            <ul className="flex flex-col">
              {history.map((w) => (
                <li key={w.id} className="flex items-center gap-2 border-t border-violet-50 py-2.5 first:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{w.tasks.map((x) => x.label).join(', ')}</p>
                    <p className="text-xs text-muted">{formatDate(w.createdAt)}</p>
                  </div>
                  <Pill className={w.status === 'verified' ? 'bg-green-100 text-green-800' : 'bg-violet-100 text-violet-800'}>{WORK_STATUS_LABEL[w.status]()}</Pill>
                  <strong className="w-16 text-right text-sm">{formatBDT(workValue(w))}</strong>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

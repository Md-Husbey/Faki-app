import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Hand, WashingMachine } from 'lucide-react';
import { useData } from '../store/DataContext';
import { workValue } from '../lib/billing';
import { formatBDT, formatDate } from '../lib/format';
import { num, t } from '../i18n';
import type { WorkDeal, WorkMethod, WorkStatus } from '../types';
import { Character, type Mood } from './Character';
import { FallingConfetti, Pill } from './Screen';

const STEP_OF: Record<WorkStatus, number> = {
  proposed: 0,
  accepted: 1,
  agreed: 2,
  reported: 3,
  verified: 4,
  declined: 0,
  change_requested: 0,
  pay_instead: 0,
  cancelled: 0,
};

export const WORK_STATUS_LABEL: Record<WorkStatus, () => string> = {
  proposed: () => t('New offer', 'নতুন প্রস্তাব'),
  accepted: () => t('Waiting for wife', 'বউয়ের অপেক্ষায়'),
  agreed: () => t('Work in progress', 'কাজ চলছে'),
  reported: () => t('To be checked', 'যাচাই বাকি'),
  verified: () => t('Confirmed', 'নিশ্চিত'),
  declined: () => t('Declined', 'না বলেছে'),
  change_requested: () => t('Change asked', 'পরিবর্তন চাই'),
  pay_instead: () => t('Will pay money', 'টাকা দেবে'),
  cancelled: () => t('Withdrawn', 'তুলে নেওয়া'),
};

const METHOD_ICON: Record<WorkMethod, typeof Hand> = { machine: WashingMachine, hand: Hand };
const methodName = (m: WorkMethod) => (m === 'hand' ? t('Hand wash', 'হাতে ধোয়া') : t('Washing machine', 'ওয়াশিং মেশিন'));

/** Deals that still need someone to act. */
export function isOpenDeal(w: WorkDeal): boolean {
  return ['proposed', 'accepted', 'agreed', 'reported'].includes(w.status);
}

/** The newest deal worth showing on a home screen. */
export function currentDeal(deals: WorkDeal[]): WorkDeal | undefined {
  return deals.find(isOpenDeal) ?? deals.find((w) => w.status !== 'cancelled');
}

/**
 * The "pay off the due by washing" card from screen 5. Both people use the same
 * card; each only gets the buttons for their own step.
 */
export function WorkDealCard({ deal }: { deal: WorkDeal }) {
  const { role, bill, updateWork, data } = useData();
  const [replyFor, setReplyFor] = useState<'declined' | 'change_requested' | null>(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const isWife = role === 'wife';
  const value = workValue(deal);
  const step = STEP_OF[deal.status];
  const branch = ['declined', 'change_requested', 'pay_instead', 'cancelled'].includes(deal.status);
  const pieces = deal.tasks.map((x) => x.label).join(', ');
  const ready = deal.tasks.every((x) => x.done);

  async function act(change: Parameters<typeof updateWork>[1]) {
    setBusy(true);
    await updateWork(deal.id, change);
    setBusy(false);
  }

  const wifeMood: Mood = branch && deal.status !== 'pay_instead' ? 'angry' : step === 0 ? 'angry' : 'happy';
  const bubble =
    deal.note.trim() ||
    t(
      `You owe ${formatBDT(Math.max(0, bill.balance))}. Wash ${deal.tasks.length} clothes this time! 😂`,
      `তোমার ${formatBDT(Math.max(0, bill.balance))} বাকি আছে। এবার ${num(deal.tasks.length)}টা কাপড় ধুয়ে দিতে হবে! 😂`,
    );

  const steps = [
    t('Offer', 'প্রস্তাব'),
    t('Accept', 'গ্রহণ'),
    t('Terms OK', 'শর্ত নিশ্চিত'),
    t('Work done', 'কাজ শেষ'),
    t('Checked', 'যাচাই'),
  ];

  const methods: WorkMethod[] = ['machine', 'hand'];
  const canPickMethod = !isWife && deal.status === 'proposed';

  return (
    <section className="flex flex-col gap-3 rounded-[26px] bg-white p-4 shadow-[0_6px_18px_rgb(59_47_74/0.08)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[19px] font-bold">{t('Pay the due with work', 'কাজের মাধ্যমে বাকি পরিশোধ')}</h2>
        <Pill className="bg-pink-100 text-bou-dark">{WORK_STATUS_LABEL[deal.status]()}</Pill>
      </div>

      <div className="flex items-start gap-2.5">
        <Character who="wife" mood={wifeMood} size={54} />
        <div className="flex-1 rounded-[4px_18px_18px_18px] bg-pink-50 px-3 py-2.5 text-sm leading-normal">{bubble}</div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-xs">
        <div className="rounded-xl bg-violet-50 p-2">
          <p className="text-muted">{t('Clothes', 'কাপড়')}</p>
          <p className="text-[13px] font-bold">{pieces}</p>
        </div>
        <div className="rounded-xl bg-violet-50 p-2">
          <p className="text-muted">{t('Work value', 'কাজের মূল্য')}</p>
          <p className="text-[13px] font-bold">{formatBDT(value)}</p>
        </div>
        <div className="rounded-xl bg-violet-50 p-2">
          <p className="text-muted">{t('Deadline', 'শেষ সময়')}</p>
          <p className="text-[13px] font-bold">{formatDate(deal.deadline)}</p>
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] font-semibold">
          {t('How will you wash?', 'কীভাবে ধোবে?')}{' '}
          <span className="font-normal text-muted">{t('(hand wash is worth more)', '(হাতে ধোয়ার মূল্য বেশি)')}</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          {methods.map((m) => {
            const Icon = METHOD_ICON[m];
            const rate = m === 'hand' ? deal.rateHand : deal.rateMachine;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={deal.method === m}
                disabled={!canPickMethod || busy}
                onClick={() => act({ method: m })}
                className="chip flex min-h-[62px] flex-col items-start gap-0.5 py-2 text-left disabled:cursor-default"
              >
                <span className="flex items-center gap-1.5 font-bold">
                  <Icon className="size-5 text-violet-700" />
                  {methodName(m)}
                </span>
                <span className="text-xs font-normal text-muted">
                  {t(`${formatBDT(rate)} / piece · total ${formatBDT(rate * deal.tasks.length)}`, `${formatBDT(rate)} / কাপড় · মোট ${formatBDT(rate * deal.tasks.length)}`)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ol aria-label={t('Steps', 'ধাপ')} className="grid grid-cols-5 gap-1">
        {steps.map((label, i) => {
          const on = !branch && i <= step;
          const done = !branch && (i < step || step === 4);
          return (
            <li key={label} className="flex flex-col items-center gap-1 text-center">
              <span className={`grid size-[26px] place-items-center rounded-full text-xs font-bold ${on ? 'bg-violet-600 text-white' : 'bg-violet-100 text-violet-800'}`}>
                {done ? <Check className="size-3.5" strokeWidth={3} /> : num(i + 1)}
              </span>
              <span className={`text-[10.5px] leading-tight font-semibold ${on ? 'text-ink' : 'text-muted'}`}>{label}</span>
            </li>
          );
        })}
      </ol>

      {/* Step 1: offer is waiting for the husband */}
      {deal.status === 'proposed' &&
        (isWife ? (
          <Waiting
            text={t('Offer sent. Waiting for your husband to answer.', 'প্রস্তাব পাঠানো হয়েছে। স্বামীর উত্তরের অপেক্ষা।')}
            action={t('Withdraw offer', 'প্রস্তাব তুলে নিন')}
            onAction={() => act({ status: 'cancelled' })}
            busy={busy}
          />
        ) : replyFor ? (
          <div className="flex flex-col gap-2 rounded-2xl bg-pink-50 p-3">
            <label className="text-sm font-semibold" htmlFor="work-reply">
              {replyFor === 'declined' ? t('Your excuse', 'তোমার অজুহাত') : t('What should change?', 'কী বদলাতে চাও?')}
            </label>
            <textarea id="work-reply" className="input" rows={2} value={reply} onChange={(e) => setReply(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="min-h-11 rounded-xl bg-white font-semibold text-bou-dark" onClick={() => setReplyFor(null)}>
                {t('Back', 'ফিরে যাও')}
              </button>
              <button
                type="button"
                disabled={busy || !reply.trim()}
                className="min-h-11 rounded-xl bg-bou font-semibold text-white disabled:opacity-50"
                onClick={() => act({ status: replyFor, reply: reply.trim() })}
              >
                {t('Send', 'পাঠাও')}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={() => act({ status: 'accepted' })} className="min-h-12 rounded-2xl bg-violet-600 text-sm font-semibold text-white">
              {t('Accept the work', 'কাজ গ্রহণ')}
            </button>
            <button type="button" disabled={busy} onClick={() => act({ status: 'pay_instead' })} className="min-h-12 rounded-2xl bg-blue-700 text-sm font-semibold text-white">
              {t("I'll pay money", 'টাকা দেব')}
            </button>
            <button
              type="button"
              onClick={() => {
                setReply(t(`2 clothes should be worth ${formatBDT(value + 50)}!`, `২টা কাপড়ের দাম ${formatBDT(value + 50)} হওয়া উচিত!`));
                setReplyFor('change_requested');
              }}
              className="min-h-12 rounded-2xl border-2 border-violet-300 bg-white text-sm font-semibold text-violet-800"
            >
              {t('Ask for a change', 'পরিবর্তন চাই')}
            </button>
            <button
              type="button"
              onClick={() => {
                setReply(t('My hand hurts today, I promise I will wash tomorrow 🙏', 'আজ হাতে ব্যথা, কাল ধুয়ে দেব প্রমিস 🙏'));
                setReplyFor('declined');
              }}
              className="min-h-12 rounded-2xl border-2 border-pink-200 bg-white text-sm font-semibold text-bou-dark"
            >
              {t('Not now (joking)', 'মজা করে না')}
            </button>
          </div>
        ))}

      {/* Step 2: wife confirms the terms */}
      {deal.status === 'accepted' &&
        (isWife ? (
          <div className="flex flex-col gap-2 rounded-2xl bg-amber-50 p-3">
            <p className="text-sm">
              {t(`Your husband accepted: ${methodName(deal.method)}, ${formatBDT(value)}. Confirm the terms?`, `স্বামী রাজি: ${methodName(deal.method)}, ${formatBDT(value)}। শর্ত নিশ্চিত করবেন?`)}
            </p>
            <button type="button" disabled={busy} onClick={() => act({ status: 'agreed' })} className="min-h-11 rounded-xl bg-violet-600 font-semibold text-white">
              {t('Confirm terms', 'শর্ত নিশ্চিত করুন')}
            </button>
          </div>
        ) : (
          <Waiting text={t('You agreed. Now your wife will confirm the terms.', 'তুমি রাজি হয়েছ। এখন বউ শর্ত নিশ্চিত করবে।')} />
        ))}

      {/* Step 3: husband washes and ticks each piece */}
      {deal.status === 'agreed' && (
        <div className="flex flex-col gap-2">
          {deal.tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              aria-pressed={task.done}
              disabled={isWife || busy}
              onClick={() => act({ tasks: deal.tasks.map((x) => (x.id === task.id ? { ...x, done: !x.done } : x)) })}
              className={`flex min-h-12 items-center gap-2.5 rounded-2xl border-2 px-3 text-left text-sm ${
                task.done ? 'border-green-300 bg-green-50' : 'border-violet-100 bg-white'
              }`}
            >
              <span className={`grid size-[22px] place-items-center rounded-md text-white ${task.done ? 'bg-green-700' : 'bg-gray-200'}`}>
                {task.done && <Check className="size-4" strokeWidth={3} />}
              </span>
              {task.label} — {methodName(deal.method)}
            </button>
          ))}
          {isWife ? (
            <p className="text-center text-[13px] text-muted">{t('Your husband is washing. You will check it when he reports.', 'স্বামী ধুচ্ছে। শেষ জানালে আপনি যাচাই করবেন।')}</p>
          ) : (
            <button
              type="button"
              disabled={!ready || busy}
              onClick={() => act({ status: 'reported' })}
              className={`min-h-12 rounded-2xl text-[15px] font-semibold text-white ${ready ? 'bg-green-700' : 'bg-[#A8A2B3]'}`}
            >
              {t('Report work done', 'কাজ শেষ জানান')}
            </button>
          )}
        </div>
      )}

      {/* Step 4: wife checks the work */}
      {deal.status === 'reported' &&
        (isWife ? (
          <div className="flex flex-col gap-2 rounded-2xl bg-amber-50 p-3">
            <p className="text-sm">{t('Your husband says the work is done. Check the clothes:', 'স্বামী বলছে কাজ শেষ। কাপড় দেখে যাচাই করুন:')}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={busy} onClick={() => act({ status: 'agreed' })} className="min-h-11 rounded-xl border-2 border-pink-200 bg-white font-semibold text-bou-dark">
                {t('Not clean yet', 'এখনো হয়নি')}
              </button>
              <button type="button" disabled={busy} onClick={() => act({ status: 'verified' })} className="min-h-11 rounded-xl bg-green-700 font-semibold text-white">
                {t('Verified ✓', 'যাচাই করলাম ✓')}
              </button>
            </div>
          </div>
        ) : (
          <Waiting text={t('Work reported. The due goes down only after your wife checks it.', 'কাজ শেষ জানানো হয়েছে। বউ যাচাই করলে তবেই বকেয়া কমবে।')} />
        ))}

      {/* Step 5: done */}
      {deal.status === 'verified' && (
        <div className="relative animate-pop overflow-hidden rounded-2xl bg-green-50 px-3 pt-5 pb-3">
          <FallingConfetti />
          <p className="text-[15px] font-bold text-green-800">
            {t(`${formatBDT(value)} paid with work (${methodName(deal.method)})`, `${formatBDT(value)} কাজের মাধ্যমে পরিশোধ হয়েছে (${methodName(deal.method)})`)}
          </p>
          <p className="mt-1 text-sm">
            {bill.balance > 0
              ? t(`${formatBDT(bill.balance)} is still due. The rest is not forgiven by itself!`, `বাকি ${formatBDT(bill.balance)} এখনো বকেয়া। পুরো বাকি নিজে থেকে মাফ হয় না!`)
              : t('Nothing is due now. Happy couple! ❤️', 'এখন কোনো বকেয়া নেই। সুখী দম্পতি! ❤️')}
          </p>
        </div>
      )}

      {branch && (
        <div className="flex flex-col gap-2 rounded-2xl bg-pink-50 p-3 text-sm leading-normal">
          {deal.status === 'pay_instead' && <p>{t('Okay, he will pay money. The due goes down once you confirm the payment.', 'ঠিক আছে, টাকা দেবে। বউ নিশ্চিত করলে তবেই বকেয়া কমবে।')}</p>}
          {deal.status === 'cancelled' && <p>{t('This offer was withdrawn.', 'এই প্রস্তাব তুলে নেওয়া হয়েছে।')}</p>}
          {deal.reply && (
            <p>
              <strong>{data.settings.husbandName}:</strong> “{deal.reply}”
            </p>
          )}
          {deal.status === 'declined' && <p className="text-bou-dark">{t('The wife is angry. The due stays the same.', `বউ রেগে আছে, বকেয়া আগের মতোই ${formatBDT(Math.max(0, bill.balance))}।`)}</p>}
          {isWife ? (
            <Link to="/work?new=1" className="grid min-h-10 place-items-center rounded-xl bg-white font-semibold text-bou-dark">
              {t('Send a new offer', 'নতুন প্রস্তাব পাঠান')}
            </Link>
          ) : (
            deal.status === 'pay_instead' && (
              <Link to="/payments" className="grid min-h-10 place-items-center rounded-xl bg-blue-700 font-semibold text-white">
                {t('Open the payment form', 'পেমেন্ট ফর্ম খুলুন')}
              </Link>
            )
          )}
        </div>
      )}
    </section>
  );
}

function Waiting({ text, action, onAction, busy }: { text: string; action?: string; onAction?: () => void; busy?: boolean }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-amber-50 p-3">
      <p className="text-sm">{text}</p>
      {action && (
        <button type="button" disabled={busy} onClick={onAction} className="min-h-10 rounded-xl border-2 border-dashed border-amber-500 bg-white text-[13px] font-semibold text-amber-800">
          {action}
        </button>
      )}
    </div>
  );
}

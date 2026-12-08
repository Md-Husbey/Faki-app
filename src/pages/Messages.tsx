import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send, Share2, Trash2 } from 'lucide-react';
import { useData } from '../store/DataContext';
import { CharacterBadge, type Mood } from '../components/Character';
import { ConfirmDialog } from '../components/ui';
import { workValue } from '../lib/billing';
import { PAYMENT_METHOD_LABEL } from '../lib/constants';
import { formatBDT, formatDateTime } from '../lib/format';
import { whatsappUrl } from '../lib/messages';
import { num, t } from '../i18n';
import type { Message, Role } from '../types';

type Key = 'money' | 'angry' | 'love' | 'laugh' | 'sorry';

interface Template {
  label: string;
  text: string;
  key: Key;
}

function templates(role: Role, due: string): Template[] {
  if (role === 'wife') {
    return [
      { label: t('Payment still dirty!', 'পেমেন্ট এখনো নোংরা!'), text: t('😂 Clothes are clean, but your payment is still dirty!', '😂 কাপড় পরিষ্কার, কিন্তু তোমার পেমেন্ট এখনো নোংরা!'), key: 'laugh' },
      { label: t('Pay my laundry salary', 'লন্ড্রি বেতন দাও'), text: t(`🥺 Dear husband, please pay my laundry salary: ${due}.`, `🥺 প্রিয় স্বামী, আমার লন্ড্রি বেতনটা দিয়ে দাও: ${due}।`), key: 'money' },
      { label: t('My hands hurt', 'হাত ব্যথা'), text: t('💔 My hands hurt from washing your clothes.', '💔 তোমার কাপড় ধুতে ধুতে আমার হাত ব্যথা হয়ে গেছে।'), key: 'money' },
      { label: t('VIP charge', 'VIP চার্জ'), text: t('😂 No money, and the next service will be at VIP rates!', '😂 টাকা না দিলে পরের সার্ভিস VIP চার্জে হবে!'), key: 'angry' },
      { label: t('No biryani', 'বিরিয়ানি বন্ধ'), text: t('🍛 No biryani until the money comes!', '🍛 টাকা না আসা পর্যন্ত বিরিয়ানি বন্ধ!'), key: 'angry' },
      { label: t('Anger meter red', 'রাগ মিটার লাল'), text: t('🔥 The anger meter is in the red zone. Careful!', '🔥 রাগ মিটার এখন লাল দাগে। সাবধান!'), key: 'angry' },
      { label: t('Lost sock', 'মোজা হারিয়েছে'), text: t('🧦 One of your socks is missing again. The machine must have eaten it.', '🧦 তোমার একটা মোজা আবার হারিয়েছে। মেশিন খেয়ে ফেলেছে নিশ্চয়ই।'), key: 'laugh' },
      { label: t('Thank you, love', 'ধন্যবাদ জান'), text: t('❤️ Got the payment, thank you love! I will make the tea today.', '❤️ পেমেন্ট পেয়েছি, ধন্যবাদ জান! আজ চা আমি বানাব।'), key: 'love' },
    ];
  }
  return [
    { label: t('Sent the money', 'টাকা পাঠিয়েছি'), text: t('💸 Sent the money, my queen! Please confirm 👑', '💸 টাকা পাঠিয়েছি রাণী! নিশ্চিত করে দাও 👑'), key: 'money' },
    { label: t('Salary on the 1st', '১ তারিখে বেতন'), text: t('🙏 Salary comes on the 1st, I will pay everything then.', '🙏 ১ তারিখে বেতন আসবে, তখন সব দিয়ে দেব।'), key: 'sorry' },
    { label: t('I will wash', 'আমি ধুয়ে দেব'), text: t('🧺 I will wash 2 clothes myself, count it in the bill!', '🧺 ২টা কাপড় আমি নিজে ধুয়ে দেব, বিলে ধরো!'), key: 'sorry' },
    { label: t('Best laundry', 'সেরা লন্ড্রি'), text: t('⭐ Best laundry service in the whole country ❤️', '⭐ দেশের সেরা লন্ড্রি সার্ভিস ❤️'), key: 'love' },
    { label: t('Discount please', 'একটু ছাড়'), text: t('😅 Husband discount please? Just a little?', '😅 স্বামী ডিসকাউন্ট দেওয়া যায়? একটুখানি?'), key: 'laugh' },
  ];
}

const REACTIONS: Record<Role, { e: string; key: Key; en: string; bn: string }[]> = {
  wife: [
    { e: '💸💸', key: 'money', en: 'I want money', bn: 'টাকা চাই' },
    { e: '😡😂', key: 'angry', en: 'Angry and laughing', bn: 'রাগ আর হাসি' },
    { e: '🥺', key: 'laugh', en: 'Please', bn: 'অনুরোধ' },
    { e: '❤️😘', key: 'love', en: 'Love', bn: 'ভালোবাসা' },
  ],
  husband: [
    { e: '🥺🙏', key: 'sorry', en: 'Sorry', bn: 'দুঃখিত' },
    { e: '💸✅', key: 'money', en: 'Paid', bn: 'দিয়েছি' },
    { e: '😅', key: 'laugh', en: 'Awkward laugh', bn: 'লজ্জার হাসি' },
    { e: '❤️😘', key: 'love', en: 'Love', bn: 'ভালোবাসা' },
  ],
};

/** How the other person looks after the last thing I sent. */
function otherMood(other: Role, lastKey: string | undefined): { mood: Mood; state: string } {
  if (other === 'husband') {
    const map: Record<string, [Mood, string, string]> = {
      money: ['begging', 'Begging with folded hands', 'হাতজোড় করছে'],
      angry: ['worried', 'Sweating with fear', 'ভয়ে ঘামছে'],
      love: ['dancing', 'Dancing with joy', 'খুশিতে নাচছে'],
      laugh: ['worried', 'Thinking hard', 'চিন্তায় আছে'],
    };
    const [mood, en, bn] = map[lastKey ?? ''] ?? ['worried', 'Waiting', 'অপেক্ষায় আছে'];
    return { mood, state: t(en, bn) };
  }
  const map: Record<string, [Mood, string, string]> = {
    money: ['happy', 'Checking her phone', 'ফোন চেক করছে'],
    sorry: ['angry', 'Not convinced', 'বিশ্বাস করেনি'],
    love: ['happy', 'Smiling', 'হাসছে'],
    laugh: ['angry', 'Rolling her eyes', 'চোখ ঘোরাচ্ছে'],
    excuse: ['angry', 'Did not believe it', 'বিশ্বাস করেনি'],
  };
  const [mood, en, bn] = map[lastKey ?? ''] ?? ['happy', 'Online', 'অনলাইন'];
  return { mood, state: t(en, bn) };
}

interface Entry {
  id: string;
  at: string;
  kind: 'me' | 'them' | 'sys';
  text: string;
  big?: boolean;
  msg?: Message;
}

const isEmojiOnly = (s: string) => s.length <= 8 && !/[\p{L}\p{N}]/u.test(s);

export default function Messages() {
  const { data, bill, role, addMessage, deleteMessage } = useData();
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState<Message | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const other: Role = role === 'wife' ? 'husband' : 'wife';
  const otherName = other === 'wife' ? data.settings.wifeName : data.settings.husbandName;
  const due = formatBDT(Math.max(0, bill.balance));

  const entries: Entry[] = [
    ...data.messages.map<Entry>((m) => ({ id: m.id, at: m.createdAt, kind: m.from === role ? 'me' : 'them', text: m.text, big: isEmojiOnly(m.text), msg: m })),
    ...data.payments
      .filter((p) => p.status === 'confirmed')
      .map<Entry>((p) => ({
        id: `p-${p.id}`,
        at: p.createdAt,
        kind: 'sys',
        text: t(`Payment ${formatBDT(p.amount)} (${PAYMENT_METHOD_LABEL[p.method]}) confirmed`, `পেমেন্ট ${formatBDT(p.amount)} (${PAYMENT_METHOD_LABEL[p.method]}) নিশ্চিত হয়েছে`),
      })),
    ...data.workDeals
      .filter((w) => w.status !== 'cancelled')
      .map<Entry>((w) => ({
        id: `w-${w.id}`,
        at: w.status === 'verified' ? (w.verifiedAt ?? w.updatedAt) : w.createdAt,
        kind: 'sys',
        text:
          w.status === 'verified'
            ? t(`Work verified: ${w.tasks.length} clothes = ${formatBDT(workValue(w))} paid`, `কাজ যাচাই হয়েছে: ${num(w.tasks.length)}টা কাপড় = ${formatBDT(workValue(w))} শোধ`)
            : t(`Work offer sent: ${w.tasks.length} clothes = ${formatBDT(workValue(w))}`, `কাজের প্রস্তাব পাঠানো হয়েছে: ${num(w.tasks.length)}টা কাপড় = ${formatBDT(workValue(w))}`),
      })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  const myLast = [...data.messages].reverse().find((m) => m.from === role);
  const { mood, state } = otherMood(other, myLast?.tone);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [entries.length]);

  async function send(body: string, key?: string) {
    const v = body.trim();
    if (!v) return;
    await addMessage(v, key, true);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const v = text;
    setText('');
    await send(v, 'text');
  }

  const shareText = myLast?.text ?? templates(role, due)[0].text;

  return (
    <div className="mx-auto -mt-6 flex h-[calc(100dvh-176px)] max-w-xl flex-col lg:mt-0 lg:h-[calc(100dvh-112px)]">
      <div className="-mx-4 flex items-center gap-2.5 bg-white px-4 py-3 shadow-[0_4px_14px_rgb(59_47_74/0.06)] sm:mx-0 sm:rounded-3xl">
        <CharacterBadge who={other} mood={mood} size={48} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl leading-tight font-extrabold">{otherName}</h1>
          <p className="text-xs text-green-700">{state}</p>
        </div>
        <a
          href={whatsappUrl(shareText, role === 'wife' ? data.settings.husbandPhone : undefined)}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-10 items-center gap-1.5 rounded-xl bg-violet-50 px-3 text-[13px] font-semibold text-violet-800"
        >
          <Share2 className="size-[18px]" />
          WhatsApp
        </a>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-0.5 pt-3.5 pb-2" aria-live="polite">
        {entries.length === 0 && <p className="m-auto text-sm text-muted">{t('Say hi! Tap a reaction below.', 'হাই বলুন! নিচের একটা রিঅ্যাকশন চাপুন।')}</p>}
        {entries.map((m) => (
          <div key={m.id} className={`group flex animate-fade-up ${m.kind === 'sys' ? 'justify-center' : m.kind === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={
                m.kind === 'sys'
                  ? 'max-w-[85%] rounded-2xl bg-violet-100 px-3 py-1.5 text-center text-[12.5px] text-violet-900'
                  : `max-w-[78%] px-3 py-2 leading-snug ${m.big ? 'text-2xl' : 'text-[14.5px]'} ${
                      m.kind === 'me' ? 'rounded-[18px_18px_4px_18px] bg-bou text-white' : 'rounded-[18px_18px_18px_4px] bg-white text-ink'
                    }`
              }
            >
              {m.text}
              <span className={`mt-0.5 flex items-center gap-2 text-[10.5px] ${m.kind === 'me' ? 'text-pink-100' : m.kind === 'sys' ? 'justify-center text-violet-700' : 'text-muted'}`}>
                {formatDateTime(m.at)}
                {m.kind === 'me' && m.msg && (
                  <button type="button" onClick={() => setDeleting(m.msg!)} aria-label={t('Delete message', 'মেসেজ মুছুন')} className="opacity-60 hover:opacity-100">
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </span>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pt-2 pb-0.5">
        {templates(role, due).map((tp) => (
          <button
            key={tp.label}
            type="button"
            onClick={() => send(tp.text, tp.key)}
            className="min-h-9 flex-none rounded-full border-[1.5px] border-pink-200 bg-white px-3 text-[12.5px] font-semibold whitespace-nowrap text-bou-dark"
          >
            {tp.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-1.5 py-2">
        {REACTIONS[role].map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => send(r.e, r.key)}
            aria-label={t(r.en, r.bn)}
            className="min-h-11 rounded-2xl bg-white text-xl shadow-[0_3px_10px_rgb(59_47_74/0.08)] active:scale-95"
          >
            {r.e}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 pb-1">
        <label htmlFor="chat-input" className="sr-only">
          {t('Message', 'মেসেজ')}
        </label>
        <input
          id="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder={t('Write a message…', 'মেসেজ লিখুন…')}
          className="min-h-[46px] flex-1 rounded-2xl border-2 border-violet-100 bg-white px-3.5 text-sm"
        />
        <button type="submit" aria-label={t('Send', 'পাঠান')} disabled={!text.trim()} className="grid size-[46px] place-items-center rounded-2xl bg-bou text-white disabled:opacity-60">
          <Send className="size-5" />
        </button>
      </form>

      <ConfirmDialog
        open={!!deleting}
        title={t('Delete this message?', 'মেসেজটা মুছবেন?')}
        message={deleting?.text}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteMessage(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Copy, MessageCircle, Save, Sparkles, Trash2 } from 'lucide-react';
import { useData } from '../store/DataContext';
import { useToast } from '../store/ToastContext';
import { formatBDT, formatDateTime } from '../lib/format';
import { HUSBAND_TONES, WIFE_TONES, generateMessage, whatsappUrl, type MessageVars } from '../lib/messages';
import { Button, ConfirmDialog, IconButton, PageHeader } from '../components/ui';
import type { Message } from '../types';
import { t } from '../i18n';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for http:// or older browsers.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export default function Messages() {
  const { data, bill, overdue, role, addMessage, deleteMessage } = useData();
  const toast = useToast();
  const isWife = role === 'wife';
  const defaultTone = isWife ? (bill.balance > 0 ? 'friendly' : 'thanks') : bill.balance > 0 ? 'promise' : 'love';
  const [tone, setTone] = useState<string>(defaultTone);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState<Message | null>(null);
  const boardEnd = useRef<HTMLLIElement>(null);

  // Reset when switching role so the tone list matches.
  useEffect(() => {
    setTone(defaultTone);
    setText('');
  }, [role]);

  const vars: MessageVars = {
    husband: data.settings.husbandName,
    wife: data.settings.wifeName,
    total: formatBDT(bill.grandTotal),
    paid: formatBDT(bill.totalPaid),
    balance: formatBDT(Math.max(0, bill.balance)),
    ready: data.items.filter((i) => !i.cancelled && (i.status === 'ready' || i.status === 'delivered')).length,
    days: overdue.days,
  };

  const tones = isWife ? WIFE_TONES : HUSBAND_TONES;
  const sorted = [...data.messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  function generate() {
    setText(generateMessage(role, tone, vars, text));
  }

  async function copy() {
    if (!text.trim()) return toast.error(t('Generate or type a message first.', 'আগে একটা মেসেজ বানান বা লিখুন।'));
    if (await copyText(text)) toast.success(t('Message copied 📋', 'মেসেজ কপি হয়েছে 📋'));
    else toast.error(t('Could not copy. Please select the text and copy it manually.', 'কপি করা গেল না। লেখাটা সিলেক্ট করে নিজে কপি করুন।'));
  }

  function share() {
    if (!text.trim()) return toast.error(t('Generate or type a message first.', 'আগে একটা মেসেজ বানান বা লিখুন।'));
    const phone = isWife ? data.settings.husbandPhone : '';
    window.open(whatsappUrl(text, phone), '_blank', 'noopener,noreferrer');
  }

  async function save() {
    if (!text.trim()) return toast.error(t('Generate or type a message first.', 'আগে একটা মেসেজ বানান বা লিখুন।'));
    if (await addMessage(text, tone)) {
      setText('');
      setTimeout(() => boardEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
    }
  }

  return (
    <>
      <PageHeader
        title={t('Messages', 'মেসেজ')}
        emoji="💌"
        subtitle={
          isWife
            ? t(
                `Create a sweet or funny reminder for ${data.settings.husbandName}. It always uses the latest bill.`,
                `${data.settings.husbandName}-এর জন্য মিষ্টি বা মজার রিমাইন্ডার বানান। সবসময় নতুন বিল দিয়েই বানায়।`,
              )
            : t(`Reply to ${data.settings.wifeName} about the laundry bill.`, `লন্ড্রির বিল নিয়ে ${data.settings.wifeName}-কে উত্তর দিন।`)
        }
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-1 text-lg font-semibold">{t('Message maker', 'মেসেজ বানান')}</h2>
          <p className="mb-4 text-xs text-slate-500">
            {t('Current bill', 'এখনকার বিল')} {vars.total} · {t('paid', 'দেওয়া')} {vars.paid} · <b className="text-pink-600">{t('due', 'বাকি')} {vars.balance}</b>
          </p>
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t('Message style', 'মেসেজের ধরন')}>
            {tones.map((o) => (
              <button
                key={o.value}
                type="button"
                aria-pressed={tone === o.value}
                onClick={() => setTone(o.value)}
                className={`rounded-2xl px-3 py-1.5 text-sm font-bold ring-1 transition ${
                  tone === o.value ? 'bg-violet-500 text-white ring-violet-500' : 'bg-white text-slate-600 ring-violet-100 hover:bg-violet-50'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <Button onClick={generate} className="mb-3 w-full">
            <Sparkles className="size-4" /> {t('Make a message', 'মেসেজ বানান')}
          </Button>
          <label htmlFor="msg-text" className="label">
            {t('Message (you can edit it)', 'মেসেজ (বদলাতে পারবেন)')}
          </label>
          <textarea
            id="msg-text"
            rows={6}
            maxLength={1000}
            className="input resize-none text-base"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('Press “Make a message” or write your own…', '“মেসেজ বানান” চাপুন বা নিজে লিখুন…')}
          />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button variant="secondary" onClick={copy} disabled={!text.trim()}>
              <Copy className="size-4" /> {t('Copy', 'কপি')}
            </Button>
            <Button variant="success" onClick={share} disabled={!text.trim()}>
              <MessageCircle className="size-4" /> WhatsApp
            </Button>
            <Button variant="secondary" onClick={save} disabled={!text.trim()}>
              <Save className="size-4" /> {t('Save', 'সেভ')}
            </Button>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {t(
              'Nothing is sent automatically. WhatsApp opens with the message ready, and you press Send yourself.',
              'নিজে থেকে কিছু পাঠানো হয় না। হোয়াটসঅ্যাপ মেসেজ সহ খুলবে, পাঠান আপনি নিজে চাপবেন।',
            )}
            {isWife &&
              !data.settings.husbandPhone &&
              t(' Add the husband’s number in Settings to open his chat directly.', ' সেটিংসে জামাইয়ের নম্বর দিলে সরাসরি তার চ্যাট খুলবে।')}
          </p>
        </section>

        <section className="card flex flex-col">
          <h2 className="mb-3 text-lg font-semibold">{t('Our message board', 'আমাদের মেসেজ বোর্ড')}</h2>
          {sorted.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">{t('No messages yet. Saved messages from both of you appear here.', 'এখনো কোনো মেসেজ নেই। দুজনের সেভ করা মেসেজ এখানে দেখাবে।')}</p>
          ) : (
            <ul className="max-h-[28rem] space-y-3 overflow-y-auto pr-1">
              {sorted.map((m) => {
                const mine = m.from === role;
                return (
                  <li key={m.id} className={`group flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`relative max-w-[85%] rounded-3xl px-4 py-2.5 text-sm ${
                        m.from === 'wife' ? 'rounded-br-md bg-pink-100 text-pink-950' : 'rounded-bl-md bg-sky-100 text-sky-950'
                      }`}
                    >
                      <div className="mb-0.5 text-[11px] font-bold opacity-60">
                        {m.from === 'wife' ? data.settings.wifeName : data.settings.husbandName} · {formatDateTime(m.createdAt)}
                      </div>
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      {mine && (
                        <IconButton label={t('Delete message', 'মেসেজ মুছুন')} tone="danger" onClick={() => setDeleting(m)} className="absolute -top-2 -right-2 !size-7 bg-white shadow">
                          <Trash2 className="size-3.5" />
                        </IconButton>
                      )}
                    </div>
                  </li>
                );
              })}
              <li ref={boardEnd} aria-hidden />
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={!!deleting}
        title={t('Delete this message?', 'মেসেজ মুছে ফেলবেন?')}
        message={t('It will be removed from the message board.', 'মেসেজ বোর্ড থেকে মুছে যাবে।')}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) await deleteMessage(deleting.id);
          setDeleting(null);
        }}
      />
    </>
  );
}

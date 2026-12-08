import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../store/DataContext';
import { Character } from '../../components/Character';
import { ScreenHeader } from '../../components/Screen';
import { formatBDT, todayISO } from '../../lib/format';
import { EXCUSES, excuseText } from '../../lib/fun';
import { num, t } from '../../i18n';

const REPLIES: [string, string][] = [
  ['Stop the drama. Bring a new excuse next time, I heard this one last week.', 'নাটক বন্ধ করো। পরের বার নতুন অজুহাত আনবে, এটা গত সপ্তাহেও শুনেছি।'],
  ['Wow, great story! Now I want money, not stories.', 'বাহ, দারুণ গল্প! এখন গল্প না, টাকা চাই।'],
  ['This excuse costs ৳10 extra. (Joking… maybe)', 'এই অজুহাতের দাম ৳১০ যোগ হলো। (মজা করছি… হয়তো)'],
  ['I know everything. Your bKash PIN is written on your phone wallpaper.', 'আমি সব জানি। বিকাশের পিন তোমার ফোনের ওয়ালপেপারে লেখা।'],
];

const PATIENCE = ['Zero! Danger', 'Almost gone', 'Going down', 'Okay', 'Good', 'Full'];
const PATIENCE_BN = ['শূন্য! বিপদ', 'প্রায় শেষ', 'কমছে', 'ঠিক আছে', 'ভালো', 'পূর্ণ'];

/** Screen 9: the husband's excuse generator. Sent excuses land in the chat. */
export default function Excuses() {
  const { data, bill, addMessage } = useData();
  const [i, setI] = useState(() => Math.floor(Math.random() * EXCUSES.length));
  const [replied, setReplied] = useState(false);
  const mine = data.messages.filter((m) => m.from === 'husband' && m.tone === 'excuse');
  const month = todayISO().slice(0, 7);
  const sentMonth = mine.filter((m) => m.createdAt.slice(0, 7) === month).length;
  const sentToday = mine.filter((m) => m.createdAt.slice(0, 10) === todayISO()).length;
  // Patience refills every day: five excuses a day and it's gone.
  const pat = Math.max(0, 5 - sentToday);
  const trust = EXCUSES[i % EXCUSES.length][2];
  const empty = pat === 0;

  async function send() {
    if (empty) return;
    if (await addMessage(`🙏 ${excuseText(i)}`, 'excuse', true)) setReplied(true);
  }

  const barColor = pat <= 1 ? 'bg-rose-600' : pat <= 2 ? 'bg-amber-500' : 'bg-green-500';

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3">
      <ScreenHeader back="/" title={t('Excuse machine', 'অজুহাত মেশিন')} subtitle={t('No money? Take an excuse!', 'টাকা নেই? একটা অজুহাত নাও!')} />
      <div className="rounded-[28px] border-[3px] border-blue-200 bg-white p-3.5 shadow-[0_8px_22px_rgb(30_64_175/0.12)]">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 animate-pulse rounded-full bg-pink-400" />
            <span className="size-2.5 animate-pulse rounded-full bg-amber-400 [animation-delay:300ms]" />
            <span className="size-2.5 animate-pulse rounded-full bg-green-400 [animation-delay:600ms]" />
          </div>
          <span className="text-[11.5px] font-bold tracking-wide text-blue-800">{t(`Excuse no. ${(i % EXCUSES.length) + 1}`, `অজুহাত নং ${num((i % EXCUSES.length) + 1)}`)}</span>
        </div>
        <div className="mt-2.5 flex items-end gap-2.5">
          <Character who="husband" mood="begging" size={92} />
          <div key={i} className="flex min-h-[92px] flex-1 animate-pop items-center rounded-[20px_20px_20px_4px] bg-blue-100 p-3 text-base leading-normal font-semibold" aria-live="polite">
            “{excuseText(i)}”
          </div>
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-xs font-semibold">
            <span>{t('Believability', 'বিশ্বাসযোগ্যতা')}</span>
            <span className="text-bou-dark">{num(trust)}%</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-pink-400 transition-all duration-500" style={{ width: `${trust}%` }} />
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setI(i + 1 + Math.floor(Math.random() * 3));
              setReplied(false);
            }}
            className="min-h-[50px] rounded-2xl bg-blue-700 text-[15px] font-semibold text-white"
          >
            {t('New excuse', 'নতুন অজুহাত')}
          </button>
          <button type="button" onClick={send} disabled={empty} className={`min-h-[50px] rounded-2xl text-[15px] font-semibold text-white ${empty ? 'bg-[#A8A2B3]' : 'bg-bou'}`}>
            {t('Send to wife', 'বউকে পাঠাও')}
          </button>
        </div>
      </div>

      {replied && (
        <div className="relative flex items-center gap-2.5 rounded-3xl bg-white p-3.5 shadow-[0_4px_14px_rgb(59_47_74/0.06)]">
          <Character who="wife" mood="angry" size={68} />
          <p className="flex-1 text-sm leading-normal">{t(...REPLIES[sentMonth % REPLIES.length])}</p>
          <span
            className="absolute -top-3 right-3 rounded-[10px] border-[3px] border-rose-600 bg-rose-50 px-2.5 py-1 font-display text-[15px] font-extrabold text-rose-700"
            style={{ animation: 'stamp 0.35s ease-out forwards' }}
          >
            {t("Don't believe it!", 'বিশ্বাস করলাম না!')}
          </span>
        </div>
      )}

      <div className="card p-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[17px] font-bold">{t("Wife's patience meter", 'বউয়ের ধৈর্য মিটার')}</h2>
          <span className={`text-[13px] font-bold ${pat <= 1 ? 'text-rose-700' : ''}`}>{t(PATIENCE[pat], PATIENCE_BN[pat])}</span>
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1" role="meter" aria-valuemin={0} aria-valuemax={5} aria-valuenow={pat} aria-label={t('Patience', 'ধৈর্য')}>
          {[0, 1, 2, 3, 4].map((k) => (
            <div key={k} className={`h-3.5 rounded-md ${k < pat ? barColor : 'bg-slate-100'}`} />
          ))}
        </div>
        <p className="mt-2 text-[12.5px] text-muted">
          {t('Excuses sent this month:', 'এই মাসে অজুহাত পাঠানো হয়েছে:')} <strong className="text-ink">{t(`${sentMonth}`, `${num(sentMonth)}টি`)}</strong>
        </p>
        {empty && (
          <Link to="/payments" className="mt-2.5 grid min-h-12 place-items-center rounded-2xl bg-rose-600 text-[15px] font-bold text-white">
            {t(`Patience is gone! Pay ${formatBDT(Math.max(0, bill.balance))} now`, `ধৈর্য শেষ! এখনই ${formatBDT(Math.max(0, bill.balance))} দাও`)}
          </Link>
        )}
      </div>
    </div>
  );
}

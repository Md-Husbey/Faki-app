import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, X } from 'lucide-react';
import { useData } from '../../store/DataContext';
import { useToast } from '../../store/ToastContext';
import { Character } from '../../components/Character';
import { categoryLabel } from '../../lib/constants';
import { formatBDT, todayISO } from '../../lib/format';
import { monthStats } from '../../lib/fun';
import { num, t } from '../../i18n';

const BGS = ['#FBCFE8', '#DDD6FE', '#BFDBFE', '#BBF7D0', '#FDE68A', '#FCE7F3'];
const BAR = ['#60A5FA', '#A78BFA', '#F472B6', '#34D399'];

/** Screen 10: the month in six story cards, all from real data. */
export default function Report() {
  const { data, bill } = useData();
  const toast = useToast();
  const [i, setI] = useState(0);
  // Early in a month there's little to show, so look back at last month.
  const now = new Date();
  const ref = now.getDate() < 5 ? new Date(now.getFullYear(), now.getMonth() - 1, 1) : now;
  const month = todayISO(ref).slice(0, 7);
  const s = monthStats(data, bill, month);
  const totalPaid = s.cash + s.work;
  const pct = (v: number) => (s.billed > 0 ? `${Math.min(100, (v / s.billed) * 100)}%` : '0%');
  const fridges = Math.max(1, Math.round(s.pieces / 22));

  const badges = [
    { title: t('Laundry queen', 'লন্ড্রি রাণী'), who: t('Wife', 'বউ'), why: t(`${s.pieces} clothes washed`, `${num(s.pieces)}টি কাপড় ধোয়া`), bg: '#FCE7F3', fg: '#BE185D', icon: 'M3 8 L7 12 L12 5 L17 12 L21 8 L19 19 H5 Z', on: s.pieces > 0 },
    { title: t('Late champion', 'দেরির চ্যাম্পিয়ন'), who: t('Husband', 'স্বামী'), why: t(`${formatBDT(s.due)} still due`, `${formatBDT(s.due)} এখনো বাকি`), bg: '#FEF3C7', fg: '#B45309', icon: 'M12 7 V12 L15 14 M21 12 A9 9 0 1 1 3 12 A9 9 0 0 1 21 12 Z', on: s.due > 0 },
    { title: t('On-time hero', 'সময়ের হিরো'), who: t('Husband', 'স্বামী'), why: t('Nothing left to pay', 'কিছুই বাকি নেই'), bg: '#DCFCE7', fg: '#15803D', icon: 'M4 12 L9 17 L20 6', on: s.due <= 0 },
    { title: t('Washer apprentice', 'ধোপা শিক্ষানবিশ'), who: t('Husband', 'স্বামী'), why: t(`Washed ${s.workPieces} clothes, paid ${formatBDT(s.work)}`, `নিজে ${num(s.workPieces)}টা কাপড় ধুয়ে ${formatBDT(s.work)} শোধ`), bg: '#DBEAFE', fg: '#1D4ED8', icon: 'M12 3 C8 8 6 11 6 14 A6 6 0 0 0 18 14 C18 11 16 8 12 3 Z', on: s.workPieces > 0 },
  ].filter((b) => b.on);

  async function share() {
    const text = t(
      `Bou's Laundry, ${s.label}: ${s.pieces} clothes, bill ${formatBDT(s.billed)}, paid ${formatBDT(totalPaid)}, ${s.excuses} excuses 😂`,
      `বউ'স লন্ড্রি, ${s.label}: ${num(s.pieces)}টি কাপড়, বিল ${formatBDT(s.billed)}, পরিশোধ ${formatBDT(totalPaid)}, অজুহাত ${num(s.excuses)}টি 😂`,
    );
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success(t('Copied — paste it anywhere', 'কপি হয়েছে — যেকোনো জায়গায় পেস্ট করুন'));
      }
    } catch {
      /* share sheet closed */
    }
  }

  return (
    <div className="relative -mx-4 -mt-6 flex min-h-[calc(100dvh-176px)] flex-col overflow-hidden px-5 pt-4 pb-4 transition-colors duration-500 sm:mx-auto sm:mt-0 sm:max-w-md sm:rounded-3xl" style={{ background: BGS[i] }}>
      <div className="absolute top-28 -right-20 size-60 rounded-full bg-white/35" aria-hidden />
      <div className="absolute bottom-36 -left-14 size-40 rounded-full bg-white/30" aria-hidden />
      <div className="relative grid grid-cols-6 gap-1" aria-hidden>
        {BGS.map((_, k) => (
          <div key={k} className={`h-1 rounded-full ${k <= i ? 'bg-ink' : 'bg-ink/20'}`} />
        ))}
      </div>
      <div className="relative mt-2.5 flex items-center justify-between">
        <p className="text-[13px] font-semibold">
          {s.label} · {t('Laundry report', 'লন্ড্রি রিপোর্ট')}
        </p>
        <Link to="/fun" aria-label={t('Close', 'বন্ধ করুন')} className="grid size-11 place-items-center rounded-2xl bg-white/60">
          <X className="size-5" />
        </Link>
      </div>

      <div key={i} className="relative flex flex-1 animate-fade-up flex-col justify-center py-4" aria-live="polite">
        {i === 0 && (
          <div className="flex flex-col items-center gap-2.5 text-center">
            <div className="flex items-end">
              <Character who="wife" mood="happy" size={140} decorative />
              <Character who="husband" mood="dancing" size={130} decorative />
            </div>
            <h1 className="font-display text-[36px] leading-tight font-extrabold">{t('Your laundry month, at a glance!', 'তোমাদের লন্ড্রি মাস, এক নজরে!')}</h1>
            <p className="text-base leading-normal">{t('Who washed, who paid, and who made excuses — all revealed.', 'কে কত ধুয়েছে, কে কত দিয়েছে, আর কে কতবার অজুহাত দিয়েছে — সব ফাঁস হবে।')}</p>
          </div>
        )}
        {i === 1 && (
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-lg font-semibold">{t('Washed this month', 'এই মাসে ধোয়া হয়েছে')}</p>
            <p className="font-display text-[120px] leading-none font-extrabold text-violet-700">{num(s.pieces)}</p>
            <p className="font-display text-[26px] font-bold">{t('clothes', 'টি কাপড়')}</p>
            <div className="mt-2.5 rounded-[20px] bg-white px-4 py-3 text-[15px] leading-normal">
              {t(`Piled up, that's about as tall as ${fridges} fridge(s)! Thank your two hands.`, `সব একসাথে স্তূপ করলে প্রায় ${num(fridges)}টা ফ্রিজের সমান উঁচু! হাত দুটোকে একটা ধন্যবাদ দাও।`)}
            </div>
          </div>
        )}
        {i === 2 && (
          <div className="flex flex-col gap-2.5">
            <p className="text-lg font-semibold">{t('Most washed', 'সবচেয়ে বেশি ধোয়া কাপড়')}</p>
            {s.top.length ? (
              <>
                <h2 className="font-display text-[42px] leading-tight font-extrabold">
                  {categoryLabel(s.top[0].category)} — {t(`${s.top[0].pieces}`, `${num(s.top[0].pieces)}টি`)}
                </h2>
                {s.top.map((x, k) => (
                  <div key={x.category} className="flex items-center gap-2.5">
                    <span className="w-24 truncate text-sm font-semibold">{categoryLabel(x.category)}</span>
                    <div className="h-[26px] flex-1 overflow-hidden rounded-[10px] bg-white/60">
                      <div className="h-full rounded-[10px]" style={{ width: `${(x.pieces / s.top[0].pieces) * 100}%`, background: BAR[k] }} />
                    </div>
                    <span className="w-9 text-right text-sm font-bold">{num(x.pieces)}</span>
                  </div>
                ))}
                <p className="mt-1.5 rounded-[18px] bg-white px-3.5 py-2.5 text-[15px] leading-normal">
                  {t("Research shows: the husband's shirt is the fastest-dirtying thing on earth.", 'গবেষণায় প্রমাণিত: স্বামীর শার্ট পৃথিবীর সবচেয়ে দ্রুত ময়লা হওয়া জিনিস।')}
                </p>
              </>
            ) : (
              <p className="rounded-[18px] bg-white p-4">{t('No clothes this month yet.', 'এই মাসে এখনো কোনো কাপড় নেই।')}</p>
            )}
          </div>
        )}
        {i === 3 && (
          <div className="flex flex-col gap-2.5">
            <p className="text-lg font-semibold">{t('The money', 'টাকার হিসাব')}</p>
            <h2 className="font-display text-[48px] leading-tight font-extrabold">
              {formatBDT(s.billed)} <span className="text-xl font-semibold">{t('billed', 'মোট বিল')}</span>
            </h2>
            <div className="flex h-[30px] overflow-hidden rounded-xl bg-white/60">
              <div style={{ width: pct(s.cash) }} className="bg-green-600" />
              <div style={{ width: pct(s.work) }} className="bg-violet-600" />
            </div>
            <div className="flex flex-col gap-1.5 rounded-[20px] bg-white px-3.5 py-3 text-[15px]">
              <div className="flex justify-between">
                <span>{t('Paid in money', 'নগদে পরিশোধ')}</span>
                <strong>{formatBDT(s.cash)}</strong>
              </div>
              <div className="flex justify-between">
                <span>{t('Paid by washing', 'কাপড় ধুয়ে শোধ')}</span>
                <strong>{formatBDT(s.work)}</strong>
              </div>
              <div className="flex justify-between">
                <span>{t('Still due (all time)', 'বাকি রয়ে গেছে (মোট)')}</span>
                <strong className="text-rose-700">{formatBDT(s.due)}</strong>
              </div>
            </div>
            <p className="text-[15px] leading-normal">
              {s.onTimePct >= 80
                ? t(`${s.onTimePct}% paid! Mr Husband, you're almost a good boy.`, `${num(s.onTimePct)}% পরিশোধ! স্বামী সাহেব, আপনি প্রায় ভালো ছেলে।`)
                : t(`Only ${s.onTimePct}% paid. The wife is keeping notes.`, `মাত্র ${num(s.onTimePct)}% পরিশোধ। বউ সব লিখে রাখছে।`)}
            </p>
          </div>
        )}
        {i === 4 && (
          <div className="flex flex-col items-center gap-2.5 text-center">
            <Character who="husband" mood="begging" size={130} decorative />
            <p className="text-lg font-semibold">{t('Excuses from the husband this month', 'স্বামী এই মাসে অজুহাত দিয়েছে')}</p>
            <p className="font-display text-[88px] leading-none font-extrabold text-bou-dark">{t(`${s.excuses}×`, `${num(s.excuses)} বার`)}</p>
            <div className="rounded-[20px] bg-white px-4 py-3 text-[15px] leading-normal">
              {s.bestExcuse ? (
                <>
                  {t('Excuse of the month:', 'মাসের সেরা অজুহাত:')}
                  <br />
                  <strong>“{s.bestExcuse.text.replace(/^🙏\s*/, '')}”</strong>
                  <br />
                  <span className="text-muted">
                    {t('Believability', 'বিশ্বাসযোগ্যতা')}: {num(s.bestExcuse.trust)}%
                  </span>
                </>
              ) : (
                t('Not a single excuse! Suspicious…', 'একটাও অজুহাত নেই! সন্দেহজনক…')
              )}
            </div>
          </div>
        )}
        {i === 5 && (
          <div className="flex flex-col gap-2.5">
            <h2 className="font-display text-[34px] leading-tight font-extrabold">{t("This month's badges", 'এই মাসের ব্যাজ')}</h2>
            {badges.map((b) => (
              <div key={b.title} className="flex items-center gap-3 rounded-[22px] bg-white p-3">
                <div className="grid size-14 shrink-0 place-items-center rounded-full" style={{ background: b.bg }}>
                  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke={b.fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={b.icon} />
                  </svg>
                </div>
                <div>
                  <p className="font-display text-lg leading-tight font-extrabold">{b.title}</p>
                  <p className="text-[13px] text-[#5B4B6E]">
                    {b.who} · {b.why}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="relative flex gap-2.5">
        <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label={t('Previous', 'আগের')} className="grid min-h-14 w-14 place-items-center rounded-[18px] bg-white/70 disabled:opacity-50">
          <ChevronLeft className="size-6" />
        </button>
        <button type="button" onClick={() => (i === 5 ? share() : setI(i + 1))} className="min-h-14 flex-1 rounded-[18px] bg-ink font-display text-[19px] font-bold text-white">
          {i === 5 ? t('Share', 'শেয়ার করো') : t('Next', 'পরের')}
        </button>
      </div>
    </div>
  );
}

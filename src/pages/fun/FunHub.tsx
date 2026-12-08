import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../store/DataContext';
import { Character } from '../../components/Character';
import { ScreenHeader, Pill } from '../../components/Screen';
import { HOROSCOPES, dailyIndex } from '../../lib/fun';
import { num, t } from '../../i18n';

const TILES = [
  { to: '/fun/wheel', en: 'Wheel of fortune', bn: 'ভাগ্যের চাকা', subEn: "Husband's punishment today", subBn: 'স্বামীর আজকের শাস্তি', bg: 'bg-pink-200', fg: '#9D174D', icon: 'M12 3 A9 9 0 1 1 11.99 3 M12 3 V21 M3 12 H21' },
  { to: '/fun/excuses', en: 'Excuse machine', bn: 'অজুহাত মেশিন', subEn: 'Believability 5%', subBn: 'বিশ্বাসযোগ্যতা ৫%', bg: 'bg-amber-200', fg: '#92400E', icon: 'M9 9 A3 3 0 1 1 13 11.8 C12.4 12.1 12 12.7 12 13.4 V14 M12 18 H12.01' },
  { to: '/fun/anger', en: 'Anger meter', bn: 'রাগ মিটার', subEn: 'See what late pay does', subBn: 'দেরি হলে কী হয় দেখো', bg: 'bg-red-200', fg: '#B91C1C', icon: 'M12 3 V14 M8 17 A4 4 0 1 0 16 17 A4 4 0 1 0 8 17 M12 3 A2 2 0 0 1 14 5 V13' },
  { to: '/fun/game', en: 'Stain buster', bn: 'দাগ তোলো', subEn: 'A 10-second game', subBn: '১০ সেকেন্ডের খেলা', bg: 'bg-sky-200', fg: '#0369A1', icon: 'M6 12 H10 M8 10 V14 M15 11 H15.01 M18 13 H18.01 M4 7 H20 A2 2 0 0 1 22 9 V16 A2 2 0 0 1 20 18 H4 A2 2 0 0 1 2 16 V9 A2 2 0 0 1 4 7 Z' },
  { to: '/fun/level', en: 'Husband level', bn: 'স্বামীর লেভেল', subEn: 'Collect stickers', subBn: 'স্টিকার জমাও', bg: 'bg-violet-200', fg: '#5B21B6', icon: 'M8 21 H16 M12 17 V21 M7 4 H17 V9 A5 5 0 0 1 7 9 Z M7 6 H4 A3 3 0 0 0 7 11 M17 6 H20 A3 3 0 0 1 17 11' },
  { to: '/fun/report', en: 'Monthly report', bn: 'মাসের রিপোর্ট', subEn: 'Everything revealed', subBn: 'সব ফাঁস, ব্যাজসহ', bg: 'bg-green-200', fg: '#15803D', icon: 'M12 3 L14 9 L20 10 L15 14 L16.5 20 L12 17 L7.5 20 L9 14 L4 10 L10 9 Z' },
];

const SOCK_FILL = ['#F9A8D4', '#93C5FD', '#FDE68A', '#A7F3D0', '#C4B5FD'];

/** Screen 13: the fun corner with a daily laundry horoscope and a sock challenge. */
export default function FunHub() {
  const { addMessage, role } = useData();
  const [h, setH] = useState(() => dailyIndex(HOROSCOPES.length));
  const [socks, setSocks] = useState([false, false, false, false, false]);
  const [rewarded, setRewarded] = useState(false);
  const [sign, signBn, text, textBn, color, colorBn, lucky] = HOROSCOPES[h % HOROSCOPES.length];
  const done = socks.filter(Boolean).length;

  function toggle(i: number) {
    const next = socks.slice();
    next[i] = !next[i];
    setSocks(next);
    if (next.every(Boolean) && !rewarded) {
      setRewarded(true);
      addMessage(
        role === 'husband' ? t('🧦 All socks paired! Not one lost. +20 XP for me!', '🧦 সব মোজার জোড়া মিলিয়েছি! একটাও হারায়নি। আমার +২০ XP!') : t('🧦 All socks paired today!', '🧦 আজ সব মোজার জোড়া মিলেছে!'),
        'love',
      );
    }
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3.5">
      <ScreenHeader
        back="/"
        title={t('Fun corner', 'মজার কোণ')}
        subtitle={t('The accounts are serious, everything else is fun', 'হিসাব সিরিয়াস, বাকি সব মজা')}
        right={
          <div className="flex items-end" aria-hidden>
            <Character who="wife" mood="happy" size={48} decorative />
            <Character who="husband" mood="dancing" size={46} decorative />
          </div>
        }
      />

      <section className="relative overflow-hidden rounded-[26px] bg-violet-700 p-4 text-white">
        <span className="absolute top-3 right-6 size-2 rounded-full bg-amber-300" aria-hidden />
        <span className="absolute top-10 right-14 size-1.5 rounded-full bg-white" aria-hidden />
        <span className="absolute right-4 bottom-6 size-2 rounded-full bg-pink-300" aria-hidden />
        <p className="text-[13px] font-semibold text-violet-100">
          {t("Today's laundry horoscope", 'আজকের লন্ড্রি রাশিফল')} · {t(sign, signBn)}
        </p>
        <p className="mt-1.5 text-[15px] leading-normal font-medium">{t(text, textBn)}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs text-violet-100">
            {t(`Lucky colour: ${color} · Lucky number: ${lucky}`, `শুভ রং: ${colorBn} · শুভ সংখ্যা: ${num(lucky)}`)}
          </span>
          <button type="button" onClick={() => setH(h + 1)} className="min-h-10 rounded-xl bg-white/20 px-3 text-[13px] font-semibold">
            {t('Another', 'আরেকটা')}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {TILES.map((x) => (
          <Link key={x.to} to={x.to} className={`flex flex-col gap-1.5 rounded-[22px] p-3.5 ${x.bg}`}>
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke={x.fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={x.icon} />
            </svg>
            <span className="font-display text-[17px] leading-tight font-extrabold">{t(x.en, x.bn)}</span>
            <span className="text-xs">{t(x.subEn, x.subBn)}</span>
          </Link>
        ))}
      </div>

      <section className="card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{t("Today's couple challenge", 'আজকের দম্পতি চ্যালেঞ্জ')}</h2>
          <Pill className="bg-green-100 text-green-800">{t('+20 XP', '+২০ XP')}</Pill>
        </div>
        <p className="mt-1 text-[13px] text-muted">{t('Get the husband to pair every sock. Not one may be lost!', 'স্বামীকে দিয়ে সব মোজার জোড়া মেলাও। একটাও হারানো চলবে না!')}</p>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {socks.map((on, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              aria-label={t(`Sock pair ${i + 1}`, `মোজা জোড়া ${num(i + 1)}`)}
              onClick={() => toggle(i)}
              className={`grid min-h-16 place-items-center rounded-2xl border-2 ${on ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}
            >
              <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden>
                <path d="M10 4 H20 V22 L26 28 Q30 34 24 36 L12 30 Q8 28 10 22 Z" fill={on ? SOCK_FILL[i] : '#F1F5F9'} stroke="#3B2F4A" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M18 6 H28 V22 L34 28 Q38 34 32 36 L20 30" fill="none" stroke={on ? '#3B2F4A' : '#CBD5E1'} strokeWidth="1.5" strokeDasharray={on ? undefined : '3 3'} />
              </svg>
            </button>
          ))}
        </div>
        <p className={`mt-2.5 text-[13px] font-medium ${done === 5 ? 'text-green-700' : 'text-[#5B4B6E]'}`}>
          {done === 5
            ? t('All pairs matched! The husband got +20 XP today.', 'সব জোড়া মিলেছে! স্বামী আজ +২০ XP পেল।')
            : t(`${done}/5 pairs matched — the washing machine must have eaten a sock.`, `${num(done)}/৫ জোড়া মিলেছে — একটা মোজা নিশ্চয়ই ওয়াশিং মেশিন খেয়ে ফেলেছে।`)}
        </p>
      </section>
    </div>
  );
}

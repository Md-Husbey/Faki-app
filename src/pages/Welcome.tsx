import { useState } from 'react';
import { useLang, type Lang } from '../i18n';
import { useData } from '../store/DataContext';
import { Character } from '../components/Character';
import type { Role } from '../types';

const TEXT = {
  bn: {
    title: "বউ'স লন্ড্রি",
    tagline: 'কাপড় পরিষ্কার, হিসাব পরিষ্কার, সুখী দম্পতি!',
    wife: 'আমি বউ — হিসাব খুলি',
    husband: 'আমি স্বামী — হিসাব দেখি',
    note: 'পরে উপরের বোতাম থেকে বউ/স্বামী আর ভাষা বদলানো যাবে।',
  },
  en: {
    title: "Bou's Laundry",
    tagline: 'Clean Clothes, Clear Accounts, Happy Couple!',
    wife: "I'm the wife — open our account",
    husband: "I'm the husband — see my bill",
    note: 'You can switch wife/husband and language later from the top bar.',
  },
} as const;

/** First screen on a new device: pick a language and who is using the phone. */
export default function Welcome() {
  const { lang, setLang } = useLang();
  const { setRole } = useData();
  const [l, setL] = useState<Lang>(lang);
  const tx = TEXT[l];

  function start(r: Role) {
    setRole(r);
    setLang(l);
  }

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-cream text-ink" role="dialog" aria-modal="true" aria-labelledby="welcome-title" lang={l}>
      <div className="relative mx-auto flex min-h-full max-w-md flex-col overflow-hidden px-6 pt-5 pb-7">
        <div className="absolute -top-24 -right-16 size-64 rounded-full bg-pink-100" aria-hidden />
        <div className="absolute bottom-32 -left-24 size-56 rounded-full bg-violet-100" aria-hidden />

        <div className="relative flex justify-end">
          <div className="flex rounded-full bg-white p-1 shadow-[0_4px_14px_rgb(59_47_74/0.08)]" role="group" aria-label="Language / ভাষা">
            {(['bn', 'en'] as const).map((v) => (
              <button
                key={v}
                type="button"
                lang={v}
                aria-pressed={l === v}
                onClick={() => setL(v)}
                className={`min-h-10 rounded-full px-4 text-sm font-semibold ${l === v ? 'bg-bou text-white' : 'text-ink'}`}
              >
                {v === 'bn' ? 'বাংলা' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto mt-2 h-[330px] w-[342px] max-w-full" aria-hidden>
          <svg viewBox="0 0 200 230" width="190" height="218" className="absolute top-10 left-[100px]">
            <rect x="10" y="10" width="180" height="210" rx="28" fill="#FFFFFF" stroke="#C4B5FD" strokeWidth="4" />
            <rect x="10" y="10" width="180" height="44" rx="22" fill="#EDE9FE" />
            <circle cx="40" cy="32" r="8" fill="#F9A8D4" />
            <circle cx="64" cy="32" r="8" fill="#BFDBFE" />
            <rect x="120" y="26" width="52" height="12" rx="6" fill="#FFFFFF" />
            <circle cx="100" cy="134" r="66" fill="#E0E7FF" stroke="#C4B5FD" strokeWidth="6" />
            <circle cx="100" cy="134" r="54" fill="#BFDBFE" />
            <g style={{ transformOrigin: '100px 134px', animation: 'spin-slow 3.2s linear infinite' }}>
              <path d="M78 112 L88 106 Q92 111 96 106 L106 112 L102 120 L98 118 L98 138 L84 138 L84 118 L80 120 Z" fill="#F472B6" />
              <path d="M110 140 L124 140 L126 164 L119 164 L117 150 L115 164 L108 164 Z" fill="#A78BFA" />
              <rect x="74" y="146" width="22" height="14" rx="3" fill="#FDE68A" />
              <circle cx="120" cy="116" r="6" fill="#FFFFFF" opacity="0.8" />
            </g>
          </svg>
          <span className="absolute top-8 left-[70px] size-[22px] animate-float rounded-full border-2 border-violet-300 bg-white/70" />
          <span className="absolute top-5 left-[300px] size-[30px] animate-float rounded-full border-2 border-pink-300 bg-white/70" />
          <span className="absolute top-[110px] left-[290px] size-3.5 animate-float rounded-full border-2 border-blue-300 bg-white/70" />
          <div className="absolute top-40 -left-1.5">
            <Character who="wife" mood="happy" size={150} decorative />
          </div>
          <div className="absolute top-[190px] left-[196px]">
            <Character who="husband" mood="worried" size={140} decorative />
          </div>
        </div>

        <div className="relative mt-1 text-center">
          <h1 id="welcome-title" className="flex items-center justify-center gap-2 font-display text-[40px] leading-tight font-extrabold">
            {tx.title}
            <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden>
              <path d="M12 21 C5 15 2 12 2 8 C2 5 4.5 3 7 3 C9 3 11 4.5 12 6 C13 4.5 15 3 17 3 C19.5 3 22 5 22 8 C22 12 19 15 12 21 Z" fill="#F472B6" />
            </svg>
          </h1>
          <p className="mt-2.5 text-[17px] leading-normal font-medium text-[#5B4B6E]">{tx.tagline}</p>
        </div>

        <div className="relative mt-auto flex flex-col gap-3 pt-6">
          <button
            type="button"
            onClick={() => start('wife')}
            className="min-h-14 rounded-[20px] bg-bou font-display text-[19px] font-bold text-white shadow-[0_8px_20px_rgb(219_39_119/0.3)]"
          >
            {tx.wife}
          </button>
          <button
            type="button"
            onClick={() => start('husband')}
            className="min-h-14 rounded-[20px] border-2 border-violet-300 bg-white font-display text-lg font-bold text-violet-800"
          >
            {tx.husband}
          </button>
          <p className="mt-1 text-center text-sm text-[#5B4B6E]">{tx.note}</p>
        </div>
      </div>
    </div>
  );
}

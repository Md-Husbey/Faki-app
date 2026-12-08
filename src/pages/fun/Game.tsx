import { useEffect, useRef, useState } from 'react';
import { Character, type Mood } from '../../components/Character';
import { ScreenHeader } from '../../components/Screen';
import { gameBest, saveGameBest } from '../../lib/fun';
import { num, t } from '../../i18n';

const SPOTS: [number, number][] = [[120, 60], [190, 70], [80, 110], [230, 110], [140, 130], [200, 160], [110, 180], [170, 210], [130, 250], [210, 240], [150, 90], [95, 230]];
const STAIN = ['#A16207', '#92400E', '#57534E', '#CA8A04', '#78350F', '#44403C'];
const TITLES: [number, string, string, string, string, Mood][] = [
  [4, 'Lazy washer', 'আলসে ধোপা', 'The stains are laughing at you. Try again!', 'দাগগুলো তোমাকে দেখে হাসছে। আবার চেষ্টা করো!', 'worried'],
  [8, 'So-so washer', 'মোটামুটি ধোপা', 'She will say "fine", but with doubt in her eyes.', 'বউ বলবে "চলে", কিন্তু চোখে সন্দেহ থাকবে।', 'begging'],
  [11, 'Proper washer', 'পাক্কা ধোপা', 'Great! You can sign up for a work deal.', 'দারুণ! কাজের চুক্তিতে নাম লেখাতে পারো।', 'dancing'],
  [12, 'Laundry superstar', 'লন্ড্রি সুপারস্টার', 'Every stain gone! She will make the tea today.', 'সব দাগ সাফ! বউ আজ নিজে চা বানিয়ে দেবে।', 'dancing'],
];

type Phase = 'idle' | 'run' | 'over';

/** Screen 12: tap the stains off the husband's shirt in 10 seconds. */
export default function Game() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [time, setTime] = useState(10);
  const [cleaned, setCleaned] = useState<number[]>([]);
  const [best, setBest] = useState(gameBest);
  const iv = useRef<number>(undefined);
  useEffect(() => () => window.clearInterval(iv.current), []);

  function finish(score: number) {
    window.clearInterval(iv.current);
    setPhase('over');
    saveGameBest(score);
    setBest(gameBest());
  }

  // Time running out ends the round.
  useEffect(() => {
    if (phase === 'run' && time <= 0) finish(cleaned.length);
  }, [time, phase]);

  function start() {
    if (phase === 'run') return;
    window.clearInterval(iv.current);
    setCleaned([]);
    setTime(10);
    setPhase('run');
    iv.current = window.setInterval(() => setTime((x) => x - 1), 1000);
  }

  function hit(i: number) {
    if (phase !== 'run' || cleaned.includes(i)) return;
    const next = [...cleaned, i];
    setCleaned(next);
    if (next.length === SPOTS.length) finish(next.length);
  }

  const score = cleaned.length;
  const res = TITLES.find((x) => score <= x[0])!;

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3">
      <ScreenHeader back="/fun" title={t('Stain buster!', 'দাগ তোলো!')} subtitle={t('Clear as many stains as you can in 10 seconds', '১০ সেকেন্ডে যত দাগ পারো তোলো')} />
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          [t('Time', 'সময়'), num(Math.max(0, time)), time <= 3 && phase === 'run' ? 'text-rose-600' : ''],
          [t('Stains cleared', 'দাগ তোলা'), `${num(score)}/${num(12)}`, ''],
          [t('Best score', 'সেরা স্কোর'), num(best), ''],
        ].map(([label, v, cls]) => (
          <div key={label} className="rounded-2xl bg-white p-2 shadow-[0_4px_14px_rgb(59_47_74/0.06)]">
            <p className="text-xs text-muted">{label}</p>
            <p className={`font-display text-2xl font-extrabold ${cls}`} aria-live={label === t('Time', 'সময়') ? 'off' : 'polite'}>
              {v}
            </p>
          </div>
        ))}
      </div>

      <div className="relative mx-auto h-[310px] w-[320px] rounded-3xl bg-sky-100">
        <svg viewBox="0 0 320 310" width="320" height="310" aria-hidden className="absolute inset-0">
          <path d="M100 30 L140 16 Q160 34 180 16 L220 30 L290 80 L260 120 L240 106 L240 296 L80 296 L80 106 L60 120 L30 80 Z" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="4" strokeLinejoin="round" />
          <path d="M160 34 V296" stroke="#DBEAFE" strokeWidth="3" />
          {[80, 140, 200, 260].map((y) => (
            <circle key={y} cx="168" cy={y} r="4" fill="#BFDBFE" />
          ))}
        </svg>
        {SPOTS.map(([x, y], i) => {
          const done = cleaned.includes(i);
          if (done)
            return (
              <span key={i} className="absolute grid size-11 animate-pop place-items-center text-lg text-sky-400" style={{ left: x + 5 - 22, top: y + 15 - 22 }} aria-hidden>
                ✦
              </span>
            );
          if (phase === 'idle') return null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => hit(i)}
              disabled={phase !== 'run'}
              aria-label={t('Stain', 'দাগ')}
              className="absolute grid size-11 place-items-center rounded-full"
              style={{ left: x + 5 - 22, top: y + 15 - 22 }}
            >
              <svg viewBox="0 0 30 30" width="30" height="30" aria-hidden>
                <path d="M15 3 Q22 4 24 10 Q29 14 25 20 Q24 27 16 26 Q9 29 6 22 Q1 17 5 11 Q7 4 15 3 Z" fill={STAIN[i % STAIN.length]} opacity="0.85" />
              </svg>
            </button>
          );
        })}
        {phase === 'idle' && (
          <p className="absolute inset-x-6 top-[120px] rounded-2xl bg-white/90 p-3 text-center text-[15px] font-semibold">
            {t('12 stains on the husband’s shirt!', 'স্বামীর শার্টে ১২টা দাগ!')}
            <br />
            <span className="text-[13px] font-normal text-muted">{t('Curry, tea, and a mysterious black one', 'তরকারি, চা, আর রহস্যময় কালো দাগ')}</span>
          </p>
        )}
      </div>

      <button type="button" onClick={start} disabled={phase === 'run'} className={`min-h-14 rounded-[20px] font-display text-xl font-bold text-white ${phase === 'run' ? 'bg-[#A8A2B3]' : 'bg-blue-700'}`}>
        {phase === 'run' ? t('Quick! Tap the stains', 'দ্রুত! দাগে চাপো') : phase === 'over' ? t('Play again', 'আবার খেলো') : t('Start the game', 'খেলা শুরু')}
      </button>
      {phase === 'over' && (
        <div className="flex animate-pop items-center gap-3 rounded-3xl bg-white p-3.5 shadow-[0_6px_18px_rgb(59_47_74/0.08)]" aria-live="polite">
          <Character who="husband" mood={res[5]} size={76} />
          <div>
            <p className="text-xs font-semibold text-blue-700">{t('Your title', 'তোমার উপাধি')}</p>
            <p className="font-display text-[21px] leading-tight font-extrabold">{t(res[1], res[2])}</p>
            <p className="text-[13px] text-[#5B4B6E]">{t(res[3], res[4])}</p>
          </div>
        </div>
      )}
      <p className="text-center text-xs text-muted">{t('Win and she says "wow!" — but the due does not go down.', 'খেলায় জিতলে বউ বলবে "বাহ!" — কিন্তু বকেয়া কমবে না।')}</p>
    </div>
  );
}

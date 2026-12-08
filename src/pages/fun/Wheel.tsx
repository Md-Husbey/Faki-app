import { useEffect, useRef, useState } from 'react';
import { useData } from '../../store/DataContext';
import { Character, type Mood } from '../../components/Character';
import { ScreenHeader } from '../../components/Screen';
import { formatBDT } from '../../lib/format';
import { recordWheelSpin, wheelSpinsLeft } from '../../lib/fun';
import { num, t } from '../../i18n';

const SEGS: { l: [string, string]; title: [string, string]; text: [string, string]; mood: Mood; fill: string }[] = [
  { l: ['Make tea', 'চা বানাবে'], title: ["Tonight's tea", 'আজ রাতের চা'], text: ['Less sugar, more love. If it goes cold, make it again.', 'চিনি কম, ভালোবাসা বেশি। ঠান্ডা হলে আবার বানাতে হবে।'], mood: 'worried', fill: '#FBCFE8' },
  { l: ['Foot rub', 'পা টিপবে'], title: ['10-minute foot rub', '১০ মিনিট পা টেপা'], text: ['Timer is on. Cheat and it is 5 minutes more.', 'টাইমার চালু। ফাঁকি দিলে আরও ৫ মিনিট।'], mood: 'begging', fill: '#DDD6FE' },
  { l: ['2 clothes', '২টা কাপড়'], title: ['Wash 2 clothes', '২টা কাপড় ধোবে'], text: ['This one is serious! Send a work deal — the due goes down only once it is checked.', 'এটা সিরিয়াস! চাইলে কাজের চুক্তি পাঠাও — নিশ্চিত হলে তবেই বকেয়া কমবে।'], mood: 'worried', fill: '#BFDBFE' },
  { l: ['Ice cream', 'আইসক্রিম'], title: ['Buy ice cream', 'আইসক্রিম খাওয়াবে'], text: ['Large size. A small one is not accepted.', 'বড় সাইজ। ছোটটা আনলে গ্রহণযোগ্য নয়।'], mood: 'begging', fill: '#FDE68A' },
  { l: ['Sing', 'গান গাইবে'], title: ['Sing a song', 'একটা গান শোনাবে'], text: ['Out of tune is fine, but look into her eyes.', 'সুর ভুল হলেও চলবে, কিন্তু চোখে চোখ রেখে।'], mood: 'dancing', fill: '#FBCFE8' },
  { l: ['Free today!', 'আজ মাফ!'], title: ['Forgiven for today', 'আজকের মতো মাফ'], text: ['Lucky! But the due is still there, remember.', 'ভাগ্য ভালো! কিন্তু বকেয়া এখনো আছে, মনে রেখো।'], mood: 'dancing', fill: '#BBF7D0' },
  { l: ['Shopping', 'বাজার'], title: ['Grocery run tomorrow', 'কাল বাজার করবে'], text: ['A list will be given. Forget the onions and it doubles.', 'লিস্ট দেওয়া হবে। পেঁয়াজ ভুলে গেলে শাস্তি দ্বিগুণ।'], mood: 'worried', fill: '#BFDBFE' },
  { l: ['Dishes', 'থালা ধোবে'], title: ["Tonight's dishes", 'আজ রাতের থালাবাসন'], text: ['If not clothes, dishes can be washed too!', 'কাপড় না হোক, থালা তো ধোয়াই যায়!'], mood: 'begging', fill: '#DDD6FE' },
];

const pt = (a: number) => `${(150 + 146 * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(150 + 146 * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;

/** Screen 8: spin for the husband's (harmless) punishment. Never touches the money. */
export default function Wheel() {
  const { bill, addMessage } = useData();
  const [deg, setDeg] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [left, setLeft] = useState(wheelSpinsLeft);
  const [sent, setSent] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function spin() {
    if (busy || left === 0) return;
    const i = Math.floor(Math.random() * SEGS.length);
    const base = deg - (deg % 360) + 360 * 5;
    setDeg(base + ((360 - i * 45) % 360) + (Math.random() * 24 - 12));
    setBusy(true);
    setResult(i);
    setSent(false);
    recordWheelSpin();
    setLeft(wheelSpinsLeft());
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(() => setBusy(false), reduce ? 50 : 3300);
  }

  const res = result == null ? null : SEGS[result];
  const off = busy || left === 0;

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3">
      <ScreenHeader
        back="/fun"
        title={t('Wheel of fortune', 'ভাগ্যের চাকা')}
        subtitle={t(`Due ${formatBDT(Math.max(0, bill.balance))} — what's in the husband's fate today?`, `বকেয়া ${formatBDT(Math.max(0, bill.balance))} — দেখি আজ স্বামীর কপালে কী আছে!`)}
      />
      <div className="relative mx-auto h-[330px] w-[320px]">
        <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden className="absolute top-0 left-[140px] z-10">
          <path d="M20 38 L6 10 Q20 0 34 10 Z" fill="#DB2777" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <div
          className="absolute top-[22px] left-2.5 size-[300px] rounded-full shadow-[0_12px_30px_rgb(219_39_119/0.25)]"
          style={{ transform: `rotate(${deg}deg)`, transition: 'transform 3.2s cubic-bezier(0.12, 0.8, 0.2, 1)' }}
        >
          <svg viewBox="0 0 300 300" width="300" height="300" role="img" aria-label={t('Wheel of fortune: 8 funny punishments', 'ভাগ্যের চাকা: ৮টি মজার শাস্তি')}>
            <circle cx="150" cy="150" r="148" fill="#FFFFFF" />
            {SEGS.map((s, i) => {
              const a0 = i * 45 - 112.5;
              return <path key={i} d={`M150 150 L${pt(a0)} A146 146 0 0 1 ${pt(a0 + 45)} Z`} fill={s.fill} />;
            })}
            <g fontSize="13" fontWeight="600" fill="#3B2F4A" textAnchor="middle">
              {SEGS.map((s, i) => (
                <text key={i} x="150" y="52" transform={`rotate(${i * 45} 150 150)`}>
                  {t(...s.l)}
                </text>
              ))}
            </g>
            <circle cx="150" cy="150" r="148" fill="none" stroke="#DB2777" strokeWidth="5" />
            <circle cx="150" cy="150" r="30" fill="#FFFFFF" stroke="#DB2777" strokeWidth="4" />
            <path d="M150 162 C142 154 136 150 136 144 C136 140 139 137 143 137 C146 137 148 139 150 141 C152 139 154 137 157 137 C161 137 164 140 164 144 C164 150 158 154 150 162 Z" fill="#F472B6" />
          </svg>
        </div>
      </div>
      <button
        type="button"
        onClick={spin}
        disabled={off}
        className={`min-h-14 rounded-[20px] font-display text-xl font-bold text-white shadow-[0_8px_20px_rgb(219_39_119/0.3)] ${off ? 'bg-[#A8A2B3]' : 'bg-bou'}`}
      >
        {busy ? t('Spinning…', 'ঘুরছে…') : left === 0 ? t("Today's spins are used up", 'আজকের কোটা শেষ') : t('Spin the wheel', 'চাকা ঘোরাও')}
      </button>
      <p className="text-center text-[12.5px] text-muted">
        {t(`${left} spins left today · just for fun, the accounts don't change`, `আজ আর ${num(left)} বার ঘোরানো যাবে · শুধু মজা, টাকার হিসাব বদলায় না`)}
      </p>
      {res && !busy && (
        <>
          <div className="flex animate-pop items-center gap-3 rounded-3xl bg-white p-3.5 shadow-[0_6px_18px_rgb(59_47_74/0.08)]" aria-live="polite">
            <Character who="husband" mood={res.mood} size={76} />
            <div className="flex-1">
              <p className="text-xs font-semibold text-bou-dark">{t("Today's verdict", 'আজকের রায়')}</p>
              <p className="font-display text-[21px] leading-tight font-extrabold">{t(...res.title)}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-[#5B4B6E]">{t(...res.text)}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={sent}
            onClick={async () => {
              if (await addMessage(t(`🎡 The wheel has spoken: ${res.title[0]}! ${res.text[0]}`, `🎡 চাকার রায়: ${res.title[1]}! ${res.text[1]}`), 'angry')) setSent(true);
            }}
            className="min-h-12 rounded-2xl border-2 border-pink-200 bg-white text-[15px] font-semibold text-bou-dark disabled:opacity-60"
          >
            {sent ? t('Sent ✓', 'পাঠানো হয়েছে ✓') : t('Send the verdict to the husband', 'রায়টা স্বামীকে পাঠাও')}
          </button>
        </>
      )}
    </div>
  );
}

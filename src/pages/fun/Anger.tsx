import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../store/DataContext';
import { Character, type Mood } from '../../components/Character';
import { ScreenHeader } from '../../components/Screen';
import { formatBDT } from '../../lib/format';
import { num, t } from '../../i18n';

interface Stage {
  max: number;
  mood: Mood;
  title: [string, string];
  line: [string, string];
  bg: string;
  accent: string;
  hm: Mood;
  hl: [string, string];
}

const STAGES: Stage[] = [
  { max: 0, mood: 'happy', title: ['Super happy', 'মহা খুশি'], line: ['Paid on time! Biryani tonight.', 'পেমেন্ট সময়মতো! আজ রাতে বিরিয়ানি রান্না হবে।'], bg: '#F0FDF4', accent: '#15803D', hm: 'dancing', hl: ['Sitting on the sofa like a king.', 'রাজার মতো সোফায় বসে আছে।'] },
  { max: 2, mood: 'worried', title: ['Hmm…', 'হুম…'], line: ["When is the money coming? Just asking, I'm not angry… yet.", 'টাকাটা কবে আসবে? এমনি জিজ্ঞেস করলাম, রাগ করিনি… এখনো।'], bg: '#FFFBEB', accent: '#B45309', hm: 'worried', hl: ['Senses a suspicious silence.', 'একটু সন্দেহজনক নীরবতা টের পাচ্ছে।'] },
  { max: 4, mood: 'angry', title: ['Anger begins', 'রাগ শুরু'], line: ["Make your own tea. I'm busy washing clothes!", 'চা নিজে বানিয়ে খাও। আমি ব্যস্ত, কাপড় ধুচ্ছি!'], bg: '#FFF7ED', accent: '#C2410C', hm: 'worried', hl: ['Made his own tea and used salt instead of sugar.', 'নিজে চা বানাতে গিয়ে চিনির বদলে লবণ দিয়েছে।'] },
  { max: 6, mood: 'angry', title: ['Silent mode', 'সাইলেন্ট মোড'], line: ['Every answer is just "hmm". Total silence at the dinner table.', 'সব প্রশ্নের উত্তর শুধু "হুঁ"। খাবার টেবিলে পিনপতন নীরবতা।'], bg: '#FEF2F2', accent: '#B91C1C', hm: 'begging', hl: ['Watching "10 ways to calm your wife" on YouTube.', 'ইউটিউবে "বউয়ের রাগ ভাঙানোর ১০ উপায়" দেখছে।'] },
  { max: 8, mood: 'crying', title: ['Emotional drama', 'ইমোশনাল ড্রামা'], line: ['"You don\'t love me any more! You think I\'m a washing machine!"', '"তুমি আমাকে আর ভালোবাসো না! শুধু কাপড় ধোয়ার মেশিন ভাবো!"'], bg: '#FDF2F8', accent: '#BE185D', hm: 'begging', hl: ['Running to buy flowers with folded hands.', 'হাতজোড় করে ফুল কিনতে দৌড়াচ্ছে।'] },
  { max: 10, mood: 'crying', title: ["Going to my mother's!", 'বাপের বাড়ি যাচ্ছি!'], line: ['Bag packed. Rickshaw called. Not coming back until the money comes!', 'ব্যাগ গোছানো শেষ। রিকশা ডাকা হয়েছে। টাকা না দিলে ফিরছি না!'], bg: '#FCE7F3', accent: '#9D174D', hm: 'begging', hl: ['Standing in front of the rickshaw, opening the bKash app.', 'রিকশার সামনে দাঁড়িয়ে বিকাশ অ্যাপ খুলছে।'] },
];

const COLORS = ['#22C55E', '#84CC16', '#A3E635', '#FACC15', '#FBBF24', '#F97316', '#FB923C', '#EF4444', '#E11D48', '#BE123C', '#9F1239'];

/** Screen 11: starts at the real days-late, drag to see what happens next. */
export default function Anger() {
  const { bill, overdue, data } = useData();
  const lateNow = bill.balance > 0 ? Math.min(10, Math.max(0, overdue.days - data.settings.dueDays)) : 0;
  const [day, setDay] = useState(lateNow);
  const st = STAGES.find((s) => day <= s.max)!;

  return (
    <div className="-mx-4 -mt-6 px-4 pt-6 pb-2 transition-colors duration-500 sm:mx-0 sm:rounded-3xl" style={{ background: st.bg }}>
      <div className="mx-auto flex max-w-xl flex-col gap-3">
        <ScreenHeader back="/fun" title={t("Wife's anger meter", 'বউয়ের রাগ মিটার')} subtitle={t('The later the payment, the bigger the anger', 'পেমেন্ট যত দেরি, রাগ তত বেশি')} />
        <div className="flex items-center gap-3 rounded-[28px] bg-white p-4 shadow-[0_8px_22px_rgb(59_47_74/0.08)]">
          <div className="relative">
            <Character who="wife" mood={st.mood} size={140} />
            {day >= 3 && day <= 6 && (
              <>
                <span className="absolute top-0 left-10 size-3.5 animate-ping rounded-full bg-gray-200" aria-hidden />
                <span className="absolute top-1 left-24 size-3 animate-ping rounded-full bg-gray-200 [animation-delay:400ms]" aria-hidden />
              </>
            )}
            {day >= 9 && (
              <svg viewBox="0 0 40 36" width="44" height="40" className="absolute right-0 bottom-0" aria-hidden>
                <rect x="4" y="10" width="32" height="24" rx="4" fill="#B45309" />
                <path d="M14 10 V5 H26 V10" fill="none" stroke="#78350F" strokeWidth="3" />
                <path d="M4 20 H36" stroke="#78350F" strokeWidth="2" />
              </svg>
            )}
          </div>
          <div className="flex-1" aria-live="polite">
            <p className="text-xs font-semibold" style={{ color: st.accent }}>
              {t('Late:', 'দেরি:')} {day === 0 ? t('none', 'নেই') : t(`${day} days`, `${num(day)} দিন`)}
            </p>
            <p className="font-display text-2xl leading-tight font-extrabold" style={{ color: st.accent }}>
              {t(...st.title)}
            </p>
            <p className="mt-1 text-sm leading-normal">{t(...st.line)}</p>
          </div>
        </div>

        <div className="card p-4">
          <div className="grid grid-cols-11 gap-1" aria-hidden>
            {COLORS.map((c, i) => (
              <div key={c} className="h-5 rounded-md transition-colors" style={{ background: i <= day ? c : '#F1F5F9' }} />
            ))}
          </div>
          <label className="mt-3 flex flex-col gap-1.5 text-sm font-semibold">
            {t('How many days late? Drag to see', 'কত দিন দেরি? টেনে দেখো')}
            <input type="range" min={0} max={10} step={1} value={day} onChange={(e) => setDay(Number(e.target.value))} className="w-full accent-bou" />
          </label>
          <div className="mt-1 flex justify-between text-xs text-muted">
            <span>{t('Today', 'আজ')}</span>
            <span>{t('5 days', '৫ দিন')}</span>
            <span>{t('10 days', '১০ দিন')}</span>
          </div>
          {day !== lateNow && (
            <button type="button" onClick={() => setDay(lateNow)} className="mt-2 text-[13px] font-semibold text-violet-700">
              {t(`Back to real life: ${lateNow} days late`, `আসল অবস্থায় ফিরুন: ${num(lateNow)} দিন দেরি`)}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 rounded-3xl bg-white p-3.5">
          <Character who="husband" mood={st.hm} size={64} />
          <p className="flex-1 text-sm leading-normal">
            <strong>{t("Husband's state:", 'স্বামীর অবস্থা:')}</strong> {t(...st.hl)}
          </p>
        </div>
        {bill.balance > 0 && (
          <Link to="/payments" className="grid min-h-[52px] place-items-center rounded-[18px] bg-bou font-display text-lg font-bold text-white">
            {t(`Pay ${formatBDT(bill.balance)} now and calm her down`, `এখনই ${formatBDT(bill.balance)} দিয়ে রাগ কমাও`)}
          </Link>
        )}
        <p className="text-center text-xs text-muted">{t('The anger meter is just for fun — no fine is ever added.', 'রাগ মিটার শুধু মজা — কোনো জরিমানা যোগ হয় না।')}</p>
      </div>
    </div>
  );
}

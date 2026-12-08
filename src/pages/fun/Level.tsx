import { useState } from 'react';
import { useData } from '../../store/DataContext';
import { Character } from '../../components/Character';
import { ScreenHeader, Pill } from '../../components/Screen';
import { LEVELS, XP_RULES, husbandXP, levelFor, stickers } from '../../lib/fun';
import { num, t } from '../../i18n';

/** Screen 14: husband level from real behaviour, plus a sticker book. */
export default function Level() {
  const { data, bill, overdue } = useData();
  const xp = husbandXP(data, overdue);
  const { level, next } = levelFor(xp);
  const list = stickers(data, bill, overdue, xp);
  const [sel, setSel] = useState(0);
  const got = list.filter((s) => s.on).length;
  const pct = next ? Math.round(((xp - level.xp) / (next.xp - level.xp)) * 100) : 100;
  const cur = list[sel];

  const rules: [string, string, number][] = [
    ['Each confirmed payment', 'প্রতি নিশ্চিত পেমেন্ট', XP_RULES.payment],
    ['Each piece washed in a deal', 'চুক্তিতে প্রতি কাপড় ধোয়া', XP_RULES.washedPiece],
    ['Sweet message', 'মিষ্টি মেসেজ', XP_RULES.sweetMessage],
    ['Each excuse', 'প্রতি অজুহাত', XP_RULES.excuse],
    ['Each day late', 'প্রতি দিন দেরি', XP_RULES.lateDay],
  ];

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3.5">
      <ScreenHeader back="/fun" title={t('Husband level', 'স্বামীর লেভেল')} />

      <section className="flex items-center gap-3 rounded-[28px] bg-violet-100 p-4">
        <Character who="husband" mood={level.n >= 3 ? 'dancing' : 'begging'} size={92} />
        <div className="flex-1">
          <p className="text-[13px] font-semibold text-violet-800">{t(`Level ${level.n}`, `লেভেল ${num(level.n)}`)}</p>
          <p className="font-display text-2xl leading-tight font-extrabold">{t(level.en, level.bn)}</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('Progress to next level', 'পরের লেভেলের পথে')}>
            <div className="h-full rounded-full bg-violet-600" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-xs text-violet-900">
            {next
              ? t(`${xp} / ${next.xp} XP · ${next.xp - xp} XP to go`, `${num(xp)} / ${num(next.xp)} XP · আর ${num(next.xp - xp)} XP লাগবে`)
              : t(`${xp} XP · top level!`, `${num(xp)} XP · সর্বোচ্চ লেভেল!`)}
          </p>
        </div>
      </section>

      <section className="card p-4">
        <h2 className="mb-2 font-display text-lg font-bold">{t('The husband improvement ladder', 'স্বামী উন্নতির সিঁড়ি')}</h2>
        <ol className="flex flex-col gap-1">
          {LEVELS.map((lv) => (
            <li key={lv.n} className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 ${lv.n === level.n ? 'bg-violet-50 font-bold' : ''}`}>
              <span className={`grid size-7 place-items-center rounded-full text-xs font-bold ${lv.n <= level.n ? 'bg-violet-600 text-white' : 'bg-violet-100 text-violet-800'}`}>{num(lv.n)}</span>
              <span className="flex-1 text-sm">{t(lv.en, lv.bn)}</span>
              <span className="text-xs text-muted">{num(lv.xp)} XP</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card p-4">
        <h2 className="mb-2 font-display text-lg font-bold">{t('How XP goes up and down', 'XP কীভাবে বাড়ে-কমে')}</h2>
        <div className="flex flex-wrap gap-1.5">
          {rules.map(([en, bn, v]) => (
            <span key={en} className={`rounded-full px-2.5 py-1.5 text-[13px] ${v > 0 ? 'bg-green-50 text-green-900' : 'bg-rose-50 text-rose-900'}`}>
              {t(en, bn)} <strong>{v > 0 ? `+${num(v)}` : `−${num(-v)}`}</strong>
            </span>
          ))}
        </div>
      </section>

      <section className="card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{t('Sticker collection', 'স্টিকার কালেকশন')}</h2>
          <Pill className="bg-violet-100 text-violet-800">{t(`${got} / ${list.length} collected`, `${num(got)} / ${num(list.length)} পাওয়া গেছে`)}</Pill>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {list.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sel === i}
              aria-label={t(s.en, s.bn)}
              onClick={() => setSel(i)}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 ${sel === i ? 'border-violet-600 bg-violet-50' : 'border-violet-50 bg-white'}`}
            >
              <span className={`grid size-12 place-items-center rounded-full ${s.on ? s.bg : 'bg-slate-100'}`}>
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke={s.on ? s.fg : '#94A3B8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={s.icon} />
                </svg>
              </span>
              <span className="text-center text-[11.5px] leading-tight font-semibold">{s.on ? t(s.en, s.bn) : '???'}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 rounded-2xl bg-violet-50 p-3" aria-live="polite">
          <p className="font-bold">
            {cur.on ? '' : t('Locked: ', 'তালাবদ্ধ: ')}
            {t(cur.en, cur.bn)}
          </p>
          <p className="text-[13px] text-[#5B4B6E]">{t(cur.textEn, cur.textBn)}</p>
        </div>
      </section>
    </div>
  );
}

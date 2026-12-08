import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../store/DataContext';
import { ScreenHeader } from '../components/Screen';
import { Character } from '../components/Character';
import { DIRTINESS_LABEL, METHOD_LABEL, STATUS_DEFAULT_PROGRESS } from '../lib/constants';
import { num, t } from '../i18n';
import type { ClothItem, ItemStatus } from '../types';

const WAITING: ItemStatus[] = ['added', 'waiting'];
const WASHING: ItemStatus[] = ['washing', 'washed', 'drying', 'ironing'];

/** Screen 4: three lanes. A card only moves after the save succeeded. */
export default function WashBoard() {
  const { data, role, updateActivity } = useData();
  const [saving, setSaving] = useState<string | null>(null);
  const live = data.items.filter((i) => !i.cancelled);
  const waiting = live.filter((i) => WAITING.includes(i.status));
  const washing = live.filter((i) => WASHING.includes(i.status));
  const done = live
    .filter((i) => i.status === 'ready' || i.status === 'delivered')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const isWife = role === 'wife';

  async function advance(item: ClothItem, to: ItemStatus) {
    if (saving) return;
    setSaving(item.id);
    await updateActivity(item.id, { status: to, progress: STATUS_DEFAULT_PROGRESS[to], method: item.method });
    setSaving(null);
  }

  const tags = (i: ClothItem) => `${DIRTINESS_LABEL[i.dirtiness]} · ${METHOD_LABEL[i.method]}`;

  function Row({ item, to, label, color, bg }: { item: ClothItem; to: ItemStatus; label: string; color: string; bg: string }) {
    const busy = saving === item.id;
    return (
      <li className={`flex animate-fade-up items-center gap-2.5 rounded-2xl px-2.5 py-2 ${bg}`}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">
            {item.name}
            {item.quantity > 1 && ` ×${num(item.quantity)}`}
          </p>
          <p className="truncate text-xs text-muted">{tags(item)}</p>
        </div>
        {isWife && (
          <button
            type="button"
            disabled={!!saving}
            onClick={() => advance(item, to)}
            className={`min-h-10 shrink-0 rounded-xl px-3 text-[13px] font-semibold text-white ${busy ? 'bg-violet-400' : color}`}
          >
            {busy ? t('Saving…', 'সংরক্ষণ হচ্ছে…') : label}
          </button>
        )}
      </li>
    );
  }

  return (
    <div className="mx-auto max-w-xl lg:max-w-5xl">
      <ScreenHeader
        title={t('Washing progress', 'ধোয়ার অগ্রগতি')}
        subtitle={isWife ? t('Cards move only after the save works.', 'সংরক্ষণ সফল হলেই কার্ড সরে।') : t('Watch your clothes get clean.', 'দেখুন কাপড় কতদূর পরিষ্কার হলো।')}
        right={
          <Link to="/activities" className="text-[13px] font-semibold text-violet-700">
            {t('All steps', 'সব ধাপ')}
          </Link>
        }
      />
      <div className="grid gap-3.5 lg:grid-cols-3">
        <section className="card p-3.5">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 64 56" width="64" height="56" aria-hidden>
              <path d="M14 18 Q20 8 26 16 Q30 6 38 14 Q44 8 50 18 Z" fill="#D6C7A1" />
              <path d="M30 6 Q28 2 31 0 M40 8 Q38 4 41 2" fill="none" stroke="#A3A3A3" strokeWidth="2" strokeLinecap="round" />
              <path d="M6 18 H58 L52 52 H12 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
              <path d="M14 28 H50 M16 38 H48" stroke="#B45309" strokeWidth="1.5" />
            </svg>
            <div>
              <h2 className="font-display text-[19px] font-bold">{t('Waiting', 'অপেক্ষমাণ')}</h2>
              <p className="text-[13px] text-muted">{t(`Dirty clothes · ${waiting.length}`, `ময়লা কাপড় · ${num(waiting.length)}টি`)}</p>
            </div>
          </div>
          <ul className="mt-2.5 flex flex-col gap-2">
            {waiting.map((i) => (
              <Row key={i.id} item={i} to="washing" label={t('Start washing', 'ধোয়া শুরু')} color="bg-blue-600" bg="bg-amber-50" />
            ))}
            {waiting.length === 0 && <p className="p-1.5 text-center text-[13px] text-muted">{t('No dirty clothes. Nice!', 'কোনো ময়লা কাপড় নেই। দারুণ!')}</p>}
          </ul>
        </section>

        <section className="rounded-3xl bg-blue-50 p-3.5">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden>
              <rect x="6" y="4" width="52" height="56" rx="12" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="3" />
              <circle cx="18" cy="13" r="3" fill="#F9A8D4" />
              <circle cx="32" cy="38" r="17" fill="#BFDBFE" stroke="#93C5FD" strokeWidth="3" />
              <g style={{ transformOrigin: '32px 38px', animation: washing.length ? 'spin-slow 1.6s linear infinite' : undefined }}>
                <path d="M24 32 L30 30 L32 36 L26 38 Z" fill="#F472B6" />
                <circle cx="38" cy="42" r="4" fill="#A78BFA" />
                <circle cx="36" cy="30" r="2" fill="#FFFFFF" />
              </g>
            </svg>
            <div>
              <h2 className="font-display text-[19px] font-bold">{t('Washing', 'ধোয়া হচ্ছে')}</h2>
              <p className="text-[13px] text-blue-800">{t(`Machine spinning · ${washing.length}`, `মেশিন ঘুরছে · ${num(washing.length)}টি`)}</p>
            </div>
          </div>
          <ul className="mt-2.5 flex flex-col gap-2">
            {washing.map((i) => (
              <Row key={i.id} item={i} to="ready" label={t('Done', 'সম্পন্ন')} color="bg-green-700" bg="bg-white" />
            ))}
            {washing.length === 0 && <p className="p-1.5 text-center text-[13px] text-blue-800">{t('Machine is empty. Add clothes from above.', 'মেশিন খালি। উপরে থেকে কাপড় দিন।')}</p>}
          </ul>
        </section>

        <section className="rounded-3xl bg-green-50 p-3.5">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 120 56" width="120" height="56" aria-hidden>
              <path d="M2 10 Q60 22 118 10" fill="none" stroke="#6B5B7B" strokeWidth="2" />
              <g style={{ transformOrigin: '30px 14px', animation: 'sway 2.4s ease-in-out infinite' }}>
                <path d="M20 14 L26 12 Q30 16 34 12 L40 14 L44 22 L39 24 L38 22 L38 46 L22 46 L22 22 L21 24 L16 22 Z" fill="#BFDBFE" stroke="#3B2F4A" strokeWidth="1.2" />
              </g>
              <g style={{ transformOrigin: '74px 16px', animation: 'sway 2.8s ease-in-out infinite' }}>
                <path d="M66 16 L82 16 L84 50 L77 50 L74 28 L71 50 L64 50 Z" fill="#C4B5FD" stroke="#3B2F4A" strokeWidth="1.2" />
              </g>
              <g style={{ transformOrigin: '104px 14px', animation: 'sway 2.2s ease-in-out infinite' }}>
                <rect x="94" y="13" width="20" height="26" rx="2" fill="#FBCFE8" stroke="#3B2F4A" strokeWidth="1.2" />
              </g>
            </svg>
            <div className="flex-1">
              <h2 className="font-display text-[19px] font-bold">{t('Done', 'সম্পন্ন')}</h2>
              <p className="text-[13px] text-green-800">{t(`Sparkling · ${done.length}`, `ঝকঝকে · ${num(done.length)}টি`)}</p>
            </div>
            <Character who="wife" mood="happy" size={58} decorative />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {done.slice(0, 24).map((i) => (
              <span key={i.id} className="animate-fade-up rounded-full bg-white px-2.5 py-1.5 text-[13px] font-semibold text-green-800">
                {i.name}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

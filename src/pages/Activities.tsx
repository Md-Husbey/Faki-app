import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, History, Search, WashingMachine } from 'lucide-react';
import { useData } from '../store/DataContext';
import type { ClothItem, ItemStatus } from '../types';
import { METHOD_LABEL, STATUS_DEFAULT_PROGRESS, STATUS_LABEL, STATUS_ORDER, categoryLabel, nextStatus, progressLabel } from '../lib/constants';
import { formatDateTime } from '../lib/format';
import { Button, EmptyState, PageHeader, ProgressBar } from '../components/ui';
import { ActivityForm } from '../components/ActivityForm';
import { ItemThumb, StatusBadge } from '../components/ItemBits';
import { num, t } from '../i18n';

function Stepper({ status }: { status: ItemStatus }) {
  const cur = STATUS_ORDER.indexOf(status);
  return (
    <ol className="flex items-center gap-1" aria-label={t(`Step ${cur + 1} of ${STATUS_ORDER.length}: ${STATUS_LABEL[status]}`, `${num(STATUS_ORDER.length)} ধাপের ${num(cur + 1)} নম্বর: ${STATUS_LABEL[status]}`)}>
      {STATUS_ORDER.map((s, i) => (
        <li key={s} className="flex flex-1 items-center" title={STATUS_LABEL[s]}>
          <span
            className={`h-2 w-full rounded-full ${
              i < cur ? 'bg-violet-300' : i === cur ? 'bg-gradient-to-r from-violet-400 to-pink-400' : 'bg-slate-100'
            }`}
          />
        </li>
      ))}
    </ol>
  );
}

export default function Activities() {
  const { data, role, updateActivity } = useData();
  const [filter, setFilter] = useState<'active' | 'all' | ItemStatus>('active');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<ClothItem | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const isWife = role === 'wife';

  const items = data.items.filter((i) => !i.cancelled);
  const counts = STATUS_ORDER.map((s) => ({ s, n: items.filter((i) => i.status === s).length }));

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => (filter === 'active' ? i.status !== 'delivered' : filter === 'all' ? true : i.status === filter))
      .filter((i) => !q || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q) || categoryLabel(i.category).includes(q))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [items, filter, query]);

  function toggle(id: string) {
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  return (
    <>
      <PageHeader
        title={t('Washing steps', 'ধোয়ার খবর')}
        emoji="🫧"
        subtitle={
          isWife
            ? t('Tap the next step button to move each item forward.', 'পরের ধাপের বোতামে ট্যাপ করে কাপড় এগিয়ে নিন।')
            : t('Follow the washing progress of every item.', 'প্রতিটা কাপড় কোথায় আছে দেখুন।')
        }
      />

      {/* Pipeline overview: click a step to filter */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {[{ s: 'active' as const, label: t('In process', 'চলছে'), n: items.filter((i) => i.status !== 'delivered').length }, ...counts.map((c) => ({ s: c.s, label: STATUS_LABEL[c.s], n: c.n })), { s: 'all' as const, label: t('All', 'সব'), n: items.length }].map(
          (c) => (
            <button
              key={c.s}
              type="button"
              onClick={() => setFilter(c.s)}
              aria-pressed={filter === c.s}
              className={`shrink-0 rounded-2xl px-3.5 py-2 text-left ring-1 transition ${
                filter === c.s ? 'bg-violet-500 text-white ring-violet-500' : 'bg-white text-slate-600 ring-violet-100 hover:bg-violet-50'
              }`}
            >
              <div className="font-display text-lg leading-none font-bold tabular-nums">{num(c.n)}</div>
              <div className="mt-0.5 text-[11px] font-bold whitespace-nowrap">{c.label}</div>
            </button>
          ),
        )}
      </div>

      <label className="relative mb-5 block">
        <span className="sr-only">{t('Search items', 'কাপড় খুঁজুন')}</span>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-10" placeholder={t('Search items…', 'কাপড় খুঁজুন…')} value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>

      {items.length === 0 ? (
        <EmptyState emoji="🫧" title={t('No laundry activity yet', 'এখনো কোনো ধোয়ার কাজ নেই')} text={t('Clothes you add will appear here so you can track every washing step.', 'যোগ করা কাপড় এখানে দেখাবে, প্রতিটা ধাপ দেখতে পারবেন।')} />
      ) : list.length === 0 ? (
        <EmptyState emoji="✨" title={t('Nothing here', 'এখানে কিছু নেই')} text={t('No items in this step right now.', 'এই ধাপে এখন কোনো কাপড় নেই।')} />
      ) : (
        <div className="space-y-3">
          {list.map((item) => {
            const next = nextStatus(item.status);
            const expanded = open.has(item.id);
            return (
              <article key={item.id} className="card !p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <ItemThumb item={item} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-semibold">{item.name}</h3>
                      <StatusBadge item={item} />
                    </div>
                    <div className="text-xs text-slate-500">
                      {t(`${item.quantity} pcs`, `${num(item.quantity)} পিস`)} · {METHOD_LABEL[item.method]} · {progressLabel(item.progress)} ({num(item.progress)}%)
                    </div>
                  </div>
                  {isWife && (
                    <div className="flex w-full gap-2 sm:w-auto">
                      {next && (
                        <Button
                          size="sm"
                          variant="success"
                          className="min-h-10 flex-1 sm:flex-none"
                          onClick={() =>
                            updateActivity(item.id, {
                              status: next,
                              progress: Math.max(item.progress, STATUS_DEFAULT_PROGRESS[next]),
                              method: item.method,
                            })
                          }
                        >
                          <ChevronRight className="size-3.5" /> {STATUS_LABEL[next]}
                        </Button>
                      )}
                      <Button size="sm" variant="secondary" className="min-h-10 flex-1 sm:flex-none" onClick={() => setEditing(item)}>
                        <WashingMachine className="size-3.5" /> {t('More', 'আরও')}
                      </Button>
                    </div>
                  )}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 text-[11px] font-bold text-slate-500">{t('Washing steps', 'ধোয়ার ধাপ')}</div>
                    <Stepper status={item.status} />
                  </div>
                  <div>
                    <div className="mb-1 text-[11px] font-bold text-slate-500">{t('Cleanliness', 'পরিষ্কার')}</div>
                    <ProgressBar value={item.progress} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-expanded={expanded}
                  className="mt-3 flex items-center gap-1 text-xs font-bold text-violet-600 hover:underline"
                >
                  <History className="size-3.5" /> {t('History', 'ইতিহাস')} ({num(item.history.length)})
                  <ChevronDown className={`size-3.5 transition ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && (
                  <ol className="mt-3 space-y-2 border-l-2 border-violet-100 pl-4">
                    {[...item.history].reverse().map((h) => (
                      <li key={h.id} className="relative text-xs">
                        <span className="absolute top-1 -left-[21px] size-2.5 rounded-full bg-violet-300 ring-2 ring-white" />
                        <span className="font-bold text-slate-700">{STATUS_LABEL[h.status]}</span>
                        <span className="text-slate-500"> · {num(h.progress)}% · {METHOD_LABEL[h.method]}</span>
                        <div className="text-slate-400">{formatDateTime(h.at)}</div>
                        {h.note && <div className="mt-0.5 text-slate-600">“{h.note}”</div>}
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ActivityForm item={editing} onClose={() => setEditing(null)} />
    </>
  );
}

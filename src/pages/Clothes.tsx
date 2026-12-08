import { useMemo, useState } from 'react';
import { Ban, CalendarDays, Pencil, Plus, RotateCcw, Search, Star, Trash2, WashingMachine } from 'lucide-react';
import { useData } from '../store/DataContext';
import { CATEGORIES, type ClothItem, type ItemStatus } from '../types';
import { CATEGORY_LABEL, DIRTINESS_LABEL, DIRTINESS_STYLE, METHOD_LABEL, STATUS_LABEL, STATUS_ORDER, categoryLabel, progressLabel } from '../lib/constants';
import { formatBDT, formatDate } from '../lib/format';
import { isBillable, lineTotal } from '../lib/billing';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, PageHeader, ProgressBar } from '../components/ui';
import { ItemForm } from '../components/ItemForm';
import { ActivityForm } from '../components/ActivityForm';
import { ReviewForm } from '../components/ReviewForm';
import { ItemThumb, StatusBadge } from '../components/ItemBits';
import { num, t } from '../i18n';

export default function Clothes() {
  const { data, role, deleteItem, setCancelled } = useData();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState<'all' | ItemStatus | 'cancelled'>('all');
  const [editing, setEditing] = useState<ClothItem | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [activity, setActivity] = useState<ClothItem | null>(null);
  const [reviewing, setReviewing] = useState<ClothItem | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'delete' | 'cancel'; item: ClothItem } | null>(null);
  const isWife = role === 'wife';
  const reviewed = new Set(data.reviews.map((r) => r.itemId));

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.items.filter((i) => {
      if (q && !`${i.name} ${i.category} ${categoryLabel(i.category)} ${i.instructions}`.toLowerCase().includes(q)) return false;
      if (category !== 'all' && i.category !== category) return false;
      if (status === 'cancelled') return i.cancelled;
      if (status !== 'all') return !i.cancelled && i.status === status;
      return true;
    });
  }, [data.items, query, category, status]);

  function openNew() {
    setEditing(undefined);
    setFormOpen(true);
  }

  return (
    <>
      <PageHeader
        title={t('Clothes', 'কাপড়')}
        emoji="👕"
        subtitle={
          isWife
            ? t('Add clothes in 2 taps. The price fills in by itself.', '২ ট্যাপে কাপড় যোগ করুন। দাম নিজে থেকেই বসে যায়।')
            : t('All the clothes sent for washing. Only the wife can edit them.', 'ধোয়ার জন্য দেওয়া সব কাপড়। শুধু বউ বদলাতে পারবে।')
        }
        actions={
          isWife && (
            <Button onClick={openNew} className="min-h-11">
              <Plus className="size-4" /> {t('Add clothes', 'কাপড় যোগ করুন')}
            </Button>
          )
        }
      />

      <div className="card mb-5 grid gap-3 !p-4 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <span className="sr-only">{t('Search clothes', 'কাপড় খুঁজুন')}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder={t('Search by name, category, instructions…', 'নাম, ধরন বা নির্দেশনা দিয়ে খুঁজুন…')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>
          <span className="sr-only">{t('Category', 'ধরন')}</span>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">{t('All categories', 'সব ধরন')}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">{t('Status', 'অবস্থা')}</span>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="all">{t('All statuses', 'সব অবস্থা')}</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
            <option value="cancelled">{t('Cancelled', 'বাতিল')}</option>
          </select>
        </label>
      </div>

      {data.items.length === 0 ? (
        <EmptyState
          title={t('No clothes yet', 'এখনো কোনো কাপড় নেই')}
          text={
            isWife
              ? t('Add the first clothing item to start tracking laundry and earnings.', 'প্রথম কাপড়টা যোগ করে লন্ড্রি আর আয়ের হিসাব শুরু করুন।')
              : t('Nothing has been added for washing yet.', 'ধোয়ার জন্য এখনো কিছু যোগ হয়নি।')
          }
          action={isWife && <Button onClick={openNew}><Plus className="size-4" /> {t('Add clothes', 'কাপড় যোগ করুন')}</Button>}
        />
      ) : list.length === 0 ? (
        <EmptyState emoji="🔍" title={t('No matching clothes', 'মিলে এমন কাপড় নেই')} text={t('Try a different search or filter.', 'অন্যভাবে খুঁজে দেখুন।')} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((item, idx) => {
            const billable = isBillable(item, data.settings.billingRule);
            return (
              <article
                key={item.id}
                className={`card flex animate-fade-up flex-col gap-3 !p-4 ${item.cancelled ? 'opacity-60' : ''}`}
                style={{ animationDelay: `${Math.min(idx, 10) * 30}ms` }}
              >
                <div className="flex gap-3">
                  <ItemThumb item={item} />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold text-slate-800">{item.name}</h3>
                    <div className="text-xs text-slate-500">
                      {categoryLabel(item.category)} · {METHOD_LABEL[item.method]}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <StatusBadge item={item} />
                      <Badge className={DIRTINESS_STYLE[item.dirtiness]}>{DIRTINESS_LABEL[item.dirtiness]}</Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 rounded-2xl bg-violet-50/60 p-2.5 text-center">
                  <div>
                    <div className="text-[11px] font-bold text-slate-500">{t('Qty', 'সংখ্যা')}</div>
                    <div className="font-bold tabular-nums">{num(item.quantity)}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-500">{t('Price', 'দাম')}</div>
                    <div className="font-bold tabular-nums">{formatBDT(item.price)}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-500">{t('Total', 'মোট')}</div>
                    <div className={`font-bold tabular-nums ${billable ? 'text-violet-700' : 'text-slate-400 line-through'}`}>
                      {formatBDT(lineTotal(item))}
                    </div>
                  </div>
                </div>
                {!billable && !item.cancelled && (
                  <p className="-mt-1 text-[11px] text-slate-400">{t('Not billed yet (see billing rule in Settings).', 'এখনো বিল হয়নি (সেটিংসে বিলের নিয়ম দেখুন)।')}</p>
                )}

                <div>
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500">
                    <span>{progressLabel(item.progress)}</span>
                    <span className="tabular-nums">{num(item.progress)}%</span>
                  </div>
                  <ProgressBar value={item.progress} />
                </div>

                {item.instructions && (
                  <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">📝 {item.instructions}</p>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-violet-50 pt-3">
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <CalendarDays className="size-3.5" /> {formatDate(item.createdAt)}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {isWife ? (
                      <>
                        {!item.cancelled && (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => { setEditing(item); setFormOpen(true); }}>
                              <Pencil className="size-3.5" /> {t('Edit', 'বদলান')}
                            </Button>
                            <IconButton label={t('Update laundry status', 'ধোয়ার অবস্থা আপডেট')} onClick={() => setActivity(item)}>
                              <WashingMachine className="size-4" />
                            </IconButton>
                            <IconButton label={t('Cancel item (stop billing)', 'বাতিল করুন (বিল বন্ধ)')} onClick={() => setConfirm({ kind: 'cancel', item })}>
                              <Ban className="size-4" />
                            </IconButton>
                          </>
                        )}
                        {item.cancelled && (
                          <Button size="sm" variant="secondary" onClick={() => setCancelled(item.id, false)}>
                            <RotateCcw className="size-3.5" /> {t('Restore', 'ফিরিয়ে আনুন')}
                          </Button>
                        )}
                        <IconButton label={t('Delete item', 'মুছে ফেলুন')} tone="danger" onClick={() => setConfirm({ kind: 'delete', item })}>
                          <Trash2 className="size-4" />
                        </IconButton>
                      </>
                    ) : (
                      item.status === 'delivered' &&
                      !item.cancelled &&
                      (reviewed.has(item.id) ? (
                        <Badge className="bg-amber-50 text-amber-700">
                          <Star className="size-3 fill-amber-400 text-amber-400" /> {t('Reviewed', 'রিভিউ দেওয়া হয়েছে')}
                        </Badge>
                      ) : (
                        <Button size="sm" onClick={() => setReviewing(item)}>
                          <Star className="size-3.5" /> {t('Rate', 'রেটিং দিন')}
                        </Button>
                      ))
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ItemForm open={formOpen} item={editing} onClose={() => setFormOpen(false)} />
      <ActivityForm item={activity} onClose={() => setActivity(null)} />
      <ReviewForm item={reviewing} onClose={() => setReviewing(null)} />
      <ConfirmDialog
        open={!!confirm}
        title={confirm?.kind === 'delete' ? t('Delete this item?', 'এই কাপড়টা মুছে ফেলবেন?') : t('Cancel this item?', 'এই কাপড়টা বাতিল করবেন?')}
        confirmLabel={confirm?.kind === 'delete' ? t('Delete', 'মুছে ফেলুন') : t('Cancel item', 'বাতিল করুন')}
        message={
          confirm?.kind === 'delete' ? (
            <>
              <b>{confirm.item.name}</b>{' '}
              {t(
                'and its reviews will be removed permanently. It will no longer be billed. This cannot be undone.',
                'আর এর রিভিউ চিরতরে মুছে যাবে। আর বিল হবে না। এটা ফেরানো যাবে না।',
              )}
            </>
          ) : (
            <>
              <b>{confirm?.item.name}</b>{' '}
              {t('will stay in the history but will not be billed. You can restore it later.', 'ইতিহাসে থাকবে কিন্তু বিল হবে না। পরে ফিরিয়ে আনা যাবে।')}
            </>
          )
        }
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          if (!confirm) return;
          if (confirm.kind === 'delete') await deleteItem(confirm.item.id);
          else await setCancelled(confirm.item.id, true);
          setConfirm(null);
        }}
      />
    </>
  );
}

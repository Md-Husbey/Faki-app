import { useMemo, useState } from 'react';
import { Ban, CalendarDays, Pencil, Plus, RotateCcw, Search, Star, Trash2, WashingMachine } from 'lucide-react';
import { useData } from '../store/DataContext';
import { CATEGORIES, type ClothItem, type ItemStatus } from '../types';
import { DIRTINESS_LABEL, DIRTINESS_STYLE, METHOD_LABEL, STATUS_LABEL, STATUS_ORDER, progressLabel } from '../lib/constants';
import { formatBDT, formatDate } from '../lib/format';
import { isBillable, lineTotal } from '../lib/billing';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, PageHeader, ProgressBar } from '../components/ui';
import { ItemForm } from '../components/ItemForm';
import { ActivityForm } from '../components/ActivityForm';
import { ReviewForm } from '../components/ReviewForm';
import { ItemThumb, StatusBadge } from '../components/ItemBits';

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
      if (q && !`${i.name} ${i.category} ${i.instructions}`.toLowerCase().includes(q)) return false;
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
        title="Clothes"
        emoji="👕"
        subtitle={
          isWife
            ? 'Add each clothing item, set its price and keep everything up to date.'
            : 'All the clothes sent for washing. Only the wife can edit them.'
        }
        actions={
          isWife && (
            <Button onClick={openNew}>
              <Plus className="size-4" /> Add clothes
            </Button>
          )
        }
      />

      <div className="card mb-5 grid gap-3 !p-4 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <span className="sr-only">Search clothes</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder="Search by name, category, instructions…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>

      {data.items.length === 0 ? (
        <EmptyState
          title="No clothes yet"
          text={isWife ? 'Add the first clothing item to start tracking laundry and earnings.' : 'Nothing has been added for washing yet.'}
          action={isWife && <Button onClick={openNew}><Plus className="size-4" /> Add clothes</Button>}
        />
      ) : list.length === 0 ? (
        <EmptyState emoji="🔍" title="No matching clothes" text="Try a different search or filter." />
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
                      {item.category} · {METHOD_LABEL[item.method]}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <StatusBadge item={item} />
                      <Badge className={DIRTINESS_STYLE[item.dirtiness]}>{DIRTINESS_LABEL[item.dirtiness]}</Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 rounded-2xl bg-violet-50/60 p-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Qty</div>
                    <div className="font-bold tabular-nums">{item.quantity}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Price</div>
                    <div className="font-bold tabular-nums">{formatBDT(item.price)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Total</div>
                    <div className={`font-bold tabular-nums ${billable ? 'text-violet-700' : 'text-slate-400 line-through'}`}>
                      {formatBDT(lineTotal(item))}
                    </div>
                  </div>
                </div>
                {!billable && !item.cancelled && (
                  <p className="-mt-1 text-[11px] text-slate-400">Not billed yet (see billing rule in Settings).</p>
                )}

                <div>
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500">
                    <span>{progressLabel(item.progress)}</span>
                    <span className="tabular-nums">{item.progress}%</span>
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
                              <Pencil className="size-3.5" /> Update
                            </Button>
                            <IconButton label="Update laundry status" onClick={() => setActivity(item)}>
                              <WashingMachine className="size-4" />
                            </IconButton>
                            <IconButton label="Cancel item (stop billing)" onClick={() => setConfirm({ kind: 'cancel', item })}>
                              <Ban className="size-4" />
                            </IconButton>
                          </>
                        )}
                        {item.cancelled && (
                          <Button size="sm" variant="secondary" onClick={() => setCancelled(item.id, false)}>
                            <RotateCcw className="size-3.5" /> Restore
                          </Button>
                        )}
                        <IconButton label="Delete item" tone="danger" onClick={() => setConfirm({ kind: 'delete', item })}>
                          <Trash2 className="size-4" />
                        </IconButton>
                      </>
                    ) : (
                      item.status === 'delivered' &&
                      !item.cancelled &&
                      (reviewed.has(item.id) ? (
                        <Badge className="bg-amber-50 text-amber-700">
                          <Star className="size-3 fill-amber-400 text-amber-400" /> Reviewed
                        </Badge>
                      ) : (
                        <Button size="sm" onClick={() => setReviewing(item)}>
                          <Star className="size-3.5" /> Review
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
        title={confirm?.kind === 'delete' ? 'Delete this item?' : 'Cancel this item?'}
        confirmLabel={confirm?.kind === 'delete' ? 'Delete' : 'Cancel item'}
        message={
          confirm?.kind === 'delete' ? (
            <>
              <b>{confirm.item.name}</b> and its reviews will be removed permanently. It will no longer be billed. This cannot be undone.
            </>
          ) : (
            <>
              <b>{confirm?.item.name}</b> will stay in the history but will <b>not be billed</b>. You can restore it later.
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

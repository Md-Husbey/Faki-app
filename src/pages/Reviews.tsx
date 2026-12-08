import { useState } from 'react';
import { CheckCircle2, MessageSquareReply, Pencil, RotateCcw, Star, Trash2 } from 'lucide-react';
import { useData } from '../store/DataContext';
import type { ClothItem, Review } from '../types';
import { DIRTINESS_LABEL, DIRTINESS_STYLE, METHOD_LABEL } from '../lib/constants';
import { formatDate, formatDateTime } from '../lib/format';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, Modal, PageHeader, ProgressBar, Segmented, Stars } from '../components/ui';
import { ReviewForm } from '../components/ReviewForm';
import { ItemThumb } from '../components/ItemBits';

export default function Reviews() {
  const { data, role, deleteReview, replyReview, updateActivity } = useData();
  const isHusband = role === 'husband';
  const [reviewing, setReviewing] = useState<{ item: ClothItem; review?: Review } | null>(null);
  const [replying, setReplying] = useState<Review | null>(null);
  const [reply, setReply] = useState('');
  const [deleting, setDeleting] = useState<Review | null>(null);
  const [rewash, setRewash] = useState<{ item: ClothItem; review: Review } | null>(null);
  const [show, setShow] = useState<'all' | 'open' | 'resolved'>('all');

  const byId = new Map(data.items.map((i) => [i.id, i]));
  const reviewedIds = new Set(data.reviews.map((r) => r.itemId));
  const waiting = data.items.filter((i) => i.status === 'delivered' && !i.cancelled && !reviewedIds.has(i.id));
  const reviews = data.reviews
    .filter((r) => byId.has(r.itemId))
    .filter((r) => (show === 'open' ? !r.resolved : show === 'resolved' ? r.resolved : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const avg = data.reviews.length ? data.reviews.reduce((s, r) => s + r.rating, 0) / data.reviews.length : 0;
  const avgClean = data.reviews.length ? Math.round(data.reviews.reduce((s, r) => s + r.cleanliness, 0) / data.reviews.length) : 0;

  function openReply(r: Review) {
    setReply(r.wifeReply ?? '');
    setReplying(r);
  }

  return (
    <>
      <PageHeader
        title="Husband Reviews"
        emoji="⭐"
        subtitle={
          isHusband
            ? 'Check each delivered item and tell your wife how clean it is.'
            : `See what ${data.settings.husbandName} thinks of each item, reply, or wash it again.`
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="card !p-4 text-center">
          <div className="font-display text-2xl font-bold">{avg ? avg.toFixed(1) : '—'}</div>
          <Stars value={avg} />
          <div className="text-xs font-bold text-slate-500">Avg rating</div>
        </div>
        <div className="card !p-4 text-center">
          <div className="font-display text-2xl font-bold">{data.reviews.length ? `${avgClean}%` : '—'}</div>
          <div className="text-xs font-bold text-slate-500">Avg cleanliness</div>
        </div>
        <div className="card !p-4 text-center">
          <div className="font-display text-2xl font-bold">{waiting.length}</div>
          <div className="text-xs font-bold text-slate-500">Waiting for review</div>
        </div>
      </div>

      {waiting.length > 0 && (
        <section className="card mb-5">
          <h2 className="mb-3 text-lg font-semibold">Delivered, not reviewed yet</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {waiting.map((i) => (
              <li key={i.id} className="flex items-center gap-3 rounded-2xl bg-violet-50/50 p-3">
                <ItemThumb item={i} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{i.name}</div>
                  <div className="text-xs text-slate-500">
                    {METHOD_LABEL[i.method]} · {i.progress}% · delivered {i.deliveredAt ? formatDate(i.deliveredAt) : ''}
                  </div>
                </div>
                {isHusband ? (
                  <Button size="sm" onClick={() => setReviewing({ item: i })}>
                    <Star className="size-3.5" /> Review
                  </Button>
                ) : (
                  <Badge className="bg-amber-100 text-amber-800">Awaiting review</Badge>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">All reviews</h2>
        <Segmented
          label="Filter reviews"
          value={show}
          onChange={setShow}
          options={[
            { value: 'all', label: 'All' },
            { value: 'open', label: 'Open' },
            { value: 'resolved', label: 'Handled' },
          ]}
        />
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          emoji="⭐"
          title="No reviews yet"
          text={
            isHusband
              ? 'When your wife marks an item as Delivered, you can review it here.'
              : 'Reviews appear here after items are delivered and reviewed.'
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => {
            const item = byId.get(r.itemId)!;
            return (
              <article key={r.id} className="card flex flex-col gap-3 !p-4">
                <div className="flex gap-3">
                  <ItemThumb item={item} size="sm" />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{item.name}</h3>
                    <div className="text-xs text-slate-500">Reviewed {formatDateTime(r.createdAt)}</div>
                  </div>
                  {r.resolved ? (
                    <Badge className="h-fit bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="size-3" /> Handled
                    </Badge>
                  ) : (
                    <Badge className="h-fit bg-pink-100 text-pink-700">Open</Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-sky-50/60 p-3 text-xs">
                  <div>
                    <div className="mb-1 font-bold text-slate-500 uppercase">Wife's update</div>
                    <div>{METHOD_LABEL[item.method]}</div>
                    <div>Cleaning progress: {item.progress}%</div>
                  </div>
                  <div>
                    <div className="mb-1 font-bold text-slate-500 uppercase">Husband's review</div>
                    <Stars value={r.rating} />
                    <div>
                      Clean {r.cleanliness}% · Dirt {100 - r.cleanliness}%
                    </div>
                  </div>
                </div>
                <ProgressBar value={r.cleanliness} />
                <div className="flex flex-wrap gap-1.5">
                  <Badge className={DIRTINESS_STYLE[r.remainingDirt]}>Remaining: {DIRTINESS_LABEL[r.remainingDirt]}</Badge>
                </div>
                {r.comment && <p className="text-sm text-slate-700">“{r.comment}”</p>}
                {r.photo && <img src={r.photo} alt={`After delivery: ${item.name}`} className="h-40 w-full rounded-2xl object-cover" />}
                {r.wifeReply && (
                  <div className="rounded-2xl bg-pink-50 px-3 py-2 text-sm text-pink-900">
                    <span className="font-bold">{data.settings.wifeName}:</span> {r.wifeReply}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap justify-end gap-1 border-t border-violet-50 pt-3">
                  {isHusband ? (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => setReviewing({ item, review: r })}>
                        <Pencil className="size-3.5" /> Edit
                      </Button>
                      <IconButton label="Delete review" tone="danger" onClick={() => setDeleting(r)}>
                        <Trash2 className="size-4" />
                      </IconButton>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => openReply(r)}>
                        <MessageSquareReply className="size-3.5" /> Reply
                      </Button>
                      {item.status === 'delivered' && r.cleanliness < 100 && (
                        <Button size="sm" variant="secondary" onClick={() => setRewash({ item, review: r })}>
                          <RotateCcw className="size-3.5" /> Wash again
                        </Button>
                      )}
                      <Button size="sm" variant={r.resolved ? 'ghost' : 'success'} onClick={() => replyReview(r.id, r.wifeReply ?? '', !r.resolved)}>
                        <CheckCircle2 className="size-3.5" /> {r.resolved ? 'Reopen' : 'Mark handled'}
                      </Button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ReviewForm item={reviewing?.item ?? null} review={reviewing?.review} onClose={() => setReviewing(null)} />

      <Modal open={!!replying} onClose={() => setReplying(null)} title="Reply to feedback">
        {replying && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await replyReview(replying.id, reply, replying.resolved)) setReplying(null);
            }}
            className="space-y-4"
          >
            <p className="rounded-2xl bg-sky-50 p-3 text-sm text-slate-600">“{replying.comment || 'No comment'}”</p>
            <textarea
              className="input resize-none"
              rows={3}
              maxLength={300}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="e.g. Sorry! I will wash the collar again 🧼"
              aria-label="Your reply"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReplying(null)}>
                Cancel
              </Button>
              <Button type="submit">Save reply</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!rewash}
        title="Wash this item again?"
        tone="primary"
        confirmLabel="Send back to washing"
        message={
          <>
            <b>{rewash?.item.name}</b> will go back to <b>Washing in Progress</b> so you can fix it. When you deliver it again,{' '}
            {data.settings.husbandName} can update the review. The price does not change.
          </>
        }
        onCancel={() => setRewash(null)}
        onConfirm={async () => {
          if (!rewash) return;
          const ok = await updateActivity(rewash.item.id, {
            status: 'washing',
            progress: 25,
            method: rewash.item.method,
            note: `Re-wash after review: ${rewash.review.comment || `${rewash.review.cleanliness}% clean`}`,
          });
          if (ok) await replyReview(rewash.review.id, rewash.review.wifeReply || 'Washing it again for you 🧼', false);
          setRewash(null);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Delete this review?"
        message="The review will be removed and the item will show as waiting for review again."
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) await deleteReview(deleting.id);
          setDeleting(null);
        }}
      />
    </>
  );
}

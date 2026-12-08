import { useState } from 'react';
import { CheckCircle2, MessageSquareReply, Pencil, RotateCcw, Star, Trash2 } from 'lucide-react';
import { useData } from '../store/DataContext';
import type { ClothItem, Review } from '../types';
import { DIRTINESS_LABEL, DIRTINESS_STYLE, METHOD_LABEL } from '../lib/constants';
import { formatDate, formatDateTime } from '../lib/format';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, Modal, PageHeader, ProgressBar, Segmented, Stars } from '../components/ui';
import { ReviewForm } from '../components/ReviewForm';
import { ItemThumb } from '../components/ItemBits';
import { num, t } from '../i18n';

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
        title={t('Husband Reviews', 'জামাইয়ের রিভিউ')}
        emoji="⭐"
        subtitle={
          isHusband
            ? t('Give each clean item some stars. One tap is enough.', 'প্রতিটা পরিষ্কার কাপড়কে তারা দিন। এক ট্যাপই যথেষ্ট।')
            : t(
                `See what ${data.settings.husbandName} thinks of each item, reply, or wash it again.`,
                `${data.settings.husbandName} কী বলছে দেখুন, উত্তর দিন বা আবার ধুয়ে দিন।`,
              )
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="card !p-4 text-center">
          <div className="font-display text-2xl font-bold">{avg ? num(avg.toFixed(1)) : '—'}</div>
          <Stars value={avg} />
          <div className="text-xs font-bold text-slate-500">{t('Avg rating', 'গড় রেটিং')}</div>
        </div>
        <div className="card !p-4 text-center">
          <div className="font-display text-2xl font-bold">{data.reviews.length ? `${num(avgClean)}%` : '—'}</div>
          <div className="text-xs font-bold text-slate-500">{t('Avg cleanliness', 'গড় পরিষ্কার')}</div>
        </div>
        <div className="card !p-4 text-center">
          <div className="font-display text-2xl font-bold">{num(waiting.length)}</div>
          <div className="text-xs font-bold text-slate-500">{t('Waiting for review', 'রিভিউর অপেক্ষায়')}</div>
        </div>
      </div>

      {waiting.length > 0 && (
        <section className="card mb-5">
          <h2 className="mb-3 text-lg font-semibold">{t('Delivered, not reviewed yet', 'দেওয়া হয়েছে, রিভিউ বাকি')}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {waiting.map((i) => (
              <li key={i.id} className="flex items-center gap-3 rounded-2xl bg-violet-50/50 p-3">
                <ItemThumb item={i} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{i.name}</div>
                  <div className="text-xs text-slate-500">
                    {METHOD_LABEL[i.method]} · {num(i.progress)}% · {t('delivered', 'দেওয়া')} {i.deliveredAt ? formatDate(i.deliveredAt) : ''}
                  </div>
                </div>
                {isHusband ? (
                  <Button size="sm" className="min-h-10" onClick={() => setReviewing({ item: i })}>
                    <Star className="size-3.5" /> {t('Rate', 'রেটিং দিন')}
                  </Button>
                ) : (
                  <Badge className="bg-amber-100 text-amber-800">{t('Awaiting review', 'রিভিউর অপেক্ষায়')}</Badge>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{t('All reviews', 'সব রিভিউ')}</h2>
        <Segmented
          label={t('Filter reviews', 'রিভিউ বাছাই')}
          value={show}
          onChange={setShow}
          options={[
            { value: 'all', label: t('All', 'সব') },
            { value: 'open', label: t('Open', 'খোলা') },
            { value: 'resolved', label: t('Handled', 'দেখা হয়েছে') },
          ]}
        />
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          emoji="⭐"
          title={t('No reviews yet', 'এখনো কোনো রিভিউ নেই')}
          text={
            isHusband
              ? t('When your wife marks an item as Delivered, you can review it here.', 'বউ কাপড় "দেওয়া হয়েছে" করলে এখানে রিভিউ দিতে পারবেন।')
              : t('Reviews appear here after items are delivered and reviewed.', 'কাপড় দেওয়ার পর রিভিউ এখানে দেখাবে।')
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
                    <div className="text-xs text-slate-500">{t('Reviewed', 'রিভিউ')} {formatDateTime(r.createdAt)}</div>
                  </div>
                  {r.resolved ? (
                    <Badge className="h-fit bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="size-3" /> {t('Handled', 'দেখা হয়েছে')}
                    </Badge>
                  ) : (
                    <Badge className="h-fit bg-pink-100 text-pink-700">{t('Open', 'খোলা')}</Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-sky-50/60 p-3 text-xs">
                  <div>
                    <div className="mb-1 font-bold text-slate-500">{t("Wife's update", 'বউয়ের আপডেট')}</div>
                    <div>{METHOD_LABEL[item.method]}</div>
                    <div>{t('Cleaning progress', 'পরিষ্কার')}: {num(item.progress)}%</div>
                  </div>
                  <div>
                    <div className="mb-1 font-bold text-slate-500">{t("Husband's review", 'জামাইয়ের রিভিউ')}</div>
                    <Stars value={r.rating} />
                    <div>
                      {t(`Clean ${r.cleanliness}% · Dirt ${100 - r.cleanliness}%`, `পরিষ্কার ${num(r.cleanliness)}% · ময়লা ${num(100 - r.cleanliness)}%`)}
                    </div>
                  </div>
                </div>
                <ProgressBar value={r.cleanliness} />
                <div className="flex flex-wrap gap-1.5">
                  <Badge className={DIRTINESS_STYLE[r.remainingDirt]}>{t('Remaining', 'বাকি')}: {DIRTINESS_LABEL[r.remainingDirt]}</Badge>
                </div>
                {r.comment && <p className="text-sm text-slate-700">“{r.comment}”</p>}
                {r.photo && <img src={r.photo} alt={t(`After delivery: ${item.name}`, `দেওয়ার পরে: ${item.name}`)} className="h-40 w-full rounded-2xl object-cover" />}
                {r.wifeReply && (
                  <div className="rounded-2xl bg-pink-50 px-3 py-2 text-sm text-pink-900">
                    <span className="font-bold">{data.settings.wifeName}:</span> {r.wifeReply}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap justify-end gap-1 border-t border-violet-50 pt-3">
                  {isHusband ? (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => setReviewing({ item, review: r })}>
                        <Pencil className="size-3.5" /> {t('Edit', 'বদলান')}
                      </Button>
                      <IconButton label={t('Delete review', 'রিভিউ মুছুন')} tone="danger" onClick={() => setDeleting(r)}>
                        <Trash2 className="size-4" />
                      </IconButton>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => openReply(r)}>
                        <MessageSquareReply className="size-3.5" /> {t('Reply', 'উত্তর')}
                      </Button>
                      {item.status === 'delivered' && r.cleanliness < 100 && (
                        <Button size="sm" variant="secondary" onClick={() => setRewash({ item, review: r })}>
                          <RotateCcw className="size-3.5" /> {t('Wash again', 'আবার ধুই')}
                        </Button>
                      )}
                      <Button size="sm" variant={r.resolved ? 'ghost' : 'success'} onClick={() => replyReview(r.id, r.wifeReply ?? '', !r.resolved)}>
                        <CheckCircle2 className="size-3.5" /> {r.resolved ? t('Reopen', 'আবার খুলুন') : t('Mark handled', 'দেখা হয়েছে')}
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

      <Modal open={!!replying} onClose={() => setReplying(null)} title={t('Reply to feedback', 'মতামতের উত্তর')}>
        {replying && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await replyReview(replying.id, reply, replying.resolved)) setReplying(null);
            }}
            className="space-y-4"
          >
            <p className="rounded-2xl bg-sky-50 p-3 text-sm text-slate-600">“{replying.comment || t('No comment', 'কোনো মন্তব্য নেই')}”</p>
            <textarea
              className="input resize-none"
              rows={3}
              maxLength={300}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={t('e.g. Sorry! I will wash the collar again 🧼', 'যেমন: দুঃখিত! কলারটা আবার ধুয়ে দেব 🧼')}
              aria-label={t('Your reply', 'আপনার উত্তর')}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReplying(null)}>
                {t('Cancel', 'বাতিল')}
              </Button>
              <Button type="submit">{t('Save reply', 'উত্তর সেভ করুন')}</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!rewash}
        title={t('Wash this item again?', 'আবার ধোবেন?')}
        tone="primary"
        confirmLabel={t('Send back to washing', 'আবার ধোয়ায় পাঠান')}
        message={
          <>
            <b>{rewash?.item.name}</b>{' '}
            {t(
              `will go back to Washing in Progress so you can fix it. When you deliver it again, ${data.settings.husbandName} can update the review. The price does not change.`,
              `আবার "ধোয়া হচ্ছে"-তে যাবে। আবার দিলে ${data.settings.husbandName} রিভিউ বদলাতে পারবে। দাম বদলাবে না।`,
            )}
          </>
        }
        onCancel={() => setRewash(null)}
        onConfirm={async () => {
          if (!rewash) return;
          const ok = await updateActivity(rewash.item.id, {
            status: 'washing',
            progress: 25,
            method: rewash.item.method,
            note: t(`Re-wash after review: ${rewash.review.comment || `${rewash.review.cleanliness}% clean`}`, `রিভিউর পরে আবার ধোয়া: ${rewash.review.comment || `${num(rewash.review.cleanliness)}% পরিষ্কার`}`),
          });
          if (ok) await replyReview(rewash.review.id, rewash.review.wifeReply || t('Washing it again for you 🧼', 'তোমার জন্য আবার ধুয়ে দিচ্ছি 🧼'), false);
          setRewash(null);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title={t('Delete this review?', 'রিভিউ মুছে ফেলবেন?')}
        message={t('The review will be removed and the item will show as waiting for review again.', 'রিভিউ মুছে যাবে, কাপড়টা আবার রিভিউর অপেক্ষায় দেখাবে।')}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) await deleteReview(deleting.id);
          setDeleting(null);
        }}
      />
    </>
  );
}

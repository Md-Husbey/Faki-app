import { useState, type FormEvent } from 'react';
import type { ClothItem, Dirtiness, Review } from '../types';
import { DIRTINESS_LABEL, DIRTINESS_ORDER, METHOD_LABEL } from '../lib/constants';
import { useData } from '../store/DataContext';
import { Button, Field, Modal, ProgressBar, StarInput } from './ui';
import { PhotoInput } from './PhotoInput';
import { num, t } from '../i18n';

export function ReviewForm({
  item,
  review,
  onClose,
}: {
  item: ClothItem | null;
  review?: Review;
  onClose: () => void;
}) {
  return (
    <Modal open={!!item} onClose={onClose} title={item ? `${review ? t('Edit review', 'রিভিউ বদলান') : t('Review', 'রিভিউ')}: ${item.name}` : ''}>
      {item && <Body item={item} review={review} onDone={onClose} />}
    </Modal>
  );
}

/** A sensible remaining-dirt level for a cleanliness percentage. */
function dirtFor(cleanliness: number): Dirtiness {
  if (cleanliness >= 95) return 'very_clean';
  if (cleanliness >= 75) return 'slightly_dirty';
  if (cleanliness >= 50) return 'normal_dirty';
  if (cleanliness >= 25) return 'very_dirty';
  return 'extremely_dirty';
}

function Body({ item, review, onDone }: { item: ClothItem; review?: Review; onDone: () => void }) {
  const { saveReview } = useData();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [cleanliness, setCleanliness] = useState(review?.cleanliness ?? 100);
  const [remainingDirt, setRemainingDirt] = useState<Dirtiness>(review?.remainingDirt ?? 'very_clean');
  const [dirtTouched, setDirtTouched] = useState(!!review);
  const [comment, setComment] = useState(review?.comment ?? '');
  const [photo, setPhoto] = useState<string | undefined>(review?.photo);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function changeCleanliness(v: number) {
    setCleanliness(v);
    if (!dirtTouched) setRemainingDirt(dirtFor(v));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      setError(t('Please choose a star rating (1–5).', 'একটা তারা বাছুন (১–৫)।'));
      return;
    }
    setError('');
    setSaving(true);
    const ok = await saveReview(item.id, { rating, cleanliness, remainingDirt, comment: comment.trim(), photo }, review?.id);
    setSaving(false);
    if (ok) onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="rounded-2xl bg-sky-50/70 p-3 text-xs text-slate-600">
        <div className="mb-1 font-bold text-slate-700">{t("Wife's update", 'বউয়ের আপডেট')}</div>
        {t('Method', 'পদ্ধতি')}: {METHOD_LABEL[item.method]} · {t('Cleaning progress', 'পরিষ্কার')}: {num(item.progress)}% · {t('Status: Delivered', 'অবস্থা: দেওয়া হয়েছে')}
      </div>

      <Field label={t('How clean is it? *', 'কতটা পরিষ্কার? *')} error={error}>
        <StarInput value={rating} onChange={(v) => { setRating(v); setError(''); }} />
      </Field>

      <Field label={t(`Cleanliness: ${cleanliness}% · Remaining dirt: ${100 - cleanliness}%`, `পরিষ্কার: ${num(cleanliness)}% · ময়লা বাকি: ${num(100 - cleanliness)}%`)} htmlFor="r-clean">
        <input
          id="r-clean"
          type="range"
          min={0}
          max={100}
          step={5}
          value={cleanliness}
          onChange={(e) => changeCleanliness(Number(e.target.value))}
          className="w-full accent-violet-500"
        />
        <ProgressBar value={cleanliness} className="mt-2" />
      </Field>

      <Field label={t('Remaining dirtiness level', 'কতটা ময়লা বাকি')} htmlFor="r-dirt">
        <select
          id="r-dirt"
          className="input"
          value={remainingDirt}
          onChange={(e) => {
            setRemainingDirt(e.target.value as Dirtiness);
            setDirtTouched(true);
          }}
        >
          {DIRTINESS_ORDER.map((d) => (
            <option key={d} value={d}>
              {DIRTINESS_LABEL[d]}
            </option>
          ))}
        </select>
      </Field>

      <Field label={t('Comment (optional)', 'মন্তব্য (ঐচ্ছিক)')} htmlFor="r-comment" hint={`${num(comment.length)}/${num(300)}`}>
        <textarea
          id="r-comment"
          rows={3}
          maxLength={300}
          className="input resize-none"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t('e.g. "Collar is still a little dirty."', 'যেমন: "কলারে এখনো একটু ময়লা আছে।"')}
        />
      </Field>

      <Field label={t('Photo after delivery (optional)', 'হাতে পাওয়ার পরের ছবি (ঐচ্ছিক)')}>
        <PhotoInput value={photo} onChange={setPhoto} />
      </Field>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          {t('Cancel', 'বাতিল')}
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? t('Saving…', 'সেভ হচ্ছে…') : review ? t('Update review', 'রিভিউ আপডেট') : t('Submit review', 'রিভিউ দিন')}
        </Button>
      </div>
    </form>
  );
}

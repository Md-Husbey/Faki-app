import { useState, type FormEvent } from 'react';
import type { ClothItem, Dirtiness, Review } from '../types';
import { DIRTINESS_LABEL, DIRTINESS_ORDER, METHOD_LABEL } from '../lib/constants';
import { useData } from '../store/DataContext';
import { Button, Field, Modal, ProgressBar, StarInput } from './ui';
import { PhotoInput } from './PhotoInput';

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
    <Modal open={!!item} onClose={onClose} title={item ? `${review ? 'Edit review' : 'Review'}: ${item.name}` : ''}>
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
      setError('Please choose a star rating (1–5).');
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
        <div className="mb-1 font-bold text-slate-700">Wife's update</div>
        Method: {METHOD_LABEL[item.method]} · Cleaning progress: {item.progress}% · Status: Delivered
      </div>

      <Field label="Cleanliness rating *" error={error}>
        <StarInput value={rating} onChange={(v) => { setRating(v); setError(''); }} />
      </Field>

      <Field label={`Cleanliness: ${cleanliness}% · Remaining dirt: ${100 - cleanliness}%`} htmlFor="r-clean">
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

      <Field label="Remaining dirtiness level" htmlFor="r-dirt">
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

      <Field label="Comment" htmlFor="r-comment" hint={`${comment.length}/300`}>
        <textarea
          id="r-comment"
          rows={3}
          maxLength={300}
          className="input resize-none"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder='e.g. "Collar is still a little dirty."'
        />
      </Field>

      <Field label="Photo after delivery">
        <PhotoInput value={photo} onChange={setPhoto} />
      </Field>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : review ? 'Update review' : 'Submit review'}
        </Button>
      </div>
    </form>
  );
}

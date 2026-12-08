import { useRef, useState } from 'react';
import { t } from '../i18n';
import { Camera, Trash2 } from 'lucide-react';
import { compressImage } from '../lib/image';
import { Button } from './ui';

/** Picks a photo, shrinks it so LocalStorage doesn't fill up, and returns a data URL. */
export function PhotoInput({ value, onChange }: { value?: string; onChange: (v?: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handle(file: File | undefined) {
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError(t('Please choose an image file.', 'একটা ছবি বাছুন।'));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError(t('That photo is too large (max 15 MB).', 'ছবিটা অনেক বড় (সর্বোচ্চ ১৫ MB)।'));
      return;
    }
    setBusy(true);
    try {
      onChange(await compressImage(file));
    } catch {
      setError(t('Could not read that image. Try another one.', 'ছবিটা খোলা গেল না। অন্য একটা দিন।'));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  }

  return (
    <div className="flex items-center gap-3">
      {value ? (
        <img src={value} alt={t('Selected photo', 'বাছাই করা ছবি')} className="size-16 rounded-2xl object-cover ring-1 ring-violet-100" />
      ) : (
        <div className="grid size-16 place-items-center rounded-2xl bg-violet-50 text-violet-300">
          <Camera className="size-6" />
        </div>
      )}
      <div className="flex flex-col gap-1">
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
            <Camera className="size-3.5" />
            {busy ? t('Processing…', 'প্রস্তুত হচ্ছে…') : value ? t('Change photo', 'ছবি বদলান') : t('Add photo', 'ছবি দিন')}
          </Button>
          {value && (
            <Button variant="ghost" size="sm" onClick={() => onChange(undefined)}>
              <Trash2 className="size-3.5" /> {t('Remove', 'সরান')}
            </Button>
          )}
        </div>
        {error ? <p className="text-xs font-semibold text-rose-600">{error}</p> : <p className="text-xs text-slate-400">{t('Optional', 'ঐচ্ছিক')}</p>}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />
    </div>
  );
}

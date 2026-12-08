import { useRef, useState } from 'react';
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
      setError('Please choose an image file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('That photo is too large (max 15 MB).');
      return;
    }
    setBusy(true);
    try {
      onChange(await compressImage(file));
    } catch {
      setError('Could not read that image. Try another one.');
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  }

  return (
    <div className="flex items-center gap-3">
      {value ? (
        <img src={value} alt="Selected" className="size-16 rounded-2xl object-cover ring-1 ring-violet-100" />
      ) : (
        <div className="grid size-16 place-items-center rounded-2xl bg-violet-50 text-violet-300">
          <Camera className="size-6" />
        </div>
      )}
      <div className="flex flex-col gap-1">
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
            <Camera className="size-3.5" />
            {busy ? 'Processing…' : value ? 'Change photo' : 'Add photo'}
          </Button>
          {value && (
            <Button variant="ghost" size="sm" onClick={() => onChange(undefined)}>
              <Trash2 className="size-3.5" /> Remove
            </Button>
          )}
        </div>
        {error ? <p className="text-xs font-semibold text-rose-600">{error}</p> : <p className="text-xs text-slate-400">Optional</p>}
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

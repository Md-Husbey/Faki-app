import type { ClothItem } from '../types';
import { t } from '../i18n';
import { STATUS_LABEL, STATUS_STYLE } from '../lib/constants';
import { Badge } from './ui';

export const CATEGORY_EMOJI: Record<string, string> = {
  Shirt: '👔',
  'T-Shirt': '👕',
  Pant: '👖',
  Jeans: '👖',
  Panjabi: '🥻',
  Saree: '🥻',
  Dress: '👗',
  'Salwar Kameez': '👘',
  Lungi: '🩳',
  Towel: '🧻',
  Bedsheet: '🛏️',
  'Pillow Cover': '🛌',
  Blanket: '🧣',
  Other: '🧺',
};

export function ItemThumb({ item, size = 'md' }: { item: ClothItem; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'size-20 text-4xl' : size === 'sm' ? 'size-10 text-xl' : 'size-14 text-2xl';
  if (item.photo) return <img src={item.photo} alt={item.name} className={`${cls} shrink-0 rounded-2xl object-cover ring-1 ring-violet-100`} />;
  return (
    <div className={`${cls} grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-sky-50 via-violet-50 to-pink-50`} aria-hidden>
      {CATEGORY_EMOJI[item.category] ?? '🧺'}
    </div>
  );
}

export function StatusBadge({ item }: { item: ClothItem }) {
  if (item.cancelled) return <Badge className="bg-slate-200 text-slate-600 line-through">{t('Cancelled', 'বাতিল')}</Badge>;
  return <Badge className={STATUS_STYLE[item.status]}>{STATUS_LABEL[item.status]}</Badge>;
}

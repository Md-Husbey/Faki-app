import type { Role } from '../types';
import { useData } from '../store/DataContext';
import { t } from '../i18n';
import wifeDefault from '../assets/wife.jpg';
import husbandDefault from '../assets/husband.jpg';

/** Built-in photos, used until someone uploads their own in Settings. */
const DEFAULT_PHOTO: Record<Role, string> = { wife: wifeDefault, husband: husbandDefault };

const RING: Record<Role, string> = {
  wife: 'ring-pink-400 bg-pink-100 text-pink-700',
  husband: 'ring-sky-400 bg-sky-100 text-sky-700',
};

const SIZE = { xs: 'size-6 text-[11px] ring-2', sm: 'size-9 text-sm ring-2', md: 'size-12 text-lg ring-[3px]', lg: 'size-24 text-4xl ring-4' };

/** Round profile photo for the wife or husband: an uploaded one, else the built-in one. */
export function Avatar({ role, size = 'sm', className = '' }: { role: Role; size?: keyof typeof SIZE; className?: string }) {
  const { settings } = useData().data;
  const name = role === 'wife' ? settings.wifeName : settings.husbandName;
  const photo = (role === 'wife' ? settings.wifePhoto : settings.husbandPhoto) || DEFAULT_PHOTO[role];
  const base = `${SIZE[size]} ${RING[role]} shrink-0 rounded-full ring-offset-0 ${className}`;
  if (photo) {
    return <img src={photo} alt={t(`${name}'s photo`, `${name}-এর ছবি`)} className={`${base} object-cover`} />;
  }
  return (
    <span className={`${base} grid place-items-center font-display font-bold`} aria-hidden>
      {(name.trim().charAt(0) || '?').toUpperCase()}
    </span>
  );
}

import type { CSSProperties } from 'react';
import type { Role } from '../types';
import { t } from '../i18n';

export type Mood = 'happy' | 'angry' | 'crying' | 'worried' | 'dancing' | 'begging';

const DOTS = 'M47 66 l0 2 M73 66 l0 2';
const ARCS = 'M41 68 Q47 60 53 68 M67 68 Q73 60 79 68';
const CUPS = 'M41 65 Q47 72 53 65 M67 65 Q73 72 79 65';

const FACE: Record<Mood, { eye: string; w: number; brow: string; mouth: string; fill: string }> = {
  happy: { eye: ARCS, w: 3.5, brow: '', mouth: 'M50 82 Q60 92 70 82', fill: 'none' },
  angry: { eye: DOTS, w: 7, brow: 'M39 55 L53 60 M81 55 L67 60', mouth: 'M50 88 Q60 80 70 88', fill: 'none' },
  crying: { eye: CUPS, w: 3.5, brow: 'M40 58 L52 54 M80 58 L68 54', mouth: 'M50 88 Q60 78 70 88 Q60 84 50 88 Z', fill: '#FB7185' },
  worried: { eye: DOTS, w: 7, brow: 'M40 59 L52 54 M80 59 L68 54', mouth: 'M50 86 Q55 82 60 86 Q65 90 70 86', fill: 'none' },
  dancing: { eye: ARCS, w: 3.5, brow: '', mouth: 'M48 80 Q60 96 72 80 Z', fill: '#FB7185' },
  begging: { eye: '', w: 0, brow: 'M40 58 L52 55 M80 58 L68 55', mouth: 'M55 86 Q60 82 65 86', fill: 'none' },
};

const MOOD_LABEL: Record<Mood, [string, string]> = {
  happy: ['happy', 'খুশি'],
  angry: ['angry', 'রাগী'],
  crying: ['crying', 'কাঁদো কাঁদো'],
  worried: ['worried', 'চিন্তিত'],
  dancing: ['dancing', 'নাচছে'],
  begging: ['begging', 'হাতজোড়'],
};

/** The cartoon wife or husband. Their mood follows the data (due, payments, reactions). */
export function Character({
  who,
  mood = 'happy',
  size = 120,
  className = '',
  decorative = false,
}: {
  who: Role;
  mood?: Mood;
  size?: number;
  className?: string;
  decorative?: boolean;
}) {
  const f = FACE[mood];
  const wife = who === 'wife';
  const motion: CSSProperties =
    mood === 'dancing'
      ? { animation: 'char-bob 0.9s ease-in-out infinite', transformOrigin: '60px 110px' }
      : mood === 'angry'
        ? { animation: 'char-shake 0.4s linear infinite' }
        : {};
  const label = `${wife ? t('Wife', 'বউ') : t('Husband', 'স্বামী')} — ${t(...MOOD_LABEL[mood])}`;
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`block shrink-0 ${className}`}
      style={motion}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
    >
      {wife ? (
        <g>
          <circle cx="60" cy="16" r="14" fill="#3B2F4A" />
          <path d="M60 16 L44 7 L44 25 Z" fill="#F472B6" />
          <path d="M60 16 L76 7 L76 25 Z" fill="#F472B6" />
          <circle cx="60" cy="16" r="4.5" fill="#DB2777" />
          <circle cx="60" cy="62" r="44" fill="#3B2F4A" />
          <circle cx="60" cy="66" r="35" fill="#FFE4D6" />
          <path d="M25 62 Q30 28 60 30 Q90 28 95 62 Q84 46 66 48 Q60 40 54 48 Q36 46 25 62 Z" fill="#3B2F4A" />
          <circle cx="60" cy="49" r="2.5" fill="#DB2777" />
        </g>
      ) : (
        <g>
          <circle cx="23" cy="66" r="8" fill="#F6CDB0" />
          <circle cx="97" cy="66" r="8" fill="#F6CDB0" />
          <circle cx="60" cy="64" r="37" fill="#FDDCC4" />
          <path d="M22 58 Q20 22 60 22 Q100 22 98 58 Q92 40 74 42 Q64 32 52 42 Q32 38 22 58 Z" fill="#5B4636" />
        </g>
      )}
      {f.brow && <path d={f.brow} fill="none" stroke="#3B2F4A" strokeWidth="3" strokeLinecap="round" />}
      {f.eye && <path d={f.eye} fill="none" stroke="#3B2F4A" strokeWidth={f.w} strokeLinecap="round" />}
      {mood === 'begging' && (
        <g>
          <circle cx="47" cy="67" r="7" fill="#3B2F4A" />
          <circle cx="73" cy="67" r="7" fill="#3B2F4A" />
          <circle cx="49.5" cy="64.5" r="2.5" fill="#FFFFFF" />
          <circle cx="75.5" cy="64.5" r="2.5" fill="#FFFFFF" />
        </g>
      )}
      <ellipse cx="40" cy="78" rx="6" ry="3.5" fill="#F9A8D4" />
      <ellipse cx="80" cy="78" rx="6" ry="3.5" fill="#F9A8D4" />
      <path d={f.mouth} fill={f.fill} stroke="#3B2F4A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {mood === 'crying' && (
        <g fill="#93C5FD">
          <path d="M42 74 Q38 82 42 86 Q46 82 42 74 Z" />
          <path d="M78 74 Q74 82 78 86 Q82 82 78 74 Z" />
        </g>
      )}
      {mood === 'angry' && (
        <g fill="none" stroke="#E11D48" strokeWidth="3" strokeLinecap="round">
          <path d="M92 24 Q96 30 102 28" />
          <path d="M104 34 Q98 38 100 44" />
          <path d="M88 36 Q94 36 94 42" />
        </g>
      )}
      {mood === 'worried' && <path d="M96 40 Q90 50 96 54 Q102 50 96 40 Z" fill="#93C5FD" />}
      {mood === 'happy' && wife && <path d="M100 30 C96 24 88 28 92 34 L100 42 L108 34 C112 28 104 24 100 30 Z" fill="#F472B6" />}
      {mood === 'dancing' && (
        <g fill="#7C3AED">
          <circle cx="98" cy="40" r="4" />
          <path d="M101 40 L101 22 L110 20 L110 26 L103 27" fill="none" stroke="#7C3AED" strokeWidth="2.5" />
        </g>
      )}
      {mood === 'begging' && <path d="M100 26 L102 32 L108 34 L102 36 L100 42 L98 36 L92 34 L98 32 Z" fill="#FBBF24" />}
    </svg>
  );
}

/** Round face badge: a character in a tinted circle (used in headers). */
export function CharacterBadge({ who, mood, size = 52 }: { who: Role; mood: Mood; size?: number }) {
  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${who === 'wife' ? 'bg-pink-100' : 'bg-blue-100'}`}
      style={{ width: size, height: size }}
    >
      <Character who={who} mood={mood} size={Math.round(size * 1.08)} />
    </div>
  );
}

/** Wife's mood from how late the money is. */
export function wifeMoodFor(balance: number, overdueDays: number, pending: number): Mood {
  if (balance <= 0) return 'happy';
  if (pending > 0) return 'worried';
  if (overdueDays >= 8) return 'crying';
  return 'angry';
}

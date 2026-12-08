import { useEffect, useState } from 'react';

/** ধোপা-বট / Washy: the friendly washing-machine mascot. */
export function Mascot({ className = '', mood = 'happy' }: { className?: string; mood?: 'happy' | 'party' }) {
  return (
    <svg viewBox="0 0 96 104" className={`animate-bob ${className}`} aria-hidden>
      <rect x="8" y="8" width="80" height="90" rx="18" fill="#fff" />
      <rect x="8" y="8" width="80" height="20" rx="10" fill="#f9a8d4" />
      <circle cx="22" cy="18" r="4" fill="#fff" />
      <circle cx="34" cy="18" r="4" fill="#fff" />
      <circle cx="48" cy="62" r="26" fill="#bae6fd" />
      <circle cx="48" cy="62" r="20" fill="#7dd3fc" />
      <path d="M30 68 q9 -8 18 0 t18 0 v10 a20 20 0 0 1 -36 0z" fill="#38bdf8" />
      {mood === 'party' ? (
        <>
          <path d="M36 58 q4 -5 8 0 M52 58 q4 -5 8 0" stroke="#2e1f47" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M41 65 q7 9 14 0z" fill="#2e1f47" />
        </>
      ) : (
        <>
          <circle cx="40" cy="58" r="3.4" fill="#2e1f47" />
          <circle cx="56" cy="58" r="3.4" fill="#2e1f47" />
          <path d="M42 66 q6 6 12 0" stroke="#2e1f47" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </>
      )}
      <circle cx="34" cy="65" r="3" fill="#f9a8d4" />
      <circle cx="62" cy="65" r="3" fill="#f9a8d4" />
      <circle cx="78" cy="40" r="5" fill="#e0f2fe" opacity=".9" />
      <circle cx="86" cy="30" r="3" fill="#e0f2fe" />
    </svg>
  );
}

const COLORS = ['#f472b6', '#a78bfa', '#38bdf8', '#fbbf24', '#34d399'];

/** A short burst of confetti. Change `burst` (e.g. a counter) to fire it again. */
export function Confetti({ burst }: { burst: number }) {
  const [pieces, setPieces] = useState<{ id: number; style: React.CSSProperties }[]>([]);

  useEffect(() => {
    if (!burst) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setPieces(
      Array.from({ length: 28 }, (_, i) => ({
        id: burst * 100 + i,
        style: {
          left: `${50 + (Math.random() - 0.5) * 20}%`,
          background: COLORS[i % COLORS.length],
          ['--dx' as string]: `${(Math.random() - 0.5) * 360}px`,
          ['--dy' as string]: `${-80 - Math.random() * 220}px`,
          ['--rot' as string]: `${Math.random() * 720 - 360}deg`,
        },
      })),
    );
    const id = setTimeout(() => setPieces([]), 1700);
    return () => clearTimeout(id);
  }, [burst]);

  if (!pieces.length) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-1/3 z-10 h-0" aria-hidden>
      {pieces.map((p) => (
        <span key={p.id} className="absolute block size-2.5 animate-confetti rounded-sm" style={p.style} />
      ))}
    </div>
  );
}

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { t } from '../i18n';

/** Screen title row from the design: optional back button, big title, small line under it. */
export function ScreenHeader({
  title,
  subtitle,
  back,
  right,
}: {
  title: string;
  subtitle?: ReactNode;
  back?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-2.5 animate-fade-up">
      {back && (
        <Link to={back} className="back-btn" aria-label={t('Go back', 'ফিরে যান')}>
          <ChevronLeft className="size-6" />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-2xl leading-tight font-extrabold text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

const CONFETTI = ['#F472B6', '#FBBF24', '#60A5FA', '#A78BFA', '#34D399'];

/** Falling paper confetti inside a relative box. */
export function FallingConfetti() {
  return (
    <>
      {Array.from({ length: 11 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="pointer-events-none absolute top-0 h-3 w-2 rounded-sm"
          style={{
            left: `${5 + i * 9}%`,
            background: CONFETTI[i % CONFETTI.length],
            animation: `fall 1.6s ease-in ${(i % 4) * 0.1}s 2 both`,
          }}
        />
      ))}
    </>
  );
}

/** Small tinted label pill. */
export function Pill({ className = '', children }: { className?: string; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${className}`}>{children}</span>;
}

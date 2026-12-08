import { t } from '../i18n';

// Original, friendly SVG cartoons. Nothing insulting: just playful laundry life.

export type Scene = 'happy' | 'pending' | 'receipt' | 'hiding' | 'mountain';

const SKIN = '#f6c9a8';
const SKIN_SHADE = '#eab38e';
const INK = '#4c3b56';

function Face({ x, y, mood }: { x: number; y: number; mood: 'smile' | 'worried' | 'wink' | 'big' }) {
  return (
    <g>
      {mood === 'wink' ? (
        <path d={`M${x - 7} ${y} q3 -3 6 0`} stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : (
        <circle cx={x - 5} cy={y} r="2.2" fill={INK} />
      )}
      <circle cx={x + 5} cy={y} r="2.2" fill={INK} />
      <circle cx={x - 9} cy={y + 6} r="3" fill="#f9a8d4" opacity="0.6" />
      <circle cx={x + 9} cy={y + 6} r="3" fill="#f9a8d4" opacity="0.6" />
      {mood === 'worried' ? (
        <>
          <path d={`M${x - 4} ${y + 9} q4 -4 8 0`} stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d={`M${x + 13} ${y - 8} q2 4 0 6 q-2 -2 0 -6z`} fill="#7dd3fc" />
        </>
      ) : mood === 'big' ? (
        <path d={`M${x - 5} ${y + 6} q5 7 10 0z`} fill={INK} />
      ) : (
        <path d={`M${x - 4} ${y + 7} q4 4 8 0`} stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

function Wife({ x, y, mood = 'smile' }: { x: number; y: number; mood?: 'smile' | 'wink' | 'big' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* dress */}
      <path d="M-22 92 L-14 40 Q0 32 14 40 L22 92 Z" fill="#f9a8d4" />
      <path d="M-14 40 Q0 50 14 40" stroke="#f472b6" strokeWidth="2" fill="none" />
      {/* legs */}
      <rect x="-9" y="92" width="6" height="14" rx="3" fill={SKIN_SHADE} />
      <rect x="3" y="92" width="6" height="14" rx="3" fill={SKIN_SHADE} />
      {/* hair back + bun */}
      <circle cx="0" cy="-2" r="24" fill="#3f2d3d" />
      <circle cx="0" cy="-28" r="10" fill="#3f2d3d" />
      <circle cx="9" cy="-30" r="3" fill="#f472b6" />
      {/* face */}
      <circle cx="0" cy="4" r="20" fill={SKIN} />
      <path d="M-20 0 Q-10 -20 6 -16 Q18 -14 20 2 Q10 -8 -2 -8 Q-12 -6 -20 0Z" fill="#3f2d3d" />
      <Face x={0} y={6} mood={mood} />
    </g>
  );
}

function Husband({ x, y, mood = 'smile' }: { x: number; y: number; mood?: 'smile' | 'worried' | 'big' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* shirt + pants */}
      <rect x="-18" y="38" width="36" height="40" rx="12" fill="#93c5fd" />
      <path d="M-6 38 L0 48 L6 38" fill="#fff" />
      <rect x="-15" y="74" width="30" height="20" rx="6" fill="#6366f1" />
      <rect x="-12" y="92" width="9" height="12" rx="3" fill="#4338ca" />
      <rect x="3" y="92" width="9" height="12" rx="3" fill="#4338ca" />
      {/* head */}
      <circle cx="0" cy="8" r="20" fill={SKIN} />
      <path d="M-20 4 Q-20 -16 0 -16 Q20 -16 20 4 Q14 -6 4 -4 Q-8 -8 -20 4Z" fill="#2f2433" />
      <Face x={0} y={9} mood={mood} />
    </g>
  );
}

function Basket({ x, y, w = 70, h = 46 }: { x: number; y: number; w?: number; h?: number }) {
  const rows = [10, 20, 30];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0 H${w} L${w - 6} ${h} H6 Z`} fill="#fcd34d" />
      {rows.map((r) => (
        <line key={r} x1={r * 0.15} y1={(r / 40) * h} x2={w - r * 0.15} y2={(r / 40) * h} stroke="#f59e0b" strokeWidth="2" />
      ))}
      <rect x="-3" y="-5" width={w + 6} height="8" rx="4" fill="#f59e0b" />
    </g>
  );
}

function Cloth({ x, y, color, r = 0 }: { x: number; y: number; color: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M-14 -8 L-6 -12 Q0 -8 6 -12 L14 -8 L11 -1 L7 -3 L7 12 L-7 12 L-7 -3 L-11 -1 Z" fill={color} />
    </g>
  );
}

function Receipt({ x, y, amount }: { x: number; y: number; amount: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(6)`}>
      <path d="M0 0 H46 V62 l-6 -4 -6 4 -6 -4 -6 4 -6 -4 -6 4 -5 -4 -5 4 Z" fill="#fff" stroke="#c4b5fd" strokeWidth="2" />
      <text x="23" y="14" textAnchor="middle" fontSize="8" fontWeight="800" fill="#7c3aed" fontFamily="Fredoka, sans-serif">
        {t('BILL', 'বিল')}
      </text>
      <line x1="7" y1="22" x2="39" y2="22" stroke="#e9d5ff" strokeWidth="2" />
      <line x1="7" y1="29" x2="33" y2="29" stroke="#e9d5ff" strokeWidth="2" />
      <text x="23" y="46" textAnchor="middle" fontSize="9" fontWeight="800" fill="#be185d" fontFamily="Nunito, sans-serif">
        {amount}
      </text>
    </g>
  );
}

function Hearts() {
  return (
    <g fill="#f472b6">
      <path d="M200 30c-3-5-11-3-9 3l9 8 9-8c2-6-6-8-9-3z" className="animate-float" />
      <path d="M40 40c-2-3-7-2-6 2l6 5 6-5c1-4-4-5-6-2z" opacity="0.7" />
    </g>
  );
}

export function Cartoon({ scene, amount, className = '' }: { scene: Scene; amount: string; className?: string }) {
  const title: Record<Scene, string> = {
    happy: t('Wife and husband smiling together, all bills paid', 'বউ আর জামাই একসাথে হাসছে, সব বিল শোধ'),
    pending: t('Wife holding up a friendly Payment Pending sign', 'বউ হাসিমুখে "টাকা বাকি" লেখা ধরে আছে'),
    receipt: t('Wife waiting patiently with the laundry bill', 'বউ লন্ড্রির বিল হাতে অপেক্ষা করছে'),
    hiding: t('Husband peeking from behind a laundry basket, hiding from the bill', 'জামাই কাপড়ের ঝুড়ির পেছনে লুকিয়ে উঁকি দিচ্ছে'),
    mountain: t('Husband carrying a mountain of clothes while the bill waits', 'জামাই কাপড়ের পাহাড় বইছে, বিল অপেক্ষা করছে'),
  };
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label={title[scene]}>
      <title>{title[scene]}</title>
      <ellipse cx="120" cy="168" rx="105" ry="9" fill="#ede9fe" />

      {scene === 'happy' && (
        <>
          <Hearts />
          <Wife x={90} y={62} mood="big" />
          <Husband x={150} y={62} mood="big" />
          <path d="M112 112 Q120 104 128 112" stroke="#f472b6" strokeWidth="3" fill="none" />
        </>
      )}

      {scene === 'pending' && (
        <>
          <Wife x={95} y={62} mood="wink" />
          <g className="origin-[165px_70px] animate-wiggle">
            <line x1="165" y1="70" x2="165" y2="150" stroke="#a78bfa" strokeWidth="4" strokeLinecap="round" />
            <rect x="122" y="30" width="86" height="44" rx="10" fill="#fff" stroke="#c4b5fd" strokeWidth="3" />
            <text x="165" y="48" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c3aed" fontFamily="Fredoka, sans-serif">
              {t('PAYMENT', 'টাকা')}
            </text>
            <text x="165" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#db2777" fontFamily="Fredoka, sans-serif">
              {t('PENDING ⏳', 'বাকি ⏳')}
            </text>
          </g>
          <circle cx="116" cy="112" r="5" fill={SKIN} />
          <line x1="116" y1="112" x2="160" y2="110" stroke={SKIN} strokeWidth="6" strokeLinecap="round" />
        </>
      )}

      {scene === 'receipt' && (
        <>
          <Wife x={80} y={62} mood="smile" />
          <Receipt x={108} y={84} amount={amount} />
          <g fontFamily="Fredoka, sans-serif" fontWeight="700" fill="#a78bfa">
            <text x="176" y="58" fontSize="13">tap</text>
            <text x="190" y="76" fontSize="15">tap</text>
            <text x="172" y="96" fontSize="11">tap…</text>
          </g>
          <text x="200" y="138" fontSize="22" className="animate-float">⏰</text>
        </>
      )}

      {scene === 'hiding' && (
        <>
          {/* husband behind basket: only head + hands visible */}
          <g className="animate-float">
            <circle cx="132" cy="92" r="20" fill={SKIN} />
            <path d="M112 88 Q112 68 132 68 Q152 68 152 88 Q146 78 136 80 Q124 76 112 88Z" fill="#2f2433" />
            <Face x={132} y={93} mood="worried" />
            <circle cx="104" cy="112" r="6" fill={SKIN} />
            <circle cx="160" cy="112" r="6" fill={SKIN} />
          </g>
          <Basket x={92} y={110} w={80} h={54} />
          <Cloth x={110} y={106} color="#f9a8d4" r={-15} />
          <Cloth x={150} y={104} color="#bae6fd" r={20} />
          <Receipt x={22} y={70} amount={amount} />
          <text x="186" y="70" fontSize="20" fontWeight="800" fill="#a78bfa" fontFamily="Fredoka, sans-serif">
            {t('shh…', 'চুপ…')}
          </text>
        </>
      )}

      {scene === 'mountain' && (
        <>
          <Husband x={110} y={66} mood="worried" />
          {/* mountain of clothes balanced on his head/arms */}
          <g className="origin-[110px_50px] animate-wiggle">
            <Cloth x={92} y={44} color="#bae6fd" r={-10} />
            <Cloth x={112} y={40} color="#f9a8d4" r={8} />
            <Cloth x={130} y={46} color="#c4b5fd" r={14} />
            <Cloth x={100} y={26} color="#fde68a" r={-4} />
            <Cloth x={122} y={22} color="#a7f3d0" r={10} />
            <Cloth x={110} y={6} color="#fbcfe8" r={-8} />
          </g>
          <Receipt x={170} y={86} amount={amount} />
          <text x="28" y="60" fontSize="22" className="animate-float">😅</text>
        </>
      )}
    </svg>
  );
}

/** Picks a scene from the real balance and how long it has been unpaid. */
export function pickScene(balance: number, overdue: boolean, days: number, dueDays: number): Scene {
  if (balance <= 0) return 'happy';
  if (!overdue) return 'pending';
  if (days <= dueDays * 2) return 'receipt';
  if (days <= dueDays * 3) return 'hiding';
  return 'mountain';
}

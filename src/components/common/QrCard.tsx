import React, { useMemo } from 'react';
import type { Language, LoyaltyTier } from '../../types';
import { formatUZS } from '../../utils/format';
import { BrandLogo } from './BrandLogo';

interface QrCardProps {
  cardNumber: string;
  fullName: string;
  tier: LoyaltyTier;
  cashbackRate: number;
  bonusBalance: number;
  lang: Language;
  hint: string;
}

function generateQrMatrix(seedStr: string, size = 21): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextBit = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return ((hash >>> 0) % 100) < 52;
  };

  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[r0 + r][c0 + c] = edge || inner;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= size - 8;
      const inBL = r >= size - 8 && c < 8;
      if (inTL || inTR || inBL) continue;
      if (r === 6 || c === 6) {
        matrix[r][c] = (r + c) % 2 === 0;
      } else {
        matrix[r][c] = nextBit();
      }
    }
  }
  return matrix;
}

export const QrCard: React.FC<QrCardProps> = ({
  cardNumber,
  fullName,
  tier,
  cashbackRate,
  bonusBalance,
  lang,
  hint,
}) => {
  const matrix = useMemo(() => generateQrMatrix(cardNumber, 21), [cardNumber]);

  const tierAccent =
    tier === 'pro'
      ? { badge: 'bg-[#C8F135] text-[#111315]', label: 'PRO MEMBER' }
      : tier === 'gold'
      ? { badge: 'bg-amber-300 text-[#111315]', label: 'GOLD MEMBER' }
      : { badge: 'bg-neutral-200 text-[#111315]', label: 'SILVER MEMBER' };

  return (
    <div className="bg-[#111315] text-white rounded-xl p-5 sm:p-6 border border-[#262A30] relative overflow-hidden">
      {/* Subtle architectural diagonal stripe */}
      <div
        className="absolute -right-12 -top-12 w-40 h-40 rounded-full opacity-[0.07] pointer-events-none"
        style={{ background: '#C8F135' }}
      />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <BrandLogo dark compact />
          <div className="mt-4 flex items-center gap-2">
            <span className={`text-[10px] font-bold tracking-[0.1em] px-2 py-0.5 rounded ${tierAccent.badge}`}>
              {tierAccent.label}
            </span>
            <span className="text-[11px] font-semibold text-[#C8F135] tabular-nums">
              {cashbackRate}% {lang === 'uz' ? 'keshbek' : 'кэшбэк'}
            </span>
          </div>
          <p className="mt-3 font-display text-lg font-bold tracking-tight truncate">{fullName}</p>
          <p className="text-xs text-neutral-400 tabular-nums tracking-[0.12em] mt-0.5">{cardNumber}</p>
        </div>

        <div className="bg-white p-2.5 rounded-lg shrink-0 shadow-sm">
          <svg
            width="88"
            height="88"
            viewBox="0 0 21 21"
            xmlns="http://www.w3.org/2000/svg"
            shapeRendering="crispEdges"
            aria-label={`QR ${cardNumber}`}
          >
            <rect width="21" height="21" fill="#FFFFFF" />
            {matrix.map((row, r) =>
              row.map((on, c) =>
                on ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#111315" /> : null
              )
            )}
          </svg>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-white/10 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-neutral-400">
            {lang === 'uz' ? 'Bonus balansi' : 'Бонусный баланс'}
          </p>
          <p className="font-display text-2xl font-bold text-[#C8F135] tabular-nums mt-0.5">
            {formatUZS(bonusBalance, lang)}
          </p>
        </div>
        <p className="text-[11px] text-neutral-400 text-right max-w-[140px] leading-snug">{hint}</p>
      </div>
    </div>
  );
};

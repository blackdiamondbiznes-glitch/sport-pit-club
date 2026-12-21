import type { Language, LoyaltySettings, LoyaltyTier } from '../types';

export function formatNumber(value: number): string {
  const rounded = Math.round(value);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatUZS(value: number, lang: Language = 'uz'): string {
  const suffix = lang === 'uz' ? "so'm" : 'сум';
  return `${formatNumber(value)} ${suffix}`;
}

export function formatCompactUZS(value: number, lang: Language = 'uz'): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const mln = (abs / 1_000_000).toFixed(abs >= 100_000_000 ? 0 : 1).replace(/\.0$/, '');
    return `${sign}${mln} ${lang === 'uz' ? 'mln' : 'млн'}`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000)} ${lang === 'uz' ? 'ming' : 'тыс'}`;
  }
  return `${sign}${Math.round(abs)}`;
}

export function formatDateTime(iso: string, lang: Language = 'uz'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getDate()).padStart(2, '0');
  const monthIdx = d.getMonth();
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  const uzMonths = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const ruMonths = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const m = lang === 'uz' ? uzMonths[monthIdx] : ruMonths[monthIdx];
  return `${day} ${m}, ${hours}:${mins}`;
}

export function formatShortDate(iso: string, lang: Language = 'uz'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getDate()).padStart(2, '0');
  const monthIdx = d.getMonth();
  const uzMonths = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const ruMonths = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  return `${day} ${lang === 'uz' ? uzMonths[monthIdx] : ruMonths[monthIdx]}`;
}

export function computeTier(totalSpent: number, settings: LoyaltySettings): LoyaltyTier {
  if (totalSpent >= settings.proThreshold) return 'pro';
  if (totalSpent >= settings.goldThreshold) return 'gold';
  return 'silver';
}

export function getCashbackRate(tier: LoyaltyTier, settings: LoyaltySettings): number {
  if (tier === 'pro') return settings.proCashback;
  if (tier === 'gold') return settings.goldCashback;
  return settings.silverCashback;
}

export function roundToThousand(value: number): number {
  return Math.round(value / 1000) * 1000;
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (cell: string | number) => {
    const s = String(cell ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

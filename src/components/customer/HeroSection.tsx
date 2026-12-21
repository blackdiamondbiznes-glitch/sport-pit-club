import React from 'react';
import { ArrowRight, CreditCard, ShieldCheck, Truck, Percent } from 'lucide-react';
import { HERO_IMAGE } from '../../data/productImages';
import { useApp } from '../../store/AppContext';

interface HeroSectionProps {
  onShopNow: () => void;
  onOpenClub: () => void;
  onApplyBundleFilter: () => void;
  compact?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onShopNow,
  onOpenClub,
  onApplyBundleFilter,
  compact = false,
}) => {
  const { t, state } = useApp();

  if (compact) {
    return (
      <section className="px-3 pt-3 pb-2">
        <div className="relative rounded-xl overflow-hidden bg-[#111315] text-white min-h-[200px] flex items-end border border-[#24272D]">
          <img
            src={HERO_IMAGE}
            alt="Sport Pit Club"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-80"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(17,19,21,0.96) 0%, rgba(17,19,21,0.82) 56%, rgba(17,19,21,0.28) 100%)',
            }}
          />
          <div className="relative z-10 p-4 max-w-[260px]">
            <p className="text-[10px] font-bold tracking-[0.1em] text-[#C8F135] uppercase">
              4 {state.language === 'uz' ? 'ta filial' : 'филиала'} · UZ
            </p>
            <h1 className="font-display text-[22px] font-bold leading-[1.08] mt-1.5">
              {t('heroTitle')}
            </h1>
            <p className="text-[12px] text-neutral-300 mt-1.5 leading-snug">
              {state.language === 'uz'
                ? "10% gacha Sport Pit Club keshbeki va tezkor yetkazish."
                : 'Кэшбэк Sport Pit Club до 10% и быстрая доставка.'}
            </p>
            <button
              type="button"
              onClick={onShopNow}
              className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C8F135] text-[#111315] text-[12px] font-bold cursor-pointer"
            >
              {t('heroCta')}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-4 sm:pt-6 pb-2">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
        {/* Main Editorial Hero Banner */}
        <div className="lg:col-span-8 xl:col-span-9 relative rounded-xl overflow-hidden bg-[#111315] text-white min-h-[320px] sm:min-h-[390px] flex flex-col justify-between border border-[#23262C]">
          <img
            src={HERO_IMAGE}
            alt="Sport Pit Club athletic nutrition lineup"
            className="absolute inset-0 w-full h-full object-cover object-[78%_center] sm:object-right"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(17,19,21,0.97) 0%, rgba(17,19,21,0.88) 44%, rgba(17,19,21,0.38) 76%, rgba(17,19,21,0.12) 100%)',
            }}
          />

          <div className="relative z-10 p-6 sm:p-10 max-w-[540px]">
            <p className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold tracking-[0.12em] text-[#C8F135] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8F135]" />
              {t('heroKicker')}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.03] tracking-[-0.03em] mt-4">
              {t('heroTitle')}
            </h1>
            <p className="text-[14px] sm:text-[15px] text-neutral-300 mt-4 leading-relaxed max-w-[460px]">
              {t('heroSubtitle')}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-[13px] font-bold transition-colors cursor-pointer"
              >
                {t('heroCta')}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenClub}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-[#C8F135]" />
                {t('heroCtaClub')}
              </button>
            </div>
          </div>

          <div className="relative z-10 px-6 sm:px-10 py-4 border-t border-white/10 bg-black/25 flex flex-wrap items-center gap-x-7 gap-y-2 text-[12px]">
            <span className="inline-flex items-center gap-2 text-neutral-200">
              <ShieldCheck className="w-4 h-4 text-[#C8F135]" />
              <strong className="tabular-nums text-white">100%</strong> {t('heroStat1Label')}
            </span>
            <span className="inline-flex items-center gap-2 text-neutral-200">
              <Truck className="w-4 h-4 text-[#C8F135]" />
              <strong className="tabular-nums text-white">90 min</strong> {t('heroStat2Label')}
            </span>
            <span className="inline-flex items-center gap-2 text-neutral-200">
              <Percent className="w-4 h-4 text-[#C8F135]" />
              <strong className="tabular-nums text-white">3–10%</strong> {t('heroStat3Label')}
            </span>
          </div>
        </div>

        {/* Right Editorial Featured Offer Rail */}
        <div className="lg:col-span-4 xl:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onApplyBundleFilter}
            className="group text-left bg-white rounded-xl border border-[#E5E4DF] hover:border-[#111315] p-5 flex flex-col justify-between transition-colors cursor-pointer"
          >
            <div>
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#C8F135] text-[#111315] text-[10px] font-bold uppercase tracking-[0.08em]">
                {t('featuredSave')}
              </span>
              <h2 className="font-display text-xl font-bold text-[#111315] mt-3 leading-tight">
                {t('featuredBundleTitle')}
              </h2>
              <p className="text-[13px] text-[#5A5D63] mt-1.5 leading-snug">
                {t('featuredBundleDesc')}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[#E5E4DF] flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#111315] tabular-nums">
                {state.language === 'uz' ? '-15% chegirma' : 'Скидка -15%'}
              </span>
              <ArrowRight className="w-4 h-4 text-[#111315] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenClub}
            className="group text-left bg-[#111315] text-white rounded-xl border border-[#23262C] hover:border-[#C8F135] p-5 flex flex-col justify-between transition-colors cursor-pointer"
          >
            <div>
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/10 text-[#C8F135] text-[10px] font-bold uppercase tracking-[0.08em]">
                SPORT10
              </span>
              <h2 className="font-display text-xl font-bold mt-3 leading-tight">
                {t('featuredPromoTitle')}
              </h2>
              <p className="text-[13px] text-neutral-300 mt-1.5 leading-snug">
                {t('featuredPromoDesc')}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#C8F135]">
                {t('heroCtaClub')}
              </span>
              <ArrowRight className="w-4 h-4 text-[#C8F135] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};

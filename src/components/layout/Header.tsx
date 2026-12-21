import React from 'react';
import {
  Search,
  ShoppingCart,
  CreditCard,
  Smartphone,
  Monitor,
  Store,
  X,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { BrandLogo } from '../common/BrandLogo';
import { formatCompactUZS } from '../../utils/format';

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  customerTab?: 'store' | 'club';
  onCustomerTabChange?: (tab: 'store' | 'club') => void;
  onOpenCart?: () => void;
  compact?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery = '',
  onSearchChange,
  customerTab = 'store',
  onCustomerTabChange,
  onOpenCart,
  compact = false,
}) => {
  const {
    state,
    t,
    setLanguage,
    setMiniAppMode,
    cartCount,
    activeMember,
  } = useApp();

  const isCustomer = state.role === 'customer';

  return (
    <header
      className={`sticky ${
        compact ? 'top-0' : 'top-10'
      } z-40 bg-[#111315] text-white border-b border-white/10`}
    >
      <div
        className={`${
          compact ? 'px-3 h-13' : 'max-w-[1440px] mx-auto px-3 sm:px-6 h-16'
        } flex items-center justify-between gap-2 sm:gap-4`}
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => isCustomer && onCustomerTabChange?.('store')}
          className="flex items-center gap-3 shrink-0 cursor-pointer text-left"
        >
          <BrandLogo dark compact={compact} />
        </button>

        {/* Search bar (desktop, customer storefront) */}
        {isCustomer && !compact && onSearchChange && (
          <div className="hidden lg:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (customerTab !== 'store') onCustomerTabChange?.('store');
              }}
              placeholder={t('searchPlaceholder')}
              className="w-full h-10 pl-10 pr-8 rounded-lg bg-[#1B1E23] border border-white/10 text-[13px] text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#C8F135] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Customer tabs (store / club) */}
          {isCustomer && !compact && onCustomerTabChange && (
            <div className="hidden sm:flex items-center bg-[#1B1E23] p-0.5 rounded-lg border border-white/10 mr-1">
              <button
                type="button"
                onClick={() => onCustomerTabChange('store')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
                  customerTab === 'store'
                    ? 'bg-white text-[#111315]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                {t('store')}
              </button>
              <button
                type="button"
                onClick={() => onCustomerTabChange('club')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
                  customerTab === 'club'
                    ? 'bg-[#C8F135] text-[#111315]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{t('club')}</span>
                <span
                  className={`hidden xl:inline text-[11px] tabular-nums ${
                    customerTab === 'club' ? 'text-[#111315]/75' : 'text-[#C8F135]'
                  }`}
                >
                  {formatCompactUZS(activeMember.bonusBalance, state.language)}
                </span>
              </button>
            </div>
          )}

          {/* Mini App preview toggle (desktop only, customer role) */}
          {isCustomer && !compact && (
            <button
              type="button"
              onClick={() => setMiniAppMode(!state.miniAppMode)}
              className={`hidden md:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border text-[12px] font-semibold transition-colors cursor-pointer ${
                state.miniAppMode
                  ? 'bg-[#C8F135] text-[#111315] border-[#C8F135]'
                  : 'bg-[#1B1E23] text-neutral-200 border-white/10 hover:border-white/25'
              }`}
              title={t('miniApp')}
            >
              {state.miniAppMode ? (
                <>
                  <Monitor className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">{t('exitMiniApp')}</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">{t('miniApp')}</span>
                </>
              )}
            </button>
          )}

          {/* UZ / RU Language Switcher */}
          <div className="inline-flex items-center bg-[#1B1E23] border border-white/10 rounded-lg p-0.5 h-9">
            <button
              type="button"
              onClick={() => setLanguage('uz')}
              className={`px-2 h-full rounded-[6px] text-[11px] font-bold tracking-wide transition-colors cursor-pointer ${
                state.language === 'uz'
                  ? 'bg-white text-[#111315]'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              UZ
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ru')}
              className={`px-2 h-full rounded-[6px] text-[11px] font-bold tracking-wide transition-colors cursor-pointer ${
                state.language === 'ru'
                  ? 'bg-white text-[#111315]'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              RU
            </button>
          </div>

          {/* Mobile club shortcut */}
          {isCustomer && !compact && onCustomerTabChange && (
            <button
              type="button"
              onClick={() => onCustomerTabChange(customerTab === 'club' ? 'store' : 'club')}
              className={`sm:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg border transition-colors cursor-pointer ${
                customerTab === 'club'
                  ? 'bg-[#C8F135] text-[#111315] border-[#C8F135]'
                  : 'bg-[#1B1E23] text-white border-white/10'
              }`}
              aria-label={t('club')}
            >
              <CreditCard className="w-4 h-4" />
            </button>
          )}

          {/* Cart button */}
          {isCustomer && onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-[13px] font-bold transition-colors cursor-pointer shrink-0"
              aria-label={t('cart')}
            >
              <ShoppingCart className="w-4 h-4" />
              {!compact && <span className="hidden sm:inline">{t('cart')}</span>}
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-[#111315] text-[#C8F135] text-[11px] font-bold tabular-nums">
                {cartCount}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile search bar */}
      {isCustomer && !compact && onSearchChange && customerTab === 'store' && (
        <div className="lg:hidden px-3 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#1B1E23] border border-white/10 text-[13px] text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#C8F135]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

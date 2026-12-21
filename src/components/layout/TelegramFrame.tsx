import React from 'react';
import { Monitor, MoreHorizontal, X, Store, CreditCard, ShoppingCart } from 'lucide-react';
import { useApp } from '../../store/AppContext';

interface TelegramFrameProps {
  children: React.ReactNode;
  customerTab: 'store' | 'club';
  onCustomerTabChange: (tab: 'store' | 'club') => void;
  onOpenCart: () => void;
}

export const TelegramFrame: React.FC<TelegramFrameProps> = ({
  children,
  customerTab,
  onCustomerTabChange,
  onOpenCart,
}) => {
  const { setMiniAppMode, t, cartCount } = useApp();

  return (
    <div className="min-h-[calc(100vh-40px)] bg-[#EAE9E3] py-6 px-3 flex flex-col items-center">
      <div className="w-full max-w-[398px] flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
          <span className="w-2 h-2 rounded-full bg-[#229ED9]" />
          Telegram Mini App · 390px
        </div>
        <button
          type="button"
          onClick={() => setMiniAppMode(false)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315] bg-white border border-[#E5E4DF] px-2.5 py-1 rounded-md hover:bg-[#111315] hover:text-white transition-colors cursor-pointer"
        >
          <Monitor className="w-3.5 h-3.5" />
          {t('exitMiniApp')}
        </button>
      </div>

      {/* Realistic 390px phone shell */}
      <div className="w-[390px] max-w-full bg-[#F7F6F2] rounded-[34px] border-[8px] border-[#111315] shadow-2xl overflow-hidden flex flex-col h-[780px] relative">
        {/* Telegram Mini App native top bar */}
        <div className="bg-[#17212B] text-white px-4 h-12 flex items-center justify-between shrink-0 select-none">
          <button
            type="button"
            onClick={() => setMiniAppMode(false)}
            className="inline-flex items-center gap-1 text-[13px] text-[#6AB2F2] hover:opacity-80 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{t('close')}</span>
          </button>
          <div className="text-center leading-tight">
            <p className="text-[13px] font-semibold">Sport Pit Club</p>
            <p className="text-[10px] text-[#7E92A6]">@sportpitclub_bot · mini app</p>
          </div>
          <MoreHorizontal className="w-4 h-4 text-[#7E92A6]" />
        </div>

        {/* Scrollable Mini App content */}
        <div className="flex-1 overflow-y-auto thin-scroll overflow-x-hidden">
          {children}
        </div>

        {/* Telegram Mini App Bottom Tab Bar */}
        <div className="bg-white border-t border-[#E5E4DF] px-2 py-1.5 flex items-center justify-around shrink-0">
          <button
            type="button"
            onClick={() => onCustomerTabChange('store')}
            className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${
              customerTab === 'store' ? 'text-[#111315]' : 'text-[#888B92]'
            }`}
          >
            <Store className="w-4 h-4" />
            {t('store')}
          </button>
          <button
            type="button"
            onClick={() => onCustomerTabChange('club')}
            className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${
              customerTab === 'club' ? 'text-[#111315]' : 'text-[#888B92]'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            {t('club')}
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg text-[10px] font-semibold text-[#111315] relative cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#C8F135] text-[#111315] text-[9px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
            {t('cart')}
          </button>
        </div>
      </div>
    </div>
  );
};

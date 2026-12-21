import React, { useState } from 'react';
import { Minus, Plus, Trash2, Tag, ShoppingBag, ArrowRight, Check } from 'lucide-react';
import { Modal } from '../common/Modal';
import { resolveProductImage } from '../../data/productImages';
import { getFlavorLabel } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import { formatUZS, getCashbackRate, roundToThousand } from '../../utils/format';

export interface AppliedPromo {
  code: string;
  discountPercent: number;
  discountAmount: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  appliedPromo: AppliedPromo | null;
  onApplyPromo: (promo: AppliedPromo | null) => void;
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  appliedPromo,
  onApplyPromo,
  onProceedCheckout,
}) => {
  const {
    state,
    t,
    activeMember,
    cartSubtotal,
    getCartPrice,
    updateCartQty,
    removeFromCart,
  } = useApp();

  const [promoInput, setPromoInput] = useState(appliedPromo?.code ?? '');
  const [promoError, setPromoError] = useState('');

  const cashbackRate = getCashbackRate(activeMember.tier, state.loyaltySettings);

  // Recalculate discount cleanly based on current subtotal
  const validPromoObj = appliedPromo
    ? state.promoCodes.find((p) => p.code.toUpperCase() === appliedPromo.code.toUpperCase() && p.active)
    : undefined;
  const discountAmount =
    validPromoObj && cartSubtotal >= validPromoObj.minOrder
      ? Math.min(
          roundToThousand((cartSubtotal * validPromoObj.discountPercent) / 100),
          validPromoObj.maxDiscount ?? Infinity
        )
      : 0;

  const total = Math.max(0, cartSubtotal - discountAmount);
  const estimatedCashback = roundToThousand((total * cashbackRate) / 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const found = state.promoCodes.find((p) => p.code.toUpperCase() === code && p.active);
    if (!found || cartSubtotal < found.minOrder) {
      setPromoError(
        `${t('promoInvalid')}${found ? ` (min. ${formatUZS(found.minOrder, state.language)})` : ''}`
      );
      onApplyPromo(null);
      return;
    }
    const amt = Math.min(
      roundToThousand((cartSubtotal * found.discountPercent) / 100),
      found.maxDiscount ?? Infinity
    );
    onApplyPromo({ code: found.code, discountPercent: found.discountPercent, discountAmount: amt });
  };

  return (
    <Modal open={open} onClose={onClose} drawer title={t('cartTitle')} subtitle={`${state.cart.reduce((s, x) => s + x.quantity, 0)} ${t('pcs')}`}>
      {state.cart.length === 0 ? (
        <div className="p-10 text-center flex flex-col items-center justify-center min-h-[380px]">
          <div className="w-14 h-14 rounded-2xl bg-[#F2F1EC] border border-[#E5E4DF] flex items-center justify-center text-[#5A5D63] mb-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="font-display text-lg font-bold text-[#111315]">{t('cartEmpty')}</p>
          <p className="text-sm text-[#5A5D63] mt-1">{t('cartEmptyHint')}</p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#111315] text-white text-sm font-semibold hover:bg-[#23262C] cursor-pointer"
          >
            {t('continueShopping')}
          </button>
        </div>
      ) : (
        <div className="flex flex-col min-h-full">
          {/* Items */}
          <div className="divide-y divide-[#E5E4DF] px-5 flex-1">
            {state.cart.map((ci) => {
              const prod = state.products.find((p) => p.id === ci.productId);
              if (!prod) return null;
              const unitPrice = getCartPrice(ci);
              return (
                <div key={ci.key} className="py-4 flex gap-3.5">
                  <img
                    src={resolveProductImage(prod.image)}
                    alt={prod.name[state.language]}
                    className="w-18 h-18 rounded-lg bg-[#F2F1EC] border border-[#E5E4DF] object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase text-[#5A5D63]">{prod.brand}</p>
                        <p className="font-display text-[14px] font-bold text-[#111315] leading-snug truncate">
                          {prod.name[state.language]}
                        </p>
                        <p className="text-[11.5px] text-[#5A5D63] mt-0.5 tabular-nums">
                          {ci.weight} · {getFlavorLabel(ci.flavor, state.language)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(ci.key)}
                        className="p-1 text-[#888B92] hover:text-red-600 transition-colors shrink-0 cursor-pointer"
                        aria-label={t('remove')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#E5E4DF] rounded-md h-8 bg-[#F7F6F2]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(ci.key, ci.quantity - 1)}
                          className="w-7 h-full flex items-center justify-center hover:bg-[#EAE9E3] rounded-l-md cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">{ci.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(ci.key, ci.quantity + 1)}
                          className="w-7 h-full flex items-center justify-center hover:bg-[#EAE9E3] rounded-r-md cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="font-display text-[14px] font-bold text-[#111315] tabular-nums">
                        {formatUZS(unitPrice * ci.quantity, state.language)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Promo + Summary footer */}
          <div className="p-5 bg-[#F7F6F2] border-t border-[#E5E4DF] space-y-4 shrink-0">
            <form onSubmit={handleApplyPromo} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#5A5D63] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      setPromoError('');
                    }}
                    placeholder={t('promoPlaceholder')}
                    className="w-full h-9 pl-8 pr-3 rounded-lg bg-white border border-[#E5E4DF] text-[13px] font-semibold uppercase tracking-wide focus:outline-none focus:border-[#111315]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-lg bg-[#111315] text-white text-xs font-bold hover:bg-[#23262C] cursor-pointer"
                >
                  {t('apply')}
                </button>
              </div>
              {promoError ? (
                <p className="text-[11px] text-red-600 font-medium">{promoError}</p>
              ) : discountAmount > 0 && validPromoObj ? (
                <div className="flex items-center justify-between text-[11.5px] text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    {t('promoApplied')}: {validPromoObj.code} (-{validPromoObj.discountPercent}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyPromo(null);
                      setPromoInput('');
                    }}
                    className="text-[#5A5D63] hover:text-[#111315] underline cursor-pointer"
                  >
                    {t('remove')}
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-[#5A5D63]">{t('promoHint')}</p>
              )}
            </form>

            <div className="space-y-1.5 text-[13px]">
              <div className="flex justify-between text-[#5A5D63]">
                <span>{t('subtotal')}</span>
                <span className="tabular-nums font-medium text-[#111315]">{formatUZS(cartSubtotal, state.language)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>{t('discount')}</span>
                  <span className="tabular-nums">-{formatUZS(discountAmount, state.language)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A5D63]">
                <span>{t('bonusEarn')} ({cashbackRate}%)</span>
                <span className="tabular-nums font-semibold text-[#111315] bg-[#C8F135]/40 px-1.5 rounded">
                  +{formatUZS(estimatedCashback, state.language)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E5E4DF] flex justify-between items-baseline">
                <span className="font-semibold text-[#111315]">{t('total')}</span>
                <span className="font-display text-xl font-bold text-[#111315] tabular-nums">
                  {formatUZS(total, state.language)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full h-11 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {t('checkoutBtn')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

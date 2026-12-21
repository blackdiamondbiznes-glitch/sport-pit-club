import React, { useEffect, useState } from 'react';
import { MapPin, Truck, CreditCard, Banknote, CheckCircle2, Sparkles, Store } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useApp } from '../../store/AppContext';
import type { FulfillmentType, Order, PaymentMethod } from '../../types';
import { formatUZS, getCashbackRate, roundToThousand } from '../../utils/format';
import type { AppliedPromo } from './CartDrawer';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  appliedPromo: AppliedPromo | null;
  onOrderSuccess: (order: Order) => void;
  onViewOrders: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  onClose,
  appliedPromo,
  onOrderSuccess,
  onViewOrders,
}) => {
  const { state, t, activeMember, cartSubtotal, placeOrder, setRole, setActiveBranchId, pushToast } = useApp();

  const [fulfillment, setFulfillment] = useState<FulfillmentType>('pickup');
  const [branchId, setBranchId] = useState(state.activeBranchId || state.branches[0]?.id || 'chilonzor');
  const [address, setAddress] = useState('');
  const [name, setName] = useState(activeMember.fullName);
  const [phone, setPhone] = useState(activeMember.phone);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [useBonus, setUseBonus] = useState(false);
  const [note, setNote] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPlacedOrder(null);
      setError('');
      setName(activeMember.fullName);
      setPhone(activeMember.phone);
      setBranchId(state.activeBranchId || state.branches[0]?.id || 'chilonzor');
    }
  }, [open, activeMember, state.activeBranchId, state.branches]);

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

  const afterPromo = Math.max(0, cartSubtotal - discountAmount);
  const maxBonusAllowed = Math.min(
    activeMember.bonusBalance,
    roundToThousand((afterPromo * state.loyaltySettings.maxBonusPayPercent) / 100)
  );
  const bonusSpent = useBonus ? maxBonusAllowed : 0;
  const total = Math.max(0, afterPromo - bonusSpent);
  const cashbackRate = getCashbackRate(activeMember.tier, state.loyaltySettings);
  const bonusEarned = roundToThousand((total * cashbackRate) / 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError(state.language === 'uz' ? 'Ism va telefon raqamni kiriting' : 'Укажите имя и номер телефона');
      return;
    }
    if (fulfillment === 'delivery' && !address.trim()) {
      setError(state.language === 'uz' ? 'Yetkazib berish manzilini kiriting' : 'Укажите адрес доставки');
      return;
    }
    const order = placeOrder({
      branchId,
      fulfillment,
      deliveryAddress: address,
      customerName: name,
      customerPhone: phone,
      paymentMethod,
      promoCode: discountAmount > 0 && validPromoObj ? validPromoObj.code : undefined,
      discountAmount,
      bonusSpent,
      note,
    });
    setPlacedOrder(order);
    onOrderSuccess(order);
    pushToast(`${order.orderNumber} — ${t('orderPlacedTitle')}`, 'lime');
  };

  if (placedOrder) {
    const branch = state.branches.find((b) => b.id === placedOrder.branchId);
    return (
      <Modal open={open} onClose={onClose} size="sm">
        <div className="p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#C8F135] text-[#111315] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">{t('orderPlacedTitle')}</h2>
          <p className="text-sm text-[#5A5D63] mt-1.5 leading-relaxed">{t('orderPlacedDesc')}</p>

          <div className="mt-5 bg-[#F7F6F2] border border-[#E5E4DF] rounded-xl p-4 text-left space-y-2 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#5A5D63]">ID</span>
              <span className="font-bold text-[#111315] tabular-nums">{placedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5D63]">{t('branch')}</span>
              <span className="font-semibold text-[#111315]">{branch?.name[state.language]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5D63]">{t('total')}</span>
              <span className="font-display font-bold text-[#111315] tabular-nums">
                {formatUZS(placedOrder.total, state.language)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5D63]">{t('bonusEarn')}</span>
              <span className="font-bold text-emerald-700 tabular-nums">
                +{formatUZS(placedOrder.bonusEarned, state.language)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewOrders();
              }}
              className="w-full h-10 rounded-lg bg-[#111315] text-white text-sm font-bold hover:bg-[#23262C] cursor-pointer"
            >
              {t('viewInOrders')}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveBranchId(placedOrder.branchId);
                onClose();
                setRole('branch_admin');
              }}
              className="w-full h-10 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Store className="w-4 h-4" />
              {state.language === 'uz'
                ? "Filial admini navbatida ko'rish"
                : 'Открыть в очереди филиала'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-9 rounded-lg text-xs font-semibold text-[#5A5D63] hover:text-[#111315] cursor-pointer"
            >
              {t('continueShopping')}
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title={t('checkoutTitle')} size="md">
      <form onSubmit={handleSubmit} className="p-5 space-y-5">
        {/* Fulfillment */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-2">
            {t('fulfillment')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFulfillment('pickup')}
              className={`h-11 rounded-lg border text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                fulfillment === 'pickup'
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#111315] border-[#E5E4DF] hover:border-[#111315]'
              }`}
            >
              <MapPin className="w-4 h-4" />
              {t('pickup')}
            </button>
            <button
              type="button"
              onClick={() => setFulfillment('delivery')}
              className={`h-11 rounded-lg border text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                fulfillment === 'delivery'
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#111315] border-[#E5E4DF] hover:border-[#111315]'
              }`}
            >
              <Truck className="w-4 h-4" />
              {t('delivery')}
            </button>
          </div>
        </div>

        {/* Branch selector */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1.5">
            {t('selectBranch')}
          </label>
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg bg-white border border-[#E5E4DF] text-[13px] font-semibold text-[#111315] focus:outline-none focus:border-[#111315]"
          >
            {state.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name[state.language]} — {b.address[state.language]}
              </option>
            ))}
          </select>
        </div>

        {/* Delivery address */}
        {fulfillment === 'delivery' && (
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1.5">
              {t('deliveryAddress')}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setError('');
              }}
              placeholder={t('addressPlaceholder')}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#E5E4DF] text-[13px] focus:outline-none focus:border-[#111315]"
            />
          </div>
        )}

        {/* Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1.5">
              {t('customerName')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#E5E4DF] text-[13px] focus:outline-none focus:border-[#111315]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1.5">
              {t('customerPhone')}
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#E5E4DF] text-[13px] tabular-nums focus:outline-none focus:border-[#111315]"
            />
          </div>
        </div>

        {/* Payment method */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-2">
            {t('paymentMethod')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`h-10 rounded-lg border text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                paymentMethod === 'card'
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#111315] border-[#E5E4DF]'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              {t('card')}
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`h-10 rounded-lg border text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                paymentMethod === 'cash'
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#111315] border-[#E5E4DF]'
              }`}
            >
              <Banknote className="w-4 h-4" />
              {t('cash')}
            </button>
          </div>
        </div>

        {/* Bonus points toggle */}
        <div className="bg-[#F7F6F2] rounded-xl p-3.5 border border-[#E5E4DF] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#111315] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#111315]" />
              {t('useBonus')}
            </p>
            <p className="text-[11.5px] text-[#5A5D63] mt-0.5 tabular-nums">
              {t('availableBonus')}: <strong>{formatUZS(activeMember.bonusBalance, state.language)}</strong> · {t('maxBonusNote')} {state.loyaltySettings.maxBonusPayPercent}% {t('maxBonusNote2')}
            </p>
          </div>
          <button
            type="button"
            disabled={maxBonusAllowed <= 0}
            onClick={() => setUseBonus((v) => !v)}
            className={`w-12 h-7 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer disabled:opacity-40 ${
              useBonus ? 'bg-[#C8F135]' : 'bg-[#D4D3CD]'
            }`}
            aria-label={t('useBonus')}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-[#111315] transition-transform ${
                useBonus ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Optional note */}
        <div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('orderNote')}
            className="w-full h-9 px-3 rounded-lg bg-white border border-[#E5E4DF] text-[12.5px] focus:outline-none focus:border-[#111315]"
          />
        </div>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        {/* Order Totals */}
        <div className="pt-3 border-t border-[#E5E4DF] space-y-1.5 text-[13px]">
          <div className="flex justify-between text-[#5A5D63]">
            <span>{t('subtotal')}</span>
            <span className="tabular-nums text-[#111315] font-medium">{formatUZS(cartSubtotal, state.language)}</span>
          </div>
          {discountAmount > 0 && validPromoObj && (
            <div className="flex justify-between text-emerald-700">
              <span>{t('discount')} ({validPromoObj.code})</span>
              <span className="tabular-nums font-medium">-{formatUZS(discountAmount, state.language)}</span>
            </div>
          )}
          {bonusSpent > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>{t('bonusUsed')}</span>
              <span className="tabular-nums font-medium">-{formatUZS(bonusSpent, state.language)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#5A5D63]">
            <span>{t('bonusEarn')} ({cashbackRate}%)</span>
            <span className="tabular-nums font-semibold text-[#111315]">+{formatUZS(bonusEarned, state.language)}</span>
          </div>
          <div className="pt-2 border-t border-[#E5E4DF] flex justify-between items-baseline">
            <span className="font-bold text-[#111315]">{t('total')}</span>
            <span className="font-display text-2xl font-bold text-[#111315] tabular-nums">
              {formatUZS(total, state.language)}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full h-11 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-sm font-bold transition-colors cursor-pointer"
        >
          {t('confirmOrder')}
        </button>
      </form>
    </Modal>
  );
};

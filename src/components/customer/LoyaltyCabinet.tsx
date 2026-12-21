import React from 'react';
import { Award, TrendingUp, Package, ArrowLeft, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { QrCard } from '../common/QrCard';
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, TIER_LABELS } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import { formatDateTime, formatUZS, getCashbackRate } from '../../utils/format';

interface LoyaltyCabinetProps {
  onBackToStore: () => void;
  compact?: boolean;
}

export const LoyaltyCabinet: React.FC<LoyaltyCabinetProps> = ({ onBackToStore, compact = false }) => {
  const { state, t, activeMember } = useApp();
  const cashbackRate = getCashbackRate(activeMember.tier, state.loyaltySettings);
  const myOrders = state.orders.filter((o) => o.customerId === activeMember.id);
  const myLogs = state.bonusLogs.filter((l) => l.memberId === activeMember.id).slice(0, 6);

  const nextTarget =
    activeMember.tier === 'silver'
      ? { label: 'Gold', amount: state.loyaltySettings.goldThreshold, prev: 0 }
      : activeMember.tier === 'gold'
      ? { label: 'Pro', amount: state.loyaltySettings.proThreshold, prev: state.loyaltySettings.goldThreshold }
      : null;

  const progressPct = nextTarget
    ? Math.min(100, Math.max(4, Math.round(((activeMember.totalSpent - nextTarget.prev) / (nextTarget.amount - nextTarget.prev)) * 100)))
    : 100;

  return (
    <div className={`${compact ? 'px-3 py-4' : 'max-w-[1440px] mx-auto px-3 sm:px-6 py-6 sm:py-8'}`}>
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A5D63] hover:text-[#111315] mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('store')}
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111315]">
            {t('loyaltyTitle')}
          </h1>
          <p className="text-sm text-[#5A5D63] mt-0.5">{t('loyaltySub')}</p>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-4 sm:gap-6`}>
        {/* Left column: QR Card + Tier Progress + Bonus log */}
        <div className={`${compact ? '' : 'lg:col-span-5'} space-y-4`}>
          <QrCard
            cardNumber={activeMember.cardNumber}
            fullName={activeMember.fullName}
            tier={activeMember.tier}
            cashbackRate={cashbackRate}
            bonusBalance={activeMember.bonusBalance}
            lang={state.language}
            hint={t('qrCardHint')}
          />

          {/* KPI Trio */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-white rounded-xl border border-[#E5E4DF] p-3">
              <Award className="w-4 h-4 text-[#111315] mb-1.5" />
              <p className="text-[11px] text-[#5A5D63]">{t('tier')}</p>
              <p className="font-display text-base font-bold text-[#111315]">
                {TIER_LABELS[activeMember.tier][state.language]}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E4DF] p-3">
              <TrendingUp className="w-4 h-4 text-[#111315] mb-1.5" />
              <p className="text-[11px] text-[#5A5D63]">{t('cashbackRate')}</p>
              <p className="font-display text-base font-bold text-[#111315] tabular-nums">{cashbackRate}%</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E4DF] p-3">
              <Package className="w-4 h-4 text-[#111315] mb-1.5" />
              <p className="text-[11px] text-[#5A5D63]">{t('orders')}</p>
              <p className="font-display text-base font-bold text-[#111315] tabular-nums">{activeMember.ordersCount}</p>
            </div>
          </div>

          {/* Tier progress */}
          <div className="bg-white rounded-xl border border-[#E5E4DF] p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-[#111315]">
                {t('totalSpent')}: <span className="tabular-nums">{formatUZS(activeMember.totalSpent, state.language)}</span>
              </span>
              <span className="font-bold text-[#111315] tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2.5 bg-[#F2F1EC] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C8F135] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11.5px] text-[#5A5D63] mt-2 tabular-nums">
              {nextTarget
                ? `${t('nextTier')} (${nextTarget.label}): ${formatUZS(Math.max(0, nextTarget.amount - activeMember.totalSpent), state.language)}`
                : t('maxTierReached')}
            </p>
          </div>

          {/* Bonus activity */}
          {myLogs.length > 0 && (
            <div className="bg-white rounded-xl border border-[#E5E4DF] p-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-3">
                {state.language === 'uz' ? 'Bonus tarixi' : 'История бонусов'}
              </h3>
              <div className="space-y-2.5">
                {myLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                          log.delta >= 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-neutral-100 text-[#111315]'
                        }`}
                      >
                        {log.delta >= 0 ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-[#111315] truncate">{log.reason[state.language]}</p>
                        <p className="text-[10.5px] text-[#888B92] tabular-nums">
                          {formatDateTime(log.createdAt, state.language)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-bold tabular-nums shrink-0 ${
                        log.delta >= 0 ? 'text-emerald-700' : 'text-[#111315]'
                      }`}
                    >
                      {log.delta >= 0 ? '+' : ''}
                      {formatUZS(log.delta, state.language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Live Order History */}
        <div className={`${compact ? '' : 'lg:col-span-7'}`}>
          <div className="bg-white rounded-xl border border-[#E5E4DF] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E4DF] flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#111315]">{t('orderHistory')}</h2>
              <span className="text-xs text-[#5A5D63] tabular-nums font-medium">{myOrders.length} {t('orders').toLowerCase()}</span>
            </div>

            {myOrders.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5A5D63]">{t('noOrdersYet')}</div>
            ) : (
              <div className="divide-y divide-[#E5E4DF]">
                {myOrders.map((order) => {
                  const branch = state.branches.find((b) => b.id === order.branchId);
                  return (
                    <div key={order.id} className="p-4 sm:p-5 hover:bg-[#FAF9F6] transition-colors">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="font-display text-sm font-bold text-[#111315] tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-bold ${ORDER_STATUS_STYLES[order.status]}`}
                          >
                            {ORDER_STATUS_LABELS[order.status][state.language]}
                          </span>
                        </div>
                        <span className="text-xs text-[#5A5D63] tabular-nums">
                          {formatDateTime(order.createdAt, state.language)}
                        </span>
                      </div>

                      <div className="mt-2.5 space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={`${item.productId}-${idx}`} className="flex justify-between gap-3 text-[12.5px]">
                            <span className="text-[#111315] truncate">
                              {item.name[state.language]} <span className="text-[#5A5D63]">× {item.quantity} ({item.weight})</span>
                            </span>
                            <span className="tabular-nums text-[#5A5D63] shrink-0">
                              {formatUZS(item.unitPrice * item.quantity, state.language)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 pt-3 border-t border-[#E5E4DF] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[#5A5D63]">
                          {branch?.name[state.language]} · {order.fulfillment === 'pickup' ? t('pickup') : t('delivery')}
                        </span>
                        <div className="flex items-center gap-3">
                          {order.status !== 'cancelled' && (
                            <span
                              className={`tabular-nums font-semibold ${
                                order.bonusAwarded ? 'text-emerald-700' : 'text-[#5A5D63]'
                              }`}
                            >
                              {order.bonusAwarded
                                ? `${t('bonusCredited')}: +${formatUZS(order.bonusEarned, state.language)}`
                                : `+${formatUZS(order.bonusEarned, state.language)} (${t('bonusPending')})`}
                            </span>
                          )}
                          <span className="font-display text-sm font-bold text-[#111315] tabular-nums">
                            {formatUZS(order.total, state.language)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

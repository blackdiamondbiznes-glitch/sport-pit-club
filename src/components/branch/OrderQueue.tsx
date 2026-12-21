import React, { useState } from 'react';
import { ArrowRight, XCircle, RotateCcw, MapPin, Truck, Phone } from 'lucide-react';
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, getFlavorLabel } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import type { Order, OrderStatus } from '../../types';
import { formatDateTime, formatUZS } from '../../utils/format';

interface OrderQueueProps {
  branchId: string;
}

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  new: 'preparing',
  preparing: 'delivering',
  delivering: 'completed',
};

export const OrderQueue: React.FC<OrderQueueProps> = ({ branchId }) => {
  const { state, t, updateOrderStatus, pushToast } = useApp();
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');

  const branchOrders = state.orders.filter((o) => o.branchId === branchId);
  const filtered =
    statusFilter === 'all' ? branchOrders : branchOrders.filter((o) => o.status === statusFilter);

  const counts: Record<'all' | OrderStatus, number> = {
    all: branchOrders.length,
    new: branchOrders.filter((o) => o.status === 'new').length,
    preparing: branchOrders.filter((o) => o.status === 'preparing').length,
    delivering: branchOrders.filter((o) => o.status === 'delivering').length,
    completed: branchOrders.filter((o) => o.status === 'completed').length,
    cancelled: branchOrders.filter((o) => o.status === 'cancelled').length,
  };

  const handleStatusChange = (order: Order, next: OrderStatus) => {
    updateOrderStatus(order.id, next);
    pushToast(
      `${order.orderNumber}: ${ORDER_STATUS_LABELS[next][state.language]}`,
      next === 'completed' ? 'lime' : 'dark'
    );
  };

  const statuses: ('all' | OrderStatus)[] = ['all', 'new', 'preparing', 'delivering', 'completed', 'cancelled'];

  return (
    <div className="space-y-4">
      {/* Status Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {statuses.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#111315] border-[#E5E4DF] hover:border-[#111315]'
              }`}
            >
              <span>{st === 'all' ? t('allStatuses') : ORDER_STATUS_LABELS[st][state.language]}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                  active
                    ? 'bg-[#C8F135] text-[#111315]'
                    : st === 'new' && counts.new > 0
                    ? 'bg-[#C8F135] text-[#111315]'
                    : 'bg-[#F2F1EC] text-[#5A5D63]'
                }`}
              >
                {counts[st]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5E4DF] p-10 text-center text-sm text-[#5A5D63]">
          {t('noOrdersYet')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filtered.map((order) => {
            const next = NEXT_STATUS[order.status];
            return (
              <div
                key={order.id}
                className={`bg-white rounded-xl border p-4 sm:p-5 transition-colors ${
                  order.status === 'new' ? 'border-[#111315]' : 'border-[#E5E4DF]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-[#111315] tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-bold ${ORDER_STATUS_STYLES[order.status]}`}
                      >
                        {ORDER_STATUS_LABELS[order.status][state.language]}
                      </span>
                      <span className="text-xs text-[#5A5D63] tabular-nums">
                        {formatDateTime(order.createdAt, state.language)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5D63]">
                      <span className="font-semibold text-[#111315]">{order.customerName}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="w-3 h-3" />
                        {order.customerPhone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {order.fulfillment === 'pickup' ? (
                          <MapPin className="w-3 h-3" />
                        ) : (
                          <Truck className="w-3 h-3" />
                        )}
                        {order.fulfillment === 'pickup' ? t('pickup') : order.deliveryAddress || t('delivery')}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-lg font-bold text-[#111315] tabular-nums">
                      {formatUZS(order.total, state.language)}
                    </p>
                    <p className="text-[11px] text-[#5A5D63]">
                      {order.paymentMethod === 'card' ? t('card') : t('cash')}
                      {order.promoCode ? ` · ${order.promoCode}` : ''}
                    </p>
                  </div>
                </div>

                {/* Items summary */}
                <div className="mt-3 pt-3 border-t border-[#E5E4DF] flex flex-wrap gap-2">
                  {order.items.map((it, idx) => (
                    <span
                      key={`${it.productId}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F7F6F2] border border-[#E5E4DF] text-[12px] text-[#111315]"
                    >
                      <strong className="tabular-nums">{it.quantity}×</strong>
                      <span>{it.name[state.language]}</span>
                      <span className="text-[#5A5D63] text-[11px]">
                        ({it.weight}, {getFlavorLabel(it.flavor, state.language)})
                      </span>
                    </span>
                  ))}
                </div>

                {/* Action buttons */}
                <div className="mt-4 pt-3 border-t border-[#E5E4DF] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11.5px] text-[#5A5D63] tabular-nums">
                    {t('bonusEarn')}: <strong className={order.bonusAwarded ? 'text-emerald-700' : 'text-[#111315]'}>
                      +{formatUZS(order.bonusEarned, state.language)}
                    </strong>
                    {order.bonusAwarded ? ` (${t('bonusCredited')})` : ''}
                    {order.bonusSpent > 0 ? ` · ${t('bonusUsed')}: -${formatUZS(order.bonusSpent, state.language)}` : ''}
                  </span>

                  <div className="flex items-center gap-2">
                    {next && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order, next)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>{ORDER_STATUS_LABELS[next][state.language]}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {order.status !== 'cancelled' && order.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order, 'cancelled')}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#E5E4DF] text-[#5A5D63] hover:text-red-600 hover:border-red-200 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {t('cancel')}
                      </button>
                    )}
                    {order.status === 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order, 'new')}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#E5E4DF] text-[#111315] hover:bg-[#F7F6F2] text-xs font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {t('restore')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

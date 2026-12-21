import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ShoppingBag, Wallet, TrendingUp, Package } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { resolveProductImage } from '../../data/productImages';
import { formatCompactUZS, formatUZS } from '../../utils/format';

interface BranchAnalyticsProps {
  branchId: string;
}

export const BranchAnalytics: React.FC<BranchAnalyticsProps> = ({ branchId }) => {
  const { state, t } = useApp();
  const branchOrders = state.orders.filter((o) => o.branchId === branchId && o.status !== 'cancelled');
  const last14 = state.dailyRevenue.slice(-14).map((pt) => {
    const b = pt.branches[branchId] ?? { revenue: 0, orders: 0, profit: 0 };
    return { label: pt.label, revenue: b.revenue, orders: b.orders, profit: b.profit };
  });
  const last7 = last14.slice(-7);
  const weekRevenue = last7.reduce((s, d) => s + d.revenue, 0);
  const weekOrders = last7.reduce((s, d) => s + d.orders, 0);
  const todayOrders = last14[last14.length - 1]?.orders ?? 0;
  const avgCheck = weekOrders > 0 ? Math.round(weekRevenue / weekOrders) : 0;

  const topProducts = [...state.products]
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-[#E5E4DF] p-4">
          <div className="flex items-center justify-between text-[#5A5D63] mb-2">
            <span className="text-xs font-medium">{t('todayOrders')}</span>
            <ShoppingBag className="w-4 h-4 text-[#111315]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums">{todayOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E4DF] p-4">
          <div className="flex items-center justify-between text-[#5A5D63] mb-2">
            <span className="text-xs font-medium">{t('weekRevenue')}</span>
            <Wallet className="w-4 h-4 text-[#111315]" />
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold text-[#111315] tabular-nums">
            {formatCompactUZS(weekRevenue, state.language)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E4DF] p-4">
          <div className="flex items-center justify-between text-[#5A5D63] mb-2">
            <span className="text-xs font-medium">{t('avgCheck')}</span>
            <TrendingUp className="w-4 h-4 text-[#111315]" />
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold text-[#111315] tabular-nums">
            {formatCompactUZS(avgCheck, state.language)}
          </p>
        </div>
        <div className="bg-[#111315] text-white rounded-xl border border-[#23262C] p-4">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-medium">{t('orders')} (live)</span>
            <Package className="w-4 h-4 text-[#C8F135]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#C8F135] tabular-nums">{branchOrders.length}</p>
        </div>
      </div>

      {/* Chart + Top Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#E5E4DF] p-5">
          <h3 className="font-display text-base font-bold text-[#111315] mb-4">
            {t('dailyOrdersChart')}
          </h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last14} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5A5D63' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactUZS(v, state.language)}
                  tick={{ fontSize: 11, fill: '#5A5D63' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [formatUZS(Number(value), state.language), t('revenue')]}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E5E4DF',
                    backgroundColor: '#111315',
                    color: '#fff',
                    fontSize: 12,
                  }}
                  itemStyle={{ color: '#C8F135' }}
                />
                <Bar dataKey="revenue" fill="#111315" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E5E4DF] p-5">
          <h3 className="font-display text-base font-bold text-[#111315] mb-3">
            {t('topProducts')}
          </h3>
          <div className="divide-y divide-[#E5E4DF]">
            {topProducts.map((p, idx) => (
              <div key={p.id} className="py-2.5 flex items-center gap-3">
                <span className="text-xs font-bold text-[#888B92] tabular-nums w-4">{idx + 1}</span>
                <img
                  src={resolveProductImage(p.image)}
                  alt={p.name[state.language]}
                  className="w-9 h-9 rounded-lg bg-[#F2F1EC] border border-[#E5E4DF] object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-[#111315] truncate">{p.name[state.language]}</p>
                  <p className="text-[11px] text-[#5A5D63] tabular-nums">{p.soldCount} {t('pcs')}</p>
                </div>
                <span className="text-xs font-bold text-[#111315] tabular-nums shrink-0">
                  {formatCompactUZS(p.price, state.language)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Wallet, TrendingUp, ShoppingBag, Percent, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { formatCompactUZS, formatUZS } from '../../utils/format';

export const ExecutiveOverview: React.FC = () => {
  const { state, t, setRole, setActiveBranchId } = useApp();

  const stats = useMemo(() => {
    const branchTotals = state.branches.map((branch) => {
      let revenue = 0;
      let orders = 0;
      let grossProfit = 0;
      for (const pt of state.dailyRevenue) {
        const b = pt.branches[branch.id];
        if (!b) continue;
        revenue += b.revenue;
        orders += b.orders;
        grossProfit += b.profit;
      }
      const netProfit = Math.max(0, grossProfit - branch.rentAndOps);
      const netMarginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;
      const avgCheck = orders > 0 ? Math.round(revenue / orders) : 0;
      const targetPct = branch.monthlyTarget > 0 ? Math.round((revenue / branch.monthlyTarget) * 100) : 0;
      return {
        branch,
        revenue,
        orders,
        grossProfit,
        netProfit,
        netMarginPct,
        avgCheck,
        targetPct,
      };
    });

    const totalRevenue = branchTotals.reduce((s, b) => s + b.revenue, 0);
    const totalOrders = branchTotals.reduce((s, b) => s + b.orders, 0);
    const totalNetProfit = branchTotals.reduce((s, b) => s + b.netProfit, 0);
    const netMarginPct = totalRevenue > 0 ? (totalNetProfit / totalRevenue) * 100 : 0;
    const avgCheck = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    const chartData = state.dailyRevenue.map((pt) => {
      let rev = 0;
      let prof = 0;
      for (const b of state.branches) {
        rev += pt.branches[b.id]?.revenue ?? 0;
        prof += pt.branches[b.id]?.profit ?? 0;
      }
      return { label: pt.label, revenue: rev, profit: prof };
    });

    return {
      branchTotals: [...branchTotals].sort((a, b) => b.revenue - a.revenue),
      totalRevenue,
      totalOrders,
      totalNetProfit,
      netMarginPct,
      avgCheck,
      chartData,
    };
  }, [state.branches, state.dailyRevenue]);

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#111315] text-white rounded-xl border border-[#23262C] p-4 sm:p-5">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-medium">{t('totalRevenue')}</span>
            <Wallet className="w-4 h-4 text-[#C8F135]" />
          </div>
          <p className="font-display text-2xl sm:text-[28px] font-bold text-white tabular-nums leading-tight">
            {formatCompactUZS(stats.totalRevenue, state.language)}
          </p>
          <p className="text-[11px] text-[#C8F135] font-semibold tabular-nums mt-1.5">
            +16.8% {state.language === 'uz' ? 'o‘tgan oyga nisbatan' : 'к прошлому месяцу'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E4DF] p-4 sm:p-5">
          <div className="flex items-center justify-between text-[#5A5D63] mb-2">
            <span className="text-xs font-medium">{t('netMargin')}</span>
            <Percent className="w-4 h-4 text-[#111315]" />
          </div>
          <p className="font-display text-2xl sm:text-[28px] font-bold text-[#111315] tabular-nums leading-tight">
            {stats.netMarginPct.toFixed(1)}%
          </p>
          <p className="text-[11px] text-[#5A5D63] tabular-nums mt-1.5">
            {formatCompactUZS(stats.totalNetProfit, state.language)} {state.language === 'uz' ? 'sof foyda' : 'чистой прибыли'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E4DF] p-4 sm:p-5">
          <div className="flex items-center justify-between text-[#5A5D63] mb-2">
            <span className="text-xs font-medium">{t('totalOrders')}</span>
            <ShoppingBag className="w-4 h-4 text-[#111315]" />
          </div>
          <p className="font-display text-2xl sm:text-[28px] font-bold text-[#111315] tabular-nums leading-tight">
            {stats.totalOrders}
          </p>
          <p className="text-[11px] text-[#5A5D63] tabular-nums mt-1.5">
            {state.orders.filter((o) => o.status === 'new').length} {state.language === 'uz' ? 'yangi navbatda' : 'новых в очереди'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E4DF] p-4 sm:p-5">
          <div className="flex items-center justify-between text-[#5A5D63] mb-2">
            <span className="text-xs font-medium">{t('avgCheck')}</span>
            <TrendingUp className="w-4 h-4 text-[#111315]" />
          </div>
          <p className="font-display text-2xl sm:text-[28px] font-bold text-[#111315] tabular-nums leading-tight">
            {formatCompactUZS(stats.avgCheck, state.language)}
          </p>
          <p className="text-[11px] text-emerald-700 font-semibold tabular-nums mt-1.5">
            {state.members.length} {state.language === 'uz' ? 'klub aʼzosi' : 'участников клуба'}
          </p>
        </div>
      </div>

      {/* 30-Day Revenue & Profit Chart */}
      <div className="bg-white rounded-xl border border-[#E5E4DF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-lg font-bold text-[#111315]">
            {state.language === 'uz' ? '30 kunlik tushum va yalpi foyda' : 'Выручка и валовая прибыль за 30 дней'}
          </h2>
          <div className="flex items-center gap-4 text-xs font-medium text-[#5A5D63]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#111315]" />
              {t('revenue')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#C8F135]" />
              {state.language === 'uz' ? 'Yalpi foyda' : 'Прибыль'}
            </span>
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.chartData} margin={{ top: 6, right: 8, left: -4, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#111315" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#111315" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C8F135" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#C8F135" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" vertical={false} />
              <XAxis
                dataKey="label"
                interval={3}
                tick={{ fontSize: 11, fill: '#5A5D63' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatCompactUZS(v, state.language)}
                tick={{ fontSize: 11, fill: '#5A5D63' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  formatUZS(Number(value), state.language),
                  name === 'revenue' ? t('revenue') : state.language === 'uz' ? 'Foyda' : 'Прибыль',
                ]}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #2A2E35',
                  backgroundColor: '#111315',
                  color: '#fff',
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#111315"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#revGrad)"
              />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#9BC318"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#profGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Branch Leaderboard */}
      <div className="bg-white rounded-xl border border-[#E5E4DF] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E4DF] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#111315]">{t('branchLeaderboard')}</h2>
          <span className="text-xs text-[#5A5D63] tabular-nums">4 {t('branch').toLowerCase()}</span>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#F7F6F2] border-b border-[#E5E4DF] text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63]">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-3">{t('branch')}</th>
                <th className="py-3 px-3 text-right">{t('revenue')}</th>
                <th className="py-3 px-3 text-right">{t('orders')}</th>
                <th className="py-3 px-3 text-right">{t('avgCheck')}</th>
                <th className="py-3 px-3 text-right">{t('netMargin')}</th>
                <th className="py-3 px-3 text-right">{t('growth')}</th>
                <th className="py-3 px-4 text-right">{t('target')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4DF] text-[13px]">
              {stats.branchTotals.map((row, idx) => (
                <tr key={row.branch.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-3.5 px-4 font-bold tabular-nums text-[#5A5D63]">{idx + 1}</td>
                  <td className="py-3.5 px-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBranchId(row.branch.id);
                        setRole('branch_admin');
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#111315] hover:underline cursor-pointer"
                    >
                      <span>{row.branch.name[state.language]}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#5A5D63]" />
                    </button>
                    <p className="text-[11px] text-[#5A5D63]">{row.branch.managerName}</p>
                  </td>
                  <td className="py-3.5 px-3 text-right font-display font-bold text-[#111315] tabular-nums">
                    {formatUZS(row.revenue, state.language)}
                  </td>
                  <td className="py-3.5 px-3 text-right tabular-nums text-[#111315] font-medium">
                    {row.orders}
                  </td>
                  <td className="py-3.5 px-3 text-right tabular-nums text-[#5A5D63]">
                    {formatCompactUZS(row.avgCheck, state.language)}
                  </td>
                  <td className="py-3.5 px-3 text-right tabular-nums font-bold text-[#111315]">
                    {row.netMarginPct.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <span className="inline-flex px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold tabular-nums">
                      +{row.branch.growthPercent.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-20 h-2 bg-[#F2F1EC] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C8F135] rounded-full"
                          style={{ width: `${Math.min(100, row.targetPct)}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold tabular-nums text-[#111315] w-9 text-right">
                        {row.targetPct}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

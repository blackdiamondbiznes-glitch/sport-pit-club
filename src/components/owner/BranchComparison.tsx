import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { formatCompactUZS, formatUZS } from '../../utils/format';

export const BranchComparison: React.FC = () => {
  const { state, t, setActiveBranchId, setRole } = useApp();

  const data = useMemo(() => {
    return state.branches.map((branch) => {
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
      const lowStock = state.products.filter((p) => (p.stockByBranch[branch.id] ?? 0) <= 5).length;
      const activeQueue = state.orders.filter(
        (o) => o.branchId === branch.id && o.status !== 'completed' && o.status !== 'cancelled'
      ).length;
      return {
        branch,
        name: branch.name[state.language],
        revenue,
        target: branch.monthlyTarget,
        orders,
        grossProfit,
        netProfit,
        margin: revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : '0.0',
        lowStock,
        activeQueue,
      };
    });
  }, [state.branches, state.dailyRevenue, state.products, state.orders, state.language]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#E5E4DF] p-5">
        <h2 className="font-display text-lg font-bold text-[#111315] mb-4">
          {state.language === 'uz' ? 'Filiallar tushumi va oylik reja' : 'Выручка филиалов и месячный план'}
        </h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 6, right: 12, left: -4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#111315' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v) => formatCompactUZS(v, state.language)}
                tick={{ fontSize: 11, fill: '#5A5D63' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: unknown) => formatUZS(Number(value), state.language)}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #2A2E35',
                  backgroundColor: '#111315',
                  color: '#fff',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="revenue" name={t('revenue')} fill="#111315" radius={[5, 5, 0, 0]} />
              <Bar dataKey="target" name={t('target')} fill="#C8F135" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.map((row) => (
          <div key={row.branch.id} className="bg-white rounded-xl border border-[#E5E4DF] p-5 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5A5D63] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {row.branch.code}
                </p>
                <h3 className="font-display text-xl font-bold text-[#111315] mt-0.5">{row.name}</h3>
                <p className="text-xs text-[#5A5D63] mt-0.5">{row.branch.address[state.language]}</p>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold tabular-nums shrink-0">
                +{row.branch.growthPercent}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mt-5">
              <div className="bg-[#F7F6F2] rounded-lg p-3 border border-[#E5E4DF]">
                <p className="text-[11px] text-[#5A5D63]">{t('revenue')}</p>
                <p className="font-display text-base font-bold text-[#111315] tabular-nums mt-0.5">
                  {formatCompactUZS(row.revenue, state.language)}
                </p>
              </div>
              <div className="bg-[#F7F6F2] rounded-lg p-3 border border-[#E5E4DF]">
                <p className="text-[11px] text-[#5A5D63]">{t('netMargin')}</p>
                <p className="font-display text-base font-bold text-[#111315] tabular-nums mt-0.5">
                  {row.margin}%
                </p>
              </div>
              <div className="bg-[#F7F6F2] rounded-lg p-3 border border-[#E5E4DF]">
                <p className="text-[11px] text-[#5A5D63]">{t('orders')}</p>
                <p className="font-display text-base font-bold text-[#111315] tabular-nums mt-0.5">
                  {row.orders}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E5E4DF] flex items-center justify-between text-xs">
              <div className="flex items-center gap-3 text-[#5A5D63]">
                <span>
                  {state.language === 'uz' ? 'Faol navbat' : 'В очереди'}:{' '}
                  <strong className="text-[#111315] tabular-nums">{row.activeQueue}</strong>
                </span>
                <span>
                  {t('lowStock')}:{' '}
                  <strong className={`tabular-nums ${row.lowStock > 0 ? 'text-amber-700' : 'text-[#111315]'}`}>
                    {row.lowStock}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveBranchId(row.branch.id);
                  setRole('branch_admin');
                }}
                className="inline-flex items-center gap-1 font-bold text-[#111315] hover:underline cursor-pointer"
              >
                {state.language === 'uz' ? 'Filialga o‘tish' : 'Открыть'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Download } from 'lucide-react';
import { CATEGORY_LABELS, ORDER_STATUS_LABELS } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import { downloadCSV, formatCompactUZS, formatUZS } from '../../utils/format';

export const FinanceReport: React.FC = () => {
  const { state, t, pushToast } = useApp();

  const summary = useMemo(() => {
    const branchRows = state.branches.map((branch) => {
      let revenue = 0;
      let grossProfit = 0;
      let orders = 0;
      for (const pt of state.dailyRevenue) {
        const b = pt.branches[branch.id];
        if (!b) continue;
        revenue += b.revenue;
        grossProfit += b.profit;
        orders += b.orders;
      }
      const cogs = Math.max(0, revenue - grossProfit);
      const netProfit = Math.max(0, grossProfit - branch.rentAndOps);
      return { branch, revenue, cogs, grossProfit, ops: branch.rentAndOps, netProfit, orders };
    });

    const cardTotal = state.orders
      .filter((o) => o.status !== 'cancelled' && o.paymentMethod === 'card')
      .reduce((s, o) => s + o.total, 0);
    const cashTotal = state.orders
      .filter((o) => o.status !== 'cancelled' && o.paymentMethod === 'cash')
      .reduce((s, o) => s + o.total, 0);

    const catMap = new Map<string, number>();
    for (const p of state.products) {
      const rev = p.soldCount * p.price;
      catMap.set(p.category, (catMap.get(p.category) ?? 0) + rev);
    }
    const categoryData = Array.from(catMap.entries())
      .map(([cat, value]) => ({
        name: CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS]?.[state.language] ?? cat,
        value,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      branchRows,
      totals: {
        revenue: branchRows.reduce((s, r) => s + r.revenue, 0),
        cogs: branchRows.reduce((s, r) => s + r.cogs, 0),
        grossProfit: branchRows.reduce((s, r) => s + r.grossProfit, 0),
        ops: branchRows.reduce((s, r) => s + r.ops, 0),
        netProfit: branchRows.reduce((s, r) => s + r.netProfit, 0),
      },
      paymentData: [
        { name: t('card'), value: cardTotal },
        { name: t('cash'), value: cashTotal },
      ],
      categoryData,
    };
  }, [state.branches, state.dailyRevenue, state.orders, state.products, state.language, t]);

  const handleExportOrders = () => {
    const headers = ['Order', 'Date', 'Branch', 'Customer', 'Phone', 'Payment', 'Status', 'Subtotal UZS', 'Discount UZS', 'Bonus Spent', 'Total UZS'];
    const rows = state.orders.map((o) => {
      const b = state.branches.find((x) => x.id === o.branchId);
      return [
        o.orderNumber,
        o.createdAt.slice(0, 16).replace('T', ' '),
        b?.name[state.language] ?? o.branchId,
        o.customerName,
        o.customerPhone,
        o.paymentMethod,
        ORDER_STATUS_LABELS[o.status][state.language],
        o.subtotal,
        o.discountAmount,
        o.bonusSpent,
        o.total,
      ];
    });
    downloadCSV('sport-pit-club-orders.csv', headers, rows);
    pushToast('sport-pit-club-orders.csv', 'lime');
  };

  const handleExportBranches = () => {
    const headers = ['Branch', 'Orders', 'Revenue UZS', 'COGS UZS', 'Gross Profit UZS', 'Fixed Ops UZS', 'Net Profit UZS'];
    const rows = summary.branchRows.map((r) => [
      r.branch.name[state.language],
      r.orders,
      r.revenue,
      r.cogs,
      r.grossProfit,
      r.ops,
      r.netProfit,
    ]);
    downloadCSV('sport-pit-club-branches-finance.csv', headers, rows);
    pushToast('sport-pit-club-branches-finance.csv', 'lime');
  };

  const PIE_COLORS = ['#111315', '#C8F135'];

  return (
    <div className="space-y-5">
      {/* Export Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#E5E4DF] p-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111315]">
            {state.language === 'uz' ? 'Moliyaviy hisobot (30 kun)' : 'Финансовый отчёт (30 дней)'}
          </h2>
          <p className="text-xs text-[#5A5D63]">
            {state.language === 'uz' ? 'Barcha ko‘rsatkichlar O‘zbekiston so‘mida (UZS)' : 'Все показатели указаны в узбекских сумах (UZS)'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportOrders}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportOrdersCsv')}
          </button>
          <button
            type="button"
            onClick={handleExportBranches}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#111315] hover:bg-[#23262C] text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportBranchesCsv')}
          </button>
        </div>
      </div>

      {/* P&L Table */}
      <div className="bg-white rounded-xl border border-[#E5E4DF] overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-[#F7F6F2] border-b border-[#E5E4DF] text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63]">
                <th className="py-3 px-4">{t('branch')}</th>
                <th className="py-3 px-3 text-right">{t('revenue')}</th>
                <th className="py-3 px-3 text-right">{t('costPrice')}</th>
                <th className="py-3 px-3 text-right">{state.language === 'uz' ? 'Yalpi foyda' : 'Валовая'}</th>
                <th className="py-3 px-3 text-right">{state.language === 'uz' ? 'Ijara / Ops' : 'Аренда / Ops'}</th>
                <th className="py-3 px-4 text-right">{state.language === 'uz' ? 'Sof foyda' : 'Чистая прибыль'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4DF] text-[13px]">
              {summary.branchRows.map((r) => (
                <tr key={r.branch.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-4 font-semibold text-[#111315]">{r.branch.name[state.language]}</td>
                  <td className="py-3 px-3 text-right tabular-nums font-semibold text-[#111315]">
                    {formatUZS(r.revenue, state.language)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-[#5A5D63]">
                    -{formatUZS(r.cogs, state.language)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-medium text-[#111315]">
                    {formatUZS(r.grossProfit, state.language)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-[#5A5D63]">
                    -{formatUZS(r.ops, state.language)}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-bold text-emerald-700">
                    {formatUZS(r.netProfit, state.language)}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#111315] text-white font-bold">
                <td className="py-3.5 px-4">{t('total')}</td>
                <td className="py-3.5 px-3 text-right tabular-nums">{formatUZS(summary.totals.revenue, state.language)}</td>
                <td className="py-3.5 px-3 text-right tabular-nums text-neutral-300">-{formatUZS(summary.totals.cogs, state.language)}</td>
                <td className="py-3.5 px-3 text-right tabular-nums">{formatUZS(summary.totals.grossProfit, state.language)}</td>
                <td className="py-3.5 px-3 text-right tabular-nums text-neutral-300">-{formatUZS(summary.totals.ops, state.language)}</td>
                <td className="py-3.5 px-4 text-right tabular-nums text-[#C8F135]">{formatUZS(summary.totals.netProfit, state.language)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E4DF] p-5">
          <h3 className="font-display text-base font-bold text-[#111315] mb-4">{t('categoryRevenue')}</h3>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.categoryData} layout="vertical" margin={{ top: 0, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => formatCompactUZS(v, state.language)}
                  tick={{ fontSize: 11, fill: '#5A5D63' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={105}
                  tick={{ fontSize: 11.5, fill: '#111315' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v: unknown) => formatUZS(Number(v), state.language)}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #2A2E35',
                    backgroundColor: '#111315',
                    color: '#fff',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" fill="#111315" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E4DF] p-5 flex flex-col">
          <h3 className="font-display text-base font-bold text-[#111315] mb-4">{t('paymentBreakdown')}</h3>
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {summary.paymentData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: unknown) => formatUZS(Number(v), state.language)}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #2A2E35',
                    backgroundColor: '#111315',
                    color: '#fff',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-xs font-semibold">
            {summary.paymentData.map((entry, idx) => (
              <span key={entry.name} className="inline-flex items-center gap-2 text-[#111315]">
                <span className="w-3 h-3 rounded-sm" style={{ background: PIE_COLORS[idx] }} />
                {entry.name}: <span className="tabular-nums text-[#5A5D63]">{formatCompactUZS(entry.value, state.language)}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

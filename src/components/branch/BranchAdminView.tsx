import React, { useState } from 'react';
import { ClipboardList, Boxes, Users, LineChart, MapPin } from 'lucide-react';
import { Header } from '../layout/Header';
import { OrderQueue } from './OrderQueue';
import { InventoryManager } from './InventoryManager';
import { BranchCustomers } from './BranchCustomers';
import { BranchAnalytics } from './BranchAnalytics';
import { useApp } from '../../store/AppContext';

type BranchTab = 'orders' | 'inventory' | 'customers' | 'analytics';

export const BranchAdminView: React.FC = () => {
  const { state, t, setActiveBranchId } = useApp();
  const [tab, setTab] = useState<BranchTab>('orders');
  const branch = state.branches.find((b) => b.id === state.activeBranchId) ?? state.branches[0];

  const newInBranch = state.orders.filter((o) => o.branchId === branch.id && o.status === 'new').length;
  const lowInBranch = state.products.filter((p) => (p.stockByBranch[branch.id] ?? 0) <= 5).length;

  const tabs: { id: BranchTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'orders', label: t('tabOrders'), icon: ClipboardList, badge: newInBranch },
    { id: 'inventory', label: t('tabInventory'), icon: Boxes, badge: lowInBranch },
    { id: 'customers', label: t('tabCustomers'), icon: Users },
    { id: 'analytics', label: t('tabAnalytics'), icon: LineChart },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2]">
      <Header />

      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-6 space-y-5">
        {/* Branch Header + Selector */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5A5D63] inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#111315]" />
              {branch.code} · {branch.managerName}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111315] mt-1">
              {t('branchPanelTitle')} — {branch.name[state.language]}
            </h1>
            <p className="text-sm text-[#5A5D63] mt-0.5">{t('branchPanelSub')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-[#E5E4DF]">
            {state.branches.map((b) => {
              const active = b.id === branch.id;
              const pending = state.orders.filter((o) => o.branchId === b.id && o.status === 'new').length;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveBranchId(b.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111315] text-white'
                      : 'text-[#5A5D63] hover:text-[#111315] hover:bg-[#F7F6F2]'
                  }`}
                >
                  <span>{b.name[state.language]}</span>
                  {pending > 0 && (
                    <span
                      className={`min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                        active ? 'bg-[#C8F135] text-[#111315]' : 'bg-[#C8F135] text-[#111315]'
                      }`}
                    >
                      {pending}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-1.5 border-b border-[#E5E4DF] overflow-x-auto no-scrollbar">
          {tabs.map(({ id, label, icon: Icon, badge }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold border-b-2 -mb-px whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#111315] text-[#111315]'
                    : 'border-transparent text-[#5A5D63] hover:text-[#111315]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span
                    className={`min-w-[18px] h-4.5 px-1 rounded text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                      id === 'orders' ? 'bg-[#C8F135] text-[#111315]' : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        <div className="animate-fade-in">
          {tab === 'orders' && <OrderQueue branchId={branch.id} />}
          {tab === 'inventory' && <InventoryManager branchId={branch.id} />}
          {tab === 'customers' && <BranchCustomers branchId={branch.id} />}
          {tab === 'analytics' && <BranchAnalytics branchId={branch.id} />}
        </div>
      </div>
    </div>
  );
};

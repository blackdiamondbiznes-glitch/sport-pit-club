import React, { useState } from 'react';
import { LayoutDashboard, Building2, Tag, Users, ReceiptText } from 'lucide-react';
import { Header } from '../layout/Header';
import { ExecutiveOverview } from './ExecutiveOverview';
import { BranchComparison } from './BranchComparison';
import { GlobalCatalogPromo } from './GlobalCatalogPromo';
import { StaffAndLoyalty } from './StaffAndLoyalty';
import { FinanceReport } from './FinanceReport';
import { useApp } from '../../store/AppContext';

type OwnerTab = 'overview' | 'branches' | 'catalog' | 'staff' | 'finance';

export const OwnerView: React.FC = () => {
  const { t } = useApp();
  const [tab, setTab] = useState<OwnerTab>('overview');

  const tabs: { id: OwnerTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: t('tabOverview'), icon: LayoutDashboard },
    { id: 'branches', label: t('tabBranches'), icon: Building2 },
    { id: 'catalog', label: t('tabCatalog'), icon: Tag },
    { id: 'staff', label: t('tabStaffLoyalty'), icon: Users },
    { id: 'finance', label: t('tabFinance'), icon: ReceiptText },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2]">
      <Header />

      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-6 space-y-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5A5D63]">
            Sport Pit Club · Uzbekistan
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111315] mt-1">
            {t('ownerTitle')}
          </h1>
          <p className="text-sm text-[#5A5D63] mt-0.5">{t('ownerSub')}</p>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-1.5 border-b border-[#E5E4DF] overflow-x-auto no-scrollbar">
          {tabs.map(({ id, label, icon: Icon }) => {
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
              </button>
            );
          })}
        </div>

        <div className="animate-fade-in">
          {tab === 'overview' && <ExecutiveOverview />}
          {tab === 'branches' && <BranchComparison />}
          {tab === 'catalog' && <GlobalCatalogPromo />}
          {tab === 'staff' && <StaffAndLoyalty />}
          {tab === 'finance' && <FinanceReport />}
        </div>
      </div>
    </div>
  );
};

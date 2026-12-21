import React from 'react';
import { ShoppingBag, Store, BarChart3 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { ROLE_LABELS } from '../../data/i18n';
import type { UserRole } from '../../types';

const ROLE_ITEMS: { id: UserRole; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'customer', icon: ShoppingBag },
  { id: 'branch_admin', icon: Store },
  { id: 'owner', icon: BarChart3 },
];

export const RoleBar: React.FC = () => {
  const { state, setRole, t } = useApp();
  const newOrdersCount = state.orders.filter((o) => o.status === 'new').length;

  return (
    <div className="sticky top-0 z-50 bg-[#0B0C0E] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-neutral-400 font-medium whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8F135]" />
            {t('liveSync')}
          </span>
          <span className="hidden md:inline text-white/15">|</span>
          <span className="hidden sm:inline text-[11px] text-neutral-400 whitespace-nowrap">
            {t('roleBarLabel')}
          </span>
        </div>

        <nav
          className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1"
          aria-label="Role switcher"
        >
          {ROLE_ITEMS.map(({ id, icon: Icon }) => {
            const active = state.role === id;
            const label =
              state.language === 'uz' ? ROLE_LABELS[id].uz : ROLE_LABELS[id].ru;
            const shortLabel =
              state.language === 'uz' ? ROLE_LABELS[id].shortUz : ROLE_LABELS[id].shortRu;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setRole(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-md text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C8F135] text-[#111315]'
                    : 'text-neutral-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{shortLabel}</span>
                {id === 'branch_admin' && newOrdersCount > 0 && (
                  <span
                    className={`ml-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded text-[10px] font-bold tabular-nums ${
                      active ? 'bg-[#111315] text-[#C8F135]' : 'bg-[#C8F135] text-[#111315]'
                    }`}
                  >
                    {newOrdersCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

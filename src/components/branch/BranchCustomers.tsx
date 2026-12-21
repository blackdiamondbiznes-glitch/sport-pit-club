import React, { useState } from 'react';
import { Sparkles, Plus, Minus } from 'lucide-react';
import { Modal } from '../common/Modal';
import { TIER_LABELS } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import type { Member } from '../../types';
import { formatUZS } from '../../utils/format';

interface BranchCustomersProps {
  branchId: string;
}

export const BranchCustomers: React.FC<BranchCustomersProps> = ({ branchId }) => {
  const { state, t, adjustMemberBonus, pushToast } = useApp();
  const [selected, setSelected] = useState<Member | null>(null);
  const [amount, setAmount] = useState(25000);
  const [reason, setReason] = useState('');

  const branchMembers = [...state.members].sort((a, b) => {
    const aHome = a.homeBranchId === branchId ? 1 : 0;
    const bHome = b.homeBranchId === branchId ? 1 : 0;
    if (aHome !== bHome) return bHome - aHome;
    return b.totalSpent - a.totalSpent;
  });

  const handleApply = (sign: 1 | -1) => {
    if (!selected || !amount) return;
    const delta = sign * Math.abs(Math.round(amount));
    adjustMemberBonus(selected.id, branchId, delta, reason.trim());
    pushToast(
      `${selected.fullName}: ${delta >= 0 ? '+' : ''}${formatUZS(delta, state.language)}`,
      delta >= 0 ? 'lime' : 'dark'
    );
    setSelected(null);
    setReason('');
  };

  return (
    <div className="bg-white rounded-xl border border-[#E5E4DF] overflow-hidden">
      <div className="overflow-x-auto thin-scroll">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-[#F7F6F2] border-b border-[#E5E4DF] text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63]">
              <th className="py-3 px-4">{t('customer')}</th>
              <th className="py-3 px-3">{t('tier')}</th>
              <th className="py-3 px-3">{t('branch')}</th>
              <th className="py-3 px-3 text-right">{t('totalSpent')}</th>
              <th className="py-3 px-3 text-right">{t('bonusBalance')}</th>
              <th className="py-3 px-4 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E4DF] text-[13px]">
            {branchMembers.map((m) => {
              const homeBranch = state.branches.find((b) => b.id === m.homeBranchId);
              const isLocal = m.homeBranchId === branchId;
              const tierClass =
                m.tier === 'pro'
                  ? 'bg-[#C8F135] text-[#111315] border-[#B4DE21]'
                  : m.tier === 'gold'
                  ? 'bg-amber-100 text-amber-900 border-amber-200'
                  : 'bg-neutral-100 text-neutral-700 border-neutral-200';
              return (
                <tr key={m.id} className={`hover:bg-[#FAF9F6] ${isLocal ? '' : 'opacity-75'}`}>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#111315]">{m.fullName}</p>
                    <p className="text-[11px] text-[#5A5D63] tabular-nums">
                      {m.phone} · {m.cardNumber}
                    </p>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${tierClass}`}>
                      {TIER_LABELS[m.tier][state.language]}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#5A5D63]">
                    {homeBranch?.name[state.language]}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-medium text-[#111315]">
                    {formatUZS(m.totalSpent, state.language)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-bold text-emerald-700">
                    {formatUZS(m.bonusBalance, state.language)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(m);
                        setAmount(25000);
                        setReason('');
                      }}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#111315] hover:bg-[#C8F135] text-white hover:text-[#111315] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {t('accrueDeduct')}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t('accrueDeduct')}
        subtitle={selected ? `${selected.fullName} · ${formatUZS(selected.bonusBalance, state.language)}` : ''}
        size="sm"
      >
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1.5">
              {t('bonusDelta')} (UZS)
            </label>
            <input
              type="number"
              min={1000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums focus:outline-none focus:border-[#111315]"
            />
            <div className="mt-2 flex gap-1.5">
              {[10000, 25000, 50000, 100000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className="px-2.5 py-1 rounded bg-[#F7F6F2] border border-[#E5E4DF] text-[11px] font-bold tabular-nums hover:border-[#111315] cursor-pointer"
                >
                  {preset / 1000}k
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1.5">
              {t('reason')}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={state.language === 'uz' ? 'Masalan: Do‘st taklifi / Tug‘ilgan kun' : 'Напр.: Приглашение друга / Акция'}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E4DF] text-[13px] focus:outline-none focus:border-[#111315]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleApply(1)}
              className="h-10 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t('accrueBtn')}
            </button>
            <button
              type="button"
              onClick={() => handleApply(-1)}
              className="h-10 rounded-lg bg-[#111315] hover:bg-[#23262C] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
              {t('deductBtn')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

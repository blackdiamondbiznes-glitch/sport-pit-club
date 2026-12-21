import React, { useEffect, useState } from 'react';
import { ShieldCheck, Sparkles, RotateCcw } from 'lucide-react';
import { STAFF_ROLE_LABELS } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import type { LoyaltySettings, StaffRole } from '../../types';

export const StaffAndLoyalty: React.FC = () => {
  const {
    state,
    t,
    updateLoyaltySettings,
    updateStaffRole,
    updateStaffBranch,
    toggleStaffActive,
    resetAllData,
    pushToast,
  } = useApp();

  const [settings, setSettings] = useState<LoyaltySettings>(state.loyaltySettings);

  useEffect(() => {
    setSettings(state.loyaltySettings);
  }, [state.loyaltySettings]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateLoyaltySettings(settings);
    pushToast(`${t('loyaltySettingsTitle')} — ${t('save')}`, 'lime');
  };

  const handleReset = () => {
    resetAllData();
    pushToast(
      state.language === 'uz'
        ? "Boshlang'ich ma'lumotlar tiklandi"
        : 'Исходные данные восстановлены',
      'dark'
    );
  };

  return (
    <div className="space-y-6">
      {/* Staff & Permissions Table */}
      <div className="bg-white rounded-xl border border-[#E5E4DF] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E4DF] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#111315] inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            {t('staffTable')}
          </h2>
          <span className="text-xs text-[#5A5D63] tabular-nums">{state.staff.length}</span>
        </div>

        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-[#F7F6F2] border-b border-[#E5E4DF] text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63]">
                <th className="py-3 px-4">{t('customerName')}</th>
                <th className="py-3 px-3">{t('status')} / Role</th>
                <th className="py-3 px-3">{t('branch')}</th>
                <th className="py-3 px-3">Email</th>
                <th className="py-3 px-4 text-right">{t('active')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4DF] text-[13px]">
              {state.staff.map((st) => (
                <tr key={st.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#111315]">{st.fullName}</p>
                    <p className="text-[11px] text-[#5A5D63] tabular-nums">{st.phone}</p>
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={st.role}
                      onChange={(e) => updateStaffRole(st.id, e.target.value as StaffRole)}
                      className="h-8 px-2.5 rounded-md border border-[#E5E4DF] bg-white text-xs font-semibold text-[#111315]"
                    >
                      <option value="owner">{STAFF_ROLE_LABELS.owner[state.language]}</option>
                      <option value="branch_admin">{STAFF_ROLE_LABELS.branch_admin[state.language]}</option>
                      <option value="staff">{STAFF_ROLE_LABELS.staff[state.language]}</option>
                    </select>
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={st.branchId}
                      onChange={(e) => updateStaffBranch(st.id, e.target.value)}
                      className="h-8 px-2.5 rounded-md border border-[#E5E4DF] bg-white text-xs font-medium text-[#111315]"
                    >
                      <option value="all">{t('allBranches')}</option>
                      {state.branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name[state.language]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#5A5D63]">{st.email}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStaffActive(st.id)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${
                        st.active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-neutral-100 text-[#5A5D63] border-neutral-200'
                      }`}
                    >
                      {st.active ? t('active') : t('inactive')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Loyalty Program Settings */}
      <form onSubmit={handleSaveSettings} className="bg-white rounded-xl border border-[#E5E4DF] p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#111315] inline-flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          {t('loyaltySettingsTitle')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('welcomeBonus')} (UZS)
            </label>
            <input
              type="number"
              step={5000}
              value={settings.welcomeBonus}
              onChange={(e) => setSettings({ ...settings, welcomeBonus: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('silverCashback')}
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={settings.silverCashback}
              onChange={(e) => setSettings({ ...settings, silverCashback: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('goldCashback')}
            </label>
            <input
              type="number"
              min={1}
              max={25}
              value={settings.goldCashback}
              onChange={(e) => setSettings({ ...settings, goldCashback: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('proCashback')}
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={settings.proCashback}
              onChange={(e) => setSettings({ ...settings, proCashback: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('goldThreshold')}
            </label>
            <input
              type="number"
              step={500000}
              value={settings.goldThreshold}
              onChange={(e) => setSettings({ ...settings, goldThreshold: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('proThreshold')}
            </label>
            <input
              type="number"
              step={500000}
              value={settings.proThreshold}
              onChange={(e) => setSettings({ ...settings, proThreshold: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('maxBonusPay')}
            </label>
            <input
              type="number"
              min={5}
              max={80}
              value={settings.maxBonusPayPercent}
              onChange={(e) => setSettings({ ...settings, maxBonusPayPercent: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-sm font-bold tabular-nums"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full h-9 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-xs font-bold cursor-pointer"
            >
              {t('save')}
            </button>
          </div>
        </div>
      </form>

      {/* Subtle Reset Data Panel */}
      <div className="bg-[#F7F6F2] rounded-xl border border-[#E5E4DF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#111315]">{t('resetDataTitle')}</p>
          <p className="text-xs text-[#5A5D63] mt-0.5">{t('resetDataDesc')}</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-[#E5E4DF] hover:border-[#111315] text-xs font-bold text-[#111315] shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t('resetDataBtn')}
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Plus, Trash2, Tag, Pencil } from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/i18n';
import { resolveProductImage } from '../../data/productImages';
import { useApp } from '../../store/AppContext';
import type { Product, PromoCode } from '../../types';
import { formatUZS } from '../../utils/format';
import { ProductFormModal } from '../branch/ProductFormModal';

export const GlobalCatalogPromo: React.FC = () => {
  const { state, t, upsertPromo, togglePromo, deletePromo, pushToast } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [newCode, setNewCode] = useState('');
  const [newPct, setNewPct] = useState(10);
  const [newMin, setNewMin] = useState(300000);

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    if (!code) return;
    const promo: PromoCode = {
      id: `pr-${Date.now()}`,
      code,
      discountPercent: Math.min(50, Math.max(1, Number(newPct) || 10)),
      minOrder: Math.max(0, Number(newMin) || 0),
      usedCount: 0,
      active: true,
      description: {
        uz: `${code} aksiyasi (-${newPct}%)`,
        ru: `Акция ${code} (-${newPct}%)`,
      },
    };
    upsertPromo(promo);
    pushToast(`${code} — ${t('save')}`, 'lime');
    setNewCode('');
  };

  return (
    <div className="space-y-6">
      {/* Promo Codes Section */}
      <div className="bg-white rounded-xl border border-[#E5E4DF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-bold text-[#111315] inline-flex items-center gap-2">
            <Tag className="w-4 h-4" />
            {t('promoCodes')}
          </h2>
        </div>

        <form onSubmit={handleAddPromo} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 mb-4">
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
            placeholder="NEWCODE20"
            className="h-9 px-3 rounded-lg border border-[#E5E4DF] text-xs font-bold uppercase tracking-wider focus:outline-none focus:border-[#111315]"
          />
          <input
            type="number"
            min={1}
            max={50}
            value={newPct}
            onChange={(e) => setNewPct(Number(e.target.value))}
            placeholder="%"
            className="h-9 px-3 rounded-lg border border-[#E5E4DF] text-xs font-semibold tabular-nums"
          />
          <input
            type="number"
            step={50000}
            min={0}
            value={newMin}
            onChange={(e) => setNewMin(Number(e.target.value))}
            placeholder="Min UZS"
            className="h-9 px-3 rounded-lg border border-[#E5E4DF] text-xs font-semibold tabular-nums"
          />
          <button
            type="submit"
            className="h-9 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t('addPromo')}
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {state.promoCodes.map((pr) => (
            <div
              key={pr.id}
              className={`rounded-xl border p-3.5 flex flex-col justify-between ${
                pr.active ? 'bg-[#F7F6F2] border-[#111315]' : 'bg-white border-[#E5E4DF] opacity-65'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-[#111315] tracking-wide">
                    {pr.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#111315] text-[#C8F135] text-[11px] font-bold tabular-nums">
                    -{pr.discountPercent}%
                  </span>
                </div>
                <p className="text-[11.5px] text-[#5A5D63] mt-1 tabular-nums">
                  min. {formatUZS(pr.minOrder, state.language)} · {pr.usedCount}×
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E5E4DF] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => togglePromo(pr.id)}
                  className={`text-[11px] font-bold px-2 py-0.5 rounded border cursor-pointer ${
                    pr.active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-[#5A5D63] border-neutral-200'
                  }`}
                >
                  {pr.active ? t('active') : t('inactive')}
                </button>
                <button
                  type="button"
                  onClick={() => deletePromo(pr.id)}
                  className="p-1 text-[#888B92] hover:text-red-600 cursor-pointer"
                  aria-label={t('remove')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Catalog Table */}
      <div className="bg-white rounded-xl border border-[#E5E4DF] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E4DF] flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#111315]">
            {state.language === 'uz' ? 'Global katalog' : 'Глобальный каталог'} ({state.products.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#111315] hover:bg-[#C8F135] text-white hover:text-[#111315] text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t('addProduct')}
          </button>
        </div>

        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#F7F6F2] border-b border-[#E5E4DF] text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63]">
                <th className="py-3 px-4">{t('items')}</th>
                <th className="py-3 px-3">{t('category')}</th>
                <th className="py-3 px-3 text-right">{t('costPrice')}</th>
                <th className="py-3 px-3 text-right">{t('price')}</th>
                <th className="py-3 px-3 text-right">{t('margin')}</th>
                <th className="py-3 px-3 text-right">{t('stock')}</th>
                <th className="py-3 px-4 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4DF] text-[13px]">
              {state.products.map((p) => {
                const totalStock = Object.values(p.stockByBranch).reduce((s, x) => s + x, 0);
                const marginPct = p.price > 0 ? Math.round(((p.price - p.costPrice) / p.price) * 100) : 0;
                return (
                  <tr key={p.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveProductImage(p.image)}
                          alt={p.name[state.language]}
                          className="w-9 h-9 rounded-lg bg-[#F2F1EC] border border-[#E5E4DF] object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#111315] truncate max-w-[210px]">{p.name[state.language]}</p>
                          <p className="text-[11px] text-[#5A5D63] tabular-nums">{p.brand} · {p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#5A5D63]">{CATEGORY_LABELS[p.category][state.language]}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#5A5D63]">
                      {formatUZS(p.costPrice, state.language)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums font-bold text-[#111315]">
                      {formatUZS(p.price, state.language)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-emerald-700">
                      {marginPct}%
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-[#111315]">
                      {totalStock} {t('pcs')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(p);
                          setFormOpen(true);
                        }}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#E5E4DF] hover:bg-[#111315] hover:text-white transition-colors cursor-pointer"
                        title={t('editProduct')}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingProduct={editing}
        defaultBranchId={state.activeBranchId}
      />
    </div>
  );
};

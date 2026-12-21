import React, { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Pencil, Search } from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/i18n';
import { resolveProductImage } from '../../data/productImages';
import { useApp } from '../../store/AppContext';
import type { Product } from '../../types';
import { formatUZS } from '../../utils/format';
import { ProductFormModal } from './ProductFormModal';

interface InventoryManagerProps {
  branchId: string;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({ branchId }) => {
  const { state, t, adjustStock, updateProductPricing, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [inlinePriceId, setInlinePriceId] = useState<string | null>(null);
  const [inlinePriceVal, setInlinePriceVal] = useState('');

  const lowStockCount = useMemo(
    () => state.products.filter((p) => (p.stockByBranch[branchId] ?? 0) <= 5).length,
    [state.products, branchId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      const st = p.stockByBranch[branchId] ?? 0;
      if (onlyLow && st > 5) return false;
      if (!q) return true;
      return (
        p.name.uz.toLowerCase().includes(q) ||
        p.name.ru.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [state.products, branchId, search, onlyLow]);

  const handleInlinePriceSave = (p: Product) => {
    const num = Number(inlinePriceVal);
    if (Number.isFinite(num) && num >= 1000) {
      updateProductPricing(p.id, num, p.oldPrice && p.oldPrice > num ? p.oldPrice : undefined);
      pushToast(`${p.sku} — ${formatUZS(num, state.language)}`, 'lime');
    }
    setInlinePriceId(null);
  };

  return (
    <div className="space-y-4">
      {/* Low stock alert banner + toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-[#888B92] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-[#E5E4DF] text-[13px] focus:outline-none focus:border-[#111315]"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyLow((v) => !v)}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
              onlyLow
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : lowStockCount > 0
                ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                : 'bg-white text-[#5A5D63] border-[#E5E4DF]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="tabular-nums">{lowStockCount}</span> {t('lowStockAlert')}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-xs font-bold cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          {t('addProduct')}
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-[#E5E4DF] overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#F7F6F2] border-b border-[#E5E4DF] text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63]">
                <th className="py-3 px-4">{t('items')}</th>
                <th className="py-3 px-3">{t('category')}</th>
                <th className="py-3 px-3">{t('price')}</th>
                <th className="py-3 px-3 text-center">{t('stock')}</th>
                <th className="py-3 px-4 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4DF] text-[13px]">
              {filtered.map((p) => {
                const stock = p.stockByBranch[branchId] ?? 0;
                const badgeClass =
                  stock === 0
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : stock <= 5
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200';
                return (
                  <tr key={p.id} className="hover:bg-[#FAF9F6] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveProductImage(p.image)}
                          alt={p.name[state.language]}
                          className="w-10 h-10 rounded-lg bg-[#F2F1EC] border border-[#E5E4DF] object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#111315] truncate max-w-[230px]">
                            {p.name[state.language]}
                          </p>
                          <p className="text-[11px] text-[#5A5D63] tabular-nums">
                            {p.sku} · {p.defaultWeight}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#5A5D63]">
                      {CATEGORY_LABELS[p.category][state.language]}
                    </td>
                    <td className="py-3 px-3">
                      {inlinePriceId === p.id ? (
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="number"
                            step={1000}
                            autoFocus
                            value={inlinePriceVal}
                            onChange={(e) => setInlinePriceVal(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleInlinePriceSave(p);
                              if (e.key === 'Escape') setInlinePriceId(null);
                            }}
                            className="w-28 h-7 px-2 rounded border border-[#111315] text-xs font-bold tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => handleInlinePriceSave(p)}
                            className="h-7 px-2 rounded bg-[#C8F135] text-[#111315] text-[11px] font-bold cursor-pointer"
                          >
                            OK
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setInlinePriceId(p.id);
                            setInlinePriceVal(String(p.price));
                          }}
                          className="text-left group cursor-pointer"
                          title={t('editProduct')}
                        >
                          <p className="font-bold text-[#111315] tabular-nums group-hover:underline">
                            {formatUZS(p.price, state.language)}
                          </p>
                          {p.discountPercent && (
                            <p className="text-[11px] text-emerald-700 font-semibold tabular-nums">
                              -{p.discountPercent}%
                            </p>
                          )}
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-bold tabular-nums ${badgeClass}`}>
                        {stock} {t('pcs')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            adjustStock(p.id, branchId, 10);
                            pushToast(`${p.sku}: +10 ${t('pcs')}`, 'dark');
                          }}
                          className="h-7 px-2 rounded-md border border-[#E5E4DF] bg-white hover:border-[#111315] text-[11px] font-bold tabular-nums cursor-pointer"
                        >
                          {t('restock')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            adjustStock(p.id, branchId, 25);
                            pushToast(`${p.sku}: +25 ${t('pcs')}`, 'dark');
                          }}
                          className="h-7 px-2 rounded-md border border-[#E5E4DF] bg-white hover:border-[#111315] text-[11px] font-bold tabular-nums cursor-pointer"
                        >
                          {t('restock25')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(p);
                            setFormOpen(true);
                          }}
                          className="h-7 w-7 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#111315] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                          title={t('editProduct')}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
        defaultBranchId={branchId}
      />
    </div>
  );
};

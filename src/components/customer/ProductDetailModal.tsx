import React, { useEffect, useState } from 'react';
import { MapPin, Star, ShoppingCart, Minus, Plus, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { resolveProductImage } from '../../data/productImages';
import { getFlavorLabel } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import type { Product } from '../../types';
import { formatUZS, roundToThousand } from '../../utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenCart: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onOpenCart,
}) => {
  const { state, t, addToCart, pushToast } = useApp();
  const [selectedWeight, setSelectedWeight] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedWeight(product.defaultWeight);
      setSelectedFlavor(product.flavors[0] ?? 'standard');
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const weightOpt = product.weights.find((w) => w.label === selectedWeight) ?? product.weights[0];
  const unitPrice = roundToThousand(product.price * (weightOpt?.priceMultiplier ?? 1));
  const unitOldPrice = product.oldPrice
    ? roundToThousand(product.oldPrice * (weightOpt?.priceMultiplier ?? 1))
    : undefined;
  const totalStock = Object.values(product.stockByBranch).reduce((s, x) => s + x, 0);

  const handleAdd = () => {
    addToCart(product.id, selectedWeight || product.defaultWeight, selectedFlavor || 'standard', qty);
    pushToast(`${product.name[state.language]} × ${qty} — ${t('added')}`, 'lime');
    onClose();
    onOpenCart();
  };

  return (
    <Modal open={!!product} onClose={onClose} size="lg">
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* Left: Studio Packshot */}
        <div className="relative bg-[#F2F1EC] aspect-square md:aspect-auto md:min-h-[460px] flex items-center justify-center border-b md:border-b-0 md:border-r border-[#E5E4DF]">
          <img
            src={resolveProductImage(product.image)}
            alt={product.name[state.language]}
            className="w-full h-full object-cover max-h-[460px]"
          />
          {product.discountPercent && (
            <span className="absolute top-4 left-4 px-2.5 py-1 rounded bg-[#111315] text-[#C8F135] text-xs font-bold tabular-nums">
              -{product.discountPercent}%
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 md:hidden w-8 h-8 rounded-full bg-white/90 text-[#111315] font-bold flex items-center justify-center border border-[#E5E4DF] cursor-pointer"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Right: Specs, variants, macros, branch stock */}
        <div className="p-5 sm:p-6 flex flex-col max-h-[75vh] md:max-h-[82vh] overflow-y-auto thin-scroll">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5A5D63]">
                {product.brand} · <span className="tabular-nums">{product.sku}</span>
              </p>
              <h2 className="font-display text-2xl font-bold text-[#111315] leading-tight mt-1">
                {product.name[state.language]}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="hidden md:flex w-8 h-8 rounded-md text-[#5A5D63] hover:text-[#111315] hover:bg-[#F2F1EC] items-center justify-center text-xl leading-none shrink-0 cursor-pointer"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div className="flex items-center gap-3 mt-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-[#111315] tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#111315] text-[#111315]" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[#5A5D63] tabular-nums">
              {product.reviewCount} {t('reviews')}
            </span>
            <span className="text-[#E5E4DF]">|</span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                totalStock > 0 ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {totalStock > 0 ? `${t('inStock')} (${totalStock} ${t('pcs')})` : t('outOfStock')}
            </span>
          </div>

          <p className="text-[13px] text-[#5A5D63] leading-relaxed mt-3">
            {product.description[state.language]}
          </p>

          {/* Weight selector */}
          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-2">
              {t('weight')}
            </p>
            <div className="flex flex-wrap gap-2">
              {product.weights.map((w) => {
                const active = selectedWeight === w.label;
                return (
                  <button
                    key={w.label}
                    type="button"
                    onClick={() => setSelectedWeight(w.label)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#111315] text-white border-[#111315]'
                        : 'bg-white text-[#111315] border-[#E5E4DF] hover:border-[#111315]'
                    }`}
                  >
                    {w.label}
                    {w.servings ? ` · ${w.servings} p.` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Flavor selector */}
          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-2">
              {t('flavor')}
            </p>
            <div className="flex flex-wrap gap-2">
              {product.flavors.map((fl) => {
                const active = selectedFlavor === fl;
                return (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setSelectedFlavor(fl)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C8F135] text-[#111315] border-[#B4DE21]'
                        : 'bg-white text-[#111315] border-[#E5E4DF] hover:border-[#111315]'
                    }`}
                  >
                    {getFlavorLabel(fl, state.language)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price + Qty + Add CTA */}
          <div className="mt-5 pt-4 border-t border-[#E5E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              {unitOldPrice && (
                <p className="text-xs text-[#888B92] line-through tabular-nums">
                  {formatUZS(unitOldPrice * qty, state.language)}
                </p>
              )}
              <p className="font-display text-2xl font-bold text-[#111315] tabular-nums">
                {formatUZS(unitPrice * qty, state.language)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center border border-[#E5E4DF] rounded-lg h-10 bg-[#F7F6F2]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-full flex items-center justify-center hover:bg-[#EAE9E3] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="w-9 h-full flex items-center justify-center hover:bg-[#EAE9E3] rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                disabled={totalStock <= 0}
                onClick={handleAdd}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-10 px-5 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] disabled:bg-neutral-200 disabled:text-neutral-400 text-[#111315] text-[13px] font-bold transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                {t('addToCart')}
              </button>
            </div>
          </div>

          {/* Nutrition facts per serving */}
          <div className="mt-5 bg-[#F7F6F2] rounded-xl p-3.5 border border-[#E5E4DF]">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-2.5">
              <span>{t('nutritionTitle')} ({product.nutrition.servingSize})</span>
              <span className="tabular-nums">{weightOpt?.servings ?? product.nutrition.servings} p.</span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-white rounded-lg py-2 px-1 border border-[#E5E4DF]">
                <p className="font-display text-base font-bold text-[#111315] tabular-nums">{product.nutrition.kcal}</p>
                <p className="text-[10px] text-[#5A5D63] uppercase">{t('kcal')}</p>
              </div>
              <div className="bg-white rounded-lg py-2 px-1 border border-[#E5E4DF]">
                <p className="font-display text-base font-bold text-[#111315] tabular-nums">{product.nutrition.protein}g</p>
                <p className="text-[10px] text-[#5A5D63] uppercase">{t('protein')}</p>
              </div>
              <div className="bg-white rounded-lg py-2 px-1 border border-[#E5E4DF]">
                <p className="font-display text-base font-bold text-[#111315] tabular-nums">{product.nutrition.carbs}g</p>
                <p className="text-[10px] text-[#5A5D63] uppercase">{t('carbs')}</p>
              </div>
              <div className="bg-white rounded-lg py-2 px-1 border border-[#E5E4DF]">
                <p className="font-display text-base font-bold text-[#111315] tabular-nums">{product.nutrition.fat}g</p>
                <p className="text-[10px] text-[#5A5D63] uppercase">{t('fat')}</p>
              </div>
            </div>
            {product.nutrition.extraLabel && product.nutrition.extraValue && (
              <div className="mt-2 pt-2 border-t border-[#E5E4DF] flex items-center justify-between text-xs">
                <span className="text-[#5A5D63]">{product.nutrition.extraLabel[state.language]}</span>
                <span className="font-bold text-[#111315] tabular-nums">{product.nutrition.extraValue}</span>
              </div>
            )}
          </div>

          {/* Dosage guide */}
          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
              {t('dosageTitle')}
            </p>
            <p className="text-[12.5px] text-[#111315] leading-relaxed">
              {product.dosage[state.language]}
            </p>
          </div>

          {/* Branch availability */}
          <div className="mt-4 pt-4 border-t border-[#E5E4DF]">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-2">
              {t('branchStockTitle')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {state.branches.map((branch) => {
                const count = product.stockByBranch[branch.id] ?? 0;
                const badgeClass =
                  count === 0
                    ? 'text-red-600 bg-red-50 border-red-200'
                    : count <= 5
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-emerald-800 bg-emerald-50 border-emerald-200';
                return (
                  <div
                    key={branch.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#F7F6F2] border border-[#E5E4DF] text-xs"
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#111315] truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#5A5D63] shrink-0" />
                      <span className="truncate">{branch.name[state.language]}</span>
                    </span>
                    <span className={`px-1.5 py-0.5 rounded border text-[11px] font-bold tabular-nums shrink-0 ${badgeClass}`}>
                      {count} {t('pcs')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

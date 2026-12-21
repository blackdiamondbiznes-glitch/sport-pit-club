import React, { useState } from 'react';
import { Plus, Star, Check } from 'lucide-react';
import { resolveProductImage } from '../../data/productImages';
import { useApp } from '../../store/AppContext';
import type { Product } from '../../types';
import { formatUZS } from '../../utils/format';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, compact = false }) => {
  const { state, t, addToCart, pushToast } = useApp();
  const [justAdded, setJustAdded] = useState(false);

  const totalStock = Object.values(product.stockByBranch).reduce((s, x) => s + x, 0);
  const outOfStock = totalStock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product.id, product.defaultWeight, product.flavors[0] ?? 'standard', 1);
    setJustAdded(true);
    pushToast(
      `${product.name[state.language]} — ${t('added')}`,
      'lime'
    );
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onClick={() => onSelect(product)}
      className="group bg-white rounded-xl border border-[#E5E4DF] hover:border-[#111315] transition-colors flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Cohesive studio packshot area */}
      <div className="relative aspect-square bg-[#F2F1EC] overflow-hidden border-b border-[#E5E4DF]">
        <img
          src={resolveProductImage(product.image)}
          alt={product.name[state.language]}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />

        {/* Top-left badges (disciplined, minimal) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {product.discountPercent && product.discountPercent > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#111315] text-[#C8F135] text-[10px] font-bold tabular-nums">
              -{product.discountPercent}%
            </span>
          )}
          {!product.discountPercent && product.badges?.includes('hit') && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#C8F135] text-[#111315] text-[10px] font-bold uppercase tracking-wide">
              HIT
            </span>
          )}
          {product.badges?.includes('new') && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-white text-[#111315] border border-[#E5E4DF] text-[10px] font-bold uppercase tracking-wide">
              NEW
            </span>
          )}
        </div>

        {/* Rating pill top-right */}
        {!compact && (
          <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/90 backdrop-blur-sm border border-[#E5E4DF] text-[11px] font-semibold text-[#111315] tabular-nums">
            <Star className="w-3 h-3 fill-[#111315] text-[#111315]" />
            {product.rating.toFixed(1)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className={`${compact ? 'p-2.5' : 'p-3.5 sm:p-4'} flex-1 flex flex-col`}>
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A5D63]">
          <span className="font-semibold uppercase tracking-[0.04em] truncate">{product.brand}</span>
          <span className="tabular-nums whitespace-nowrap shrink-0">{product.defaultWeight}</span>
        </div>

        <h3
          className={`font-display font-bold text-[#111315] leading-snug mt-1 line-clamp-2 ${
            compact ? 'text-[13px]' : 'text-[15px]'
          }`}
        >
          {product.name[state.language]}
        </h3>

        {/* Key macro chip */}
        {!compact && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[#5A5D63]">
            {product.nutrition.protein > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-[#F7F6F2] border border-[#E5E4DF] tabular-nums font-medium text-[#111315]">
                {product.nutrition.protein} g {t('protein').toLowerCase()}
              </span>
            )}
            {product.nutrition.extraValue && (
              <span className="px-1.5 py-0.5 rounded bg-[#F7F6F2] border border-[#E5E4DF] tabular-nums">
                {product.nutrition.extraValue}
              </span>
            )}
          </div>
        )}

        {/* Price & Quick Add */}
        <div className="mt-auto pt-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            {product.oldPrice && (
              <p className="text-[11px] text-[#888B92] line-through tabular-nums leading-none mb-0.5">
                {formatUZS(product.oldPrice, state.language)}
              </p>
            )}
            <p
              className={`font-display font-bold text-[#111315] tabular-nums leading-tight ${
                compact ? 'text-[13px]' : 'text-[16px]'
              }`}
            >
              {formatUZS(product.price, state.language)}
            </p>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className={`inline-flex items-center justify-center rounded-lg font-bold transition-all shrink-0 cursor-pointer ${
              compact ? 'w-8 h-8' : 'h-9 px-3 gap-1.5 text-[12px]'
            } ${
              outOfStock
                ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                : justAdded
                ? 'bg-[#C8F135] text-[#111315]'
                : 'bg-[#111315] hover:bg-[#C8F135] text-white hover:text-[#111315]'
            }`}
            aria-label={t('addToCart')}
          >
            {justAdded ? (
              <Check className="w-4 h-4" />
            ) : (
              <>
                <Plus className="w-4 h-4" />
                {!compact && <span className="hidden sm:inline">{t('addToCart')}</span>}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

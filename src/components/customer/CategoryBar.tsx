import React from 'react';
import { ArrowUpDown } from 'lucide-react';
import { CATEGORY_LABELS, CATEGORY_ORDER } from '../../data/i18n';
import { useApp } from '../../store/AppContext';
import type { CategoryId } from '../../types';

export type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'discount';

interface CategoryBarProps {
  activeCategory: 'all' | CategoryId;
  onCategoryChange: (c: 'all' | CategoryId) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  resultCount: number;
  compact?: boolean;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  resultCount,
  compact = false,
}) => {
  const { state, t } = useApp();
  const categories: ('all' | CategoryId)[] = ['all', ...CATEGORY_ORDER];

  return (
    <div
      className={`sticky ${
        compact ? 'top-[52px]' : 'top-[152px] lg:top-[104px]'
      } z-30 bg-[#F7F6F2]/95 backdrop-blur-md border-b border-[#E5E4DF]`}
    >
      <div
        className={`${
          compact ? 'px-3 py-2.5' : 'max-w-[1440px] mx-auto px-3 sm:px-6 py-3'
        } flex flex-col sm:flex-row sm:items-center justify-between gap-2.5`}
      >
        {/* Horizontal scrollable category pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-0.5 px-0.5">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] sm:text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C8F135] text-[#111315] border-[#B4DE21]'
                    : 'bg-white text-[#111315] border-[#E5E4DF] hover:border-[#111315]'
                }`}
              >
                {CATEGORY_LABELS[cat][state.language]}
              </button>
            );
          })}
        </div>

        {/* Count + sort control */}
        {!compact && (
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <span className="text-[12px] text-[#5A5D63] tabular-nums whitespace-nowrap">
              <strong className="text-[#111315]">{resultCount}</strong> {t('productsCount')}
            </span>
            <div className="inline-flex items-center gap-1.5 bg-white border border-[#E5E4DF] rounded-lg px-2.5 h-8">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#5A5D63] shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="text-[12px] font-semibold text-[#111315] bg-transparent focus:outline-none cursor-pointer pr-1"
                aria-label={t('sortLabel')}
              >
                <option value="popular">{t('sortPopular')}</option>
                <option value="price_asc">{t('sortPriceAsc')}</option>
                <option value="price_desc">{t('sortPriceDesc')}</option>
                <option value="rating">{t('sortRating')}</option>
                <option value="discount">{t('sortDiscount')}</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

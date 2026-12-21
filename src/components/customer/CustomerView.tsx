import React, { useMemo, useRef, useState } from 'react';
import { MapPin, Phone, Clock, SearchX } from 'lucide-react';
import { Header } from '../layout/Header';
import { TelegramFrame } from '../layout/TelegramFrame';
import { HeroSection } from './HeroSection';
import { CategoryBar, type SortOption } from './CategoryBar';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import { CartDrawer, type AppliedPromo } from './CartDrawer';
import { CheckoutModal } from './CheckoutModal';
import { LoyaltyCabinet } from './LoyaltyCabinet';
import { useApp } from '../../store/AppContext';
import type { CategoryId, Product } from '../../types';

export const CustomerView: React.FC = () => {
  const { state, t } = useApp();
  const [customerTab, setCustomerTab] = useState<'store' | 'club'>('store');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryId>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const catalogRef = useRef<HTMLDivElement>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = state.products.filter((p) => p.active);
    if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.name.uz.toLowerCase().includes(q) ||
          p.name.ru.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    const sorted = [...list];
    switch (sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'discount':
        sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
        break;
      default:
        sorted.sort((a, b) => b.soldCount - a.soldCount);
    }
    return sorted;
  }, [state.products, activeCategory, searchQuery, sortBy]);

  const scrollToCatalog = () => {
    setCustomerTab('store');
    window.setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const renderStoreContent = (compact: boolean) => (
    <>
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        customerTab={customerTab}
        onCustomerTabChange={setCustomerTab}
        onOpenCart={() => setCartOpen(true)}
        compact={compact}
      />

      {customerTab === 'club' ? (
        <LoyaltyCabinet onBackToStore={() => setCustomerTab('store')} compact={compact} />
      ) : (
        <main>
          <HeroSection
            onShopNow={scrollToCatalog}
            onOpenClub={() => setCustomerTab('club')}
            onApplyBundleFilter={() => {
              setActiveCategory('all');
              setSortBy('discount');
              scrollToCatalog();
            }}
            compact={compact}
          />

          <div ref={catalogRef} className={compact ? 'scroll-mt-[52px]' : 'scroll-mt-[152px] lg:scroll-mt-[104px]'}>
            <CategoryBar
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              sortBy={sortBy}
              onSortChange={setSortBy}
              resultCount={filteredProducts.length}
              compact={compact}
            />
          </div>

          {/* Product Grid */}
          <section
            className={`${
              compact ? 'px-3 py-3' : 'max-w-[1440px] mx-auto px-3 sm:px-6 py-5 sm:py-7'
            }`}
          >
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#E5E4DF] p-12 text-center">
                <SearchX className="w-8 h-8 text-[#888B92] mx-auto mb-3" />
                <p className="font-display text-lg font-bold text-[#111315]">
                  {state.language === 'uz' ? 'Mahsulot topilmadi' : 'Товары не найдены'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#111315] text-white text-xs font-bold cursor-pointer"
                >
                  {state.language === 'uz' ? 'Filterni tozalash' : 'Сбросить фильтр'}
                </button>
              </div>
            ) : (
              <div
                className={
                  compact
                    ? 'grid grid-cols-2 gap-2.5'
                    : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4'
                }
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setSelectedProduct}
                    compact={compact}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Branch Directory Footer */}
          {!compact && (
            <footer className="bg-[#111315] text-white mt-8 border-t border-white/10">
              <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {state.branches.map((branch) => (
                    <div key={branch.id} className="space-y-2 border-l border-white/10 pl-4 first:border-l-0 first:pl-0">
                      <p className="font-display font-bold text-[15px] text-white">
                        {branch.name[state.language]}
                      </p>
                      <p className="text-xs text-neutral-400 flex items-start gap-2 leading-relaxed">
                        <MapPin className="w-3.5 h-3.5 text-[#C8F135] shrink-0 mt-0.5" />
                        <span>{branch.address[state.language]}</span>
                      </p>
                      <p className="text-xs text-neutral-300 flex items-center gap-2 tabular-nums">
                        <Phone className="w-3.5 h-3.5 text-[#C8F135] shrink-0" />
                        {branch.phone}
                      </p>
                      <p className="text-xs text-neutral-400 flex items-center gap-2 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        {branch.hours}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-neutral-400">
                  <p>© 2026 Sport Pit Club. {t('footerRights')}.</p>
                  <p>{t('brandSub')}</p>
                </div>
              </div>
            </footer>
          )}
        </main>
      )}
    </>
  );

  return (
    <>
      {state.miniAppMode ? (
        <TelegramFrame
          customerTab={customerTab}
          onCustomerTabChange={setCustomerTab}
          onOpenCart={() => setCartOpen(true)}
        >
          {renderStoreContent(true)}
        </TelegramFrame>
      ) : (
        renderStoreContent(false)
      )}

      {/* Shared Modals / Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onOpenCart={() => setCartOpen(true)}
      />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        appliedPromo={appliedPromo}
        onApplyPromo={setAppliedPromo}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        appliedPromo={appliedPromo}
        onOrderSuccess={() => setAppliedPromo(null)}
        onViewOrders={() => setCustomerTab('club')}
      />
    </>
  );
};

import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { CATEGORY_LABELS, CATEGORY_ORDER, FLAVOR_LABELS } from '../../data/i18n';
import { IMAGE_PRESET_OPTIONS, resolveProductImage } from '../../data/productImages';
import { useApp } from '../../store/AppContext';
import type { CategoryId, Product } from '../../types';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  editingProduct: Product | null;
  defaultBranchId: string;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  open,
  onClose,
  editingProduct,
  defaultBranchId,
}) => {
  const { state, t, upsertProduct, pushToast } = useApp();

  const [nameUz, setNameUz] = useState('');
  const [nameRu, setNameRu] = useState('');
  const [brand, setBrand] = useState('Sport Pit Club');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<CategoryId>('protein');
  const [price, setPrice] = useState(450000);
  const [oldPrice, setOldPrice] = useState('');
  const [costPrice, setCostPrice] = useState(290000);
  const [defaultWeight, setDefaultWeight] = useState('908 g');
  const [image, setImage] = useState('whey-protein');
  const [flavors, setFlavors] = useState<string[]>(['chocolate', 'vanilla']);
  const [protein, setProtein] = useState(24);
  const [kcal, setKcal] = useState(120);
  const [initialStock, setInitialStock] = useState(15);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setNameUz(editingProduct.name.uz);
      setNameRu(editingProduct.name.ru);
      setBrand(editingProduct.brand);
      setSku(editingProduct.sku);
      setCategory(editingProduct.category);
      setPrice(editingProduct.price);
      setOldPrice(editingProduct.oldPrice ? String(editingProduct.oldPrice) : '');
      setCostPrice(editingProduct.costPrice);
      setDefaultWeight(editingProduct.defaultWeight);
      setImage(editingProduct.image);
      setFlavors(editingProduct.flavors);
      setProtein(editingProduct.nutrition.protein);
      setKcal(editingProduct.nutrition.kcal);
      setInitialStock(editingProduct.stockByBranch[defaultBranchId] ?? 0);
    } else {
      setNameUz('');
      setNameRu('');
      setBrand('CoreForm');
      setSku(`SPC-NW-${String(Math.floor(100 + Math.random() * 900))}`);
      setCategory('protein');
      setPrice(490000);
      setOldPrice('');
      setCostPrice(320000);
      setDefaultWeight('908 g');
      setImage('whey-protein');
      setFlavors(['chocolate', 'vanilla']);
      setProtein(24);
      setKcal(120);
      setInitialStock(15);
    }
  }, [open, editingProduct, defaultBranchId]);

  const toggleFlavor = (fl: string) => {
    setFlavors((prev) =>
      prev.includes(fl) ? (prev.length > 1 ? prev.filter((x) => x !== fl) : prev) : [...prev, fl]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameUz.trim()) return;
    const cleanOld = oldPrice ? Number(oldPrice) : undefined;
    const discountPercent = cleanOld && cleanOld > price ? Math.round(((cleanOld - price) / cleanOld) * 100) : undefined;

    const stockByBranch = editingProduct
      ? { ...editingProduct.stockByBranch, [defaultBranchId]: Math.max(0, Number(initialStock) || 0) }
      : Object.fromEntries(state.branches.map((b) => [b.id, Math.max(0, Number(initialStock) || 0)]));

    const product: Product = {
      id: editingProduct?.id ?? `p-custom-${Date.now()}`,
      sku: sku.trim() || `SPC-${Date.now().toString().slice(-4)}`,
      brand: brand.trim() || 'Sport Pit Club',
      name: {
        uz: nameUz.trim(),
        ru: nameRu.trim() || nameUz.trim(),
      },
      category,
      image: image.trim() || 'whey-protein',
      price: Math.max(1000, Number(price) || 100000),
      oldPrice: cleanOld && cleanOld > price ? cleanOld : undefined,
      discountPercent,
      costPrice: Math.max(0, Number(costPrice) || Math.round(price * 0.65)),
      defaultWeight: defaultWeight.trim() || '300 g',
      weights: editingProduct?.weights ?? [{ label: defaultWeight.trim() || '300 g', priceMultiplier: 1, servings: 30 }],
      flavors: flavors.length ? flavors : ['standard'],
      rating: editingProduct?.rating ?? 5.0,
      reviewCount: editingProduct?.reviewCount ?? 1,
      nutrition: editingProduct?.nutrition ?? {
        servingSize: '30 g',
        servings: 30,
        kcal: Number(kcal) || 0,
        protein: Number(protein) || 0,
        carbs: 2,
        fat: 1,
      },
      dosage: editingProduct?.dosage ?? {
        uz: "1 porsiyani 250 ml suv bilan aralashtirib qabul qiling.",
        ru: 'Смешайте 1 порцию с 250 мл воды.',
      },
      description: editingProduct?.description ?? {
        uz: 'Sertifikatlangan sport ozuqasi — Sport Pit Club katalogidan.',
        ru: 'Сертифицированное спортивное питание из каталога Sport Pit Club.',
      },
      badges: editingProduct?.badges ?? ['new'],
      stockByBranch,
      soldCount: editingProduct?.soldCount ?? 0,
      active: editingProduct?.active ?? true,
    };

    upsertProduct(product);
    pushToast(`${product.name[state.language]} — ${t('save')}`, 'lime');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProduct ? t('editProduct') : t('addProduct')}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left: Live Image Preview + Preset selector */}
          <div className="md:col-span-4 space-y-3">
            <div className="aspect-square rounded-xl bg-[#F2F1EC] border border-[#E5E4DF] overflow-hidden">
              <img
                src={resolveProductImage(image)}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                {state.language === 'uz' ? 'Qadoq ko‘rinishi' : 'Фото упаковки'}
              </label>
              <select
                value={IMAGE_PRESET_OPTIONS.includes(image) ? image : 'whey-protein'}
                onChange={(e) => setImage(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#E5E4DF] text-xs font-medium"
              >
                {IMAGE_PRESET_OPTIONS.map((key) => (
                  <option key={key} value={key}>
                    {key}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right: Form fields */}
          <div className="md:col-span-8 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  Nomi (UZ) *
                </label>
                <input
                  required
                  type="text"
                  value={nameUz}
                  onChange={(e) => setNameUz(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-[13px] focus:outline-none focus:border-[#111315]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  Название (RU)
                </label>
                <input
                  type="text"
                  value={nameRu}
                  onChange={(e) => setNameRu(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-[13px] focus:outline-none focus:border-[#111315]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('brand')}
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('sku')}
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E4DF] text-[13px] tabular-nums"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('category')}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryId)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px] bg-white"
                >
                  {CATEGORY_ORDER.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c][state.language]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('price')} (UZS)
                </label>
                <input
                  type="number"
                  step={1000}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px] tabular-nums font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('oldPrice')}
                </label>
                <input
                  type="number"
                  step={1000}
                  value={oldPrice}
                  placeholder="—"
                  onChange={(e) => setOldPrice(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('costPrice')}
                </label>
                <input
                  type="number"
                  step={1000}
                  value={costPrice}
                  onChange={(e) => setCostPrice(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('stock')} ({t('pcs')})
                </label>
                <input
                  type="number"
                  min={0}
                  value={initialStock}
                  onChange={(e) => setInitialStock(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px] tabular-nums font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('weight')}
                </label>
                <input
                  type="text"
                  value={defaultWeight}
                  onChange={(e) => setDefaultWeight(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('protein')} (g)
                </label>
                <input
                  type="number"
                  value={protein}
                  onChange={(e) => setProtein(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1">
                  {t('kcal')}
                </label>
                <input
                  type="number"
                  value={kcal}
                  onChange={(e) => setKcal(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E5E4DF] text-[13px] tabular-nums"
                />
              </div>
            </div>

            {/* Flavors */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A5D63] mb-1.5">
                {t('flavor')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['chocolate', 'vanilla', 'strawberry', 'banana', 'unflavored', 'green_apple', 'berry', 'standard'].map((fl) => {
                  const active = flavors.includes(fl);
                  return (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => toggleFlavor(fl)}
                      className={`px-2.5 py-1 rounded-md text-[11.5px] font-semibold border cursor-pointer ${
                        active
                          ? 'bg-[#C8F135] text-[#111315] border-[#B4DE21]'
                          : 'bg-white text-[#5A5D63] border-[#E5E4DF]'
                      }`}
                    >
                      {FLAVOR_LABELS[fl]?.[state.language] ?? fl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5E4DF] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-[#E5E4DF] text-sm font-semibold text-[#5A5D63] hover:text-[#111315] cursor-pointer"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            className="h-10 px-5 rounded-lg bg-[#C8F135] hover:bg-[#B8E026] text-[#111315] text-sm font-bold cursor-pointer"
          >
            {t('save')}
          </button>
        </div>
      </form>
    </Modal>
  );
};

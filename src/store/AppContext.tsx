import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState, STATE_VERSION } from '../data/seed';
import { DICT, type DictKey } from '../data/i18n';
import type {
  AppState,
  CartItem,
  FulfillmentType,
  Language,
  LoyaltySettings,
  Member,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  PromoCode,
  StaffMember,
  StaffRole,
  UserRole,
} from '../types';
import { computeTier, getCashbackRate, roundToThousand } from '../utils/format';

const STORAGE_KEY = 'sport_pit_club_state_v1';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'dark' | 'lime' | 'error';
}

export interface PlaceOrderInput {
  branchId: string;
  fulfillment: FulfillmentType;
  deliveryAddress?: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  discountAmount: number;
  bonusSpent: number;
  note?: string;
}

interface AppContextValue {
  state: AppState;
  t: (key: DictKey) => string;
  activeMember: Member;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  // Navigation & UI
  setLanguage: (lang: Language) => void;
  setRole: (role: UserRole) => void;
  setActiveBranchId: (branchId: string) => void;
  setMiniAppMode: (enabled: boolean) => void;
  // Cart
  addToCart: (productId: string, weight: string, flavor: string, qty?: number) => void;
  updateCartQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  getCartPrice: (item: CartItem) => number;
  cartCount: number;
  cartSubtotal: number;
  // Orders
  placeOrder: (input: PlaceOrderInput) => Order;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  // Inventory & catalog
  adjustStock: (productId: string, branchId: string, delta: number) => void;
  updateProductPricing: (productId: string, price: number, oldPrice?: number) => void;
  upsertProduct: (product: Product) => void;
  // Loyalty & members
  adjustMemberBonus: (memberId: string, branchId: string, delta: number, reason: string) => void;
  updateLoyaltySettings: (settings: LoyaltySettings) => void;
  // Promos
  upsertPromo: (promo: PromoCode) => void;
  togglePromo: (promoId: string) => void;
  deletePromo: (promoId: string) => void;
  // Staff
  updateStaffRole: (staffId: string, role: StaffRole) => void;
  updateStaffBranch: (staffId: string, branchId: string | 'all') => void;
  toggleStaffActive: (staffId: string) => void;
  addStaff: (member: Omit<StaffMember, 'id' | 'lastActive'>) => void;
  // Reset
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.version !== STATE_VERSION || !Array.isArray(parsed.products) || !Array.isArray(parsed.branches)) {
      return createSeedState();
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'dark') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const t = useCallback(
    (key: DictKey): string => DICT[state.language][key] ?? DICT.uz[key] ?? key,
    [state.language]
  );

  const activeMember = useMemo(() => {
    return state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];
  }, [state.members, state.activeMemberId]);

  const getCartPrice = useCallback(
    (item: CartItem) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return 0;
      const w = product.weights.find((x) => x.label === item.weight);
      return roundToThousand(product.price * (w?.priceMultiplier ?? 1));
    },
    [state.products]
  );

  const cartCount = useMemo(() => state.cart.reduce((s, x) => s + x.quantity, 0), [state.cart]);
  const cartSubtotal = useMemo(
    () => state.cart.reduce((s, x) => s + getCartPrice(x) * x.quantity, 0),
    [state.cart, getCartPrice]
  );

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, role, miniAppMode: role === 'customer' ? prev.miniAppMode : false }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setActiveBranchId = useCallback((activeBranchId: string) => {
    setState((prev) => ({ ...prev, activeBranchId }));
  }, []);

  const setMiniAppMode = useCallback((miniAppMode: boolean) => {
    setState((prev) => ({ ...prev, miniAppMode }));
  }, []);

  const addToCart = useCallback(
    (productId: string, weight: string, flavor: string, qty = 1) => {
      setState((prev) => {
        const key = `${productId}|${weight}|${flavor}`;
        const existing = prev.cart.find((c) => c.key === key);
        const cart = existing
          ? prev.cart.map((c) => (c.key === key ? { ...c, quantity: c.quantity + qty } : c))
          : [...prev.cart, { key, productId, weight, flavor, quantity: qty }];
        return { ...prev, cart };
      });
    },
    []
  );

  const updateCartQty = useCallback((key: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart: qty <= 0 ? prev.cart.filter((c) => c.key !== key) : prev.cart.map((c) => (c.key === key ? { ...c, quantity: qty } : c)),
    }));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((c) => c.key !== key) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order => {
      const nextNum =
        Math.max(
          1018,
          ...state.orders.map((o) => {
            const n = parseInt(o.orderNumber.replace(/\D/g, ''), 10);
            return Number.isFinite(n) ? n : 1000;
          })
        ) + 1;
      const orderNumber = `SPC-${nextNum}`;
      const member = state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];
      const cashbackRate = getCashbackRate(member.tier, state.loyaltySettings);

      const items = state.cart
        .map((ci) => {
          const p = state.products.find((x) => x.id === ci.productId);
          if (!p) return null;
          const w = p.weights.find((x) => x.label === ci.weight);
          const mult = w?.priceMultiplier ?? 1;
          return {
            productId: p.id,
            sku: p.sku,
            name: p.name,
            image: p.image,
            weight: ci.weight,
            flavor: ci.flavor,
            quantity: ci.quantity,
            unitPrice: roundToThousand(p.price * mult),
            unitCost: roundToThousand(p.costPrice * mult),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const subtotal = items.reduce((s, x) => s + x.unitPrice * x.quantity, 0);
      const costTotal = items.reduce((s, x) => s + x.unitCost * x.quantity, 0);
      const clampedBonus = Math.min(Math.max(0, Math.round(input.bonusSpent)), member.bonusBalance);
      const total = Math.max(0, subtotal - input.discountAmount - clampedBonus);
      const bonusEarned = roundToThousand((total * cashbackRate) / 100);

      const newOrder: Order = {
        id: `ord-${nextNum}`,
        orderNumber,
        createdAt: new Date().toISOString(),
        branchId: input.branchId,
        customerId: member.id,
        customerName: input.customerName.trim() || member.fullName,
        customerPhone: input.customerPhone.trim() || member.phone,
        items,
        fulfillment: input.fulfillment,
        deliveryAddress: input.fulfillment === 'delivery' ? input.deliveryAddress : undefined,
        paymentMethod: input.paymentMethod,
        promoCode: input.promoCode || undefined,
        subtotal,
        discountAmount: input.discountAmount,
        bonusSpent: clampedBonus,
        bonusEarned,
        bonusAwarded: false,
        total,
        costTotal,
        status: 'new',
        note: input.note?.trim() || undefined,
      };

      setState((prev) => {
        const products = prev.products.map((prod) => {
          const orderedQty = items
            .filter((it) => it.productId === prod.id)
            .reduce((s, it) => s + it.quantity, 0);
          if (orderedQty === 0) return prod;
          return {
            ...prod,
            soldCount: prod.soldCount + orderedQty,
            stockByBranch: {
              ...prod.stockByBranch,
              [input.branchId]: Math.max(0, (prod.stockByBranch[input.branchId] ?? 0) - orderedQty),
            },
          };
        });

        const members = prev.members.map((m) =>
          m.id === member.id && clampedBonus > 0
            ? { ...m, bonusBalance: Math.max(0, m.bonusBalance - clampedBonus) }
            : m
        );

        const promoCodes = input.promoCode
          ? prev.promoCodes.map((pr) =>
              pr.code.toUpperCase() === input.promoCode!.toUpperCase()
                ? { ...pr, usedCount: pr.usedCount + 1 }
                : pr
            )
          : prev.promoCodes;

        const bonusLogs =
          clampedBonus > 0
            ? [
                {
                  id: `bl-${Date.now()}`,
                  memberId: member.id,
                  branchId: input.branchId,
                  delta: -clampedBonus,
                  reason: {
                    uz: `${orderNumber} buyurtmasida ishlatildi`,
                    ru: `Списано в заказе ${orderNumber}`,
                  },
                  createdAt: new Date().toISOString(),
                },
                ...prev.bonusLogs,
              ]
            : prev.bonusLogs;

        return {
          ...prev,
          products,
          members,
          promoCodes,
          bonusLogs,
          orders: [newOrder, ...prev.orders],
          cart: [],
        };
      });

      return newOrder;
    },
    [state]
  );

  const updateOrderStatus = useCallback((orderId: string, nextStatus: OrderStatus) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target || target.status === nextStatus) return prev;

      const wasCompleted = target.status === 'completed';
      const wasCancelled = target.status === 'cancelled';
      const nowCompleted = nextStatus === 'completed';
      const nowCancelled = nextStatus === 'cancelled';

      let products = prev.products;
      let members = prev.members;
      let dailyRevenue = prev.dailyRevenue;
      let bonusLogs = prev.bonusLogs;
      let bonusAwarded = target.bonusAwarded;

      // Restock on cancel
      if (nowCancelled && !wasCancelled) {
        products = products.map((p) => {
          const qty = target.items.filter((i) => i.productId === p.id).reduce((s, i) => s + i.quantity, 0);
          if (!qty) return p;
          return {
            ...p,
            soldCount: Math.max(0, p.soldCount - qty),
            stockByBranch: {
              ...p.stockByBranch,
              [target.branchId]: (p.stockByBranch[target.branchId] ?? 0) + qty,
            },
          };
        });
        if (target.bonusSpent > 0) {
          members = members.map((m) =>
            m.id === target.customerId ? { ...m, bonusBalance: m.bonusBalance + target.bonusSpent } : m
          );
          bonusLogs = [
            {
              id: `bl-ref-${Date.now()}`,
              memberId: target.customerId,
              branchId: target.branchId,
              delta: target.bonusSpent,
              reason: {
                uz: `${target.orderNumber} bekor qilindi — bonus qaytarildi`,
                ru: `Отмена ${target.orderNumber} — возврат бонусов`,
              },
              createdAt: new Date().toISOString(),
            },
            ...bonusLogs,
          ];
        }
      }

      // Deduct stock again if restored from cancel
      if (wasCancelled && !nowCancelled) {
        products = products.map((p) => {
          const qty = target.items.filter((i) => i.productId === p.id).reduce((s, i) => s + i.quantity, 0);
          if (!qty) return p;
          return {
            ...p,
            soldCount: p.soldCount + qty,
            stockByBranch: {
              ...p.stockByBranch,
              [target.branchId]: Math.max(0, (p.stockByBranch[target.branchId] ?? 0) - qty),
            },
          };
        });
        if (target.bonusSpent > 0) {
          members = members.map((m) =>
            m.id === target.customerId
              ? { ...m, bonusBalance: Math.max(0, m.bonusBalance - target.bonusSpent) }
              : m
          );
        }
      }

      // Award bonus + add to revenue when transitioning INTO completed
      if (nowCompleted && !wasCompleted && !target.bonusAwarded) {
        bonusAwarded = true;
        members = members.map((m) => {
          if (m.id !== target.customerId) return m;
          const totalSpent = m.totalSpent + target.total;
          return {
            ...m,
            bonusBalance: m.bonusBalance + target.bonusEarned,
            totalSpent,
            ordersCount: m.ordersCount + 1,
            tier: computeTier(totalSpent, prev.loyaltySettings),
          };
        });
        bonusLogs = [
          {
            id: `bl-earn-${Date.now()}`,
            memberId: target.customerId,
            branchId: target.branchId,
            delta: target.bonusEarned,
            reason: {
              uz: `${target.orderNumber} yakunlandi — keshbek qo'shildi`,
              ru: `Завершён ${target.orderNumber} — начислен кэшбэк`,
            },
            createdAt: new Date().toISOString(),
          },
          ...bonusLogs,
        ];
        // Update latest dailyRevenue point (today)
        if (dailyRevenue.length > 0) {
          const lastIdx = dailyRevenue.length - 1;
          dailyRevenue = dailyRevenue.map((pt, idx) => {
            if (idx !== lastIdx) return pt;
            const prevBranch = pt.branches[target.branchId] ?? { revenue: 0, orders: 0, profit: 0 };
            return {
              ...pt,
              branches: {
                ...pt.branches,
                [target.branchId]: {
                  revenue: prevBranch.revenue + target.total,
                  orders: prevBranch.orders + 1,
                  profit: prevBranch.profit + Math.max(0, target.total - target.costTotal),
                },
              },
            };
          });
        }
      }

      // Reverse if leaving completed
      if (wasCompleted && !nowCompleted && target.bonusAwarded) {
        bonusAwarded = false;
        members = members.map((m) => {
          if (m.id !== target.customerId) return m;
          const totalSpent = Math.max(0, m.totalSpent - target.total);
          return {
            ...m,
            bonusBalance: Math.max(0, m.bonusBalance - target.bonusEarned),
            totalSpent,
            ordersCount: Math.max(0, m.ordersCount - 1),
            tier: computeTier(totalSpent, prev.loyaltySettings),
          };
        });
        if (dailyRevenue.length > 0) {
          const lastIdx = dailyRevenue.length - 1;
          dailyRevenue = dailyRevenue.map((pt, idx) => {
            if (idx !== lastIdx) return pt;
            const prevBranch = pt.branches[target.branchId] ?? { revenue: 0, orders: 0, profit: 0 };
            return {
              ...pt,
              branches: {
                ...pt.branches,
                [target.branchId]: {
                  revenue: Math.max(0, prevBranch.revenue - target.total),
                  orders: Math.max(0, prevBranch.orders - 1),
                  profit: Math.max(0, prevBranch.profit - Math.max(0, target.total - target.costTotal)),
                },
              },
            };
          });
        }
      }

      const orders = prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus, bonusAwarded } : o
      );

      return { ...prev, products, members, orders, dailyRevenue, bonusLogs };
    });
  }, []);

  const adjustStock = useCallback((productId: string, branchId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== productId) return p;
        const nextStock = Math.max(0, (p.stockByBranch[branchId] ?? 0) + delta);
        return { ...p, stockByBranch: { ...p.stockByBranch, [branchId]: nextStock } };
      }),
    }));
  }, []);

  const updateProductPricing = useCallback((productId: string, price: number, oldPrice?: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== productId) return p;
        const cleanOld = oldPrice && oldPrice > price ? oldPrice : undefined;
        const discountPercent = cleanOld ? Math.round(((cleanOld - price) / cleanOld) * 100) : undefined;
        return { ...p, price: Math.max(1000, price), oldPrice: cleanOld, discountPercent };
      }),
    }));
  }, []);

  const upsertProduct = useCallback((product: Product) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const products = exists
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev.products];
      return { ...prev, products };
    });
  }, []);

  const adjustMemberBonus = useCallback(
    (memberId: string, branchId: string, delta: number, reason: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...m, bonusBalance: Math.max(0, m.bonusBalance + delta) } : m
        ),
        bonusLogs: [
          {
            id: `bl-adm-${Date.now()}`,
            memberId,
            branchId,
            delta,
            reason: {
              uz: reason || (delta >= 0 ? 'Admin bonus qo‘shdi' : 'Admin bonus ayirdi'),
              ru: reason || (delta >= 0 ? 'Начисление админом' : 'Списание админом'),
            },
            createdAt: new Date().toISOString(),
          },
          ...prev.bonusLogs,
        ],
      }));
    },
    []
  );

  const updateLoyaltySettings = useCallback((loyaltySettings: LoyaltySettings) => {
    setState((prev) => ({
      ...prev,
      loyaltySettings,
      members: prev.members.map((m) => ({
        ...m,
        tier: computeTier(m.totalSpent, loyaltySettings),
      })),
    }));
  }, []);

  const upsertPromo = useCallback((promo: PromoCode) => {
    setState((prev) => {
      const exists = prev.promoCodes.some((p) => p.id === promo.id);
      const promoCodes = exists
        ? prev.promoCodes.map((p) => (p.id === promo.id ? promo : p))
        : [promo, ...prev.promoCodes];
      return { ...prev, promoCodes };
    });
  }, []);

  const togglePromo = useCallback((promoId: string) => {
    setState((prev) => ({
      ...prev,
      promoCodes: prev.promoCodes.map((p) => (p.id === promoId ? { ...p, active: !p.active } : p)),
    }));
  }, []);

  const deletePromo = useCallback((promoId: string) => {
    setState((prev) => ({
      ...prev,
      promoCodes: prev.promoCodes.filter((p) => p.id !== promoId),
    }));
  }, []);

  const updateStaffRole = useCallback((staffId: string, role: StaffRole) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, role } : s)),
    }));
  }, []);

  const updateStaffBranch = useCallback((staffId: string, branchId: string | 'all') => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, branchId } : s)),
    }));
  }, []);

  const toggleStaffActive = useCallback((staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)),
    }));
  }, []);

  const addStaff = useCallback((member: Omit<StaffMember, 'id' | 'lastActive'>) => {
    setState((prev) => ({
      ...prev,
      staff: [
        {
          ...member,
          id: `st-${Date.now()}`,
          lastActive: new Date().toISOString(),
        },
        ...prev.staff,
      ],
    }));
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createSeedState();
    setState((prev) => ({
      ...fresh,
      language: prev.language,
      role: prev.role,
    }));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value: AppContextValue = {
    state,
    t,
    activeMember,
    toasts,
    pushToast,
    setLanguage,
    setRole,
    setActiveBranchId,
    setMiniAppMode,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    getCartPrice,
    cartCount,
    cartSubtotal,
    placeOrder,
    updateOrderStatus,
    adjustStock,
    updateProductPricing,
    upsertProduct,
    adjustMemberBonus,
    updateLoyaltySettings,
    upsertPromo,
    togglePromo,
    deletePromo,
    updateStaffRole,
    updateStaffBranch,
    toggleStaffActive,
    addStaff,
    resetAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

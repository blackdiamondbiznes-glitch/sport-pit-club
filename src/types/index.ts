export type Language = 'uz' | 'ru';

export type UserRole = 'customer' | 'branch_admin' | 'owner';

export type CategoryId =
  | 'protein'
  | 'creatine'
  | 'bcaa'
  | 'pre_workout'
  | 'mass_gainer'
  | 'vitamins'
  | 'bars'
  | 'accessories';

export type OrderStatus = 'new' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

export type FulfillmentType = 'pickup' | 'delivery';

export type PaymentMethod = 'card' | 'cash';

export type LoyaltyTier = 'silver' | 'gold' | 'pro';

export type StaffRole = 'owner' | 'branch_admin' | 'staff';

export interface LocalizedText {
  uz: string;
  ru: string;
}

export interface ProductNutrition {
  servingSize: string;
  servings: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  extraLabel?: LocalizedText;
  extraValue?: string;
}

export interface ProductWeightOption {
  label: string;
  priceMultiplier: number;
  servings?: number;
}

export interface Product {
  id: string;
  sku: string;
  brand: string;
  name: LocalizedText;
  category: CategoryId;
  image: string; // image key or data URL / https URL
  price: number; // UZS for default weight
  oldPrice?: number; // UZS
  discountPercent?: number;
  costPrice: number; // UZS wholesale cost for margin analytics
  defaultWeight: string;
  weights: ProductWeightOption[];
  flavors: string[]; // canonical flavor keys mapped via i18n
  rating: number;
  reviewCount: number;
  nutrition: ProductNutrition;
  dosage: LocalizedText;
  description: LocalizedText;
  badges?: ('hit' | 'new' | 'pro')[];
  stockByBranch: Record<string, number>;
  soldCount: number;
  active: boolean;
}

export interface Branch {
  id: string;
  code: string;
  city: LocalizedText;
  name: LocalizedText;
  address: LocalizedText;
  phone: string;
  hours: string;
  managerName: string;
  monthlyTarget: number; // UZS
  growthPercent: number;
  rentAndOps: number; // monthly fixed ops cost UZS for net margin calculation
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: LocalizedText;
  image: string;
  weight: string;
  flavor: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string; // ISO string
  branchId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  fulfillment: FulfillmentType;
  deliveryAddress?: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  subtotal: number;
  discountAmount: number;
  bonusSpent: number;
  bonusEarned: number;
  bonusAwarded: boolean;
  total: number;
  costTotal: number;
  status: OrderStatus;
  note?: string;
}

export interface Member {
  id: string;
  cardNumber: string;
  fullName: string;
  phone: string;
  telegramUsername: string;
  homeBranchId: string;
  tier: LoyaltyTier;
  bonusBalance: number;
  totalSpent: number;
  ordersCount: number;
  joinedAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountPercent: number;
  minOrder: number;
  maxDiscount?: number;
  usedCount: number;
  active: boolean;
  description: LocalizedText;
}

export interface StaffMember {
  id: string;
  fullName: string;
  role: StaffRole;
  branchId: string | 'all';
  phone: string;
  email: string;
  active: boolean;
  lastActive: string;
}

export interface LoyaltySettings {
  welcomeBonus: number;
  silverCashback: number;
  goldCashback: number;
  proCashback: number;
  goldThreshold: number; // totalSpent UZS
  proThreshold: number; // totalSpent UZS
  maxBonusPayPercent: number; // max % of order payable with bonus points
}

export interface DailyRevenuePoint {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "21 Dek"
  branches: Record<string, { revenue: number; orders: number; profit: number }>;
}

export interface CartItem {
  key: string; // productId|weight|flavor
  productId: string;
  weight: string;
  flavor: string;
  quantity: number;
}

export interface BonusLogEntry {
  id: string;
  memberId: string;
  branchId: string;
  delta: number; // positive = accrue, negative = deduct
  reason: LocalizedText;
  createdAt: string;
}

export interface AppState {
  version: number;
  language: Language;
  role: UserRole;
  activeBranchId: string;
  activeMemberId: string;
  miniAppMode: boolean;
  products: Product[];
  branches: Branch[];
  orders: Order[];
  members: Member[];
  promoCodes: PromoCode[];
  staff: StaffMember[];
  loyaltySettings: LoyaltySettings;
  dailyRevenue: DailyRevenuePoint[];
  bonusLogs: BonusLogEntry[];
  cart: CartItem[];
}

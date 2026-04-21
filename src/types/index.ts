// ProductCardData tip eksikliğini tamamlayan güncel types dosyası
export type ApiResponse<T = void> = {
  success: boolean;
  error?: string;
  message?: string;
  data?: T;
};

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice: number | null;
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  stock: number;
  hasVariants: boolean;
  images: {
    url: string;
    thumbUrl?: string | null;
    isCover: boolean;
  }[];
  category: {
    name: string;
    slug: string;
  } | null;
  brand: {
    name: string;
  } | null;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  variantName?: string;
  slug: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  sku?: string;
  maxStock: number;
}

export interface CartState {
  items: CartItem[];
  couponCode?: string;
  couponDiscount?: number;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  todayOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockProducts: number;
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    total: number | bigint;
    createdAt: Date;
    user?: { name: string | null; email: string | null } | null;
  }[];
  topProducts: {
    productId: string;
    _sum: { quantity: number | null };
  }[];
}

export interface OrderSummary {
  subtotal: number;
  shippingAmount: number;
  discountAmount: number;
  codAmount: number;
  total: number;
}

export type SiteSettings = Record<string, string>;

export interface AddressData {
  title: string;
  firstName: string;
  lastName: string;
  phone: string;
  provinceId: number;
  districtId: number;
  neighborhoodId?: number;
  street: string;
  buildingNo: string;
  apartmentNo?: string;
  postalCode?: string;
  addressDetail?: string;
  isDefault?: boolean;
}

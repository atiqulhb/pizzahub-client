export type UserRole = "customer" | "vendor" | "admin";
export type SubscriptionPlan = "free" | "premium";
export type MenuItemStatus = "pending" | "approved" | "rejected" | "inactive";
export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isBlocked: boolean;
  businessName: string | null;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
  phone: string | null;
  address: string | null;
  favorites: string[];
  createdAt?: string;
}

export interface VendorSummary {
  id: string;
  name: string;
  businessName: string;
  email?: string;
  image: string | null;
  isPremium: boolean;
}

export interface ReviewItem {
  id: string;
  userId: string;
  userName: string;
  userImage: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  vendorId: string;
  vendor: VendorSummary | null;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: MenuItemStatus;
  averageRating: number;
  reviewCount: number;
  reviews?: ReviewItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderHistoryEntry {
  status: OrderStatus;
  note: string;
  timestamp: string;
}

export interface OrderItem {
  id: string;
  itemId: string;
  item: {
    id: string;
    itemName: string;
    image: string | null;
    category: string;
    price: number;
    location: string;
  };
  vendor: {
    id: string;
    name: string;
    businessName: string;
    email: string;
    image: string | null;
    isPremium: boolean;
  } | null;
  customer: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    phone: string | null;
  } | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  status: OrderStatus;
  statusHistory: OrderHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface TransactionItem {
  id: string;
  vendorId?: string;
  vendor?: {
    id: string;
    name: string;
    email: string;
    businessName: string;
  };
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string | null;
  status: "paid" | "pending" | "failed" | "cancelled";
  createdAt: string;
}

export interface PaginatedMenuResponse {
  items: MenuItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

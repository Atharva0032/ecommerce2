import { Role, OrderStatus } from "./prisma-enums";

export type { Role, OrderStatus };

export interface UserSession {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: Role;
}

export interface ProductWithDetails {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  category: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemWithProduct {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  product: ProductWithDetails;
}

export interface CartWithItems {
  id: string;
  userId: string;
  items: CartItemWithProduct[];
}

export interface OrderItemWithProduct {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  product: ProductWithDetails;
}

export interface OrderWithItems {
  id: string;
  userId: string;
  totalAmount: number;
  status: OrderStatus;
  address?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItemWithProduct[];
  user?: {
    name?: string | null;
    email?: string | null;
  };
}

export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: "price_asc" | "price_desc" | "newest" | "name";
}

export interface PaginatedProducts {
  products: ProductWithDetails[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

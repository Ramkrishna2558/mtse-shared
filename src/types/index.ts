// ---------------------------------------------------------------------------
// Shared TypeScript types / DTOs
// ---------------------------------------------------------------------------

// ---- Generic API ----

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ---- Auth ----

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  user: UserDto;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

// ---- User ----

export interface UserDto {
  id: string;
  email: string;
  name?: string;
  roles: string[];
  tenantId?: string;
  createdAt: string;
}

// ---- Tenant ----

export interface TenantDto {
  id: string;
  name: string;
  domain?: string;
  createdAt: string;
}

// ---- Product ----

export interface ProductDto {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  sku?: string;
  stock: number;
  category?: string;
  images?: string[];
  status: 'active' | 'draft' | 'archived';
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

// ---- Order ----

export interface OrderDto {
  id: string;
  userId: string;
  items: OrderItemDto[];
  total: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress?: AddressDto;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemDto {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface AddressDto {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

// ---- Category ----

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  description?: string;
}

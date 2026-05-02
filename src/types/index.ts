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

// ---- Config ----

export interface StoreConfigDto {
  tenantId: string;
  brand: {
    name: string;
    logo?: string;
    tagline?: string;
  };
  theme: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    surfaceColor: string;
    textColor: string;
    accentColor: string;
    borderRadius: string;
    fontFamily: string;
  };
  navigation: {
    label: string;
    path: string;
    icon?: string;
  }[];
  features: {
    showWishlist: boolean;
    showReviews: boolean;
    showStockCount: boolean;
    layoutMode: 'grid' | 'list';
    allowQuickView: boolean;
  };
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
  attributes: Record<string, any>; // Flexible metadata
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
  status: 'pending' | 'confirmed' | 'packing' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress?: AddressDto;
  customerEmail?: string; // Added for mock server compatibility
  phone?: string;         // Added for mobile number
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
  flatNo: string;
  floor?: string;
  street: string;
  pinCode: string;
  city?: string;
  state?: string;
}

// ---- Category ----

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  description?: string;
}

// Request types
export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  // confirmPassword NOT sent to backend (frontend validation only)
}

// Response types
export interface User {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  createdAt?: string;
}

export interface SignupResponse {
  message: string;
  user: User;
}

// Error types
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>; // Field-specific errors
}

export interface LoginRequest {
  email: string;
  password: string;
}
export interface LoginResponse {
  message: string;
  accessToken: string;
  user: User;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListResponse {
  data: Product[];
  source?: "cache" | "database";
}

export interface ProductResponse {
  data: Product;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  isFeatured?: boolean;
}

export type UpdateProductRequest = Partial<CreateProductRequest>;

export interface CartProduct extends Product {}

export interface CartItem {
  productId: string | CartProduct;
  quantity: number;
}

export interface CartResponse {
  cart: CartItem[];
  message?: string;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartQuantityRequest {
  quantity: number;
}

export interface CheckoutSessionResponse {
  url: string;
  sessionId: string;
}

export interface OrderProduct {
  product: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  user: string;
  products: OrderProduct[];
  totalAmount: number;
  stripeSessionId: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutSuccessResponse {
  message: string;
  sessionId?: string;
  orderId?: string;
  order?: Order;
}

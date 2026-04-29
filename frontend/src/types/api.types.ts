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

import { apiClient } from "@/api/client";
import type {
  LoginRequest,
  LoginResponse,
  SignupRequest,
  SignupResponse,
} from "@/types/api.types";

export async function signupUser(data: SignupRequest): Promise<SignupResponse> {
  return apiClient.post<SignupResponse>("/auth/signup", {
    name: data.name,
    email: data.email,
    password: data.password,
    // confirmPassword NOT sent (frontend validation only)
  });
}

// Future: loginUser, logoutUser, refreshToken, etc.
export async function loginUser(data: LoginRequest): Promise<LoginResponse> {
  return apiClient.post<LoginResponse>("/auth/login", {
    email: data.email,
    password: data.password,
  });
}

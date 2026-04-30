import { axiosClient } from "@/api/axios-client";
import type {
  LoginRequest,
  LoginResponse,
  SignupRequest,
  SignupResponse,
} from "@/types/api.types";

export async function signupUser(data: SignupRequest): Promise<SignupResponse> {
  return axiosClient.post<SignupResponse>("/auth/signup", {
    name: data.name,
    email: data.email,
    password: data.password,
    // confirmPassword NOT sent (frontend validation only)
  });
}

export async function loginUser(data: LoginRequest): Promise<LoginResponse> {
  return axiosClient.post<LoginResponse>("/auth/login", {
    email: data.email,
    password: data.password,
  });
}

export async function refreshAccessToken(): Promise<{ accessToken: string }> {
  return axiosClient.post<{ accessToken: string }>("/auth/refresh-token", undefined, {
    _skipAuthRefresh: true,
  });
}

export async function logoutUser(): Promise<{ message: string }> {
  return axiosClient.post<{ message: string }>("/auth/logout");
}

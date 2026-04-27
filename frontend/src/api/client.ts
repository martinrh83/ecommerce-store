import { ENV } from "@/config/env";
import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from "./token-manager";
import { useAuthStore } from "@/store/authStore";

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit & { isRetry?: boolean } = {},
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const { isRetry, ...fetchOptions } = options;

    // Get access token from memory
    const token = getAccessToken();

    const config: RequestInit = {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...fetchOptions.headers,
      },
      credentials: "include", // For cookies (refresh token)
    };

    try {
      const response = await fetch(url, config);

      // Handle 401 Unauthorized - Try to refresh token once
      if (
        response.status === 401 &&
        !endpoint.includes("/refresh-token") &&
        !isRetry
      ) {
        try {
          // Import dynamically to avoid circular dependency
          const { refreshAccessToken } =
            await import("./services/auth.service");
          const { accessToken } = await refreshAccessToken();

          // Store new token
          setAccessToken(accessToken);

          // Retry original request (mark as retry to prevent infinite loop)
          return await this.request<T>(endpoint, {
            ...fetchOptions,
            isRetry: true,
          });
        } catch (refreshError) {
          // Refresh failed - clear user and redirect to login
          clearAccessToken();
          useAuthStore.getState().clearUser();

          // Redirect to login
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }

          throw new Error("Session expired. Please login again.", {
            cause: refreshError,
          });
        }
      }

      const data = await response.json();

      if (!response.ok) {
        // Backend returns { message: "..." } on error
        throw new Error(data.message || "Something went wrong");
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Network error occurred", { cause: error });
    }
  }

  // Helper methods
  async get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  async post<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestInit,
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  async put<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestInit,
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  async delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }
}

export const apiClient = new ApiClient(ENV.API_BASE_URL);

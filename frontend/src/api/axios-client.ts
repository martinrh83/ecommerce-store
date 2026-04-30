import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { ENV } from "@/config/env";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "./token-manager";
import { useAuthStore } from "@/store/authStore";

export class ApiClientError extends Error {
  status?: number;
  code?: string;
  details?: unknown;
  isNetworkError: boolean;
  isTimeoutError: boolean;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      details?: unknown;
      isNetworkError?: boolean;
      isTimeoutError?: boolean;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeoutError = options.isTimeoutError ?? false;
  }
}

export type ApiRequestConfig = AxiosRequestConfig & {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
  _skipGlobalErrorHandler?: boolean;
};

const axiosInstance = axios.create({
  baseURL: ENV.API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

const normalizeAxiosError = (error: unknown): ApiClientError => {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error) {
      return new ApiClientError(error.message, { cause: error });
    }

    return new ApiClientError("Unexpected network error", { cause: error });
  }

  const axiosError = error as AxiosError<{ message?: string; error?: unknown }>;
  const status = axiosError.response?.status;
  const code = axiosError.code;
  const isTimeout = code === "ECONNABORTED" || code === "ETIMEDOUT";
  const isNetwork = !axiosError.response;
  const messageFromApi = axiosError.response?.data?.message;

  const message =
    messageFromApi ??
    (isTimeout
      ? "Request timed out. Please try again."
      : isNetwork
        ? "Network error. Please check your connection."
        : axiosError.message || "Request failed");

  return new ApiClientError(message, {
    status,
    code,
    details: axiosError.response?.data,
    isNetworkError: isNetwork,
    isTimeoutError: isTimeout,
    cause: error,
  });
};

axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as ApiRequestConfig | undefined;
    const requestUrl = originalRequest?.url ?? "";
    const isRefreshRequest =
      originalRequest?._skipAuthRefresh || requestUrl.includes("/refresh-token");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshRequest
    ) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await axios.post<{ accessToken: string }>(
          `${ENV.API_BASE_URL}/auth/refresh-token`,
          undefined,
          {
            withCredentials: true,
            timeout: 10000,
            headers: { "Content-Type": "application/json" },
          },
        );

        setAccessToken(refreshResponse.data.accessToken);

        originalRequest.headers = originalRequest.headers ?? {};
        (originalRequest.headers as Record<string, string>).Authorization =
          `Bearer ${refreshResponse.data.accessToken}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        clearAccessToken();
        useAuthStore.getState().clearUser();

        if (
          typeof window !== "undefined" &&
          window.location.pathname !== "/login"
        ) {
          window.location.href = "/login";
        }

        return Promise.reject(normalizeAxiosError(refreshError));
      }
    }

    return Promise.reject(normalizeAxiosError(error));
  },
);

export const axiosClient = {
  async get<T>(endpoint: string, config?: ApiRequestConfig): Promise<T> {
    const response = await axiosInstance.get<T>(endpoint, config);
    return response.data;
  },

  async post<T>(
    endpoint: string,
    body?: unknown,
    config?: ApiRequestConfig,
  ): Promise<T> {
    const response = await axiosInstance.post<T>(endpoint, body, config);
    return response.data;
  },

  async put<T>(
    endpoint: string,
    body?: unknown,
    config?: ApiRequestConfig,
  ): Promise<T> {
    const response = await axiosInstance.put<T>(endpoint, body, config);
    return response.data;
  },

  async patch<T>(
    endpoint: string,
    body?: unknown,
    config?: ApiRequestConfig,
  ): Promise<T> {
    const response = await axiosInstance.patch<T>(endpoint, body, config);
    return response.data;
  },

  async delete<T>(endpoint: string, config?: ApiRequestConfig): Promise<T> {
    const response = await axiosInstance.delete<T>(endpoint, config);
    return response.data;
  },
};

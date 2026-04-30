import { AxiosError } from "axios";
import toast from "react-hot-toast";
import { ApiClientError } from "@/api/axios-client";

type ErrorPayload = {
  message?: string;
  errors?: Record<string, string[]>;
};

export const isApiClientError = (error: unknown): error is ApiClientError =>
  error instanceof ApiClientError;

export const isAxiosClientError = (error: unknown): error is AxiosError =>
  error instanceof AxiosError;

export const getGlobalErrorMessage = (error: unknown): string => {
  if (isApiClientError(error)) {
    return error.message;
  }

  if (isAxiosClientError(error)) {
    const payload = error.response?.data as ErrorPayload | undefined;
    return payload?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

export const shouldHandleGlobally = (error: unknown): boolean => {
  if (isApiClientError(error)) {
    return error.status !== 401;
  }

  if (isAxiosClientError(error)) {
    return error.response?.status !== 401;
  }

  return true;
};

export const handleGlobalApiError = (
  error: unknown,
  options: { fallbackMessage?: string; silent?: boolean } = {},
) => {
  const message = options.fallbackMessage ?? getGlobalErrorMessage(error);

  if (!options.silent && shouldHandleGlobally(error)) {
    toast.error(message);
  }

  if (import.meta.env.DEV) {
    console.error("[api-error]", error);
  }
};

import { axiosClient } from "@/api/axios-client";
import type {
  CheckoutSessionResponse,
  CheckoutSuccessResponse,
} from "@/types/api.types";

export async function createCheckoutSession(): Promise<CheckoutSessionResponse> {
  return axiosClient.post<CheckoutSessionResponse>(
    "/payments/create-checkout-session",
  );
}

export async function checkoutSuccess(
  sessionId: string,
): Promise<CheckoutSuccessResponse> {
  return axiosClient.get<CheckoutSuccessResponse>(
    `/payments/checkout-success?session_id=${encodeURIComponent(sessionId)}`,
  );
}

import { axiosClient } from "@/api/axios-client";
import type {
  AddToCartRequest,
  CartResponse,
  UpdateCartQuantityRequest,
} from "@/types/api.types";

export async function getCart(): Promise<CartResponse> {
  return axiosClient.get<CartResponse>("/cart");
}

export async function addToCart(data: AddToCartRequest): Promise<CartResponse> {
  return axiosClient.post<CartResponse>("/cart", data);
}

export async function removeFromCart(productId: string): Promise<CartResponse> {
  return axiosClient.delete<CartResponse>(`/cart/${productId}`);
}

export async function updateCartQuantity(
  productId: string,
  data: UpdateCartQuantityRequest,
): Promise<CartResponse> {
  return axiosClient.post<CartResponse>("/cart", {
    productId,
    quantity: data.quantity,
  });
}

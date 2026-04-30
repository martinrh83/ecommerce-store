import { axiosClient } from "@/api/axios-client";
import type {
  CreateProductRequest,
  Product,
  ProductListResponse,
  ProductResponse,
  UpdateProductRequest,
} from "@/types/api.types";

export async function getAllProducts(): Promise<Product[]> {
  const response = await axiosClient.get<ProductListResponse>("/products");
  return response.data;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const response = await axiosClient.get<ProductListResponse>("/products/featured");
  return response.data;
}

export async function getProductRecommendations(): Promise<Product[]> {
  const response = await axiosClient.get<ProductListResponse>("/products/recommended");
  return response.data;
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  const response = await axiosClient.get<ProductListResponse>(
    `/products/category/${category}`,
  );
  return response.data;
}

export async function getProductById(id: string): Promise<Product> {
  const response = await axiosClient.get<ProductResponse>(`/products/${id}`);
  return response.data;
}

export async function createProduct(data: CreateProductRequest): Promise<Product> {
  const response = await axiosClient.post<ProductResponse>("/products", data);
  return response.data;
}

export async function updateProduct(
  id: string,
  data: UpdateProductRequest,
): Promise<Product> {
  const response = await axiosClient.patch<ProductResponse>(`/products/${id}`, data);
  return response.data;
}

export async function toggleFeaturedProduct(id: string): Promise<Product> {
  const response = await axiosClient.patch<ProductResponse>(
    `/products/${id}/featured`,
  );
  return response.data;
}

export async function deleteProduct(id: string): Promise<{ message: string }> {
  return axiosClient.delete<{ message: string }>(`/products/${id}`);
}

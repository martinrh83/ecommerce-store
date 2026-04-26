import redisClient from "#/config/redis";
import {
  featuredProductsKey,
  productCacheKey,
} from "../../utils/keys";

export const setProductCache = async (productId: string, product: unknown) => {
  try {
    await redisClient.set(productCacheKey(productId), JSON.stringify(product));
  } catch {
    return;
  }
};

export const getProductCache = async (productId: string) => {
  try {
    const cached = await redisClient.get(productCacheKey(productId));
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

export const deleteProductCache = async (productId: string) => {
  try {
    await redisClient.del(productCacheKey(productId));
  } catch {
    return;
  }
};

export const addToFeaturedSet = async (productId: string) => {
  try {
    await redisClient.sAdd(featuredProductsKey, productId);
  } catch {
    return;
  }
};

export const removeFromFeaturedSet = async (productId: string) => {
  try {
    await redisClient.sRem(featuredProductsKey, productId);
  } catch {
    return;
  }
};

export const getFeaturedProductIds = async () => {
  try {
    return await redisClient.sMembers(featuredProductsKey);
  } catch {
    return [];
  }
};

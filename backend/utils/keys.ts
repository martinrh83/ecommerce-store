export function getKeyName(...args: string[]) {
  return `ecommerce:${args.join(":")}`;
}

export const refreshTokenKey = (userId: string) =>
  getKeyName("refresh_token", userId);

export const featuredProductsKey = getKeyName("featured", "products");

export const productCacheKey = (productId: string) =>
  getKeyName("product", productId);

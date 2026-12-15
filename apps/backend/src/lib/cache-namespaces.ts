/** Shared cache invalidation namespace groups so writes clear all dependent public GET caches. */
export const CACHE_NAMESPACES = {
  PRODUCT: ["shell", "home", "products", "product-detail", "search"] as const,
  CATEGORY: ["shell", "home", "products", "product-detail", "search"] as const,
  OFFER: ["shell", "products"] as const,
  SETTINGS: ["shell", "home", "products", "product-detail", "search"] as const,
  HOMEPAGE: ["shell", "home", "products", "product-detail"] as const,
  REVIEW: ["home", "products", "product-detail"] as const,
  FAQ: ["products", "product-detail"] as const,
};

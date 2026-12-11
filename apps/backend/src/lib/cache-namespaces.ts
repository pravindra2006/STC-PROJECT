/** Shared cache invalidation namespace groups so mutations always clear dependent routes. */
export const CACHE_NAMESPACES = {
  PRODUCT: [
    "catalog",
    "products",
    "categories",
    "collections",
    "pages",
    "offers",
    "navigation",
  ] as const,
  CATEGORY: ["catalog", "categories", "navigation", "pages"] as const,
  COLLECTION: ["catalog", "collections", "navigation", "pages"] as const,
  OPTION: ["catalog", "categories", "offers"] as const,
  OFFER: ["offers", "catalog", "categories", "pages"] as const,
  SETTINGS: ["settings", "cms", "navigation", "pages", "products"] as const,
  ANNOUNCEMENT: ["announcements", "cms", "navigation"] as const,
  MARQUEE: ["cms", "pages", "categories", "navigation"] as const,
  TRUST_AND_SOCIAL: ["cms", "settings", "navigation", "pages", "categories"] as const,
  PAGE: ["pages", "cms", "navigation"] as const,
  NAVIGATION: ["navigation", "cms", "pages"] as const,
  REVIEW: ["reviews", "catalog", "products", "categories", "pages", "offers"] as const,
  FAQ: ["faqs", "catalog", "offers", "products", "categories"] as const,
};

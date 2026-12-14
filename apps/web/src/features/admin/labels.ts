import type {
  AdminFaqScope,
  AdminMarqueePlacement,
  AdminProductStatus,
  AdminSocialPlatform,
  AdminTrustPlacement,
  OfferConditionType,
  OfferDiscountType,
} from "@repo/shared";

export type OfferConditionTypeLabel = OfferConditionType;
export type OfferDiscountTypeLabel = OfferDiscountType;

export const PRODUCT_STATUS_LABELS: Record<AdminProductStatus, string> = {
  ACTIVE: "Live on Store",
  DRAFT: "Hidden (Draft)",
  ARCHIVED: "Archived",
};

export const OFFER_CONDITION_LABELS: Record<OfferConditionType, string> = {
  PRODUCT_COUNT: "Minimum Packs in Bag (e.g. 3+ packs)",
  CART_TOTAL: "Minimum Order Total (e.g. ₹1,000+)",
};

export const OFFER_DISCOUNT_LABELS: Record<OfferDiscountType, string> = {
  PERCENTAGE: "Percentage Off (%)",
  FIXED_AMOUNT: "Flat Rupee Off (₹)",
};

export const FAQ_SCOPE_LABELS: Record<AdminFaqScope, string> = {
  GLOBAL: "Storewide (All Pages)",
  PRODUCTS: "Products Catalog Page",
  PRODUCT: "Single Product Page",
};

export const MARQUEE_PLACEMENT_LABELS: Record<AdminMarqueePlacement, string> = {
  LANDING_RIBBON: "Homepage Scent Strip",
  PRODUCTS_MARQUEE: "Products Page Strip",
};

export const TRUST_PLACEMENT_LABELS: Record<AdminTrustPlacement, string> = {
  CRAFT_PILLAR: "Homepage Craft Guarantees",
  FOOTER: "Footer Guarantee Row",
  PDP_CHIP: "Product Page Highlights",
  SEE_WHY_POLICY: "Why Pure? Info Popup",
};

export const SOCIAL_PLATFORM_LABELS: Record<AdminSocialPlatform, string> = {
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  YOUTUBE: "YouTube",
  PINTEREST: "Pinterest",
  WHATSAPP: "WhatsApp",
  OTHER: "Website / Other",
};

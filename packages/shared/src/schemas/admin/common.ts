import { z } from "zod";

export const PRODUCT_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;
export const CATEGORY_LAYOUT_TYPES = [
  "STANDARD_GRID",
  "INCENSE_BOX",
  "PERFUME_DISCOVERY",
] as const;
export const OPTION_DISPLAY_KINDS = ["TILE", "PILL", "CHIP", "FILTER_TAB"] as const;
export const OPTION_GROUP_PLACEMENTS = [
  "FILTER_BAR",
  "FINDER",
  "PERSONA_DISCOVERY",
  "EDITORIAL_TAB",
  "CARD_SPEC",
] as const;
export const OFFER_TYPES = [
  "BUILD_A_BOX",
  "TIERED_BUNDLE",
  "FIXED_COMBO",
  "FREE_GIFT_WITH_ORDER",
] as const;
export const PAGE_SECTION_TYPES = [
  "HERO_CAROUSEL",
  "SCENT_RIBBON",
  "CATEGORY_GRID",
  "OFFER_SPLIT",
  "PRODUCT_GRID",
  "SCENT_PLACES",
  "FEATURE_SPLIT",
  "PERFUME_SHOWCASE",
  "CRAFT_PILLARS",
  "TESTIMONIALS",
  "GIFTING_SHOWCASE",
  "COMPARISON",
  "VALUE_BREAKDOWN",
  "TRUST_BADGES",
  "CART_EMPTY",
  "CART_CROSS_SELL",
  "CUSTOM",
] as const;
export const SECTION_ITEM_TYPES = [
  "PRODUCT",
  "VARIANT",
  "CATEGORY",
  "COLLECTION",
  "PLACE_CARD",
  "GIFT_ITEM",
  "FEATURED_HIGHLIGHT",
] as const;
export const BUTTON_VARIANTS = [
  "PRIMARY",
  "SECONDARY",
  "OUTLINE",
  "GHOST",
  "LINK",
] as const;
export const BUTTON_ACTION_TYPES = [
  "NAVIGATE",
  "OPEN_BOX_BUILDER",
  "ADD_TO_CART",
  "OPEN_CART",
  "WHATSAPP",
  "SCROLL_TO",
] as const;
export const NAV_LOCATIONS = [
  "HEADER",
  "MOBILE_DRAWER",
  "FOOTER_STOREFRONT",
  "FOOTER_COLLECTIONS",
] as const;
export const NAV_COLUMN_KINDS = [
  "BIG_LINK",
  "LINK_COLUMN",
  "MOBILE_SCENT_STRIP",
  "MOBILE_POOJA_CHIPS",
] as const;
export const MARQUEE_PLACEMENTS = [
  "LANDING_RIBBON",
  "COLLECTION_MARQUEE",
  "COLLECTIONS_FOOTER",
] as const;
export const TRUST_FACT_PLACEMENTS = [
  "FOOTER",
  "CRAFT_PILLAR",
  "PERFUME_FACT",
  "PERFUME_TRUST_CHIP",
  "MOBILE_QUALITY",
  "SEE_WHY_POLICY",
  "CART_BADGE",
  "PDP_CHIP",
] as const;
export const SOCIAL_PLATFORMS = [
  "INSTAGRAM",
  "FACEBOOK",
  "YOUTUBE",
  "LINKEDIN",
  "PINTEREST",
  "WHATSAPP",
  "OTHER",
] as const;
export const PRODUCT_MEDIA_ROLES = [
  "PRIMARY",
  "GALLERY",
  "THUMBNAIL",
  "CARD",
  "POP",
  "NICHE",
  "NOTES_BG",
  "SECOND_SLIDE",
  "BUYER_HIGHLIGHT",
] as const;
export const PRODUCT_SPEC_KINDS = [
  "HIGHLIGHT_ICON",
  "TRAIT_METER",
  "DETAIL_ROW",
] as const;
export const PRODUCT_RELATION_TYPES = [
  "CROSS_SELL",
  "UPSELL_BUNDLE",
  "COMPLEMENTARY",
] as const;
export const REVIEW_PLACEMENTS = [
  "PRODUCT_REVIEWS",
  "CATEGORY_REVIEWS",
  "UGC_GALLERY",
  "LANDING_VOICES",
  "WHY_PRICE",
  "WHY_FAMILY",
  "BUYER_HIGHLIGHT",
] as const;
export const FAQ_SCOPES = ["GLOBAL", "PRODUCT", "CATEGORY", "OFFER", "LANDING"] as const;

export const idParamSchema = z.object({
  id: z.string().min(1),
});

export const adminListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  sortBy: z.string().trim().optional(),
});

export const pageMetaSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
});

export function paginatedSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    meta: pageMetaSchema.nullable(),
  });
}

export const nullableText = z
  .string()
  .trim()
  .nullish()
  .transform((v) => (v && v.length > 0 ? v : null));

export const mediaUploadResultSchema = z.object({
  key: z.string(),
  filename: z.string(),
  url: z.string(),
});
export type MediaUploadResult = z.infer<typeof mediaUploadResultSchema>;

export const deletedResultSchema = z.object({
  deleted: z.boolean(),
  id: z.string(),
});
export type DeletedResult = z.infer<typeof deletedResultSchema>;

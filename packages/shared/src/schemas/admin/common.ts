import { z } from "zod";
import { paginationQuerySchema } from "../pagination.ts";
import { OFFER_CONDITION_TYPES, OFFER_DISCOUNT_TYPES } from "../../utils/offers.ts";

export const MEDIA_UPLOAD_ENTITIES = [
  "product",
  "category",
  "review",
  "hero",
  "place",
  "brand",
] as const;
export type MediaUploadEntity = (typeof MEDIA_UPLOAD_ENTITIES)[number];

export const mediaUploadResultSchema = z.object({
  key: z.string(),
  filename: z.string(),
  url: z.string(),
});
export type MediaUploadResult = z.infer<typeof mediaUploadResultSchema>;

export const adminListQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(120).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});
export type AdminListQuery = z.infer<typeof adminListQuerySchema>;

export const idParamSchema = z.object({
  id: z.string().min(1),
});

export const ADMIN_PRODUCT_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;
export type AdminProductStatus = (typeof ADMIN_PRODUCT_STATUSES)[number];

export const ADMIN_PRODUCT_MEDIA_ROLES = ["PRIMARY", "CARD", "GALLERY"] as const;
export type AdminProductMediaRole = (typeof ADMIN_PRODUCT_MEDIA_ROLES)[number];

export const ADMIN_PRODUCT_SPEC_KINDS = ["HIGHLIGHT_CHIP", "TRAIT_METER"] as const;
export type AdminProductSpecKind = (typeof ADMIN_PRODUCT_SPEC_KINDS)[number];

export const ADMIN_OFFER_CONDITION_TYPES = OFFER_CONDITION_TYPES;
export const ADMIN_OFFER_DISCOUNT_TYPES = OFFER_DISCOUNT_TYPES;

export const ADMIN_MARQUEE_PLACEMENTS = ["LANDING_RIBBON", "PRODUCTS_MARQUEE"] as const;
export type AdminMarqueePlacement = (typeof ADMIN_MARQUEE_PLACEMENTS)[number];

export const ADMIN_TRUST_PLACEMENTS = [
  "CRAFT_PILLAR",
  "FOOTER",
  "PDP_CHIP",
  "SEE_WHY_POLICY",
] as const;
export type AdminTrustPlacement = (typeof ADMIN_TRUST_PLACEMENTS)[number];

export const ADMIN_SOCIAL_PLATFORMS = [
  "INSTAGRAM",
  "FACEBOOK",
  "YOUTUBE",
  "PINTEREST",
  "WHATSAPP",
  "OTHER",
] as const;
export type AdminSocialPlatform = (typeof ADMIN_SOCIAL_PLATFORMS)[number];

export const ADMIN_FAQ_SCOPES = ["GLOBAL", "PRODUCTS", "PRODUCT"] as const;
export type AdminFaqScope = (typeof ADMIN_FAQ_SCOPES)[number];

export const adminIdParamSchema = z.object({
  id: z.string().min(1),
});

export const adminSectionKeyParamSchema = z.object({
  key: z.string().min(1),
});

export const slugStringSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may contain lowercase letters, numbers, and hyphens only");

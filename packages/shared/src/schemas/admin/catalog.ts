import { z } from "zod";
import {
  ADMIN_PRODUCT_MEDIA_ROLES,
  ADMIN_PRODUCT_SPEC_KINDS,
  ADMIN_PRODUCT_STATUSES,
  slugStringSchema,
} from "./common.ts";

// ============================================================================
// CATEGORIES (Filter tabs on /products & Header Quick-Filters)
// ============================================================================

export const adminCategoryUpsertSchema = z.object({
  slug: slugStringSchema,
  name: z.string().trim().min(1).max(80),
  hindiName: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(280).optional().nullable(),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  showInHeader: z.boolean().default(true),
  showOnHome: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminCategoryUpsertInput = z.infer<typeof adminCategoryUpsertSchema>;

export const adminCategoryRecordSchema = adminCategoryUpsertSchema.extend({
  id: z.string(),
  productCount: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminCategoryRecord = z.infer<typeof adminCategoryRecordSchema>;

// ============================================================================
// PRODUCTS (Incense Sticks & Pure Incense Multi-Packs)
// ============================================================================

export const adminProductVariantInputSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2).max(60),
  title: z.string().trim().min(1).max(80),
  stickCount: z.number().int().min(1).max(5000).optional().nullable(),
  weightGrams: z.number().int().min(1).max(50000).optional().nullable(),
  price: z.number().int().min(1).max(1_000_000),
  compareAtPrice: z.number().int().min(1).max(1_000_000).optional().nullable(),
  stockCount: z.number().int().min(0).max(100_000).default(100),
  isDefault: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminProductVariantInput = z.infer<typeof adminProductVariantInputSchema>;

export const adminProductMediaInputSchema = z.object({
  id: z.string().optional(),
  role: z.enum(ADMIN_PRODUCT_MEDIA_ROLES),
  url: z.string().trim().min(1).max(500),
  altText: z.string().trim().max(180).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const adminProductNoteInputSchema = z.object({
  id: z.string().optional(),
  stage: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(240).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const adminProductSpecInputSchema = z.object({
  id: z.string().optional(),
  kind: z.enum(ADMIN_PRODUCT_SPEC_KINDS),
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().max(80).optional().nullable(),
  score: z.number().int().min(1).max(5).optional().nullable(),
  iconName: z.string().trim().max(40).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const adminProductIngredientInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(80),
  origin: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(280).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const adminProductCraftNoteInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1).max(100),
  body: z.string().trim().min(1).max(400),
  iconName: z.string().trim().max(40).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const adminProductUsageStepInputSchema = z.object({
  id: z.string().optional(),
  stepNumber: z.number().int().min(1).max(20),
  title: z.string().trim().min(1).max(100),
  instruction: z.string().trim().min(1).max(320),
});

export const adminProductUpsertSchema = z.object({
  slug: slugStringSchema,
  name: z.string().trim().min(2).max(140),
  shortTitle: z.string().trim().max(60).optional().nullable(),
  hindiName: z.string().trim().max(80).optional().nullable(),
  subtitle: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().min(10).max(2000),
  quote: z.string().trim().max(240).optional().nullable(),
  scentGroup: z.string().trim().max(60).optional().nullable(),
  badge: z.string().trim().max(40).optional().nullable(),
  burnTime: z.string().trim().max(60).optional().nullable(),
  stickLength: z.string().trim().max(60).optional().nullable(),
  netWeight: z.string().trim().max(60).optional().nullable(),
  cardBgColor: z.string().trim().max(30).optional().nullable(),
  status: z.enum(ADMIN_PRODUCT_STATUSES).default("ACTIVE"),
  isBestseller: z.boolean().default(false),
  showOnHome: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  categoryIds: z.array(z.string().min(1)).default([]),
  variants: z.array(adminProductVariantInputSchema).min(1, "Add at least one pack size variant"),
  media: z.array(adminProductMediaInputSchema).min(1, "Add at least one primary product image"),
  notes: z.array(adminProductNoteInputSchema).default([]),
  specs: z.array(adminProductSpecInputSchema).default([]),
  ingredients: z.array(adminProductIngredientInputSchema).default([]),
  craftNotes: z.array(adminProductCraftNoteInputSchema).default([]),
  usageSteps: z.array(adminProductUsageStepInputSchema).default([]),
});
export type AdminProductUpsertInput = z.infer<typeof adminProductUpsertSchema>;

export const adminProductListItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  shortTitle: z.string().nullable(),
  hindiName: z.string().nullable(),
  subtitle: z.string().nullable(),
  scentGroup: z.string().nullable(),
  badge: z.string().nullable(),
  status: z.enum(ADMIN_PRODUCT_STATUSES),
  isBestseller: z.boolean(),
  showOnHome: z.boolean(),
  sortOrder: z.number().int(),
  primaryImage: z.string(),
  minPrice: z.number().int(),
  maxPrice: z.number().int(),
  variantCount: z.number().int(),
  categoryIds: z.array(z.string()),
  categoryNames: z.array(z.string()),
  updatedAt: z.string(),
});
export type AdminProductListItem = z.infer<typeof adminProductListItemSchema>;

export const adminProductDetailSchema = adminProductUpsertSchema.extend({
  id: z.string(),
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminProductDetail = z.infer<typeof adminProductDetailSchema>;

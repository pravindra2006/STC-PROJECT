import { z } from "zod";
import {
  CATEGORY_LAYOUT_TYPES,
  nullableText,
  OPTION_DISPLAY_KINDS,
  OPTION_GROUP_PLACEMENTS,
  paginatedSchema,
  PRODUCT_MEDIA_ROLES,
  PRODUCT_RELATION_TYPES,
  PRODUCT_SPEC_KINDS,
  PRODUCT_STATUSES,
} from "./common.ts";

// ── Option Groups & Values ───────────────────────────────────────────────────

export const optionValueSchema = z.object({
  id: z.string(),
  groupId: z.string(),
  slug: z.string(),
  code: z.string().nullable(),
  label: z.string(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  accentColor: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type AdminOptionValue = z.infer<typeof optionValueSchema>;

export const optionValueInputSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(1),
  code: nullableText.optional(),
  label: z.string().trim().min(1),
  subtitle: nullableText.optional(),
  description: nullableText.optional(),
  imageUrl: nullableText.optional(),
  accentColor: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});
export type OptionValueInput = z.infer<typeof optionValueInputSchema>;

export const optionGroupSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  displayKind: z.enum(OPTION_DISPLAY_KINDS),
  equalWidthOnDesktop: z.boolean(),
  sortOrder: z.number().int(),
  categoryCount: z.number().int().optional(),
  productCount: z.number().int().optional(),
  values: z.array(optionValueSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminOptionGroup = z.infer<typeof optionGroupSchema>;

export const optionGroupListQuerySchema = z.object({
  search: z.string().trim().optional(),
  displayKind: z.enum(OPTION_DISPLAY_KINDS).optional(),
});
export type OptionGroupListQuery = z.infer<typeof optionGroupListQuerySchema>;

export const optionGroupListSchema = z.object({
  items: z.array(optionGroupSchema),
});

export const upsertOptionGroupSchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  displayKind: z.enum(OPTION_DISPLAY_KINDS).default("PILL"),
  equalWidthOnDesktop: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
  values: z.array(optionValueInputSchema).default([]),
});
export type UpsertOptionGroupInput = z.infer<typeof upsertOptionGroupSchema>;

// ── Shared SeeWhyConfig ──────────────────────────────────────────────────────

export const seeWhyCraftNoteSchema = z.object({
  id: z.string(),
  term: z.string(),
  detail: z.string(),
  sortOrder: z.number().int(),
});

export const seeWhyCraftNoteInputSchema = z.object({
  term: z.string().trim().min(1),
  detail: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().default(0),
});

export const seeWhyConfigSchema = z.object({
  id: z.string(),
  title: z.string(),
  heading: z.string(),
  subline: z.string(),
  checks: z.array(z.string()),
  benefitsHeading: z.string().nullable(),
  benefits: z.array(z.string()),
  materialsImageUrl: z.string().nullable(),
  materialsImageAlt: z.string().nullable(),
  ingredients: z.array(z.string()),
  bullets: z.array(z.string()),
  noMaterialsNote: z.string().nullable(),
  upsellNote: z.string().nullable(),
  upsellCtaLabel: z.string().nullable(),
  upsellTargetProductId: z.string().nullable(),
  upsellTargetVariantId: z.string().nullable(),
  craftNotes: z.array(seeWhyCraftNoteSchema),
});
export type AdminSeeWhyConfig = z.infer<typeof seeWhyConfigSchema>;

export const seeWhyConfigInputSchema = z.object({
  title: z.string().trim().min(1),
  heading: z.string().trim().min(1),
  subline: z.string().trim().min(1),
  checks: z.array(z.string()).default([]),
  benefitsHeading: nullableText.optional(),
  benefits: z.array(z.string()).default([]),
  materialsImageUrl: nullableText.optional(),
  materialsImageAlt: nullableText.optional(),
  ingredients: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
  noMaterialsNote: nullableText.optional(),
  upsellNote: nullableText.optional(),
  upsellCtaLabel: nullableText.optional(),
  upsellTargetProductId: nullableText.optional(),
  upsellTargetVariantId: nullableText.optional(),
  craftNotes: z.array(seeWhyCraftNoteInputSchema).default([]),
});
export type SeeWhyConfigInput = z.infer<typeof seeWhyConfigInputSchema>;

// ── Collections ──────────────────────────────────────────────────────────────

export const collectionProductBindingSchema = z.object({
  id: z.string(),
  productId: z.string(),
  isFeatured: z.boolean(),
  sortOrder: z.number().int(),
  productName: z.string().optional(),
  productSlug: z.string().optional(),
  productImageUrl: z.string().optional(),
});

export const collectionProductInputSchema = z.object({
  productId: z.string().min(1),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminCollectionSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  href: z.string().nullable(),
  imageUrl: z.string().nullable(),
  imageAlt: z.string().nullable(),
  imageWidth: z.number().int().nullable(),
  imageHeight: z.number().int().nullable(),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  showInDirectory: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  productCount: z.number().int().optional(),
  categoryCount: z.number().int().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminCollectionSummary = z.infer<typeof adminCollectionSummarySchema>;

export const adminCollectionDetailSchema = adminCollectionSummarySchema.extend({
  products: z.array(collectionProductBindingSchema),
});
export type AdminCollectionDetail = z.infer<typeof adminCollectionDetailSchema>;

export const collectionListResponseSchema = paginatedSchema(adminCollectionSummarySchema);

export const upsertCollectionSchema = z.object({
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  subtitle: nullableText.optional(),
  description: nullableText.optional(),
  href: nullableText.optional(),
  imageUrl: nullableText.optional(),
  imageAlt: nullableText.optional(),
  imageWidth: z.coerce.number().int().positive().nullable().optional(),
  imageHeight: z.coerce.number().int().positive().nullable().optional(),
  seoTitle: nullableText.optional(),
  seoDescription: nullableText.optional(),
  showInDirectory: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  products: z.array(collectionProductInputSchema).optional(),
});
export type UpsertCollectionInput = z.infer<typeof upsertCollectionSchema>;

export const quickCollectionPatchSchema = z.object({
  showInDirectory: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

// ── Categories ───────────────────────────────────────────────────────────────

export const categoryOptionGroupBindingSchema = z.object({
  id: z.string(),
  optionGroupId: z.string(),
  placement: z.enum(OPTION_GROUP_PLACEMENTS),
  headingOverride: z.string().nullable(),
  includeAllOption: z.boolean(),
  allOptionLabel: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const categoryOptionGroupInputSchema = z.object({
  optionGroupId: z.string().min(1),
  placement: z.enum(OPTION_GROUP_PLACEMENTS),
  headingOverride: nullableText.optional(),
  includeAllOption: z.boolean().default(false),
  allOptionLabel: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});
export type CategoryOptionGroupInput = z.infer<typeof categoryOptionGroupInputSchema>;

export const adminCategorySummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  hindiName: z.string().nullable(),
  metaLabel: z.string().nullable(),
  priceHint: z.string().nullable(),
  description: z.string().nullable(),
  badgeText: z.string().nullable(),
  imageUrl: z.string().nullable(),
  imageAlt: z.string().nullable(),
  lqipGradient: z.string().nullable(),
  collectionId: z.string().nullable(),
  parentId: z.string().nullable(),
  showInHeader: z.boolean(),
  showInRituals: z.boolean(),
  showInSearch: z.boolean(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  layoutType: z.enum(CATEGORY_LAYOUT_TYPES),
  productCount: z.number().int().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminCategorySummary = z.infer<typeof adminCategorySummarySchema>;

export const adminCategoryDetailSchema = adminCategorySummarySchema.extend({
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  heroEyebrow: z.string().nullable(),
  heroTitleMain: z.string().nullable(),
  heroTitleEm: z.string().nullable(),
  heroSubtitle: z.string().nullable(),
  heroBannerImageUrl: z.string().nullable(),
  heroBannerImageAlt: z.string().nullable(),
  wideLayoutOnDesktop: z.boolean(),
  threeColumnOnDesktop: z.boolean(),
  preserveGridFlow: z.boolean(),
  marqueeAfterIndex: z.number().int().nullable(),
  bannerAfterIndex: z.number().int().nullable(),
  finderAfterIndex: z.number().int().nullable(),
  bannerTitle: z.string().nullable(),
  bannerDescription: z.string().nullable(),
  bannerPriceText: z.string().nullable(),
  bannerCompareAtText: z.string().nullable(),
  bannerUnitPriceText: z.string().nullable(),
  bannerCtaLabel: z.string().nullable(),
  bannerHref: z.string().nullable(),
  bannerImageUrl: z.string().nullable(),
  bannerImageAlt: z.string().nullable(),
  bannerTargetProductId: z.string().nullable(),
  bannerTargetVariantId: z.string().nullable(),
  finderHeading: z.string().nullable(),
  galleryHeading: z.string().nullable(),
  comparisonHeading: z.string().nullable(),
  comparisonLeftPrice: z.string().nullable(),
  comparisonLeftLines: z.array(z.string()),
  comparisonRightPrice: z.string().nullable(),
  comparisonRightLines: z.array(z.string()),
  reviewsHeading: z.string().nullable(),
  faqsHeading: z.string().nullable(),
  stickyIdleTitle: z.string().nullable(),
  stickyIdleSubtitle: z.string().nullable(),
  stickyIdleCtaLabel: z.string().nullable(),
  stickyTargetProductId: z.string().nullable(),
  stickyTargetVariantId: z.string().nullable(),
  upsellCtaLabel: z.string().nullable(),
  upsellTargetProductId: z.string().nullable(),
  upsellTargetVariantId: z.string().nullable(),
  optionGroups: z.array(categoryOptionGroupBindingSchema),
  seeWhyConfig: seeWhyConfigSchema.nullable(),
});
export type AdminCategoryDetail = z.infer<typeof adminCategoryDetailSchema>;

export const categoryListResponseSchema = paginatedSchema(adminCategorySummarySchema);

export const upsertCategorySchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  hindiName: nullableText.optional(),
  metaLabel: nullableText.optional(),
  priceHint: nullableText.optional(),
  description: nullableText.optional(),
  badgeText: nullableText.optional(),
  imageUrl: nullableText.optional(),
  imageAlt: nullableText.optional(),
  lqipGradient: nullableText.optional(),
  collectionId: nullableText.optional(),
  parentId: nullableText.optional(),
  showInHeader: z.boolean().default(true),
  showInRituals: z.boolean().default(true),
  showInSearch: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  seoTitle: nullableText.optional(),
  seoDescription: nullableText.optional(),
  layoutType: z.enum(CATEGORY_LAYOUT_TYPES).default("STANDARD_GRID"),
  heroEyebrow: nullableText.optional(),
  heroTitleMain: nullableText.optional(),
  heroTitleEm: nullableText.optional(),
  heroSubtitle: nullableText.optional(),
  heroBannerImageUrl: nullableText.optional(),
  heroBannerImageAlt: nullableText.optional(),
  wideLayoutOnDesktop: z.boolean().default(false),
  threeColumnOnDesktop: z.boolean().default(false),
  preserveGridFlow: z.boolean().default(false),
  marqueeAfterIndex: z.coerce.number().int().nullable().optional(),
  bannerAfterIndex: z.coerce.number().int().nullable().optional(),
  finderAfterIndex: z.coerce.number().int().nullable().optional(),
  bannerTitle: nullableText.optional(),
  bannerDescription: nullableText.optional(),
  bannerPriceText: nullableText.optional(),
  bannerCompareAtText: nullableText.optional(),
  bannerUnitPriceText: nullableText.optional(),
  bannerCtaLabel: nullableText.optional(),
  bannerHref: nullableText.optional(),
  bannerImageUrl: nullableText.optional(),
  bannerImageAlt: nullableText.optional(),
  bannerTargetProductId: nullableText.optional(),
  bannerTargetVariantId: nullableText.optional(),
  finderHeading: nullableText.optional(),
  galleryHeading: nullableText.optional(),
  comparisonHeading: nullableText.optional(),
  comparisonLeftPrice: nullableText.optional(),
  comparisonLeftLines: z.array(z.string()).default([]),
  comparisonRightPrice: nullableText.optional(),
  comparisonRightLines: z.array(z.string()).default([]),
  reviewsHeading: nullableText.optional(),
  faqsHeading: nullableText.optional(),
  stickyIdleTitle: nullableText.optional(),
  stickyIdleSubtitle: nullableText.optional(),
  stickyIdleCtaLabel: nullableText.optional(),
  stickyTargetProductId: nullableText.optional(),
  stickyTargetVariantId: nullableText.optional(),
  upsellCtaLabel: nullableText.optional(),
  upsellTargetProductId: nullableText.optional(),
  upsellTargetVariantId: nullableText.optional(),
  optionGroups: z.array(categoryOptionGroupInputSchema).optional(),
  seeWhyConfig: seeWhyConfigInputSchema.nullable().optional(),
});
export type UpsertCategoryInput = z.infer<typeof upsertCategorySchema>;

export const quickCategoryPatchSchema = z.object({
  showInHeader: z.boolean().optional(),
  showInRituals: z.boolean().optional(),
  showInSearch: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

// ── Products & Variants ──────────────────────────────────────────────────────

export const productVariantSchema = z.object({
  id: z.string(),
  productId: z.string(),
  slug: z.string(),
  externalVariantId: z.string().nullable(),
  sku: z.string().nullable(),
  label: z.string(),
  quantity: z.number().int(),
  unitName: z.string().nullable(),
  price: z.number().int(),
  compareAtPrice: z.number().int().nullable(),
  prepaidPrice: z.number().int().nullable(),
  pricePerUnitLabel: z.string().nullable(),
  unitWord: z.string().nullable(),
  description: z.string().nullable(),
  freeNote: z.string().nullable(),
  badge: z.string().nullable(),
  tooltipTitle: z.string().nullable(),
  whySummary: z.string().nullable(),
  imageUrl: z.string().nullable(),
  href: z.string().nullable(),
  isRefillPack: z.boolean(),
  refillScentName: z.string().nullable(),
  isPerfume: z.boolean(),
  isDefault: z.boolean(),
  stockCount: z.number().int(),
  isActive: z.boolean(),
  sortOrder: z.number().int(),
});
export type AdminProductVariant = z.infer<typeof productVariantSchema>;

export const productVariantInputSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(1),
  externalVariantId: nullableText.optional(),
  sku: nullableText.optional(),
  label: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).default(1),
  unitName: nullableText.optional(),
  price: z.coerce.number().int().min(0),
  compareAtPrice: z.coerce.number().int().min(0).nullable().optional(),
  prepaidPrice: z.coerce.number().int().min(0).nullable().optional(),
  pricePerUnitLabel: nullableText.optional(),
  unitWord: nullableText.optional(),
  description: nullableText.optional(),
  freeNote: nullableText.optional(),
  badge: nullableText.optional(),
  tooltipTitle: nullableText.optional(),
  whySummary: nullableText.optional(),
  imageUrl: nullableText.optional(),
  href: nullableText.optional(),
  isRefillPack: z.boolean().default(false),
  refillScentName: nullableText.optional(),
  isPerfume: z.boolean().default(false),
  isDefault: z.boolean().default(false),
  stockCount: z.coerce.number().int().min(0).default(100),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export type ProductVariantInput = z.infer<typeof productVariantInputSchema>;

export const productMediaItemSchema = z.object({
  id: z.string(),
  role: z.enum(PRODUCT_MEDIA_ROLES),
  url: z.string(),
  thumbUrl: z.string().nullable(),
  alt: z.string().nullable(),
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
  sortOrder: z.number().int(),
});

export const productMediaInputSchema = z.object({
  role: z.enum(PRODUCT_MEDIA_ROLES).default("GALLERY"),
  url: z.string().trim().min(1),
  thumbUrl: nullableText.optional(),
  alt: nullableText.optional(),
  width: z.coerce.number().int().positive().nullable().optional(),
  height: z.coerce.number().int().positive().nullable().optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const productNoteItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  timeLabel: z.string().nullable(),
  value: z.string(),
  cutoutImageUrl: z.string().nullable(),
  topPercent: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const productNoteInputSchema = z.object({
  label: z.string().trim().min(1),
  timeLabel: nullableText.optional(),
  value: z.string().trim().min(1),
  cutoutImageUrl: nullableText.optional(),
  topPercent: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const productSpecItemSchema = z.object({
  id: z.string(),
  kind: z.enum(PRODUCT_SPEC_KINDS),
  iconKey: z.string().nullable(),
  label: z.string(),
  value: z.string(),
  scoreOutOfFive: z.number().nullable(),
  ariaLabel: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const productSpecInputSchema = z.object({
  kind: z.enum(PRODUCT_SPEC_KINDS).default("DETAIL_ROW"),
  iconKey: nullableText.optional(),
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
  scoreOutOfFive: z.coerce.number().min(0).max(5).nullable().optional(),
  ariaLabel: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const productIngredientItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  sortOrder: z.number().int(),
});

export const productIngredientInputSchema = z.object({
  name: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().default(0),
});

export const productCraftNoteItemSchema = z.object({
  id: z.string(),
  term: z.string(),
  detail: z.string(),
  sortOrder: z.number().int(),
});

export const productCraftNoteInputSchema = z.object({
  term: z.string().trim().min(1),
  detail: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().default(0),
});

export const productUsageStepItemSchema = z.object({
  id: z.string(),
  iconKey: z.string(),
  label: z.string(),
  description: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const productUsageStepInputSchema = z.object({
  iconKey: z.string().trim().min(1),
  label: z.string().trim().min(1),
  description: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const productRelationItemSchema = z.object({
  id: z.string(),
  targetProductId: z.string(),
  targetVariantId: z.string().nullable(),
  relationType: z.enum(PRODUCT_RELATION_TYPES),
  customHeading: z.string().nullable(),
  customDescription: z.string().nullable(),
  customPrice: z.number().int().nullable(),
  customCompareAtPrice: z.number().int().nullable(),
  customCtaLabel: z.string().nullable(),
  customImageUrl: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const productRelationInputSchema = z.object({
  targetProductId: z.string().min(1),
  targetVariantId: nullableText.optional(),
  relationType: z.enum(PRODUCT_RELATION_TYPES),
  customHeading: nullableText.optional(),
  customDescription: nullableText.optional(),
  customPrice: z.coerce.number().int().min(0).nullable().optional(),
  customCompareAtPrice: z.coerce.number().int().min(0).nullable().optional(),
  customCtaLabel: nullableText.optional(),
  customImageUrl: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminProductSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  fullName: z.string(),
  hindiName: z.string().nullable(),
  shortDescription: z.string(),
  categoryId: z.string(),
  categoryName: z.string().optional(),
  status: z.enum(PRODUCT_STATUSES),
  primaryImageUrl: z.string(),
  badgeTag: z.string().nullable(),
  isFeatured: z.boolean(),
  isBestseller: z.boolean(),
  isNew: z.boolean(),
  showInCartCrossSell: z.boolean(),
  rating: z.number(),
  reviewCount: z.number().int(),
  sortOrder: z.number().int(),
  defaultPrice: z.number().int().nullable().optional(),
  variantCount: z.number().int().optional(),
  totalStock: z.number().int().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminProductSummary = z.infer<typeof adminProductSummarySchema>;

export const adminProductDetailSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  fullName: z.string(),
  hindiName: z.string().nullable(),
  hindiLine: z.string().nullable(),
  meaning: z.string().nullable(),
  tagline: z.string().nullable(),
  shortDescription: z.string(),
  fullDescription: z.string().nullable(),
  wearPrompt: z.string().nullable(),
  categoryId: z.string(),
  status: z.enum(PRODUCT_STATUSES),
  primaryImageUrl: z.string(),
  primaryImageAlt: z.string().nullable(),
  secondSlideImageUrl: z.string().nullable(),
  secondSlideAlt: z.string().nullable(),
  secondSlideLabel: z.string().nullable(),
  notesImageUrl: z.string().nullable(),
  notesTagline: z.string().nullable(),
  accentColor: z.string().nullable(),
  mistColor: z.string().nullable(),
  badgeTag: z.string().nullable(),
  badgeIsTop: z.boolean(),
  badgeDesktopHidden: z.boolean(),
  isWideCard: z.boolean(),
  isFeatured: z.boolean(),
  isBestseller: z.boolean(),
  isNew: z.boolean(),
  showInCartCrossSell: z.boolean(),
  rating: z.number(),
  reviewCount: z.number().int(),
  reviewsLabel: z.string().nullable(),
  ratingAriaLabel: z.string().nullable(),
  smellNoteLabel: z.string().nullable(),
  smellNoteTitle: z.string().nullable(),
  smellStrengthPercent: z.number().int().nullable(),
  smellStrengthLabel: z.string().nullable(),
  feelsLike: z.string().nullable(),
  notInsideText: z.string().nullable(),
  packSummaryLabel: z.string().nullable(),
  packSummaryStrike: z.number().int().nullable(),
  boxNudgeTitle: z.string().nullable(),
  boxNudgeSubtitle: z.string().nullable(),
  boxNudgeHref: z.string().nullable(),
  ugcSummaryLabel: z.string().nullable(),
  trustBadgesImageUrl: z.string().nullable(),
  trustBadgesAlt: z.string().nullable(),
  trustBadgeLabels: z.array(z.string()),
  whatsappUrl: z.string().nullable(),
  searchKeywords: z.array(z.string()),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  sortOrder: z.number().int(),
  variants: z.array(productVariantSchema),
  media: z.array(productMediaItemSchema),
  notes: z.array(productNoteItemSchema),
  specs: z.array(productSpecItemSchema),
  ingredients: z.array(productIngredientItemSchema),
  craftNotes: z.array(productCraftNoteItemSchema),
  usageSteps: z.array(productUsageStepItemSchema),
  optionValueIds: z.array(z.string()),
  collectionIds: z.array(z.string()),
  seeWhyConfig: seeWhyConfigSchema.nullable(),
  relatedFrom: z.array(productRelationItemSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminProductDetail = z.infer<typeof adminProductDetailSchema>;

export const productListResponseSchema = paginatedSchema(adminProductSummarySchema);

export const productListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  categoryId: z.string().trim().optional(),
  status: z.enum(PRODUCT_STATUSES).optional(),
  flag: z.enum(["featured", "bestseller", "new", "crossSell", "lowStock"]).optional(),
  sortBy: z.string().trim().optional(),
});
export type ProductListQuery = z.infer<typeof productListQuerySchema>;

export const upsertProductSchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  fullName: z.string().trim().min(1),
  hindiName: nullableText.optional(),
  hindiLine: nullableText.optional(),
  meaning: nullableText.optional(),
  tagline: nullableText.optional(),
  shortDescription: z.string().trim().min(1),
  fullDescription: nullableText.optional(),
  wearPrompt: nullableText.optional(),
  categoryId: z.string().min(1),
  status: z.enum(PRODUCT_STATUSES).default("ACTIVE"),
  primaryImageUrl: z.string().trim().min(1),
  primaryImageAlt: nullableText.optional(),
  secondSlideImageUrl: nullableText.optional(),
  secondSlideAlt: nullableText.optional(),
  secondSlideLabel: nullableText.optional(),
  notesImageUrl: nullableText.optional(),
  notesTagline: nullableText.optional(),
  accentColor: nullableText.optional(),
  mistColor: nullableText.optional(),
  badgeTag: nullableText.optional(),
  badgeIsTop: z.boolean().default(false),
  badgeDesktopHidden: z.boolean().default(false),
  isWideCard: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isNew: z.boolean().default(false),
  showInCartCrossSell: z.boolean().default(false),
  rating: z.coerce.number().min(0).max(5).default(4.8),
  reviewCount: z.coerce.number().int().min(0).default(0),
  reviewsLabel: nullableText.optional(),
  ratingAriaLabel: nullableText.optional(),
  smellNoteLabel: nullableText.optional(),
  smellNoteTitle: nullableText.optional(),
  smellStrengthPercent: z.coerce.number().int().min(0).max(100).nullable().optional(),
  smellStrengthLabel: nullableText.optional(),
  feelsLike: nullableText.optional(),
  notInsideText: nullableText.optional(),
  packSummaryLabel: nullableText.optional(),
  packSummaryStrike: z.coerce.number().int().min(0).nullable().optional(),
  boxNudgeTitle: nullableText.optional(),
  boxNudgeSubtitle: nullableText.optional(),
  boxNudgeHref: nullableText.optional(),
  ugcSummaryLabel: nullableText.optional(),
  trustBadgesImageUrl: nullableText.optional(),
  trustBadgesAlt: nullableText.optional(),
  trustBadgeLabels: z.array(z.string()).default([]),
  whatsappUrl: nullableText.optional(),
  searchKeywords: z.array(z.string()).default([]),
  seoTitle: nullableText.optional(),
  seoDescription: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  variants: z.array(productVariantInputSchema).optional(),
  media: z.array(productMediaInputSchema).optional(),
  notes: z.array(productNoteInputSchema).optional(),
  specs: z.array(productSpecInputSchema).optional(),
  ingredients: z.array(productIngredientInputSchema).optional(),
  craftNotes: z.array(productCraftNoteInputSchema).optional(),
  usageSteps: z.array(productUsageStepInputSchema).optional(),
  optionValueIds: z.array(z.string()).optional(),
  collectionIds: z.array(z.string()).optional(),
  seeWhyConfig: seeWhyConfigInputSchema.nullable().optional(),
  relatedFrom: z.array(productRelationInputSchema).optional(),
});
export type UpsertProductInput = z.infer<typeof upsertProductSchema>;

export const quickProductPatchSchema = z.object({
  status: z.enum(PRODUCT_STATUSES).optional(),
  isFeatured: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isNew: z.boolean().optional(),
  showInCartCrossSell: z.boolean().optional(),
});

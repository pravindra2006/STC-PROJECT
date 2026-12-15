import { z } from "zod";
import { OFFER_CONDITION_TYPES, OFFER_DISCOUNT_TYPES } from "../utils/offers.ts";

// ============================================================================
// STOREFRONT PRIMITIVES
// ============================================================================

export const StorefrontVariantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  title: z.string(),
  stickCount: z.number().int().nullable(),
  weightGrams: z.number().int().nullable(),
  price: z.number().int(),
  compareAtPrice: z.number().int().nullable(),
  stockCount: z.number().int(),
  isDefault: z.boolean(),
});
export type StorefrontVariant = z.infer<typeof StorefrontVariantSchema>;

export const StorefrontCategoryRefSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  hindiName: z.string().nullable(),
});
export type StorefrontCategoryRef = z.infer<typeof StorefrontCategoryRefSchema>;

export const StorefrontProductNoteSchema = z.object({
  id: z.string(),
  stage: z.string(),
  title: z.string(),
  description: z.string().nullable(),
});
export type StorefrontProductNote = z.infer<typeof StorefrontProductNoteSchema>;

export const StorefrontProductSpecSchema = z.object({
  id: z.string(),
  kind: z.enum(["HIGHLIGHT_CHIP", "TRAIT_METER"]),
  label: z.string(),
  value: z.string().nullable(),
  score: z.number().int().nullable(),
  iconName: z.string().nullable(),
});
export type StorefrontProductSpec = z.infer<typeof StorefrontProductSpecSchema>;

export const StorefrontProductIngredientSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  origin: z.string().nullable(),
  description: z.string().nullable(),
});
export type StorefrontProductIngredient = z.infer<typeof StorefrontProductIngredientSchema>;

export const StorefrontProductCraftNoteSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  iconName: z.string().nullable(),
});
export type StorefrontProductCraftNote = z.infer<typeof StorefrontProductCraftNoteSchema>;

export const StorefrontProductUsageStepSchema = z.object({
  id: z.string(),
  stepNumber: z.number().int(),
  title: z.string(),
  instruction: z.string(),
});
export type StorefrontProductUsageStep = z.infer<typeof StorefrontProductUsageStepSchema>;

export const StorefrontProductCardSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  shortTitle: z.string().nullable(),
  hindiName: z.string().nullable(),
  subtitle: z.string().nullable(),
  quote: z.string().nullable(),
  scentGroup: z.string().nullable(),
  badge: z.string().nullable(),
  burnTime: z.string().nullable(),
  stickLength: z.string().nullable(),
  netWeight: z.string().nullable(),
  cardBgColor: z.string().nullable(),
  isBestseller: z.boolean(),
  showOnHome: z.boolean(),
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
  primaryImage: z.string(),
  cardImage: z.string().nullable(),
  galleryImages: z.array(z.string()),
  primaryCategory: StorefrontCategoryRefSchema.nullable(),
  categorySlugs: z.array(z.string()),
  categories: z.array(StorefrontCategoryRefSchema),
  notes: z.array(StorefrontProductNoteSchema),
  highlightChips: z.array(z.string()),
  variants: z.array(StorefrontVariantSchema),
});
export type StorefrontProductCard = z.infer<typeof StorefrontProductCardSchema>;

export const StorefrontProductFullSchema = StorefrontProductCardSchema.extend({
  description: z.string(),
  specs: z.array(StorefrontProductSpecSchema),
  ingredients: z.array(StorefrontProductIngredientSchema),
  craftNotes: z.array(StorefrontProductCraftNoteSchema),
  usageSteps: z.array(StorefrontProductUsageStepSchema),
});
export type StorefrontProductFull = z.infer<typeof StorefrontProductFullSchema>;

export const StorefrontCategoryFilterSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  hindiName: z.string().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  showInHeader: z.boolean(),
  showOnHome: z.boolean(),
  productCount: z.number().int(),
});
export type StorefrontCategoryFilter = z.infer<typeof StorefrontCategoryFilterSchema>;

export const StorefrontOfferSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  badgeText: z.string().nullable(),
  conditionType: z.enum(OFFER_CONDITION_TYPES),
  minProductCount: z.number().int().nullable(),
  minCartAmount: z.number().int().nullable(),
  discountType: z.enum(OFFER_DISCOUNT_TYPES),
  discountValue: z.number().int(),
  maxDiscountAmount: z.number().int().nullable(),
  priority: z.number().int(),
  startsAt: z.string().nullable(),
  endsAt: z.string().nullable(),
});
export type StorefrontOffer = z.infer<typeof StorefrontOfferSchema>;

export const StorefrontAnnouncementSchema = z.object({
  id: z.string(),
  badgeText: z.string().nullable(),
  text: z.string(),
  href: z.string().nullable(),
});
export type StorefrontAnnouncement = z.infer<typeof StorefrontAnnouncementSchema>;

export const StorefrontHeroSlideSchema = z.object({
  id: z.string(),
  eyebrow: z.string().nullable(),
  title: z.string(),
  hindiSubtitle: z.string().nullable(),
  subtitle: z.string().nullable(),
  imageUrl: z.string(),
  ctaLabel: z.string(),
  ctaHref: z.string(),
  secondaryCtaLabel: z.string().nullable(),
  secondaryCtaHref: z.string().nullable(),
  badgeText: z.string().nullable(),
});
export type StorefrontHeroSlide = z.infer<typeof StorefrontHeroSlideSchema>;

export const StorefrontHomeSectionConfigSchema = z.object({
  key: z.string(),
  eyebrow: z.string().nullable(),
  heading: z.string(),
  hindiHeading: z.string().nullable(),
  subtitle: z.string().nullable(),
  ctaLabel: z.string().nullable(),
  ctaHref: z.string().nullable(),
  isVisible: z.boolean(),
});
export type StorefrontHomeSectionConfig = z.infer<typeof StorefrontHomeSectionConfigSchema>;

export const StorefrontScentPlaceSchema = z.object({
  id: z.string(),
  title: z.string(),
  hindiTitle: z.string().nullable(),
  scentLabel: z.string().nullable(),
  description: z.string(),
  imageUrl: z.string(),
  linkHref: z.string(),
});
export type StorefrontScentPlace = z.infer<typeof StorefrontScentPlaceSchema>;

export const StorefrontMarqueeItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  hindiText: z.string().nullable(),
});
export type StorefrontMarqueeItem = z.infer<typeof StorefrontMarqueeItemSchema>;

export const StorefrontTrustFactSchema = z.object({
  id: z.string(),
  placement: z.enum(["CRAFT_PILLAR", "FOOTER", "PDP_CHIP", "SEE_WHY_POLICY"]),
  iconName: z.string().nullable(),
  badgeText: z.string().nullable(),
  title: z.string(),
  subtitle: z.string().nullable(),
});
export type StorefrontTrustFact = z.infer<typeof StorefrontTrustFactSchema>;

export const StorefrontSocialLinkSchema = z.object({
  id: z.string(),
  platform: z.enum(["INSTAGRAM", "FACEBOOK", "YOUTUBE", "PINTEREST", "WHATSAPP", "OTHER"]),
  label: z.string(),
  href: z.string(),
});
export type StorefrontSocialLink = z.infer<typeof StorefrontSocialLinkSchema>;

export const StorefrontFooterLinkSchema = z.object({
  id: z.string(),
  columnTitle: z.string(),
  label: z.string(),
  href: z.string(),
  isExternal: z.boolean(),
});
export type StorefrontFooterLink = z.infer<typeof StorefrontFooterLinkSchema>;

export const StorefrontSiteSettingsSchema = z.object({
  brandName: z.string(),
  legalEntityName: z.string(),
  copyrightText: z.string(),
  registeredAddress: z.string(),
  llpin: z.string().nullable(),
  gstin: z.string().nullable(),
  headerLogoUrl: z.string().nullable(),
  footerLogoUrl: z.string().nullable(),
  sanskritMotto: z.string().nullable(),
  mottoTranslation: z.string().nullable(),
  mantraText: z.string().nullable(),
  antiCounterfeitHeading: z.string().nullable(),
  antiCounterfeitBody: z.string().nullable(),
  supportPhone: z.string().nullable(),
  supportEmail: z.string().nullable(),
  supportHours: z.string().nullable(),
  whatsappUrl: z.string().nullable(),
  whatsappTrackUrl: z.string().nullable(),
  wholesaleInquiryUrl: z.string().nullable(),
  shipsInLabel: z.string(),
  deliveryWindowLabel: z.string(),
  minDispatchDays: z.number().int(),
  maxDispatchDays: z.number().int(),
  codFee: z.number().int(),
  freeShippingThreshold: z.number().int(),
  prepaidShippingLabel: z.string(),
  codShippingLabel: z.string(),
  exchangeWindowHours: z.number().int(),
  happyCustomersLabel: z.string().nullable(),
  repeatCustomersLabel: z.string().nullable(),
  popularSearchTerms: z.array(z.string()),
  searchPlaceholder: z.string().nullable(),
  footerAboutHeading: z.string().nullable(),
  footerAboutBody: z.string().nullable(),
  footerContactEyebrow: z.string().nullable(),
});
export type StorefrontSiteSettings = z.infer<typeof StorefrontSiteSettingsSchema>;

export const StorefrontReviewSchema = z.object({
  id: z.string(),
  productId: z.string().nullable(),
  productName: z.string().nullable(),
  productSlug: z.string().nullable(),
  authorName: z.string(),
  authorCity: z.string().nullable(),
  rating: z.number().int(),
  title: z.string().nullable(),
  body: z.string(),
  variantLabel: z.string().nullable(),
  mediaUrls: z.array(z.string()),
  isVerifiedPurchase: z.boolean(),
  showOnHome: z.boolean(),
  showInGallery: z.boolean(),
  createdAt: z.string(),
});
export type StorefrontReview = z.infer<typeof StorefrontReviewSchema>;

export const StorefrontFaqSchema = z.object({
  id: z.string(),
  scope: z.enum(["GLOBAL", "PRODUCTS", "PRODUCT"]),
  productId: z.string().nullable(),
  question: z.string(),
  answer: z.string(),
});
export type StorefrontFaq = z.infer<typeof StorefrontFaqSchema>;

// ============================================================================
// ENDPOINT PAYLOADS
// ============================================================================

export const StorefrontShellResponseSchema = z.object({
  settings: StorefrontSiteSettingsSchema,
  announcements: z.array(StorefrontAnnouncementSchema),
  headerCategories: z.array(StorefrontCategoryFilterSchema),
  offers: z.array(StorefrontOfferSchema),
  footerLinks: z.array(StorefrontFooterLinkSchema),
  socialLinks: z.array(StorefrontSocialLinkSchema),
  footerTrustFacts: z.array(StorefrontTrustFactSchema),
  sectionConfigs: z.record(z.string(), StorefrontHomeSectionConfigSchema),
  cartSuggestions: z.array(StorefrontProductCardSchema),
});
export type StorefrontShellResponse = z.infer<typeof StorefrontShellResponseSchema>;

export const StorefrontHomeAboveResponseSchema = z.object({
  heroSlides: z.array(StorefrontHeroSlideSchema),
  scentRibbon: z.array(StorefrontMarqueeItemSchema),
  homeCategories: z.array(StorefrontCategoryFilterSchema),
  sectionConfigs: z.record(z.string(), StorefrontHomeSectionConfigSchema),
});
export type StorefrontHomeAboveResponse = z.infer<typeof StorefrontHomeAboveResponseSchema>;

export const StorefrontHomeSectionsResponseSchema = z.object({
  bestsellers: z.array(StorefrontProductCardSchema).optional(),
  scentPlaces: z.array(StorefrontScentPlaceSchema).optional(),
  craftPillars: z.array(StorefrontTrustFactSchema).optional(),
  craftImage: z.string().nullable().optional(),
  voices: z.array(StorefrontReviewSchema).optional(),
  sectionConfigs: z.record(z.string(), StorefrontHomeSectionConfigSchema).optional(),
});
export type StorefrontHomeSectionsResponse = z.infer<typeof StorefrontHomeSectionsResponseSchema>;

export const StorefrontProductsCatalogResponseSchema = z.object({
  sectionConfig: StorefrontHomeSectionConfigSchema.nullable(),
  categories: z.array(StorefrontCategoryFilterSchema),
  products: z.array(StorefrontProductCardSchema),
  marqueeItems: z.array(StorefrontMarqueeItemSchema),
});
export type StorefrontProductsCatalogResponse = z.infer<
  typeof StorefrontProductsCatalogResponseSchema
>;

export const StorefrontProductsSecondaryResponseSchema = z.object({
  reviews: z.array(StorefrontReviewSchema),
  galleryReviews: z.array(StorefrontReviewSchema),
  faqs: z.array(StorefrontFaqSchema),
  seeWhyPolicies: z.array(StorefrontTrustFactSchema),
});
export type StorefrontProductsSecondaryResponse = z.infer<
  typeof StorefrontProductsSecondaryResponseSchema
>;

export const StorefrontProductDetailResponseSchema = z.object({
  product: StorefrontProductFullSchema,
  pdpTrustChips: z.array(StorefrontTrustFactSchema),
  seeWhyPolicies: z.array(StorefrontTrustFactSchema),
});
export type StorefrontProductDetailResponse = z.infer<typeof StorefrontProductDetailResponseSchema>;

export const StorefrontProductDetailSecondaryResponseSchema = z.object({
  reviews: z.array(StorefrontReviewSchema),
  galleryReviews: z.array(StorefrontReviewSchema),
  faqs: z.array(StorefrontFaqSchema),
  relatedProducts: z.array(StorefrontProductCardSchema),
});
export type StorefrontProductDetailSecondaryResponse = z.infer<
  typeof StorefrontProductDetailSecondaryResponseSchema
>;

export const StorefrontSearchResponseSchema = z.object({
  query: z.string(),
  products: z.array(StorefrontProductCardSchema),
  categories: z.array(StorefrontCategoryFilterSchema),
  popularTerms: z.array(z.string()),
});
export type StorefrontSearchResponse = z.infer<typeof StorefrontSearchResponseSchema>;

// ============================================================================
// CUSTOMER REVIEW SUBMISSION
// ============================================================================

export const STOREFRONT_REVIEW_LIMITS = {
  USERNAME_MIN: 2,
  USERNAME_MAX: 80,
  CITY_MAX: 60,
  STARS_MIN: 1,
  STARS_MAX: 5,
  TITLE_MAX: 120,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 1200,
  MESSAGE_WARN_THRESHOLD: 1000,
  ALLOWED_IMAGE_EXTENSIONS: [".jpg", ".jpeg", ".png", ".webp", ".avif"] as const,
  ALLOWED_IMAGE_MIME_TYPES: ["image/jpeg", "image/png", "image/webp", "image/avif"] as const,
  MAX_IMAGE_BYTES: 5 * 1024 * 1024,
  maxMediaFiles: 4,
} as const;

export const createStorefrontReviewSchema = z.object({
  productId: z.string().min(1).optional().nullable(),
  authorName: z
    .string()
    .trim()
    .min(STOREFRONT_REVIEW_LIMITS.USERNAME_MIN)
    .max(STOREFRONT_REVIEW_LIMITS.USERNAME_MAX),
  authorCity: z
    .string()
    .trim()
    .max(STOREFRONT_REVIEW_LIMITS.CITY_MAX)
    .optional()
    .nullable(),
  rating: z.number().int().min(1).max(5),
  title: z
    .string()
    .trim()
    .max(STOREFRONT_REVIEW_LIMITS.TITLE_MAX)
    .optional()
    .nullable(),
  body: z
    .string()
    .trim()
    .min(STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN)
    .max(STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX),
  variantLabel: z.string().trim().max(80).optional().nullable(),
  mediaUrls: z.array(z.string().min(1)).max(STOREFRONT_REVIEW_LIMITS.maxMediaFiles).default([]),
});
export type CreateStorefrontReviewInput = z.infer<typeof createStorefrontReviewSchema>;

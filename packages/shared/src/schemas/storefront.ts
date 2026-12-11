import { z } from "zod";

export const storefrontActionButtonSchema = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string(),
  variant: z.string(),
  actionType: z.string(),
  iconKey: z.string().nullable(),
  openInNewTab: z.boolean(),
  targetProductSlug: z.string().nullable(),
  targetVariantSlug: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontActionButton = z.infer<typeof storefrontActionButtonSchema>;

export const storefrontMediaSchema = z.object({
  id: z.string(),
  role: z.string(),
  url: z.string(),
  thumbUrl: z.string().nullable(),
  alt: z.string().nullable(),
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontMedia = z.infer<typeof storefrontMediaSchema>;

export const storefrontVariantSchema = z.object({
  id: z.string(),
  slug: z.string(),
  sku: z.string().nullable(),
  label: z.string(),
  quantity: z.number().int(),
  unitName: z.string().nullable(),
  unitWord: z.string().nullable(),
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  prepaidPrice: z.number().nullable(),
  pricePerUnitLabel: z.string().nullable(),
  description: z.string().nullable(),
  freeNote: z.string().nullable(),
  badge: z.string().nullable(),
  tooltipTitle: z.string().nullable(),
  whySummary: z.string().nullable(),
  imageUrl: z.string().nullable(),
  href: z.string(),
  isRefillPack: z.boolean(),
  refillScentName: z.string().nullable(),
  isPerfume: z.boolean(),
  isDefault: z.boolean(),
  stockCount: z.number().int(),
  isActive: z.boolean(),
  sortOrder: z.number().int(),
});
export type StorefrontVariant = z.infer<typeof storefrontVariantSchema>;

export const storefrontProductNoteSchema = z.object({
  id: z.string(),
  label: z.string(),
  timeLabel: z.string().nullable(),
  value: z.string(),
  cutoutImageUrl: z.string().nullable(),
  topPercent: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontProductNote = z.infer<typeof storefrontProductNoteSchema>;

export const storefrontProductSpecSchema = z.object({
  id: z.string(),
  kind: z.string(),
  iconKey: z.string().nullable(),
  label: z.string(),
  value: z.string(),
  scoreOutOfFive: z.number().nullable(),
  ariaLabel: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontProductSpec = z.infer<typeof storefrontProductSpecSchema>;

export const storefrontProductIngredientSchema = z.object({
  id: z.string(),
  name: z.string(),
  sortOrder: z.number().int(),
});
export type StorefrontProductIngredient = z.infer<typeof storefrontProductIngredientSchema>;

export const storefrontProductCraftNoteSchema = z.object({
  id: z.string(),
  term: z.string(),
  detail: z.string(),
  sortOrder: z.number().int(),
});
export type StorefrontProductCraftNote = z.infer<typeof storefrontProductCraftNoteSchema>;

export const storefrontProductUsageStepSchema = z.object({
  id: z.string(),
  iconKey: z.string(),
  label: z.string(),
  description: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontProductUsageStep = z.infer<typeof storefrontProductUsageStepSchema>;

export const storefrontProductOptionSchema = z.object({
  optionGroupId: z.string(),
  optionGroupSlug: z.string(),
  optionGroupName: z.string(),
  optionValueId: z.string(),
  optionValueSlug: z.string(),
  optionValueCode: z.string().nullable(),
  optionValueLabel: z.string(),
  optionValueSubtitle: z.string().nullable(),
  optionValueAccentColor: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontProductOption = z.infer<typeof storefrontProductOptionSchema>;

export const storefrontOptionValueSchema = z.object({
  id: z.string(),
  slug: z.string(),
  code: z.string().nullable(),
  label: z.string(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  accentColor: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontOptionValue = z.infer<typeof storefrontOptionValueSchema>;

export const storefrontOptionGroupSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  displayKind: z.string(),
  equalWidthOnDesktop: z.boolean(),
  placement: z.string(),
  headingOverride: z.string().nullable(),
  includeAllOption: z.boolean(),
  allOptionLabel: z.string().nullable(),
  sortOrder: z.number().int(),
  values: z.array(storefrontOptionValueSchema),
});
export type StorefrontOptionGroup = z.infer<typeof storefrontOptionGroupSchema>;

export const storefrontReviewSchema = z.object({
  id: z.string(),
  productId: z.string().nullable(),
  productSlug: z.string().nullable(),
  productTitle: z.string().nullable(),
  categorySlug: z.string().nullable(),
  offerSlug: z.string().nullable(),
  authorName: z.string(),
  authorInitial: z.string().nullable(),
  authorRole: z.string(),
  rating: z.number().int(),
  quote: z.string(),
  photoUrl: z.string().nullable(),
  photoAlt: z.string().nullable(),
  productLabel: z.string().nullable(),
  reviewDateLabel: z.string().nullable(),
  placements: z.array(z.string()),
  isVerified: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: z.number().int(),
});
export type StorefrontReview = z.infer<typeof storefrontReviewSchema>;

export const storefrontFaqSchema = z.object({
  id: z.string(),
  scope: z.string(),
  productSlug: z.string().nullable(),
  categorySlug: z.string().nullable(),
  offerSlug: z.string().nullable(),
  question: z.string(),
  hindiQuestion: z.string().nullable(),
  answer: z.string(),
  defaultOpen: z.boolean(),
  sortOrder: z.number().int(),
});
export type StorefrontFaq = z.infer<typeof storefrontFaqSchema>;

export const storefrontMarqueeItemSchema = z.object({
  id: z.string(),
  placement: z.string(),
  categorySlug: z.string().nullable(),
  text: z.string(),
  href: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontMarqueeItem = z.infer<typeof storefrontMarqueeItemSchema>;

export const storefrontTrustFactSchema = z.object({
  id: z.string(),
  placement: z.string(),
  iconKey: z.string().nullable(),
  title: z.string(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontTrustFact = z.infer<typeof storefrontTrustFactSchema>;

export const storefrontSeeWhyConfigSchema = z.object({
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
  upsellTargetProductSlug: z.string().nullable(),
  upsellTargetVariantId: z.string().nullable(),
  upsellTargetVariantSlug: z.string().nullable(),
  upsellHref: z.string().nullable(),
  craftNotes: z.array(
    z.object({
      id: z.string(),
      term: z.string(),
      detail: z.string(),
      sortOrder: z.number().int(),
    }),
  ),
});
export type StorefrontSeeWhyConfig = z.infer<typeof storefrontSeeWhyConfigSchema>;

export const storefrontProductCategoryRefSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  hindiName: z.string().nullable(),
  layoutType: z.string(),
});
export type StorefrontProductCategoryRef = z.infer<typeof storefrontProductCategoryRefSchema>;

export const storefrontProductSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  fullName: z.string(),
  hindiName: z.string().nullable(),
  hindiLine: z.string().nullable(),
  meaning: z.string().nullable(),
  tagline: z.string().nullable(),
  shortDescription: z.string(),
  wearPrompt: z.string().nullable(),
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
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  prepaidPrice: z.number().nullable(),
  isPerfume: z.boolean(),
  hasRefillOption: z.boolean(),
  href: z.string(),
  sortOrder: z.number().int(),
  category: storefrontProductCategoryRefSchema.nullable(),
  collectionSlugs: z.array(z.string()),
  variants: z.array(storefrontVariantSchema),
  media: z.array(storefrontMediaSchema),
  notes: z.array(storefrontProductNoteSchema),
  options: z.array(storefrontProductOptionSchema),
  specs: z.array(storefrontProductSpecSchema),
});
export type StorefrontProductSummary = z.infer<typeof storefrontProductSummarySchema>;

export const storefrontUpsellBundleSchema = z.object({
  id: z.string(),
  badge: z.string().nullable(),
  title: z.string(),
  subtitle: z.string().nullable(),
  ctaLabel: z.string(),
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  imageUrl: z.string(),
  targetProductId: z.string(),
  targetProductSlug: z.string(),
  targetVariantId: z.string().nullable(),
  targetVariantSlug: z.string().nullable(),
  href: z.string(),
});
export type StorefrontUpsellBundle = z.infer<typeof storefrontUpsellBundleSchema>;

export const storefrontRefillScentSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  accentColor: z.string().nullable(),
});
export type StorefrontRefillScent = z.infer<typeof storefrontRefillScentSchema>;

export const storefrontProductDetailSchema = z.object({
  selectedVariantId: z.string().nullable(),
  product: storefrontProductSummarySchema.extend({
    fullDescription: z.string().nullable(),
    whatsappUrl: z.string().nullable(),
    seoTitle: z.string().nullable(),
    seoDescription: z.string().nullable(),
    ingredients: z.array(storefrontProductIngredientSchema),
    craftNotes: z.array(storefrontProductCraftNoteSchema),
    usageSteps: z.array(storefrontProductUsageStepSchema),
    seeWhy: storefrontSeeWhyConfigSchema.nullable(),
    upsellBundle: storefrontUpsellBundleSchema.nullable(),
    goesWellWith: z.array(
      storefrontProductSummarySchema.extend({
        relationHeading: z.string().nullable(),
        relationDescription: z.string().nullable(),
        relationCtaLabel: z.string().nullable(),
      }),
    ),
    reviews: z.array(storefrontReviewSchema),
    faqs: z.array(storefrontFaqSchema),
    trustFacts: z.array(storefrontTrustFactSchema),
    shipsInLabel: z.string(),
    deliveryWindowLabel: z.string(),
    exchangeWindowHours: z.number().int(),
    codFee: z.number().int(),
    prepaidShippingLabel: z.string(),
    codShippingLabel: z.string(),
    refillScents: z.array(storefrontRefillScentSchema),
  }),
});
export type StorefrontProductDetail = z.infer<typeof storefrontProductDetailSchema>;

export const storefrontSiteSettingsSchema = z.object({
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
  bulkGiftingWhatsappUrl: z.string().nullable(),
  newsletterSignupUrl: z.string().nullable(),
  wholesaleInquiryUrl: z.string().nullable(),
  accountUrl: z.string().nullable(),
  primaryOfferUrl: z.string().nullable(),
  megaMenuOfferLabel: z.string().nullable(),
  megaMenuOfferHref: z.string().nullable(),
  shipsInLabel: z.string(),
  deliveryWindowLabel: z.string(),
  minDispatchDays: z.number().int(),
  maxDispatchDays: z.number().int(),
  codFee: z.number().int(),
  prepaidShippingLabel: z.string(),
  codShippingLabel: z.string(),
  exchangeWindowHours: z.number().int(),
  happyCustomersLabel: z.string().nullable(),
  repeatCustomersLabel: z.string().nullable(),
  popularSearchTerms: z.array(z.string()),
  searchPlaceholder: z.string().nullable(),
  footerContactEyebrow: z.string().nullable(),
  footerContactHeading: z.string().nullable(),
  footerBandHeading: z.string().nullable(),
  collectionsFooterHeading: z.string().nullable(),
});
export type StorefrontSiteSettings = z.infer<typeof storefrontSiteSettingsSchema>;

export const storefrontAnnouncementSchema = z.object({
  id: z.string(),
  text: z.string(),
  linkLabel: z.string().nullable(),
  linkHref: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontAnnouncement = z.infer<typeof storefrontAnnouncementSchema>;

export const storefrontNavLinkItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string(),
  imageUrl: z.string().nullable(),
  external: z.boolean(),
  desktopHidden: z.boolean(),
  productSlug: z.string().nullable(),
  categorySlug: z.string().nullable(),
  collectionSlug: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontNavLinkItem = z.infer<typeof storefrontNavLinkItemSchema>;

export const storefrontNavColumnSchema = z.object({
  id: z.string(),
  kind: z.string(),
  heading: z.string().nullable(),
  sortOrder: z.number().int(),
  links: z.array(storefrontNavLinkItemSchema),
});
export type StorefrontNavColumn = z.infer<typeof storefrontNavColumnSchema>;

export const storefrontNavFeaturedProductSchema = z.object({
  id: z.string(),
  surface: z.string(),
  title: z.string(),
  tag: z.string().nullable(),
  meta: z.string().nullable(),
  priceLabel: z.string().nullable(),
  price: z.number().nullable(),
  compareAtPrice: z.number().nullable(),
  imageUrl: z.string().nullable(),
  aspectRatio: z.string(),
  href: z.string(),
  productSlug: z.string(),
  variantSlug: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontNavFeaturedProduct = z.infer<typeof storefrontNavFeaturedProductSchema>;

export const storefrontNavMenuGroupSchema = z.object({
  id: z.string(),
  location: z.string(),
  key: z.string(),
  label: z.string(),
  hindiLabel: z.string().nullable(),
  href: z.string().nullable(),
  eyebrow: z.string().nullable(),
  allLinkLabel: z.string().nullable(),
  allLinkHref: z.string().nullable(),
  priceHint: z.string().nullable(),
  badgeText: z.string().nullable(),
  imageUrl: z.string().nullable(),
  lqipGradient: z.string().nullable(),
  highlights: z.array(z.string()),
  nudgeTitle: z.string().nullable(),
  nudgeSubtitle: z.string().nullable(),
  nudgeHref: z.string().nullable(),
  nudgeImageUrl: z.string().nullable(),
  categorySlug: z.string().nullable(),
  collectionSlug: z.string().nullable(),
  sortOrder: z.number().int(),
  columns: z.array(storefrontNavColumnSchema),
  featuredProducts: z.array(storefrontNavFeaturedProductSchema),
});
export type StorefrontNavMenuGroup = z.infer<typeof storefrontNavMenuGroupSchema>;

export const storefrontSocialLinkSchema = z.object({
  id: z.string(),
  platform: z.string(),
  label: z.string(),
  href: z.string(),
  sortOrder: z.number().int(),
});
export type StorefrontSocialLink = z.infer<typeof storefrontSocialLinkSchema>;

export const storefrontShellSchema = z.object({
  settings: storefrontSiteSettingsSchema,
  announcements: z.array(storefrontAnnouncementSchema),
  navGroups: z.array(storefrontNavMenuGroupSchema),
  trustFacts: z.array(storefrontTrustFactSchema),
  socialLinks: z.array(storefrontSocialLinkSchema),
  marqueeItems: z.array(storefrontMarqueeItemSchema),
  cartCrossSells: z.array(storefrontProductSummarySchema),
  refillScents: z.array(storefrontRefillScentSchema),
  cartEmptySection: z
    .lazy(() => storefrontPageSectionSchema)
    .nullable()
    .optional(),
});
export type StorefrontShell = z.infer<typeof storefrontShellSchema>;

export const storefrontCollectionCardSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string(),
  imageAlt: z.string().nullable(),
  imageWidth: z.number().int().nullable(),
  imageHeight: z.number().int().nullable(),
  href: z.string(),
  isFeatured: z.boolean(),
  productCount: z.number().int(),
  sortOrder: z.number().int(),
});
export type StorefrontCollectionCard = z.infer<typeof storefrontCollectionCardSchema>;

export const storefrontCategorySummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  hindiName: z.string().nullable(),
  metaLabel: z.string().nullable(),
  priceHint: z.string().nullable(),
  description: z.string().nullable(),
  badgeText: z.string().nullable(),
  imageUrl: z.string(),
  imageAlt: z.string().nullable(),
  lqipGradient: z.string().nullable(),
  href: z.string(),
  layoutType: z.string(),
  productCount: z.number().int(),
});
export type StorefrontCategorySummary = z.infer<typeof storefrontCategorySummarySchema>;

export const storefrontSearchSchema = z.object({
  query: z.string(),
  total: z.number().int(),
  products: z.array(storefrontProductSummarySchema),
  collections: z.array(storefrontCollectionCardSchema),
  categories: z.array(storefrontCategorySummarySchema),
});
export type StorefrontSearch = z.infer<typeof storefrontSearchSchema>;

export const storefrontCarouselSlideSchema = z.object({
  id: z.string(),
  eyebrow: z.string().nullable(),
  pillText: z.string().nullable(),
  title: z.string(),
  titleHighlight: z.string().nullable(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  desktopImageUrl: z.string(),
  desktopImageAlt: z.string().nullable(),
  desktopImageWidth: z.number().int().nullable(),
  desktopImageHeight: z.number().int().nullable(),
  mobileImageUrl: z.string().nullable(),
  mobileImageAlt: z.string().nullable(),
  mobileImageWidth: z.number().int().nullable(),
  mobileImageHeight: z.number().int().nullable(),
  targetHref: z.string().nullable(),
  linkedProductSlug: z.string().nullable(),
  sortOrder: z.number().int(),
  buttons: z.array(storefrontActionButtonSchema),
});
export type StorefrontCarouselSlide = z.infer<typeof storefrontCarouselSlideSchema>;

export const storefrontSectionStatSchema = z.object({
  id: z.string(),
  value: z.string(),
  label: z.string(),
  iconKey: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontSectionStat = z.infer<typeof storefrontSectionStatSchema>;

export const storefrontSectionItemSchema = z.object({
  id: z.string(),
  itemType: z.string(),
  slotRole: z.string().nullable(),
  titleOverride: z.string().nullable(),
  subtitleOverride: z.string().nullable(),
  descriptionOverride: z.string().nullable(),
  badgeOverride: z.string().nullable(),
  ctaLabel: z.string().nullable(),
  hrefOverride: z.string().nullable(),
  imageOverrideUrl: z.string().nullable(),
  imageAlt: z.string().nullable(),
  sortOrder: z.number().int(),
  product: storefrontProductSummarySchema.nullable(),
  variant: storefrontVariantSchema.nullable(),
  category: storefrontCategorySummarySchema.nullable(),
  collection: storefrontCollectionCardSchema.nullable(),
});
export type StorefrontSectionItem = z.infer<typeof storefrontSectionItemSchema>;

export const storefrontPageSectionSchema = z.object({
  id: z.string(),
  sectionKey: z.string(),
  sectionType: z.string(),
  eyebrow: z.string().nullable(),
  pillText: z.string().nullable(),
  title: z.string().nullable(),
  titleHighlight: z.string().nullable(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  footnote: z.string().nullable(),
  badgeNumber: z.string().nullable(),
  badgeLabel: z.string().nullable(),
  featuredQuote: z.string().nullable(),
  featuredQuoteAuthor: z.string().nullable(),
  desktopImageUrl: z.string().nullable(),
  desktopImageAlt: z.string().nullable(),
  desktopImageWidth: z.number().int().nullable(),
  desktopImageHeight: z.number().int().nullable(),
  mobileImageUrl: z.string().nullable(),
  mobileImageAlt: z.string().nullable(),
  backgroundImageUrl: z.string().nullable(),
  bulletPoints: z.array(z.string()),
  bulkCtaTitle: z.string().nullable(),
  bulkCtaDescription: z.string().nullable(),
  maxItems: z.number().int().nullable(),
  sortOrder: z.number().int(),
  slides: z.array(storefrontCarouselSlideSchema),
  buttons: z.array(storefrontActionButtonSchema),
  stats: z.array(storefrontSectionStatSchema),
  items: z.array(storefrontSectionItemSchema),
});
export type StorefrontPageSection = z.infer<typeof storefrontPageSectionSchema>;

export const storefrontHomeSchema = z.object({
  page: z.object({
    id: z.string(),
    pageKey: z.string(),
    title: z.string(),
    seoTitle: z.string(),
    seoDescription: z.string(),
    heading: z.string().nullable(),
    subtitle: z.string().nullable(),
  }),
  sections: z.array(storefrontPageSectionSchema),
  marqueeItems: z.array(storefrontMarqueeItemSchema),
  trustFacts: z.array(storefrontTrustFactSchema),
  reviews: z.array(storefrontReviewSchema),
  bestsellers: z.array(storefrontProductSummarySchema),
  categories: z.array(storefrontCategorySummarySchema),
  availableSectionKeys: z.array(z.string()).optional(),
});
export type StorefrontHome = z.infer<typeof storefrontHomeSchema>;

export const storefrontHomeSectionsResponseSchema = z.object({
  sections: z.array(storefrontPageSectionSchema),
  marqueeItems: z.array(storefrontMarqueeItemSchema),
  trustFacts: z.array(storefrontTrustFactSchema),
  reviews: z.array(storefrontReviewSchema),
  bestsellers: z.array(storefrontProductSummarySchema),
  categories: z.array(storefrontCategorySummarySchema),
});
export type StorefrontHomeSectionsResponse = z.infer<
  typeof storefrontHomeSectionsResponseSchema
>;

export const storefrontPaginationSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
});
export type StorefrontPagination = z.infer<typeof storefrontPaginationSchema>;

export const storefrontCollectionsDirectorySchema = z.object({
  page: z
    .object({
      id: z.string(),
      pageKey: z.string(),
      title: z.string(),
      seoTitle: z.string(),
      seoDescription: z.string(),
      heading: z.string().nullable(),
      subtitle: z.string().nullable(),
      itemsPerPage: z.number().int().nullable(),
    })
    .nullable(),
  items: z.array(storefrontCollectionCardSchema),
  pagination: storefrontPaginationSchema,
});
export type StorefrontCollectionsDirectory = z.infer<
  typeof storefrontCollectionsDirectorySchema
>;

export const storefrontOfferFreeGiftSchema = z.object({
  id: z.string(),
  productSlug: z.string().nullable(),
  title: z.string(),
  subtitle: z.string().nullable(),
  badgeText: z.string(),
  quantity: z.number().int(),
  imageUrl: z.string(),
  imageAlt: z.string().nullable(),
  sortOrder: z.number().int(),
});
export type StorefrontOfferFreeGift = z.infer<typeof storefrontOfferFreeGiftSchema>;

export const storefrontOfferValueRowSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
  isEmphasis: z.boolean(),
  sortOrder: z.number().int(),
});
export type StorefrontOfferValueRow = z.infer<typeof storefrontOfferValueRowSchema>;

export const storefrontOfferSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  offerType: z.string(),
  eyebrow: z.string().nullable(),
  tagText: z.string().nullable(),
  headlineEmpty: z.string().nullable(),
  headlineInProgress: z.string().nullable(),
  headlineComplete: z.string().nullable(),
  emblemTag: z.string().nullable(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  hangingTagTitle: z.string().nullable(),
  hangingTagSubtitle: z.string().nullable(),
  desktopGiftHighlight: z.string().nullable(),
  heroImageUrl: z.string().nullable(),
  heroImageAlt: z.string().nullable(),
  backLinkLabel: z.string().nullable(),
  backLinkHref: z.string().nullable(),
  requiredSlots: z.number().int(),
  allowDuplicatePicks: z.boolean(),
  offerPrice: z.number().int(),
  compareAtPrice: z.number().int().nullable(),
  prepaidPrice: z.number().int().nullable(),
  unitPriceText: z.string().nullable(),
  unitSummaryText: z.string().nullable(),
  valueSummaryHeading: z.string().nullable(),
  valueSummaryFootnote: z.string().nullable(),
  ctaLabel: z.string().nullable(),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  isActive: z.boolean(),
  freeGifts: z.array(storefrontOfferFreeGiftSchema),
  valueRows: z.array(storefrontOfferValueRowSchema),
});
export type StorefrontOfferSummary = z.infer<typeof storefrontOfferSummarySchema>;

export const storefrontCategoryCatalogSchema = z.object({
  kind: z.enum(["category", "collection"]),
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
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  layoutType: z.string(),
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
  bannerTargetProductSlug: z.string().nullable(),
  bannerTargetVariantSlug: z.string().nullable(),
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
  stickyTargetProductSlug: z.string().nullable(),
  stickyTargetVariantSlug: z.string().nullable(),
  upsellCtaLabel: z.string().nullable(),
  upsellTargetProductSlug: z.string().nullable(),
  upsellTargetVariantSlug: z.string().nullable(),
  seeWhyConfig: storefrontSeeWhyConfigSchema.nullable(),
  sections: z.array(storefrontPageSectionSchema),
  optionGroups: z.array(storefrontOptionGroupSchema),
  products: z.array(storefrontProductSummarySchema),
  marquees: z.array(storefrontMarqueeItemSchema),
  trustFacts: z.array(storefrontTrustFactSchema),
  reviews: z.array(storefrontReviewSchema),
  faqs: z.array(storefrontFaqSchema),
  offers: z.array(storefrontOfferSummarySchema),
});
export type StorefrontCategoryCatalog = z.infer<typeof storefrontCategoryCatalogSchema>;

export const storefrontOfferDetailSchema = z.object({
  offer: storefrontOfferSummarySchema,
  optionGroups: z.array(storefrontOptionGroupSchema),
  eligibleProducts: z.array(
    storefrontProductSummarySchema.extend({
      badgeOverride: z.string().nullable(),
      offerVariantSlug: z.string().nullable(),
      offerVariantId: z.string().nullable(),
      offerProductPrice: z.number().nullable(),
      offerProductCompareAtPrice: z.number().nullable(),
    }),
  ),
  faqs: z.array(storefrontFaqSchema),
  reviews: z.array(storefrontReviewSchema),
});
export type StorefrontOfferDetail = z.infer<typeof storefrontOfferDetailSchema>;

export const STOREFRONT_REVIEW_LIMITS = {
  USERNAME_MIN: 2,
  USERNAME_MAX: 40,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 500,
  MESSAGE_WARN_THRESHOLD: 425,
  STARS_MIN: 1,
  STARS_MAX: 5,
  MAX_IMAGE_BYTES: 5 * 1024 * 1024,
  MAX_SEARCH_QUERY_LENGTH: 80,
  ALLOWED_IMAGE_EXTENSIONS: [".jpg", ".jpeg", ".png", ".webp", ".avif"] as const,
  ALLOWED_IMAGE_MIME_TYPES: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ] as const,
} as const;

export const createStorefrontReviewSchema = z
  .object({
    productId: z.string().trim().min(1).optional(),
    productSlug: z.string().trim().min(1).optional(),
    categorySlug: z.string().trim().min(1).optional(),
    offerSlug: z.string().trim().min(1).optional(),
    authorName: z
      .string()
      .trim()
      .min(
        STOREFRONT_REVIEW_LIMITS.USERNAME_MIN,
        `Name must be at least ${STOREFRONT_REVIEW_LIMITS.USERNAME_MIN} characters.`,
      )
      .max(
        STOREFRONT_REVIEW_LIMITS.USERNAME_MAX,
        `Name must be at most ${STOREFRONT_REVIEW_LIMITS.USERNAME_MAX} characters.`,
      )
      .regex(
        /^[\p{L}\p{N} ._-]+$/u,
        "Name can only include letters, numbers, spaces, dots, hyphens, or underscores.",
      )
      .refine((v) => !/https?:\/\//i.test(v), "Links are not allowed in names."),
    rating: z.coerce
      .number()
      .int("Rating must be a whole star count.")
      .min(STOREFRONT_REVIEW_LIMITS.STARS_MIN, "Please pick a rating from 1 to 5 stars.")
      .max(STOREFRONT_REVIEW_LIMITS.STARS_MAX, "Rating cannot exceed 5 stars."),
    quote: z
      .string()
      .trim()
      .min(
        STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN,
        `Review message must be at least ${STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN} characters.`,
      )
      .max(
        STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX,
        `Review message cannot exceed ${STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX} characters.`,
      ),
    photoUrl: z
      .string()
      .trim()
      .max(240)
      .refine(
        (v) => v.length === 0 || v.startsWith("/api/media/reviews/"),
        "Attached image must be an uploaded review image.",
      )
      .nullable()
      .optional(),
    photoAlt: z.string().trim().max(120).nullable().optional(),
  })
  .refine(
    (data) =>
      Boolean(data.productId || data.productSlug || data.categorySlug || data.offerSlug),
    {
      message: "Review must target a product, category, or offer.",
      path: ["productSlug"],
    },
  );
export type CreateStorefrontReviewInput = z.infer<typeof createStorefrontReviewSchema>;

export const storefrontReviewUploadResultSchema = z.object({
  key: z.string(),
  filename: z.string(),
  url: z.string(),
});
export type StorefrontReviewUploadResult = z.infer<
  typeof storefrontReviewUploadResultSchema
>;

export const storefrontCategorySecondarySchema = z.object({
  sections: z.array(storefrontPageSectionSchema),
  trustFacts: z.array(storefrontTrustFactSchema),
  reviews: z.array(storefrontReviewSchema),
  faqs: z.array(storefrontFaqSchema),
  seeWhyConfig: storefrontSeeWhyConfigSchema.nullable(),
  offers: z.array(storefrontOfferSummarySchema),
});
export type StorefrontCategorySecondary = z.infer<
  typeof storefrontCategorySecondarySchema
>;

export const storefrontProductSecondarySchema = z.object({
  ingredients: z.array(storefrontProductIngredientSchema),
  craftNotes: z.array(storefrontProductCraftNoteSchema),
  usageSteps: z.array(storefrontProductUsageStepSchema),
  goesWellWith: z.array(
    storefrontProductSummarySchema.extend({
      relationHeading: z.string().nullable(),
      relationDescription: z.string().nullable(),
      relationCtaLabel: z.string().nullable(),
    }),
  ),
  reviews: z.array(storefrontReviewSchema),
  faqs: z.array(storefrontFaqSchema),
  trustFacts: z.array(storefrontTrustFactSchema),
});
export type StorefrontProductSecondary = z.infer<
  typeof storefrontProductSecondarySchema
>;

export const createStorefrontReviewResponseSchema = z.object({
  review: storefrontReviewSchema,
  rating: z.number().nullable(),
  reviewCount: z.number().int().nullable(),
});
export type CreateStorefrontReviewResponse = z.infer<
  typeof createStorefrontReviewResponseSchema
>;

import { z } from "zod";
import {
  BUTTON_ACTION_TYPES,
  BUTTON_VARIANTS,
  MARQUEE_PLACEMENTS,
  NAV_COLUMN_KINDS,
  NAV_LOCATIONS,
  nullableText,
  PAGE_SECTION_TYPES,
  SECTION_ITEM_TYPES,
  SOCIAL_PLATFORMS,
  TRUST_FACT_PLACEMENTS,
} from "./common.ts";

// ── Site Settings (singleton "default") ──────────────────────────────────────

export const siteSettingsSchema = z.object({
  id: z.string(),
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
  updatedAt: z.string(),
});
export type AdminSiteSettings = z.infer<typeof siteSettingsSchema>;

export const updateSiteSettingsSchema = z.object({
  brandName: z.string().trim().min(1),
  legalEntityName: z.string().trim().min(1),
  copyrightText: z.string().trim().min(1),
  registeredAddress: z.string().trim().min(1),
  llpin: nullableText.optional(),
  gstin: nullableText.optional(),
  headerLogoUrl: nullableText.optional(),
  footerLogoUrl: nullableText.optional(),
  sanskritMotto: nullableText.optional(),
  mottoTranslation: nullableText.optional(),
  mantraText: nullableText.optional(),
  antiCounterfeitHeading: nullableText.optional(),
  antiCounterfeitBody: nullableText.optional(),
  supportPhone: nullableText.optional(),
  supportEmail: nullableText.optional(),
  supportHours: nullableText.optional(),
  whatsappUrl: nullableText.optional(),
  whatsappTrackUrl: nullableText.optional(),
  bulkGiftingWhatsappUrl: nullableText.optional(),
  newsletterSignupUrl: nullableText.optional(),
  wholesaleInquiryUrl: nullableText.optional(),
  accountUrl: nullableText.optional(),
  primaryOfferUrl: nullableText.optional(),
  megaMenuOfferLabel: nullableText.optional(),
  megaMenuOfferHref: nullableText.optional(),
  shipsInLabel: z.string().trim().min(1),
  deliveryWindowLabel: z.string().trim().min(1),
  minDispatchDays: z.coerce.number().int().min(0).default(3),
  maxDispatchDays: z.coerce.number().int().min(0).default(4),
  codFee: z.coerce.number().int().min(0).default(50),
  prepaidShippingLabel: z.string().trim().min(1),
  codShippingLabel: z.string().trim().min(1),
  exchangeWindowHours: z.coerce.number().int().min(0).default(24),
  happyCustomersLabel: nullableText.optional(),
  repeatCustomersLabel: nullableText.optional(),
  popularSearchTerms: z.array(z.string()).default([]),
  searchPlaceholder: nullableText.optional(),
  footerContactEyebrow: nullableText.optional(),
  footerContactHeading: nullableText.optional(),
  footerBandHeading: nullableText.optional(),
  collectionsFooterHeading: nullableText.optional(),
});
export type UpdateSiteSettingsInput = z.infer<typeof updateSiteSettingsSchema>;

// ── Announcements & Marquees ─────────────────────────────────────────────────

export const announcementSchema = z.object({
  id: z.string(),
  text: z.string(),
  linkLabel: z.string().nullable(),
  linkHref: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  startsAt: z.string().nullable(),
  endsAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminAnnouncement = z.infer<typeof announcementSchema>;

export const announcementListSchema = z.object({
  items: z.array(announcementSchema),
});

export const announcementListQuerySchema = z.object({
  search: z.string().trim().optional(),
  isActive: z.enum(["true", "false"]).optional(),
});
export type AnnouncementListQuery = z.infer<typeof announcementListQuerySchema>;

export const upsertAnnouncementSchema = z.object({
  text: z.string().trim().min(1),
  linkLabel: nullableText.optional(),
  linkHref: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  startsAt: nullableText.optional(),
  endsAt: nullableText.optional(),
});
export type UpsertAnnouncementInput = z.infer<typeof upsertAnnouncementSchema>;

export const marqueeItemSchema = z.object({
  id: z.string(),
  placement: z.enum(MARQUEE_PLACEMENTS),
  categoryId: z.string().nullable(),
  text: z.string(),
  href: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminMarqueeItem = z.infer<typeof marqueeItemSchema>;

export const marqueeItemListSchema = z.object({
  items: z.array(marqueeItemSchema),
});

export const marqueeListQuerySchema = z.object({
  placement: z.enum(MARQUEE_PLACEMENTS).optional(),
  search: z.string().trim().optional(),
  isActive: z.enum(["true", "false"]).optional(),
});
export type MarqueeListQuery = z.infer<typeof marqueeListQuerySchema>;

export const upsertMarqueeItemSchema = z.object({
  placement: z.enum(MARQUEE_PLACEMENTS),
  categoryId: nullableText.optional(),
  text: z.string().trim().min(1),
  href: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export type UpsertMarqueeItemInput = z.infer<typeof upsertMarqueeItemSchema>;

// ── Trust Facts & Social Links ───────────────────────────────────────────────

export const trustFactSchema = z.object({
  id: z.string(),
  placement: z.enum(TRUST_FACT_PLACEMENTS),
  iconKey: z.string().nullable(),
  title: z.string(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminTrustFact = z.infer<typeof trustFactSchema>;

export const trustFactListSchema = z.object({
  items: z.array(trustFactSchema),
});

export const trustFactListQuerySchema = z.object({
  placement: z.enum(TRUST_FACT_PLACEMENTS).optional(),
  search: z.string().trim().optional(),
  isActive: z.enum(["true", "false"]).optional(),
});
export type TrustFactListQuery = z.infer<typeof trustFactListQuerySchema>;

export const upsertTrustFactSchema = z.object({
  placement: z.enum(TRUST_FACT_PLACEMENTS),
  iconKey: nullableText.optional(),
  title: z.string().trim().min(1),
  subtitle: nullableText.optional(),
  description: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export type UpsertTrustFactInput = z.infer<typeof upsertTrustFactSchema>;

export const socialLinkSchema = z.object({
  id: z.string(),
  platform: z.enum(SOCIAL_PLATFORMS),
  label: z.string(),
  href: z.string(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminSocialLink = z.infer<typeof socialLinkSchema>;

export const socialLinkListSchema = z.object({
  items: z.array(socialLinkSchema),
});

export const upsertSocialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  label: z.string().trim().min(1),
  href: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export type UpsertSocialLinkInput = z.infer<typeof upsertSocialLinkSchema>;

// ── Pages, Sections, Carousel Slides, Buttons, Stats, Items ──────────────────

export const actionButtonSchema = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string(),
  variant: z.enum(BUTTON_VARIANTS),
  actionType: z.enum(BUTTON_ACTION_TYPES),
  iconKey: z.string().nullable(),
  openInNewTab: z.boolean(),
  targetProductId: z.string().nullable(),
  targetVariantId: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const actionButtonInputSchema = z.object({
  label: z.string().trim().min(1),
  href: z.string().trim().min(1),
  variant: z.enum(BUTTON_VARIANTS).default("PRIMARY"),
  actionType: z.enum(BUTTON_ACTION_TYPES).default("NAVIGATE"),
  iconKey: nullableText.optional(),
  openInNewTab: z.boolean().default(false),
  targetProductId: nullableText.optional(),
  targetVariantId: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const sectionStatSchema = z.object({
  id: z.string(),
  value: z.string(),
  label: z.string(),
  iconKey: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const sectionStatInputSchema = z.object({
  value: z.string().trim().min(1),
  label: z.string().trim().min(1),
  iconKey: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const sectionItemSchema = z.object({
  id: z.string(),
  itemType: z.enum(SECTION_ITEM_TYPES),
  slotRole: z.string().nullable(),
  productId: z.string().nullable(),
  variantId: z.string().nullable(),
  categoryId: z.string().nullable(),
  collectionId: z.string().nullable(),
  titleOverride: z.string().nullable(),
  subtitleOverride: z.string().nullable(),
  descriptionOverride: z.string().nullable(),
  badgeOverride: z.string().nullable(),
  ctaLabel: z.string().nullable(),
  hrefOverride: z.string().nullable(),
  imageOverrideUrl: z.string().nullable(),
  imageAlt: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
});

export const sectionItemInputSchema = z.object({
  itemType: z.enum(SECTION_ITEM_TYPES),
  slotRole: nullableText.optional(),
  productId: nullableText.optional(),
  variantId: nullableText.optional(),
  categoryId: nullableText.optional(),
  collectionId: nullableText.optional(),
  titleOverride: nullableText.optional(),
  subtitleOverride: nullableText.optional(),
  descriptionOverride: nullableText.optional(),
  badgeOverride: nullableText.optional(),
  ctaLabel: nullableText.optional(),
  hrefOverride: nullableText.optional(),
  imageOverrideUrl: nullableText.optional(),
  imageAlt: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const carouselSlideSchema = z.object({
  id: z.string(),
  sectionId: z.string(),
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
  linkedProductId: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  buttons: z.array(actionButtonSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminCarouselSlide = z.infer<typeof carouselSlideSchema>;

export const carouselSlideListSchema = z.object({
  items: z.array(
    carouselSlideSchema.extend({
      sectionKey: z.string().optional(),
      pageKey: z.string().optional(),
      pageTitle: z.string().optional(),
    }),
  ),
});

export const upsertCarouselSlideSchema = z.object({
  sectionId: z.string().min(1),
  eyebrow: nullableText.optional(),
  pillText: nullableText.optional(),
  title: z.string().trim().min(1),
  titleHighlight: nullableText.optional(),
  subtitle: nullableText.optional(),
  description: nullableText.optional(),
  desktopImageUrl: z.string().trim().min(1),
  desktopImageAlt: nullableText.optional(),
  desktopImageWidth: z.coerce.number().int().positive().nullable().optional(),
  desktopImageHeight: z.coerce.number().int().positive().nullable().optional(),
  mobileImageUrl: nullableText.optional(),
  mobileImageAlt: nullableText.optional(),
  mobileImageWidth: z.coerce.number().int().positive().nullable().optional(),
  mobileImageHeight: z.coerce.number().int().positive().nullable().optional(),
  targetHref: nullableText.optional(),
  linkedProductId: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  buttons: z.array(actionButtonInputSchema).optional(),
});
export type UpsertCarouselSlideInput = z.infer<typeof upsertCarouselSlideSchema>;

export const pageSectionSchema = z.object({
  id: z.string(),
  pageId: z.string(),
  sectionKey: z.string(),
  sectionType: z.enum(PAGE_SECTION_TYPES),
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
  isActive: z.boolean(),
  buttons: z.array(actionButtonSchema),
  stats: z.array(sectionStatSchema),
  items: z.array(sectionItemSchema),
  slideCount: z.number().int().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminPageSection = z.infer<typeof pageSectionSchema>;

export const upsertPageSectionSchema = z.object({
  pageId: z.string().min(1),
  sectionKey: z.string().trim().min(1),
  sectionType: z.enum(PAGE_SECTION_TYPES),
  eyebrow: nullableText.optional(),
  pillText: nullableText.optional(),
  title: nullableText.optional(),
  titleHighlight: nullableText.optional(),
  subtitle: nullableText.optional(),
  description: nullableText.optional(),
  footnote: nullableText.optional(),
  badgeNumber: nullableText.optional(),
  badgeLabel: nullableText.optional(),
  featuredQuote: nullableText.optional(),
  featuredQuoteAuthor: nullableText.optional(),
  desktopImageUrl: nullableText.optional(),
  desktopImageAlt: nullableText.optional(),
  desktopImageWidth: z.coerce.number().int().positive().nullable().optional(),
  desktopImageHeight: z.coerce.number().int().positive().nullable().optional(),
  mobileImageUrl: nullableText.optional(),
  mobileImageAlt: nullableText.optional(),
  backgroundImageUrl: nullableText.optional(),
  bulletPoints: z.array(z.string()).default([]),
  bulkCtaTitle: nullableText.optional(),
  bulkCtaDescription: nullableText.optional(),
  maxItems: z.coerce.number().int().positive().nullable().optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  buttons: z.array(actionButtonInputSchema).optional(),
  stats: z.array(sectionStatInputSchema).optional(),
  items: z.array(sectionItemInputSchema).optional(),
});
export type UpsertPageSectionInput = z.infer<typeof upsertPageSectionSchema>;

export const pageConfigSchema = z.object({
  id: z.string(),
  pageKey: z.string(),
  title: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  exactTitle: z.boolean(),
  heading: z.string().nullable(),
  subtitle: z.string().nullable(),
  itemsPerPage: z.number().int().nullable(),
  isActive: z.boolean(),
  sections: z.array(pageSectionSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminPageConfig = z.infer<typeof pageConfigSchema>;

export const pageConfigListSchema = z.object({
  items: z.array(pageConfigSchema),
});

export const upsertPageConfigSchema = z.object({
  pageKey: z.string().trim().min(1),
  title: z.string().trim().min(1),
  seoTitle: z.string().trim().min(1),
  seoDescription: z.string().trim().min(1),
  exactTitle: z.boolean().default(false),
  heading: nullableText.optional(),
  subtitle: nullableText.optional(),
  itemsPerPage: z.coerce.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
});
export type UpsertPageConfigInput = z.infer<typeof upsertPageConfigSchema>;

// ── Navigation (Header Mega-Menu, Mobile Drawer, Footers) ────────────────────

export const navLinkItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string(),
  imageUrl: z.string().nullable(),
  external: z.boolean(),
  desktopHidden: z.boolean(),
  productId: z.string().nullable(),
  categoryId: z.string().nullable(),
  collectionId: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
});

export const navLinkItemInputSchema = z.object({
  label: z.string().trim().min(1),
  href: z.string().trim().min(1),
  imageUrl: nullableText.optional(),
  external: z.boolean().default(false),
  desktopHidden: z.boolean().default(false),
  productId: nullableText.optional(),
  categoryId: nullableText.optional(),
  collectionId: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const navLinkColumnSchema = z.object({
  id: z.string(),
  kind: z.enum(NAV_COLUMN_KINDS),
  heading: z.string().nullable(),
  sortOrder: z.number().int(),
  links: z.array(navLinkItemSchema),
});

export const navLinkColumnInputSchema = z.object({
  kind: z.enum(NAV_COLUMN_KINDS).default("LINK_COLUMN"),
  heading: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  links: z.array(navLinkItemInputSchema).default([]),
});

export const navFeaturedProductSchema = z.object({
  id: z.string(),
  productId: z.string(),
  variantId: z.string().nullable(),
  surface: z.string(),
  customTitle: z.string().nullable(),
  customTag: z.string().nullable(),
  customMeta: z.string().nullable(),
  customPriceLabel: z.string().nullable(),
  customImageUrl: z.string().nullable(),
  aspectRatio: z.string(),
  sortOrder: z.number().int(),
});

export const navFeaturedProductInputSchema = z.object({
  productId: z.string().min(1),
  variantId: nullableText.optional(),
  surface: z.string().trim().default("DESKTOP"),
  customTitle: nullableText.optional(),
  customTag: nullableText.optional(),
  customMeta: nullableText.optional(),
  customPriceLabel: nullableText.optional(),
  customImageUrl: nullableText.optional(),
  aspectRatio: z.string().trim().default("1/1"),
  sortOrder: z.coerce.number().int().default(0),
});

export const navMenuGroupSchema = z.object({
  id: z.string(),
  location: z.enum(NAV_LOCATIONS),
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
  categoryId: z.string().nullable(),
  collectionId: z.string().nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  columns: z.array(navLinkColumnSchema),
  featuredProducts: z.array(navFeaturedProductSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminNavMenuGroup = z.infer<typeof navMenuGroupSchema>;

export const navMenuGroupListSchema = z.object({
  items: z.array(navMenuGroupSchema),
});

export const upsertNavMenuGroupSchema = z.object({
  location: z.enum(NAV_LOCATIONS),
  key: z.string().trim().min(1),
  label: z.string().trim().min(1),
  hindiLabel: nullableText.optional(),
  href: nullableText.optional(),
  eyebrow: nullableText.optional(),
  allLinkLabel: nullableText.optional(),
  allLinkHref: nullableText.optional(),
  priceHint: nullableText.optional(),
  badgeText: nullableText.optional(),
  imageUrl: nullableText.optional(),
  lqipGradient: nullableText.optional(),
  highlights: z.array(z.string()).default([]),
  nudgeTitle: nullableText.optional(),
  nudgeSubtitle: nullableText.optional(),
  nudgeHref: nullableText.optional(),
  nudgeImageUrl: nullableText.optional(),
  categoryId: nullableText.optional(),
  collectionId: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  columns: z.array(navLinkColumnInputSchema).optional(),
  featuredProducts: z.array(navFeaturedProductInputSchema).optional(),
});
export type UpsertNavMenuGroupInput = z.infer<typeof upsertNavMenuGroupSchema>;

import { z } from "zod";
import {
  ADMIN_MARQUEE_PLACEMENTS,
  ADMIN_SOCIAL_PLATFORMS,
  ADMIN_TRUST_PLACEMENTS,
} from "./common.ts";

// ============================================================================
// SITE SETTINGS
// ============================================================================

export const adminSiteSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  legalEntityName: z.string().trim().min(1).max(140),
  copyrightText: z.string().trim().min(1).max(140),
  registeredAddress: z.string().trim().min(1).max(320),
  llpin: z.string().trim().max(60).optional().nullable(),
  gstin: z.string().trim().max(60).optional().nullable(),
  headerLogoUrl: z.string().trim().max(500).optional().nullable(),
  footerLogoUrl: z.string().trim().max(500).optional().nullable(),
  sanskritMotto: z.string().trim().max(180).optional().nullable(),
  mottoTranslation: z.string().trim().max(180).optional().nullable(),
  mantraText: z.string().trim().max(300).optional().nullable(),
  antiCounterfeitHeading: z.string().trim().max(140).optional().nullable(),
  antiCounterfeitBody: z.string().trim().max(240).optional().nullable(),
  supportPhone: z.string().trim().max(40).optional().nullable(),
  supportEmail: z.string().trim().max(120).optional().nullable(),
  supportHours: z.string().trim().max(120).optional().nullable(),
  whatsappUrl: z.string().trim().max(500).optional().nullable(),
  whatsappTrackUrl: z.string().trim().max(500).optional().nullable(),
  wholesaleInquiryUrl: z.string().trim().max(500).optional().nullable(),
  shipsInLabel: z.string().trim().min(1).max(100),
  deliveryWindowLabel: z.string().trim().min(1).max(100),
  minDispatchDays: z.number().int().min(0).max(30),
  maxDispatchDays: z.number().int().min(0).max(60),
  codFee: z.number().int().min(0).max(1000),
  freeShippingThreshold: z.number().int().min(0).max(50000),
  prepaidShippingLabel: z.string().trim().min(1).max(120),
  codShippingLabel: z.string().trim().min(1).max(120),
  exchangeWindowHours: z.number().int().min(0).max(720),
  happyCustomersLabel: z.string().trim().max(60).optional().nullable(),
  repeatCustomersLabel: z.string().trim().max(60).optional().nullable(),
  popularSearchTerms: z.array(z.string().trim().min(1).max(50)).max(12).default([]),
  searchPlaceholder: z.string().trim().max(140).optional().nullable(),
  footerAboutHeading: z.string().trim().max(120).optional().nullable(),
  footerAboutBody: z.string().trim().max(320).optional().nullable(),
  footerContactEyebrow: z.string().trim().max(80).optional().nullable(),
});
export type AdminSiteSettingsUpdateInput = z.infer<typeof adminSiteSettingsUpdateSchema>;

// ============================================================================
// HOMEPAGE & BANNERS ITEMS
// ============================================================================

export const adminHeroSlideUpsertSchema = z.object({
  eyebrow: z.string().trim().max(100).optional().nullable(),
  title: z.string().trim().min(2).max(180),
  hindiSubtitle: z.string().trim().max(120).optional().nullable(),
  subtitle: z.string().trim().max(360).optional().nullable(),
  imageUrl: z.string().trim().min(1).max(500),
  ctaLabel: z.string().trim().min(1).max(60),
  ctaHref: z.string().trim().min(1).max(200),
  secondaryCtaLabel: z.string().trim().max(60).optional().nullable(),
  secondaryCtaHref: z.string().trim().max(200).optional().nullable(),
  badgeText: z.string().trim().max(80).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminHeroSlideUpsertInput = z.infer<typeof adminHeroSlideUpsertSchema>;

export const adminHeroSlideRecordSchema = adminHeroSlideUpsertSchema.extend({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminHeroSlideRecord = z.infer<typeof adminHeroSlideRecordSchema>;

export const adminHomeSectionUpdateSchema = z.object({
  eyebrow: z.string().trim().max(100).optional().nullable(),
  heading: z.string().trim().min(1).max(180),
  hindiHeading: z.string().trim().max(120).optional().nullable(),
  subtitle: z.string().trim().max(360).optional().nullable(),
  ctaLabel: z.string().trim().max(80).optional().nullable(),
  ctaHref: z.string().trim().max(200).optional().nullable(),
  isVisible: z.boolean().default(true),
});
export type AdminHomeSectionUpdateInput = z.infer<typeof adminHomeSectionUpdateSchema>;

export const adminHomeSectionRecordSchema = adminHomeSectionUpdateSchema.extend({
  id: z.string(),
  key: z.string(),
  updatedAt: z.string(),
});
export type AdminHomeSectionRecord = z.infer<typeof adminHomeSectionRecordSchema>;

export const adminAnnouncementUpsertSchema = z.object({
  badgeText: z.string().trim().max(40).optional().nullable(),
  text: z.string().trim().min(2).max(200),
  href: z.string().trim().max(200).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminAnnouncementUpsertInput = z.infer<typeof adminAnnouncementUpsertSchema>;

export const adminAnnouncementRecordSchema = adminAnnouncementUpsertSchema.extend({
  id: z.string(),
});
export type AdminAnnouncementRecord = z.infer<typeof adminAnnouncementRecordSchema>;

export const adminScentPlaceUpsertSchema = z.object({
  title: z.string().trim().min(2).max(100),
  hindiTitle: z.string().trim().max(80).optional().nullable(),
  scentLabel: z.string().trim().max(120).optional().nullable(),
  description: z.string().trim().min(2).max(280),
  imageUrl: z.string().trim().min(1).max(500),
  linkHref: z.string().trim().min(1).max(200),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminScentPlaceUpsertInput = z.infer<typeof adminScentPlaceUpsertSchema>;

export const adminScentPlaceRecordSchema = adminScentPlaceUpsertSchema.extend({
  id: z.string(),
});
export type AdminScentPlaceRecord = z.infer<typeof adminScentPlaceRecordSchema>;

export const adminMarqueeItemUpsertSchema = z.object({
  placement: z.enum(ADMIN_MARQUEE_PLACEMENTS),
  text: z.string().trim().min(1).max(100),
  hindiText: z.string().trim().max(80).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminMarqueeItemUpsertInput = z.infer<typeof adminMarqueeItemUpsertSchema>;

export const adminMarqueeItemRecordSchema = adminMarqueeItemUpsertSchema.extend({
  id: z.string(),
});
export type AdminMarqueeItemRecord = z.infer<typeof adminMarqueeItemRecordSchema>;

export const adminTrustFactUpsertSchema = z.object({
  placement: z.enum(ADMIN_TRUST_PLACEMENTS),
  iconName: z.string().trim().max(40).optional().nullable(),
  badgeText: z.string().trim().max(40).optional().nullable(),
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(280).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminTrustFactUpsertInput = z.infer<typeof adminTrustFactUpsertSchema>;

export const adminTrustFactRecordSchema = adminTrustFactUpsertSchema.extend({
  id: z.string(),
});
export type AdminTrustFactRecord = z.infer<typeof adminTrustFactRecordSchema>;

export const adminSocialLinkUpsertSchema = z.object({
  platform: z.enum(ADMIN_SOCIAL_PLATFORMS),
  label: z.string().trim().min(1).max(60),
  href: z.string().trim().min(1).max(400),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminSocialLinkUpsertInput = z.infer<typeof adminSocialLinkUpsertSchema>;

export const adminSocialLinkRecordSchema = adminSocialLinkUpsertSchema.extend({
  id: z.string(),
});
export type AdminSocialLinkRecord = z.infer<typeof adminSocialLinkRecordSchema>;

export const adminFooterLinkUpsertSchema = z.object({
  columnTitle: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  href: z.string().trim().min(1).max(400),
  isExternal: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminFooterLinkUpsertInput = z.infer<typeof adminFooterLinkUpsertSchema>;

export const adminFooterLinkRecordSchema = adminFooterLinkUpsertSchema.extend({
  id: z.string(),
});
export type AdminFooterLinkRecord = z.infer<typeof adminFooterLinkRecordSchema>;

export const adminHomepageBundleSchema = z.object({
  heroSlides: z.array(adminHeroSlideRecordSchema),
  sections: z.array(adminHomeSectionRecordSchema),
  announcements: z.array(adminAnnouncementRecordSchema),
  scentPlaces: z.array(adminScentPlaceRecordSchema),
  marqueeItems: z.array(adminMarqueeItemRecordSchema),
  trustFacts: z.array(adminTrustFactRecordSchema),
  socialLinks: z.array(adminSocialLinkRecordSchema),
  footerLinks: z.array(adminFooterLinkRecordSchema),
});
export type AdminHomepageBundle = z.infer<typeof adminHomepageBundleSchema>;

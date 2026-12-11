import { z } from "zod";
import {
  nullableText,
  OFFER_TYPES,
  OPTION_GROUP_PLACEMENTS,
  paginatedSchema,
} from "./common.ts";

export const offerProductBindingSchema = z.object({
  id: z.string(),
  productId: z.string(),
  variantId: z.string().nullable(),
  badgeOverride: z.string().nullable(),
  sortOrder: z.number().int(),
  productName: z.string().optional(),
});

export const offerProductInputSchema = z.object({
  productId: z.string().min(1),
  variantId: nullableText.optional(),
  badgeOverride: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});
export type OfferProductInput = z.infer<typeof offerProductInputSchema>;

export const offerOptionGroupBindingSchema = z.object({
  id: z.string(),
  optionGroupId: z.string(),
  placement: z.enum(OPTION_GROUP_PLACEMENTS),
  headingOverride: z.string().nullable(),
  includeAllOption: z.boolean(),
  allOptionLabel: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const offerOptionGroupInputSchema = z.object({
  optionGroupId: z.string().min(1),
  placement: z.enum(OPTION_GROUP_PLACEMENTS),
  headingOverride: nullableText.optional(),
  includeAllOption: z.boolean().default(false),
  allOptionLabel: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});
export type OfferOptionGroupInput = z.infer<typeof offerOptionGroupInputSchema>;

export const offerFreeGiftSchema = z.object({
  id: z.string(),
  productId: z.string().nullable(),
  title: z.string(),
  subtitle: z.string().nullable(),
  badgeText: z.string(),
  quantity: z.number().int(),
  imageUrl: z.string(),
  imageAlt: z.string().nullable(),
  sortOrder: z.number().int(),
});

export const offerFreeGiftInputSchema = z.object({
  productId: nullableText.optional(),
  title: z.string().trim().min(1),
  subtitle: nullableText.optional(),
  badgeText: z.string().trim().default("Free"),
  quantity: z.coerce.number().int().min(1).default(1),
  imageUrl: z.string().trim().min(1),
  imageAlt: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
});
export type OfferFreeGiftInput = z.infer<typeof offerFreeGiftInputSchema>;

export const offerValueRowSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
  isEmphasis: z.boolean(),
  sortOrder: z.number().int(),
});

export const offerValueRowInputSchema = z.object({
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
  isEmphasis: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});
export type OfferValueRowInput = z.infer<typeof offerValueRowInputSchema>;

export const adminOfferSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  offerType: z.enum(OFFER_TYPES),
  eyebrow: z.string().nullable(),
  tagText: z.string().nullable(),
  heroImageUrl: z.string().nullable(),
  requiredSlots: z.number().int(),
  offerPrice: z.number().int(),
  compareAtPrice: z.number().int().nullable(),
  prepaidPrice: z.number().int().nullable(),
  isActive: z.boolean(),
  startsAt: z.string().nullable(),
  endsAt: z.string().nullable(),
  sortOrder: z.number().int(),
  productCount: z.number().int().optional(),
  freeGiftCount: z.number().int().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminOfferSummary = z.infer<typeof adminOfferSummarySchema>;

export const adminOfferDetailSchema = adminOfferSummarySchema.extend({
  headlineEmpty: z.string().nullable(),
  headlineInProgress: z.string().nullable(),
  headlineComplete: z.string().nullable(),
  emblemTag: z.string().nullable(),
  subtitle: z.string().nullable(),
  description: z.string().nullable(),
  hangingTagTitle: z.string().nullable(),
  hangingTagSubtitle: z.string().nullable(),
  desktopGiftHighlight: z.string().nullable(),
  heroImageAlt: z.string().nullable(),
  backLinkLabel: z.string().nullable(),
  backLinkHref: z.string().nullable(),
  allowDuplicatePicks: z.boolean(),
  unitPriceText: z.string().nullable(),
  unitSummaryText: z.string().nullable(),
  valueSummaryHeading: z.string().nullable(),
  valueSummaryFootnote: z.string().nullable(),
  ctaLabel: z.string().nullable(),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  products: z.array(offerProductBindingSchema),
  freeGifts: z.array(offerFreeGiftSchema),
  valueRows: z.array(offerValueRowSchema),
  optionGroups: z.array(offerOptionGroupBindingSchema),
});
export type AdminOfferDetail = z.infer<typeof adminOfferDetailSchema>;

export const offerListResponseSchema = paginatedSchema(adminOfferSummarySchema);

export const upsertOfferSchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  offerType: z.enum(OFFER_TYPES),
  eyebrow: nullableText.optional(),
  tagText: nullableText.optional(),
  headlineEmpty: nullableText.optional(),
  headlineInProgress: nullableText.optional(),
  headlineComplete: nullableText.optional(),
  emblemTag: nullableText.optional(),
  subtitle: nullableText.optional(),
  description: nullableText.optional(),
  hangingTagTitle: nullableText.optional(),
  hangingTagSubtitle: nullableText.optional(),
  desktopGiftHighlight: nullableText.optional(),
  heroImageUrl: nullableText.optional(),
  heroImageAlt: nullableText.optional(),
  backLinkLabel: nullableText.optional(),
  backLinkHref: nullableText.optional(),
  requiredSlots: z.coerce.number().int().min(1).default(3),
  allowDuplicatePicks: z.boolean().default(true),
  offerPrice: z.coerce.number().int().min(0),
  compareAtPrice: z.coerce.number().int().min(0).nullable().optional(),
  prepaidPrice: z.coerce.number().int().min(0).nullable().optional(),
  unitPriceText: nullableText.optional(),
  unitSummaryText: nullableText.optional(),
  valueSummaryHeading: nullableText.optional(),
  valueSummaryFootnote: nullableText.optional(),
  ctaLabel: nullableText.optional(),
  seoTitle: nullableText.optional(),
  seoDescription: nullableText.optional(),
  isActive: z.boolean().default(true),
  startsAt: nullableText.optional(),
  endsAt: nullableText.optional(),
  sortOrder: z.coerce.number().int().default(0),
  products: z.array(offerProductInputSchema).optional(),
  freeGifts: z.array(offerFreeGiftInputSchema).optional(),
  valueRows: z.array(offerValueRowInputSchema).optional(),
  optionGroups: z.array(offerOptionGroupInputSchema).optional(),
});
export type UpsertOfferInput = z.infer<typeof upsertOfferSchema>;

export const quickOfferPatchSchema = z.object({
  isActive: z.boolean(),
});

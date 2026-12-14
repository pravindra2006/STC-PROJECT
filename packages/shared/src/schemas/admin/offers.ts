import { z } from "zod";
import { ADMIN_OFFER_CONDITION_TYPES, ADMIN_OFFER_DISCOUNT_TYPES } from "./common.ts";

export const adminOfferBaseSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(240).optional().nullable(),
  badgeText: z.string().trim().max(60).optional().nullable(),
  conditionType: z.enum(ADMIN_OFFER_CONDITION_TYPES),
  minProductCount: z.number().int().min(1).max(999).optional().nullable(),
  minCartAmount: z.number().int().min(1).max(1_000_000).optional().nullable(),
  discountType: z.enum(ADMIN_OFFER_DISCOUNT_TYPES),
  discountValue: z.number().int().min(1).max(100_000),
  maxDiscountAmount: z.number().int().min(1).max(100_000).optional().nullable(),
  priority: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
});

export const adminOfferUpsertSchema = adminOfferBaseSchema.superRefine((val, ctx) => {
  if (val.conditionType === "PRODUCT_COUNT" && (!val.minProductCount || val.minProductCount < 1)) {
    ctx.addIssue({
      code: "custom",
      path: ["minProductCount"],
      message: "Enter minimum number of items (at least 1).",
    });
  }
  if (val.conditionType === "CART_TOTAL" && (!val.minCartAmount || val.minCartAmount < 1)) {
    ctx.addIssue({
      code: "custom",
      path: ["minCartAmount"],
      message: "Enter minimum cart amount (at least ₹1).",
    });
  }
  if (val.discountType === "PERCENTAGE" && val.discountValue > 90) {
    ctx.addIssue({
      code: "custom",
      path: ["discountValue"],
      message: "Percentage discount cannot exceed 90%.",
    });
  }
  if (val.startsAt && val.endsAt && Date.parse(val.startsAt) >= Date.parse(val.endsAt)) {
    ctx.addIssue({
      code: "custom",
      path: ["endsAt"],
      message: "End date must be after start date.",
    });
  }
});

export type AdminOfferUpsertInput = z.infer<typeof adminOfferUpsertSchema>;

export const adminOfferRecordSchema = adminOfferBaseSchema.extend({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type AdminOfferRecord = z.infer<typeof adminOfferRecordSchema>;

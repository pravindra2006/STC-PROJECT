import { z } from "zod";
import { ROLES } from "../../constants/roles.ts";
import { ADMIN_FAQ_SCOPES } from "./common.ts";

export const adminReviewUpdateSchema = z.object({
  productId: z.string().min(1).optional().nullable(),
  authorName: z.string().trim().min(2).max(80).optional(),
  authorCity: z.string().trim().max(60).optional().nullable(),
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().trim().max(120).optional().nullable(),
  body: z.string().trim().min(5).max(1200).optional(),
  variantLabel: z.string().trim().max(80).optional().nullable(),
  mediaUrls: z.array(z.string().min(1)).max(4).optional(),
  isVerifiedPurchase: z.boolean().optional(),
  isApproved: z.boolean().optional(),
  showOnHome: z.boolean().optional(),
  showInGallery: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});
export type AdminReviewUpdateInput = z.infer<typeof adminReviewUpdateSchema>;

export const adminReviewRecordSchema = z.object({
  id: z.string(),
  productId: z.string().nullable(),
  productName: z.string().nullable(),
  authorName: z.string(),
  authorCity: z.string().nullable(),
  rating: z.number().int(),
  title: z.string().nullable(),
  body: z.string(),
  variantLabel: z.string().nullable(),
  mediaUrls: z.array(z.string()),
  isVerifiedPurchase: z.boolean(),
  isApproved: z.boolean(),
  showOnHome: z.boolean(),
  showInGallery: z.boolean(),
  sortOrder: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminReviewRecord = z.infer<typeof adminReviewRecordSchema>;

export const adminFaqUpsertSchema = z.object({
  scope: z.enum(ADMIN_FAQ_SCOPES).default("GLOBAL"),
  productId: z.string().min(1).optional().nullable(),
  question: z.string().trim().min(3).max(240),
  answer: z.string().trim().min(3).max(1500),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export type AdminFaqUpsertInput = z.infer<typeof adminFaqUpsertSchema>;

export const adminFaqRecordSchema = adminFaqUpsertSchema.extend({
  id: z.string(),
  productName: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminFaqRecord = z.infer<typeof adminFaqRecordSchema>;

export const adminUserRoleUpdateSchema = z.object({
  role: z.enum(ROLES),
});
export type AdminUserRoleUpdateInput = z.infer<typeof adminUserRoleUpdateSchema>;

export const adminUserRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  role: z.enum(ROLES),
  createdAt: z.string(),
});
export type AdminUserRecord = z.infer<typeof adminUserRecordSchema>;

import { z } from "zod";
import { ROLES } from "../../constants/roles.ts";
import {
  FAQ_SCOPES,
  nullableText,
  paginatedSchema,
  REVIEW_PLACEMENTS,
} from "./common.ts";

// ── Reviews & UGC ────────────────────────────────────────────────────────────

export const adminReviewSchema = z.object({
  id: z.string(),
  productId: z.string().nullable(),
  categoryId: z.string().nullable(),
  offerId: z.string().nullable(),
  productName: z.string().optional(),
  categoryName: z.string().optional(),
  offerName: z.string().optional(),
  authorName: z.string(),
  authorInitial: z.string().nullable(),
  authorRole: z.string(),
  rating: z.number().int(),
  quote: z.string(),
  photoUrl: z.string().nullable(),
  photoAlt: z.string().nullable(),
  productLabel: z.string().nullable(),
  reviewDateLabel: z.string().nullable(),
  placements: z.array(z.enum(REVIEW_PLACEMENTS)),
  isVerified: z.boolean(),
  isFeatured: z.boolean(),
  isApproved: z.boolean(),
  sortOrder: z.number().int(),
  publishedAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminReview = z.infer<typeof adminReviewSchema>;

export const reviewListResponseSchema = paginatedSchema(adminReviewSchema);

export const reviewListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  placement: z.enum(REVIEW_PLACEMENTS).optional(),
  approved: z.enum(["true", "false"]).optional(),
  featured: z.enum(["true", "false"]).optional(),
  productId: z.string().trim().optional(),
  categoryId: z.string().trim().optional(),
});
export type ReviewListQuery = z.infer<typeof reviewListQuerySchema>;

export const upsertReviewSchema = z.object({
  productId: nullableText.optional(),
  categoryId: nullableText.optional(),
  offerId: nullableText.optional(),
  authorName: z.string().trim().min(1),
  authorInitial: nullableText.optional(),
  authorRole: z.string().trim().min(1).default("Verified buyer"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(1),
  photoUrl: nullableText.optional(),
  photoAlt: nullableText.optional(),
  productLabel: nullableText.optional(),
  reviewDateLabel: nullableText.optional(),
  placements: z.array(z.enum(REVIEW_PLACEMENTS)).min(1).default(["PRODUCT_REVIEWS"]),
  isVerified: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isApproved: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export type UpsertReviewInput = z.infer<typeof upsertReviewSchema>;

export const quickReviewPatchSchema = z.object({
  isApproved: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isVerified: z.boolean().optional(),
});

// ── FAQs ─────────────────────────────────────────────────────────────────────

export const adminFaqSchema = z.object({
  id: z.string(),
  scope: z.enum(FAQ_SCOPES),
  productId: z.string().nullable(),
  categoryId: z.string().nullable(),
  offerId: z.string().nullable(),
  productName: z.string().optional(),
  categoryName: z.string().optional(),
  offerName: z.string().optional(),
  question: z.string(),
  hindiQuestion: z.string().nullable(),
  answer: z.string(),
  defaultOpen: z.boolean(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminFaq = z.infer<typeof adminFaqSchema>;

export const faqListResponseSchema = paginatedSchema(adminFaqSchema);

export const faqListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  scope: z.enum(FAQ_SCOPES).optional(),
  isActive: z.enum(["true", "false"]).optional(),
});
export type FaqListQuery = z.infer<typeof faqListQuerySchema>;

export const upsertFaqSchema = z.object({
  scope: z.enum(FAQ_SCOPES).default("CATEGORY"),
  productId: nullableText.optional(),
  categoryId: nullableText.optional(),
  offerId: nullableText.optional(),
  question: z.string().trim().min(1),
  hindiQuestion: nullableText.optional(),
  answer: z.string().trim().min(1),
  defaultOpen: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export type UpsertFaqInput = z.infer<typeof upsertFaqSchema>;

// ── Users ────────────────────────────────────────────────────────────────────

export const adminUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  image: z.string().nullable(),
  role: z.enum(ROLES),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminUser = z.infer<typeof adminUserSchema>;

export const userListResponseSchema = paginatedSchema(adminUserSchema);

export const userListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  role: z.enum(ROLES).optional(),
});
export type UserListQuery = z.infer<typeof userListQuerySchema>;

export const updateUserRoleSchema = z.object({
  role: z.enum(ROLES),
});
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;

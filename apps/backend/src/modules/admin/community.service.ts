import type { Database } from "@repo/db";
import type {
  AdminFaqRecord,
  AdminFaqUpsertInput,
  AdminReviewRecord,
  AdminReviewUpdateInput,
  AdminUserRecord,
  Role,
} from "@repo/shared";
import { BadRequestError, NotFoundError } from "../../errors/app-error.ts";
import { rethrowPrismaError, toIso } from "./admin-utils.ts";

async function syncProductRating(db: Database, productId: string | null | undefined): Promise<void> {
  if (!productId) return;
  const approved = await db.review.findMany({
    where: { productId, isApproved: true },
    select: { rating: true },
    orderBy: [{ id: "asc" }],
  });
  const count = approved.length;
  const avg =
    count > 0
      ? Math.round((approved.reduce((acc, r) => acc + r.rating, 0) / count) * 10) / 10
      : 5.0;
  await db.product.update({
    where: { id: productId },
    data: { ratingAvg: avg, ratingCount: count },
  });
}

function mapReview(row: {
  id: string;
  productId: string | null;
  authorName: string;
  authorCity: string | null;
  rating: number;
  title: string | null;
  body: string;
  variantLabel: string | null;
  mediaUrls: string[];
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  showOnHome: boolean;
  showInGallery: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  product?: { name: string } | null;
}): AdminReviewRecord {
  return {
    id: row.id,
    productId: row.productId,
    productName: row.product?.name ?? null,
    authorName: row.authorName,
    authorCity: row.authorCity,
    rating: row.rating,
    title: row.title,
    body: row.body,
    variantLabel: row.variantLabel,
    mediaUrls: row.mediaUrls,
    isVerifiedPurchase: row.isVerifiedPurchase,
    isApproved: row.isApproved,
    showOnHome: row.showOnHome,
    showInGallery: row.showInGallery,
    sortOrder: row.sortOrder,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

export async function listReviews(db: Database): Promise<AdminReviewRecord[]> {
  const rows = await db.review.findMany({
    include: { product: { select: { name: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "asc" }],
  });
  return rows.map(mapReview);
}

export async function updateReview(
  db: Database,
  id: string,
  input: AdminReviewUpdateInput,
): Promise<AdminReviewRecord> {
  const existing = await db.review.findUnique({ where: { id }, select: { id: true, productId: true } });
  if (!existing) throw new NotFoundError("Review not found");

  try {
    await db.review.update({
      where: { id },
      data: {
        ...(input.productId !== undefined ? { productId: input.productId } : {}),
        ...(input.authorName !== undefined ? { authorName: input.authorName } : {}),
        ...(input.authorCity !== undefined ? { authorCity: input.authorCity } : {}),
        ...(input.rating !== undefined ? { rating: input.rating } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.body !== undefined ? { body: input.body } : {}),
        ...(input.variantLabel !== undefined ? { variantLabel: input.variantLabel } : {}),
        ...(input.mediaUrls !== undefined ? { mediaUrls: input.mediaUrls } : {}),
        ...(input.isVerifiedPurchase !== undefined
          ? { isVerifiedPurchase: input.isVerifiedPurchase }
          : {}),
        ...(input.isApproved !== undefined ? { isApproved: input.isApproved } : {}),
        ...(input.showOnHome !== undefined ? { showOnHome: input.showOnHome } : {}),
        ...(input.showInGallery !== undefined ? { showInGallery: input.showInGallery } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      },
    });
    await syncProductRating(db, existing.productId);
    if (input.productId && input.productId !== existing.productId) {
      await syncProductRating(db, input.productId);
    }
    const full = await db.review.findUnique({
      where: { id },
      include: { product: { select: { name: true } } },
    });
    if (!full) throw new NotFoundError("Review not found");
    return mapReview(full);
  } catch (err) {
    rethrowPrismaError(err, "review");
  }
}

export async function deleteReview(db: Database, id: string): Promise<{ deleted: true; id: string }> {
  const existing = await db.review.findUnique({ where: { id }, select: { id: true, productId: true } });
  if (!existing) throw new NotFoundError("Review not found");

  try {
    await db.review.delete({ where: { id } });
    await syncProductRating(db, existing.productId);
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "review");
  }
}

function mapFaq(row: {
  id: string;
  scope: "GLOBAL" | "PRODUCTS" | "PRODUCT";
  productId: string | null;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  product?: { name: string } | null;
}): AdminFaqRecord {
  return {
    id: row.id,
    scope: row.scope,
    productId: row.productId,
    productName: row.product?.name ?? null,
    question: row.question,
    answer: row.answer,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

export async function listFaqs(db: Database): Promise<AdminFaqRecord[]> {
  const rows = await db.faq.findMany({
    include: { product: { select: { name: true } } },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  return rows.map(mapFaq);
}

export async function createFaq(db: Database, input: AdminFaqUpsertInput): Promise<AdminFaqRecord> {
  if (input.scope === "PRODUCT" && !input.productId) {
    throw new BadRequestError("Please select which product this question belongs to.");
  }
  try {
    const created = await db.faq.create({
      data: {
        scope: input.scope,
        productId: input.scope === "PRODUCT" ? (input.productId ?? null) : null,
        question: input.question,
        answer: input.answer,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    const full = await db.faq.findUnique({
      where: { id: created.id },
      include: { product: { select: { name: true } } },
    });
    if (!full) throw new NotFoundError("FAQ not found");
    return mapFaq(full);
  } catch (err) {
    rethrowPrismaError(err, "FAQ");
  }
}

export async function updateFaq(
  db: Database,
  id: string,
  input: AdminFaqUpsertInput,
): Promise<AdminFaqRecord> {
  if (input.scope === "PRODUCT" && !input.productId) {
    throw new BadRequestError("Please select which product this question belongs to.");
  }
  try {
    await db.faq.update({
      where: { id },
      data: {
        scope: input.scope,
        productId: input.scope === "PRODUCT" ? (input.productId ?? null) : null,
        question: input.question,
        answer: input.answer,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    const full = await db.faq.findUnique({
      where: { id },
      include: { product: { select: { name: true } } },
    });
    if (!full) throw new NotFoundError("FAQ not found");
    return mapFaq(full);
  } catch (err) {
    rethrowPrismaError(err, "FAQ");
  }
}

export async function deleteFaq(db: Database, id: string): Promise<{ deleted: true; id: string }> {
  try {
    await db.faq.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "FAQ");
  }
}

export async function listUsers(db: Database): Promise<AdminUserRecord[]> {
  const rows = await db.user.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });
  return rows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    emailVerified: u.emailVerified,
    role: u.role,
    createdAt: toIso(u.createdAt),
  }));
}

export async function updateUserRole(
  db: Database,
  actorUserId: string,
  targetUserId: string,
  role: Role,
): Promise<AdminUserRecord> {
  if (actorUserId === targetUserId && role !== "ADMIN") {
    throw new BadRequestError("You cannot remove your own store administrator access.");
  }
  try {
    const updated = await db.user.update({
      where: { id: targetUserId },
      data: { role },
    });
    return {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      emailVerified: updated.emailVerified,
      role: updated.role,
      createdAt: toIso(updated.createdAt),
    };
  } catch (err) {
    rethrowPrismaError(err, "user");
  }
}

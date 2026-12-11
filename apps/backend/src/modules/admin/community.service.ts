import type { Database } from "@repo/db";
import type {
  AdminFaq,
  AdminReview,
  AdminUser,
  FaqListQuery,
  PageMeta,
  ReviewListQuery,
  UpsertFaqInput,
  UpsertReviewInput,
  UserListQuery,
} from "@repo/shared";
import { BadRequestError, NotFoundError } from "../../errors/app-error.ts";
import {
  buildPageMeta,
  parsePagination,
  rethrowPrismaError,
  toIso,
} from "./admin-utils.ts";

// ── Reviews ──────────────────────────────────────────────────────────────────

export async function listReviews(
  db: Database,
  query: ReviewListQuery,
): Promise<{ items: AdminReview[]; meta: PageMeta | null }> {
  const { isPaginated, page, limit, skip } = parsePagination(query);
  const search = query.search?.trim();

  const where = {
    ...(search
      ? {
          OR: [
            { authorName: { contains: search, mode: "insensitive" as const } },
            { quote: { contains: search, mode: "insensitive" as const } },
            { productLabel: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(query.placement ? { placements: { has: query.placement } } : {}),
    ...(query.approved !== undefined ? { isApproved: query.approved === "true" } : {}),
    ...(query.featured !== undefined ? { isFeatured: query.featured === "true" } : {}),
    ...(query.productId ? { productId: query.productId } : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
  };

  const [rows, total] = await Promise.all([
    db.review.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      ...(isPaginated ? { skip, take: limit } : {}),
      include: {
        product: { select: { name: true } },
        category: { select: { name: true } },
        offer: { select: { name: true } },
      },
    }),
    isPaginated ? db.review.count({ where }) : Promise.resolve(0),
  ]);

  return {
    items: rows.map((r) => ({
      id: r.id,
      productId: r.productId,
      categoryId: r.categoryId,
      offerId: r.offerId,
      productName: r.product?.name,
      categoryName: r.category?.name,
      offerName: r.offer?.name,
      authorName: r.authorName,
      authorInitial: r.authorInitial,
      authorRole: r.authorRole,
      rating: r.rating,
      quote: r.quote,
      photoUrl: r.photoUrl,
      photoAlt: r.photoAlt,
      productLabel: r.productLabel,
      reviewDateLabel: r.reviewDateLabel,
      placements: r.placements,
      isVerified: r.isVerified,
      isFeatured: r.isFeatured,
      isApproved: r.isApproved,
      sortOrder: r.sortOrder,
      publishedAt: toIso(r.publishedAt),
      createdAt: toIso(r.createdAt),
      updatedAt: toIso(r.updatedAt),
    })),
    meta: isPaginated ? buildPageMeta(page, limit, total) : null,
  };
}

export async function getReviewById(db: Database, id: string): Promise<AdminReview> {
  const r = await db.review.findUnique({
    where: { id },
    include: {
      product: { select: { name: true } },
      category: { select: { name: true } },
      offer: { select: { name: true } },
    },
  });
  if (!r) throw new NotFoundError("Review not found");

  return {
    id: r.id,
    productId: r.productId,
    categoryId: r.categoryId,
    offerId: r.offerId,
    productName: r.product?.name,
    categoryName: r.category?.name,
    offerName: r.offer?.name,
    authorName: r.authorName,
    authorInitial: r.authorInitial,
    authorRole: r.authorRole,
    rating: r.rating,
    quote: r.quote,
    photoUrl: r.photoUrl,
    photoAlt: r.photoAlt,
    productLabel: r.productLabel,
    reviewDateLabel: r.reviewDateLabel,
    placements: r.placements,
    isVerified: r.isVerified,
    isFeatured: r.isFeatured,
    isApproved: r.isApproved,
    sortOrder: r.sortOrder,
    publishedAt: toIso(r.publishedAt),
    createdAt: toIso(r.createdAt),
    updatedAt: toIso(r.updatedAt),
  };
}

export async function createReview(
  db: Database,
  input: UpsertReviewInput,
): Promise<AdminReview> {
  try {
    const initial =
      input.authorInitial ?? (input.authorName.trim()[0]?.toUpperCase() || null);
    const created = await db.review.create({
      data: {
        productId: input.productId ?? null,
        categoryId: input.categoryId ?? null,
        offerId: input.offerId ?? null,
        authorName: input.authorName,
        authorInitial: initial,
        authorRole: input.authorRole,
        rating: input.rating,
        quote: input.quote,
        photoUrl: input.photoUrl ?? null,
        photoAlt: input.photoAlt ?? null,
        productLabel: input.productLabel ?? null,
        reviewDateLabel: input.reviewDateLabel ?? null,
        placements: input.placements,
        isVerified: input.isVerified,
        isFeatured: input.isFeatured,
        isApproved: input.isApproved,
        sortOrder: input.sortOrder,
      },
    });
    return getReviewById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "review");
  }
}

export async function updateReview(
  db: Database,
  id: string,
  input: UpsertReviewInput,
): Promise<AdminReview> {
  try {
    const initial =
      input.authorInitial ?? (input.authorName.trim()[0]?.toUpperCase() || null);
    await db.review.update({
      where: { id },
      data: {
        productId: input.productId ?? null,
        categoryId: input.categoryId ?? null,
        offerId: input.offerId ?? null,
        authorName: input.authorName,
        authorInitial: initial,
        authorRole: input.authorRole,
        rating: input.rating,
        quote: input.quote,
        photoUrl: input.photoUrl ?? null,
        photoAlt: input.photoAlt ?? null,
        productLabel: input.productLabel ?? null,
        reviewDateLabel: input.reviewDateLabel ?? null,
        placements: input.placements,
        isVerified: input.isVerified,
        isFeatured: input.isFeatured,
        isApproved: input.isApproved,
        sortOrder: input.sortOrder,
      },
    });
    return getReviewById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "review");
  }
}

export async function patchReviewQuick(
  db: Database,
  id: string,
  patch: { isApproved?: boolean; isFeatured?: boolean; isVerified?: boolean },
): Promise<AdminReview> {
  try {
    await db.review.update({ where: { id }, data: patch });
    return getReviewById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "review");
  }
}

export async function deleteReview(db: Database, id: string) {
  try {
    await db.review.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "review");
  }
}

// ── FAQs ─────────────────────────────────────────────────────────────────────

export async function listFaqs(
  db: Database,
  query: FaqListQuery,
): Promise<{ items: AdminFaq[]; meta: PageMeta | null }> {
  const { isPaginated, page, limit, skip } = parsePagination(query);
  const search = query.search?.trim();

  const where = {
    ...(search
      ? {
          OR: [
            { question: { contains: search, mode: "insensitive" as const } },
            { hindiQuestion: { contains: search, mode: "insensitive" as const } },
            { answer: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(query.scope ? { scope: query.scope } : {}),
    ...(query.isActive !== undefined ? { isActive: query.isActive === "true" } : {}),
  };

  const [rows, total] = await Promise.all([
    db.faq.findMany({
      where,
      orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      ...(isPaginated ? { skip, take: limit } : {}),
      include: {
        product: { select: { name: true } },
        category: { select: { name: true } },
        offer: { select: { name: true } },
      },
    }),
    isPaginated ? db.faq.count({ where }) : Promise.resolve(0),
  ]);

  return {
    items: rows.map((f) => ({
      id: f.id,
      scope: f.scope,
      productId: f.productId,
      categoryId: f.categoryId,
      offerId: f.offerId,
      productName: f.product?.name,
      categoryName: f.category?.name,
      offerName: f.offer?.name,
      question: f.question,
      hindiQuestion: f.hindiQuestion,
      answer: f.answer,
      defaultOpen: f.defaultOpen,
      sortOrder: f.sortOrder,
      isActive: f.isActive,
      createdAt: toIso(f.createdAt),
      updatedAt: toIso(f.updatedAt),
    })),
    meta: isPaginated ? buildPageMeta(page, limit, total) : null,
  };
}

export async function getFaqById(db: Database, id: string): Promise<AdminFaq> {
  const f = await db.faq.findUnique({
    where: { id },
    include: {
      product: { select: { name: true } },
      category: { select: { name: true } },
      offer: { select: { name: true } },
    },
  });
  if (!f) throw new NotFoundError("FAQ not found");

  return {
    id: f.id,
    scope: f.scope,
    productId: f.productId,
    categoryId: f.categoryId,
    offerId: f.offerId,
    productName: f.product?.name,
    categoryName: f.category?.name,
    offerName: f.offer?.name,
    question: f.question,
    hindiQuestion: f.hindiQuestion,
    answer: f.answer,
    defaultOpen: f.defaultOpen,
    sortOrder: f.sortOrder,
    isActive: f.isActive,
    createdAt: toIso(f.createdAt),
    updatedAt: toIso(f.updatedAt),
  };
}

export async function createFaq(db: Database, input: UpsertFaqInput): Promise<AdminFaq> {
  try {
    const created = await db.faq.create({
      data: {
        scope: input.scope,
        productId: input.productId ?? null,
        categoryId: input.categoryId ?? null,
        offerId: input.offerId ?? null,
        question: input.question,
        hindiQuestion: input.hindiQuestion ?? null,
        answer: input.answer,
        defaultOpen: input.defaultOpen,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return getFaqById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "FAQ");
  }
}

export async function updateFaq(
  db: Database,
  id: string,
  input: UpsertFaqInput,
): Promise<AdminFaq> {
  try {
    await db.faq.update({
      where: { id },
      data: {
        scope: input.scope,
        productId: input.productId ?? null,
        categoryId: input.categoryId ?? null,
        offerId: input.offerId ?? null,
        question: input.question,
        hindiQuestion: input.hindiQuestion ?? null,
        answer: input.answer,
        defaultOpen: input.defaultOpen,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return getFaqById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "FAQ");
  }
}

export async function deleteFaq(db: Database, id: string) {
  try {
    await db.faq.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "FAQ");
  }
}

// ── Users ────────────────────────────────────────────────────────────────────

export async function listUsers(
  db: Database,
  query: UserListQuery,
): Promise<{ items: AdminUser[]; meta: PageMeta | null }> {
  const { isPaginated, page, limit, skip } = parsePagination(query);
  const search = query.search?.trim();

  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(query.role ? { role: query.role } : {}),
  };

  const [rows, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: [{ role: "desc" }, { createdAt: "desc" }],
      ...(isPaginated ? { skip, take: limit } : {}),
    }),
    isPaginated ? db.user.count({ where }) : Promise.resolve(0),
  ]);

  return {
    items: rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      emailVerified: u.emailVerified,
      image: u.image,
      role: u.role,
      createdAt: toIso(u.createdAt),
      updatedAt: toIso(u.updatedAt),
    })),
    meta: isPaginated ? buildPageMeta(page, limit, total) : null,
  };
}

export async function updateUserRole(
  db: Database,
  targetUserId: string,
  nextRole: "USER" | "ADMIN",
  actorUserId: string,
): Promise<AdminUser> {
  const target = await db.user.findUnique({ where: { id: targetUserId } });
  if (!target) throw new NotFoundError("User not found");

  if (targetUserId === actorUserId && nextRole !== "ADMIN") {
    throw new BadRequestError("You cannot remove your own ADMIN role.");
  }

  if (target.role === "ADMIN" && nextRole !== "ADMIN") {
    const adminCount = await db.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) {
      throw new BadRequestError("At least one ADMIN account must remain in the system.");
    }
  }

  const updated = await db.user.update({
    where: { id: targetUserId },
    data: { role: nextRole },
  });

  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    emailVerified: updated.emailVerified,
    image: updated.image,
    role: updated.role,
    createdAt: toIso(updated.createdAt),
    updatedAt: toIso(updated.updatedAt),
  };
}

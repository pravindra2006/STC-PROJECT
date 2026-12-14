import type { Database } from "@repo/db";
import type { AdminOfferRecord, AdminOfferUpsertInput } from "@repo/shared";
import { NotFoundError } from "../../errors/app-error.ts";
import { parseOptionalDate, rethrowPrismaError, toIso, toNullableIso } from "./admin-utils.ts";

function mapOfferRow(row: {
  id: string;
  title: string;
  subtitle: string | null;
  badgeText: string | null;
  conditionType: "PRODUCT_COUNT" | "CART_TOTAL";
  minProductCount: number | null;
  minCartAmount: number | null;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  maxDiscountAmount: number | null;
  priority: number;
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): AdminOfferRecord {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    badgeText: row.badgeText,
    conditionType: row.conditionType,
    minProductCount: row.minProductCount,
    minCartAmount: row.minCartAmount,
    discountType: row.discountType,
    discountValue: row.discountValue,
    maxDiscountAmount: row.maxDiscountAmount,
    priority: row.priority,
    isActive: row.isActive,
    startsAt: toNullableIso(row.startsAt),
    endsAt: toNullableIso(row.endsAt),
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

export async function listOffers(db: Database): Promise<AdminOfferRecord[]> {
  const rows = await db.offer.findMany({
    orderBy: [{ priority: "asc" }, { createdAt: "desc" }, { id: "asc" }],
  });
  return rows.map(mapOfferRow);
}

export async function createOffer(
  db: Database,
  input: AdminOfferUpsertInput,
): Promise<AdminOfferRecord> {
  try {
    const created = await db.offer.create({
      data: {
        title: input.title,
        subtitle: input.subtitle ?? null,
        badgeText: input.badgeText ?? null,
        conditionType: input.conditionType,
        minProductCount: input.conditionType === "PRODUCT_COUNT" ? (input.minProductCount ?? 1) : null,
        minCartAmount: input.conditionType === "CART_TOTAL" ? (input.minCartAmount ?? 1) : null,
        discountType: input.discountType,
        discountValue: input.discountValue,
        maxDiscountAmount: input.discountType === "PERCENTAGE" ? (input.maxDiscountAmount ?? null) : null,
        priority: input.priority,
        isActive: input.isActive,
        startsAt: parseOptionalDate(input.startsAt),
        endsAt: parseOptionalDate(input.endsAt),
      },
    });
    return mapOfferRow(created);
  } catch (err) {
    rethrowPrismaError(err, "offer");
  }
}

export async function updateOffer(
  db: Database,
  id: string,
  input: AdminOfferUpsertInput,
): Promise<AdminOfferRecord> {
  const existing = await db.offer.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new NotFoundError("Offer not found");

  try {
    const updated = await db.offer.update({
      where: { id },
      data: {
        title: input.title,
        subtitle: input.subtitle ?? null,
        badgeText: input.badgeText ?? null,
        conditionType: input.conditionType,
        minProductCount: input.conditionType === "PRODUCT_COUNT" ? (input.minProductCount ?? 1) : null,
        minCartAmount: input.conditionType === "CART_TOTAL" ? (input.minCartAmount ?? 1) : null,
        discountType: input.discountType,
        discountValue: input.discountValue,
        maxDiscountAmount: input.discountType === "PERCENTAGE" ? (input.maxDiscountAmount ?? null) : null,
        priority: input.priority,
        isActive: input.isActive,
        startsAt: parseOptionalDate(input.startsAt),
        endsAt: parseOptionalDate(input.endsAt),
      },
    });
    return mapOfferRow(updated);
  } catch (err) {
    rethrowPrismaError(err, "offer");
  }
}

export async function toggleOfferActive(
  db: Database,
  id: string,
  isActive: boolean,
): Promise<AdminOfferRecord> {
  try {
    const updated = await db.offer.update({
      where: { id },
      data: { isActive },
    });
    return mapOfferRow(updated);
  } catch (err) {
    rethrowPrismaError(err, "offer");
  }
}

export async function deleteOffer(db: Database, id: string): Promise<{ deleted: true; id: string }> {
  try {
    await db.offer.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "offer");
  }
}

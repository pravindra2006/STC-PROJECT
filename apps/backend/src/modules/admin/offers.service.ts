import type { Database } from "@repo/db";
import type {
  AdminOfferDetail,
  AdminOfferSummary,
  PageMeta,
  UpsertOfferInput,
} from "@repo/shared";
import { NotFoundError } from "../../errors/app-error.ts";
import {
  buildPageMeta,
  parseOptionalDate,
  parsePagination,
  rethrowPrismaError,
  toIso,
  toNullableIso,
} from "./admin-utils.ts";

export async function listOffers(
  db: Database,
  query: {
    page?: number;
    limit?: number;
    search?: string;
    offerType?: string;
    isActive?: "true" | "false";
    sortBy?: string;
  },
): Promise<{ items: AdminOfferSummary[]; meta: PageMeta | null }> {
  const { isPaginated, page, limit, skip } = parsePagination(query);
  const search = query.search?.trim();

  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(query.offerType
      ? { offerType: query.offerType as AdminOfferSummary["offerType"] }
      : {}),
    ...(query.isActive !== undefined ? { isActive: query.isActive === "true" } : {}),
  };

  const orderBy =
    query.sortBy === "price_asc"
      ? [{ offerPrice: "asc" as const }]
      : query.sortBy === "price_desc"
        ? [{ offerPrice: "desc" as const }]
        : query.sortBy === "newest"
          ? [{ createdAt: "desc" as const }]
          : [{ sortOrder: "asc" as const }, { createdAt: "desc" as const }];

  const [rows, total] = await Promise.all([
    db.offer.findMany({
      where,
      orderBy,
      ...(isPaginated ? { skip, take: limit } : {}),
      select: {
        id: true,
        slug: true,
        name: true,
        offerType: true,
        eyebrow: true,
        tagText: true,
        heroImageUrl: true,
        requiredSlots: true,
        offerPrice: true,
        compareAtPrice: true,
        prepaidPrice: true,
        isActive: true,
        startsAt: true,
        endsAt: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { products: true, freeGifts: true } },
      },
    }),
    isPaginated ? db.offer.count({ where }) : Promise.resolve(0),
  ]);

  return {
    items: rows.map((o) => ({
      id: o.id,
      slug: o.slug,
      name: o.name,
      offerType: o.offerType,
      eyebrow: o.eyebrow,
      tagText: o.tagText,
      heroImageUrl: o.heroImageUrl,
      requiredSlots: o.requiredSlots,
      offerPrice: o.offerPrice,
      compareAtPrice: o.compareAtPrice,
      prepaidPrice: o.prepaidPrice,
      isActive: o.isActive,
      startsAt: toNullableIso(o.startsAt),
      endsAt: toNullableIso(o.endsAt),
      sortOrder: o.sortOrder,
      productCount: o._count.products,
      freeGiftCount: o._count.freeGifts,
      createdAt: toIso(o.createdAt),
      updatedAt: toIso(o.updatedAt),
    })),
    meta: isPaginated ? buildPageMeta(page, limit, total) : null,
  };
}

export async function getOfferById(db: Database, id: string): Promise<AdminOfferDetail> {
  const o = await db.offer.findUnique({
    where: { id },
    include: {
      products: {
        orderBy: { sortOrder: "asc" },
        include: { product: { select: { name: true } } },
      },
      freeGifts: { orderBy: { sortOrder: "asc" } },
      valueRows: { orderBy: { sortOrder: "asc" } },
      optionGroups: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!o) throw new NotFoundError("Offer not found");

  return {
    id: o.id,
    slug: o.slug,
    name: o.name,
    offerType: o.offerType,
    eyebrow: o.eyebrow,
    tagText: o.tagText,
    headlineEmpty: o.headlineEmpty,
    headlineInProgress: o.headlineInProgress,
    headlineComplete: o.headlineComplete,
    emblemTag: o.emblemTag,
    subtitle: o.subtitle,
    description: o.description,
    hangingTagTitle: o.hangingTagTitle,
    hangingTagSubtitle: o.hangingTagSubtitle,
    desktopGiftHighlight: o.desktopGiftHighlight,
    heroImageUrl: o.heroImageUrl,
    heroImageAlt: o.heroImageAlt,
    backLinkLabel: o.backLinkLabel,
    backLinkHref: o.backLinkHref,
    requiredSlots: o.requiredSlots,
    allowDuplicatePicks: o.allowDuplicatePicks,
    offerPrice: o.offerPrice,
    compareAtPrice: o.compareAtPrice,
    prepaidPrice: o.prepaidPrice,
    unitPriceText: o.unitPriceText,
    unitSummaryText: o.unitSummaryText,
    valueSummaryHeading: o.valueSummaryHeading,
    valueSummaryFootnote: o.valueSummaryFootnote,
    ctaLabel: o.ctaLabel,
    seoTitle: o.seoTitle,
    seoDescription: o.seoDescription,
    isActive: o.isActive,
    startsAt: toNullableIso(o.startsAt),
    endsAt: toNullableIso(o.endsAt),
    sortOrder: o.sortOrder,
    productCount: o.products.length,
    freeGiftCount: o.freeGifts.length,
    products: o.products.map((p) => ({
      id: p.id,
      productId: p.productId,
      variantId: p.variantId,
      badgeOverride: p.badgeOverride,
      sortOrder: p.sortOrder,
      productName: p.product.name,
    })),
    freeGifts: o.freeGifts.map((fg) => ({
      id: fg.id,
      productId: fg.productId,
      title: fg.title,
      subtitle: fg.subtitle,
      badgeText: fg.badgeText,
      quantity: fg.quantity,
      imageUrl: fg.imageUrl,
      imageAlt: fg.imageAlt,
      sortOrder: fg.sortOrder,
    })),
    valueRows: o.valueRows.map((vr) => ({
      id: vr.id,
      label: vr.label,
      value: vr.value,
      isEmphasis: vr.isEmphasis,
      sortOrder: vr.sortOrder,
    })),
    optionGroups: o.optionGroups.map((og) => ({
      id: og.id,
      optionGroupId: og.optionGroupId,
      placement: og.placement,
      headingOverride: og.headingOverride,
      includeAllOption: og.includeAllOption,
      allOptionLabel: og.allOptionLabel,
      sortOrder: og.sortOrder,
    })),
    createdAt: toIso(o.createdAt),
    updatedAt: toIso(o.updatedAt),
  };
}

function buildOfferScalarData(input: UpsertOfferInput) {
  return {
    slug: input.slug,
    name: input.name,
    offerType: input.offerType,
    eyebrow: input.eyebrow ?? null,
    tagText: input.tagText ?? null,
    headlineEmpty: input.headlineEmpty ?? null,
    headlineInProgress: input.headlineInProgress ?? null,
    headlineComplete: input.headlineComplete ?? null,
    emblemTag: input.emblemTag ?? null,
    subtitle: input.subtitle ?? null,
    description: input.description ?? null,
    hangingTagTitle: input.hangingTagTitle ?? null,
    hangingTagSubtitle: input.hangingTagSubtitle ?? null,
    desktopGiftHighlight: input.desktopGiftHighlight ?? null,
    heroImageUrl: input.heroImageUrl ?? null,
    heroImageAlt: input.heroImageAlt ?? null,
    backLinkLabel: input.backLinkLabel ?? null,
    backLinkHref: input.backLinkHref ?? null,
    requiredSlots: input.requiredSlots,
    allowDuplicatePicks: input.allowDuplicatePicks,
    offerPrice: input.offerPrice,
    compareAtPrice: input.compareAtPrice ?? null,
    prepaidPrice: input.prepaidPrice ?? null,
    unitPriceText: input.unitPriceText ?? null,
    unitSummaryText: input.unitSummaryText ?? null,
    valueSummaryHeading: input.valueSummaryHeading ?? null,
    valueSummaryFootnote: input.valueSummaryFootnote ?? null,
    ctaLabel: input.ctaLabel ?? null,
    seoTitle: input.seoTitle ?? null,
    seoDescription: input.seoDescription ?? null,
    isActive: input.isActive,
    startsAt: parseOptionalDate(input.startsAt),
    endsAt: parseOptionalDate(input.endsAt),
    sortOrder: input.sortOrder,
  };
}

async function syncOfferChildren(db: Database, offerId: string, input: UpsertOfferInput) {
  const ops: Promise<unknown>[] = [];

  if (input.products !== undefined) {
    const items = input.products;
    ops.push(
      (async () => {
        await db.offerProduct.deleteMany({ where: { offerId } });
        const seen = new Set<string>();
        const rows: {
          offerId: string;
          productId: string;
          variantId: string | null;
          badgeOverride: string | null;
          sortOrder: number;
        }[] = [];
        for (let i = 0; i < items.length; i++) {
          const p = items[i];
          if (!p || seen.has(p.productId)) continue;
          seen.add(p.productId);
          rows.push({
            offerId,
            productId: p.productId,
            variantId: p.variantId ?? null,
            badgeOverride: p.badgeOverride ?? null,
            sortOrder: p.sortOrder ?? i,
          });
        }
        if (rows.length > 0) await db.offerProduct.createMany({ data: rows });
      })(),
    );
  }

  if (input.freeGifts !== undefined) {
    const gifts = input.freeGifts;
    ops.push(
      (async () => {
        await db.offerFreeGift.deleteMany({ where: { offerId } });
        if (gifts.length > 0) {
          await db.offerFreeGift.createMany({
            data: gifts.map((fg, i) => ({
              offerId,
              productId: fg.productId ?? null,
              title: fg.title,
              subtitle: fg.subtitle ?? null,
              badgeText: fg.badgeText,
              quantity: fg.quantity,
              imageUrl: fg.imageUrl,
              imageAlt: fg.imageAlt ?? null,
              sortOrder: fg.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.valueRows !== undefined) {
    const valueRows = input.valueRows;
    ops.push(
      (async () => {
        await db.offerValueRow.deleteMany({ where: { offerId } });
        if (valueRows.length > 0) {
          await db.offerValueRow.createMany({
            data: valueRows.map((vr, i) => ({
              offerId,
              label: vr.label,
              value: vr.value,
              isEmphasis: vr.isEmphasis,
              sortOrder: vr.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.optionGroups !== undefined) {
    const optGroups = input.optionGroups;
    ops.push(
      (async () => {
        await db.offerOptionGroup.deleteMany({ where: { offerId } });
        const seen = new Set<string>();
        const rows: {
          offerId: string;
          optionGroupId: string;
          placement: NonNullable<UpsertOfferInput["optionGroups"]>[number]["placement"];
          headingOverride: string | null;
          includeAllOption: boolean;
          allOptionLabel: string | null;
          sortOrder: number;
        }[] = [];
        for (let i = 0; i < optGroups.length; i++) {
          const og = optGroups[i];
          if (!og) continue;
          const key = `${og.optionGroupId}:${og.placement}`;
          if (seen.has(key)) continue;
          seen.add(key);
          rows.push({
            offerId,
            optionGroupId: og.optionGroupId,
            placement: og.placement,
            headingOverride: og.headingOverride ?? null,
            includeAllOption: og.includeAllOption,
            allOptionLabel: og.allOptionLabel ?? null,
            sortOrder: og.sortOrder ?? i,
          });
        }
        if (rows.length > 0) await db.offerOptionGroup.createMany({ data: rows });
      })(),
    );
  }

  await Promise.all(ops);
}

export async function createOffer(
  db: Database,
  input: UpsertOfferInput,
): Promise<AdminOfferDetail> {
  try {
    const created = await db.offer.create({ data: buildOfferScalarData(input) });
    await syncOfferChildren(db, created.id, input);
    return getOfferById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "offer");
  }
}

export async function updateOffer(
  db: Database,
  id: string,
  input: UpsertOfferInput,
): Promise<AdminOfferDetail> {
  try {
    const existing = await db.offer.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Offer not found");
    await db.offer.update({ where: { id }, data: buildOfferScalarData(input) });
    await syncOfferChildren(db, id, input);
    return getOfferById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "offer");
  }
}

export async function patchOfferQuick(
  db: Database,
  id: string,
  isActive: boolean,
): Promise<AdminOfferDetail> {
  try {
    await db.offer.update({ where: { id }, data: { isActive } });
    return getOfferById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "offer");
  }
}

export async function deleteOffer(db: Database, id: string) {
  try {
    await db.offer.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "offer");
  }
}

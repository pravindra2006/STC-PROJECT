import type { Database } from "@repo/db";
import type {
  AdminCategoryDetail,
  AdminCategorySummary,
  AdminCollectionDetail,
  AdminCollectionSummary,
  AdminOptionGroup,
  AdminProductDetail,
  AdminProductSummary,
  PageMeta,
  ProductListQuery,
  SeeWhyConfigInput,
  UpsertCategoryInput,
  UpsertCollectionInput,
  UpsertOptionGroupInput,
  UpsertProductInput,
} from "@repo/shared";
import { BadRequestError, NotFoundError } from "../../errors/app-error.ts";
import {
  buildPageMeta,
  parsePagination,
  rethrowPrismaError,
  toIso,
} from "./admin-utils.ts";

// ── Shared SeeWhyConfig helper (no include on writes, Neon HTTP safe) ────────

async function syncSeeWhyConfig(
  db: Database,
  target: { productId: string } | { categoryId: string },
  input: SeeWhyConfigInput | null | undefined,
) {
  if (input === undefined) return;
  const where =
    "productId" in target
      ? { productId: target.productId }
      : { categoryId: target.categoryId };
  const existing = await db.seeWhyConfig.findUnique({ where });

  if (input === null) {
    if (existing) {
      await db.seeWhyConfig.delete({ where: { id: existing.id } });
    }
    return;
  }

  const data = {
    title: input.title,
    heading: input.heading,
    subline: input.subline,
    checks: input.checks,
    benefitsHeading: input.benefitsHeading ?? null,
    benefits: input.benefits,
    materialsImageUrl: input.materialsImageUrl ?? null,
    materialsImageAlt: input.materialsImageAlt ?? null,
    ingredients: input.ingredients,
    bullets: input.bullets,
    noMaterialsNote: input.noMaterialsNote ?? null,
    upsellNote: input.upsellNote ?? null,
    upsellCtaLabel: input.upsellCtaLabel ?? null,
    upsellTargetProductId: input.upsellTargetProductId ?? null,
    upsellTargetVariantId: input.upsellTargetVariantId ?? null,
  };

  let configId: string;
  if (existing) {
    await db.seeWhyConfig.update({ where: { id: existing.id }, data });
    configId = existing.id;
  } else {
    const created = await db.seeWhyConfig.create({
      data: {
        ...data,
        ...("productId" in target
          ? { productId: target.productId }
          : { categoryId: target.categoryId }),
      },
    });
    configId = created.id;
  }

  await db.seeWhyCraftNote.deleteMany({ where: { seeWhyConfigId: configId } });
  if (input.craftNotes.length > 0) {
    await db.seeWhyCraftNote.createMany({
      data: input.craftNotes.map((note, i) => ({
        seeWhyConfigId: configId,
        term: note.term,
        detail: note.detail,
        sortOrder: note.sortOrder ?? i,
      })),
    });
  }
}

// ── Option Groups ────────────────────────────────────────────────────────────

export async function listOptionGroups(
  db: Database,
  query: { search?: string; displayKind?: AdminOptionGroup["displayKind"] } = {},
): Promise<AdminOptionGroup[]> {
  const search = query.search?.trim();
  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
            {
              values: {
                some: { label: { contains: search, mode: "insensitive" as const } },
              },
            },
          ],
        }
      : {}),
    ...(query.displayKind ? { displayKind: query.displayKind } : {}),
  };

  const groups = await db.optionGroup.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      values: {
        orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
        include: { _count: { select: { products: true } } },
      },
      _count: { select: { categoryBindings: true } },
    },
  });

  return groups.map((g) => ({
    id: g.id,
    slug: g.slug,
    name: g.name,
    displayKind: g.displayKind,
    equalWidthOnDesktop: g.equalWidthOnDesktop,
    sortOrder: g.sortOrder,
    categoryCount: g._count.categoryBindings,
    productCount: g.values.reduce((acc, v) => acc + v._count.products, 0),
    createdAt: toIso(g.createdAt),
    updatedAt: toIso(g.updatedAt),
    values: g.values.map((v) => ({
      id: v.id,
      groupId: v.groupId,
      slug: v.slug,
      code: v.code,
      label: v.label,
      subtitle: v.subtitle,
      description: v.description,
      imageUrl: v.imageUrl,
      accentColor: v.accentColor,
      sortOrder: v.sortOrder,
    })),
  }));
}

export async function getOptionGroupById(
  db: Database,
  id: string,
): Promise<AdminOptionGroup> {
  const g = await db.optionGroup.findUnique({
    where: { id },
    include: { values: { orderBy: [{ sortOrder: "asc" }, { label: "asc" }] } },
  });
  if (!g) throw new NotFoundError("Option group not found");

  return {
    id: g.id,
    slug: g.slug,
    name: g.name,
    displayKind: g.displayKind,
    equalWidthOnDesktop: g.equalWidthOnDesktop,
    sortOrder: g.sortOrder,
    createdAt: toIso(g.createdAt),
    updatedAt: toIso(g.updatedAt),
    values: g.values.map((v) => ({
      id: v.id,
      groupId: v.groupId,
      slug: v.slug,
      code: v.code,
      label: v.label,
      subtitle: v.subtitle,
      description: v.description,
      imageUrl: v.imageUrl,
      accentColor: v.accentColor,
      sortOrder: v.sortOrder,
    })),
  };
}

async function syncOptionValues(
  db: Database,
  groupId: string,
  values: UpsertOptionGroupInput["values"],
) {
  const existing = await db.optionValue.findMany({
    where: { groupId },
    select: { id: true },
  });
  const existingIds = new Set(existing.map((v) => v.id));
  const incomingIds = new Set(
    values
      .map((v) => v.id)
      .filter((id): id is string => Boolean(id && existingIds.has(id))),
  );

  const toDeleteIds = existing
    .filter((old) => !incomingIds.has(old.id))
    .map((old) => old.id);
  const toCreate: {
    groupId: string;
    slug: string;
    code: string | null;
    label: string;
    subtitle: string | null;
    description: string | null;
    imageUrl: string | null;
    accentColor: string | null;
    sortOrder: number;
  }[] = [];
  const updateOps: Promise<unknown>[] = [];

  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (!v) continue;
    const data = {
      slug: v.slug,
      code: v.code ?? null,
      label: v.label,
      subtitle: v.subtitle ?? null,
      description: v.description ?? null,
      imageUrl: v.imageUrl ?? null,
      accentColor: v.accentColor ?? null,
      sortOrder: v.sortOrder ?? i,
    };

    if (v.id && existingIds.has(v.id)) {
      updateOps.push(db.optionValue.update({ where: { id: v.id }, data }));
    } else {
      toCreate.push({ groupId, ...data });
    }
  }

  await Promise.all([
    ...(toDeleteIds.length > 0
      ? [db.optionValue.deleteMany({ where: { id: { in: toDeleteIds } } })]
      : []),
    ...(toCreate.length > 0 ? [db.optionValue.createMany({ data: toCreate })] : []),
    ...updateOps,
  ]);
}

export async function createOptionGroup(
  db: Database,
  input: UpsertOptionGroupInput,
): Promise<AdminOptionGroup> {
  try {
    const created = await db.optionGroup.create({
      data: {
        slug: input.slug,
        name: input.name,
        displayKind: input.displayKind,
        equalWidthOnDesktop: input.equalWidthOnDesktop,
        sortOrder: input.sortOrder,
      },
    });
    await syncOptionValues(db, created.id, input.values);
    return getOptionGroupById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "option group");
  }
}

export async function updateOptionGroup(
  db: Database,
  id: string,
  input: UpsertOptionGroupInput,
): Promise<AdminOptionGroup> {
  try {
    const existing = await db.optionGroup.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Option group not found");

    await db.optionGroup.update({
      where: { id },
      data: {
        slug: input.slug,
        name: input.name,
        displayKind: input.displayKind,
        equalWidthOnDesktop: input.equalWidthOnDesktop,
        sortOrder: input.sortOrder,
      },
    });
    await syncOptionValues(db, id, input.values);
    return getOptionGroupById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "option group");
  }
}

export async function deleteOptionGroup(db: Database, id: string) {
  try {
    await db.optionGroup.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "option group");
  }
}

// ── Collections ──────────────────────────────────────────────────────────────

export async function listCollections(
  db: Database,
  query: { page?: number; limit?: number; search?: string; sortBy?: string },
): Promise<{ items: AdminCollectionSummary[]; meta: PageMeta | null }> {
  const { isPaginated, page, limit, skip } = parsePagination(query);
  const search = query.search?.trim();
  const where = search
    ? {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { slug: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const orderBy =
    query.sortBy === "title_asc"
      ? [{ title: "asc" as const }]
      : query.sortBy === "newest"
        ? [{ createdAt: "desc" as const }]
        : [{ sortOrder: "asc" as const }, { title: "asc" as const }];

  const [rows, total] = await Promise.all([
    db.collection.findMany({
      where,
      orderBy,
      ...(isPaginated ? { skip, take: limit } : {}),
      include: { _count: { select: { products: true, categories: true } } },
    }),
    isPaginated ? db.collection.count({ where }) : Promise.resolve(0),
  ]);

  return {
    items: rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      href: c.href,
      imageUrl: c.imageUrl,
      imageAlt: c.imageAlt,
      imageWidth: c.imageWidth,
      imageHeight: c.imageHeight,
      seoTitle: c.seoTitle,
      seoDescription: c.seoDescription,
      showInDirectory: c.showInDirectory,
      isFeatured: c.isFeatured,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
      productCount: c._count.products,
      categoryCount: c._count.categories,
      createdAt: toIso(c.createdAt),
      updatedAt: toIso(c.updatedAt),
    })),
    meta: isPaginated ? buildPageMeta(page, limit, total) : null,
  };
}

export async function getCollectionById(
  db: Database,
  id: string,
): Promise<AdminCollectionDetail> {
  const c = await db.collection.findUnique({
    where: { id },
    include: {
      products: {
        orderBy: { sortOrder: "asc" },
        include: {
          product: {
            select: { id: true, name: true, slug: true, primaryImageUrl: true },
          },
        },
      },
      _count: { select: { categories: true } },
    },
  });
  if (!c) throw new NotFoundError("Collection not found");

  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    href: c.href,
    imageUrl: c.imageUrl,
    imageAlt: c.imageAlt,
    imageWidth: c.imageWidth,
    imageHeight: c.imageHeight,
    seoTitle: c.seoTitle,
    seoDescription: c.seoDescription,
    showInDirectory: c.showInDirectory,
    isFeatured: c.isFeatured,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    productCount: c.products.length,
    categoryCount: c._count.categories,
    createdAt: toIso(c.createdAt),
    updatedAt: toIso(c.updatedAt),
    products: c.products.map((cp) => ({
      id: cp.id,
      productId: cp.productId,
      isFeatured: cp.isFeatured,
      sortOrder: cp.sortOrder,
      productName: cp.product.name,
      productSlug: cp.product.slug,
      productImageUrl: cp.product.primaryImageUrl,
    })),
  };
}

async function syncCollectionProducts(
  db: Database,
  collectionId: string,
  products: UpsertCollectionInput["products"],
) {
  if (products === undefined) return;
  await db.collectionProduct.deleteMany({ where: { collectionId } });
  const seen = new Set<string>();
  const rows: {
    collectionId: string;
    productId: string;
    isFeatured: boolean;
    sortOrder: number;
  }[] = [];
  for (let i = 0; i < products.length; i++) {
    const item = products[i];
    if (!item || seen.has(item.productId)) continue;
    seen.add(item.productId);
    rows.push({
      collectionId,
      productId: item.productId,
      isFeatured: item.isFeatured,
      sortOrder: item.sortOrder ?? i,
    });
  }
  if (rows.length > 0) {
    await db.collectionProduct.createMany({ data: rows });
  }
}

export async function createCollection(
  db: Database,
  input: UpsertCollectionInput,
): Promise<AdminCollectionDetail> {
  try {
    const created = await db.collection.create({
      data: {
        slug: input.slug,
        title: input.title,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        href: input.href ?? null,
        imageUrl: input.imageUrl ?? null,
        imageAlt: input.imageAlt ?? null,
        imageWidth: input.imageWidth ?? null,
        imageHeight: input.imageHeight ?? null,
        seoTitle: input.seoTitle ?? null,
        seoDescription: input.seoDescription ?? null,
        showInDirectory: input.showInDirectory,
        isFeatured: input.isFeatured,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncCollectionProducts(db, created.id, input.products);
    return getCollectionById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "collection");
  }
}

export async function updateCollection(
  db: Database,
  id: string,
  input: UpsertCollectionInput,
): Promise<AdminCollectionDetail> {
  try {
    const existing = await db.collection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Collection not found");

    await db.collection.update({
      where: { id },
      data: {
        slug: input.slug,
        title: input.title,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        href: input.href ?? null,
        imageUrl: input.imageUrl ?? null,
        imageAlt: input.imageAlt ?? null,
        imageWidth: input.imageWidth ?? null,
        imageHeight: input.imageHeight ?? null,
        seoTitle: input.seoTitle ?? null,
        seoDescription: input.seoDescription ?? null,
        showInDirectory: input.showInDirectory,
        isFeatured: input.isFeatured,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncCollectionProducts(db, id, input.products);
    return getCollectionById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "collection");
  }
}

export async function patchCollectionQuick(
  db: Database,
  id: string,
  patch: { showInDirectory?: boolean; isFeatured?: boolean; isActive?: boolean },
): Promise<AdminCollectionDetail> {
  try {
    await db.collection.update({ where: { id }, data: patch });
    return getCollectionById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "collection");
  }
}

export async function deleteCollection(db: Database, id: string) {
  try {
    await db.collection.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "collection");
  }
}

// ── Categories ───────────────────────────────────────────────────────────────

export async function listCategories(
  db: Database,
  query: {
    page?: number;
    limit?: number;
    search?: string;
    layoutType?: string;
    sortBy?: string;
  },
): Promise<{ items: AdminCategorySummary[]; meta: PageMeta | null }> {
  const { isPaginated, page, limit, skip } = parsePagination(query);
  const search = query.search?.trim();

  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
            { hindiName: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(query.layoutType
      ? { layoutType: query.layoutType as AdminCategorySummary["layoutType"] }
      : {}),
  };

  const orderBy =
    query.sortBy === "name_asc"
      ? [{ name: "asc" as const }]
      : query.sortBy === "name_desc"
        ? [{ name: "desc" as const }]
        : query.sortBy === "newest"
          ? [{ createdAt: "desc" as const }]
          : [{ sortOrder: "asc" as const }, { name: "asc" as const }];

  const [rows, total] = await Promise.all([
    db.category.findMany({
      where,
      orderBy,
      ...(isPaginated ? { skip, take: limit } : {}),
      include: { _count: { select: { products: true } } },
    }),
    isPaginated ? db.category.count({ where }) : Promise.resolve(0),
  ]);

  return {
    items: rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      hindiName: c.hindiName,
      metaLabel: c.metaLabel,
      priceHint: c.priceHint,
      description: c.description,
      badgeText: c.badgeText,
      imageUrl: c.imageUrl,
      imageAlt: c.imageAlt,
      lqipGradient: c.lqipGradient,
      collectionId: c.collectionId,
      parentId: c.parentId,
      showInHeader: c.showInHeader,
      showInRituals: c.showInRituals,
      showInSearch: c.showInSearch,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
      layoutType: c.layoutType,
      productCount: c._count.products,
      createdAt: toIso(c.createdAt),
      updatedAt: toIso(c.updatedAt),
    })),
    meta: isPaginated ? buildPageMeta(page, limit, total) : null,
  };
}

export async function getCategoryById(
  db: Database,
  id: string,
): Promise<AdminCategoryDetail> {
  const c = await db.category.findUnique({
    where: { id },
    include: {
      optionGroups: { orderBy: { sortOrder: "asc" } },
      seeWhyConfig: { include: { craftNotes: { orderBy: { sortOrder: "asc" } } } },
      _count: { select: { products: true } },
    },
  });
  if (!c) throw new NotFoundError("Category not found");

  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    hindiName: c.hindiName,
    metaLabel: c.metaLabel,
    priceHint: c.priceHint,
    description: c.description,
    badgeText: c.badgeText,
    imageUrl: c.imageUrl,
    imageAlt: c.imageAlt,
    lqipGradient: c.lqipGradient,
    collectionId: c.collectionId,
    parentId: c.parentId,
    showInHeader: c.showInHeader,
    showInRituals: c.showInRituals,
    showInSearch: c.showInSearch,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    layoutType: c.layoutType,
    productCount: c._count.products,
    seoTitle: c.seoTitle,
    seoDescription: c.seoDescription,
    heroEyebrow: c.heroEyebrow,
    heroTitleMain: c.heroTitleMain,
    heroTitleEm: c.heroTitleEm,
    heroSubtitle: c.heroSubtitle,
    heroBannerImageUrl: c.heroBannerImageUrl,
    heroBannerImageAlt: c.heroBannerImageAlt,
    wideLayoutOnDesktop: c.wideLayoutOnDesktop,
    threeColumnOnDesktop: c.threeColumnOnDesktop,
    preserveGridFlow: c.preserveGridFlow,
    marqueeAfterIndex: c.marqueeAfterIndex,
    bannerAfterIndex: c.bannerAfterIndex,
    finderAfterIndex: c.finderAfterIndex,
    bannerTitle: c.bannerTitle,
    bannerDescription: c.bannerDescription,
    bannerPriceText: c.bannerPriceText,
    bannerCompareAtText: c.bannerCompareAtText,
    bannerUnitPriceText: c.bannerUnitPriceText,
    bannerCtaLabel: c.bannerCtaLabel,
    bannerHref: c.bannerHref,
    bannerImageUrl: c.bannerImageUrl,
    bannerImageAlt: c.bannerImageAlt,
    bannerTargetProductId: c.bannerTargetProductId,
    bannerTargetVariantId: c.bannerTargetVariantId,
    finderHeading: c.finderHeading,
    galleryHeading: c.galleryHeading,
    comparisonHeading: c.comparisonHeading,
    comparisonLeftPrice: c.comparisonLeftPrice,
    comparisonLeftLines: c.comparisonLeftLines,
    comparisonRightPrice: c.comparisonRightPrice,
    comparisonRightLines: c.comparisonRightLines,
    reviewsHeading: c.reviewsHeading,
    faqsHeading: c.faqsHeading,
    stickyIdleTitle: c.stickyIdleTitle,
    stickyIdleSubtitle: c.stickyIdleSubtitle,
    stickyIdleCtaLabel: c.stickyIdleCtaLabel,
    stickyTargetProductId: c.stickyTargetProductId,
    stickyTargetVariantId: c.stickyTargetVariantId,
    upsellCtaLabel: c.upsellCtaLabel,
    upsellTargetProductId: c.upsellTargetProductId,
    upsellTargetVariantId: c.upsellTargetVariantId,
    optionGroups: c.optionGroups.map((og) => ({
      id: og.id,
      optionGroupId: og.optionGroupId,
      placement: og.placement,
      headingOverride: og.headingOverride,
      includeAllOption: og.includeAllOption,
      allOptionLabel: og.allOptionLabel,
      sortOrder: og.sortOrder,
    })),
    seeWhyConfig: c.seeWhyConfig
      ? {
          id: c.seeWhyConfig.id,
          title: c.seeWhyConfig.title,
          heading: c.seeWhyConfig.heading,
          subline: c.seeWhyConfig.subline,
          checks: c.seeWhyConfig.checks,
          benefitsHeading: c.seeWhyConfig.benefitsHeading,
          benefits: c.seeWhyConfig.benefits,
          materialsImageUrl: c.seeWhyConfig.materialsImageUrl,
          materialsImageAlt: c.seeWhyConfig.materialsImageAlt,
          ingredients: c.seeWhyConfig.ingredients,
          bullets: c.seeWhyConfig.bullets,
          noMaterialsNote: c.seeWhyConfig.noMaterialsNote,
          upsellNote: c.seeWhyConfig.upsellNote,
          upsellCtaLabel: c.seeWhyConfig.upsellCtaLabel,
          upsellTargetProductId: c.seeWhyConfig.upsellTargetProductId,
          upsellTargetVariantId: c.seeWhyConfig.upsellTargetVariantId,
          craftNotes: c.seeWhyConfig.craftNotes.map((cn) => ({
            id: cn.id,
            term: cn.term,
            detail: cn.detail,
            sortOrder: cn.sortOrder,
          })),
        }
      : null,
    createdAt: toIso(c.createdAt),
    updatedAt: toIso(c.updatedAt),
  };
}

function buildCategoryScalarData(input: UpsertCategoryInput) {
  return {
    slug: input.slug,
    name: input.name,
    hindiName: input.hindiName ?? null,
    metaLabel: input.metaLabel ?? null,
    priceHint: input.priceHint ?? null,
    description: input.description ?? null,
    badgeText: input.badgeText ?? null,
    imageUrl: input.imageUrl ?? null,
    imageAlt: input.imageAlt ?? null,
    lqipGradient: input.lqipGradient ?? null,
    collectionId: input.collectionId ?? null,
    parentId: input.parentId ?? null,
    showInHeader: input.showInHeader,
    showInRituals: input.showInRituals,
    showInSearch: input.showInSearch,
    sortOrder: input.sortOrder,
    isActive: input.isActive,
    seoTitle: input.seoTitle ?? null,
    seoDescription: input.seoDescription ?? null,
    layoutType: input.layoutType,
    heroEyebrow: input.heroEyebrow ?? null,
    heroTitleMain: input.heroTitleMain ?? null,
    heroTitleEm: input.heroTitleEm ?? null,
    heroSubtitle: input.heroSubtitle ?? null,
    heroBannerImageUrl: input.heroBannerImageUrl ?? null,
    heroBannerImageAlt: input.heroBannerImageAlt ?? null,
    wideLayoutOnDesktop: input.wideLayoutOnDesktop,
    threeColumnOnDesktop: input.threeColumnOnDesktop,
    preserveGridFlow: input.preserveGridFlow,
    marqueeAfterIndex: input.marqueeAfterIndex ?? null,
    bannerAfterIndex: input.bannerAfterIndex ?? null,
    finderAfterIndex: input.finderAfterIndex ?? null,
    bannerTitle: input.bannerTitle ?? null,
    bannerDescription: input.bannerDescription ?? null,
    bannerPriceText: input.bannerPriceText ?? null,
    bannerCompareAtText: input.bannerCompareAtText ?? null,
    bannerUnitPriceText: input.bannerUnitPriceText ?? null,
    bannerCtaLabel: input.bannerCtaLabel ?? null,
    bannerHref: input.bannerHref ?? null,
    bannerImageUrl: input.bannerImageUrl ?? null,
    bannerImageAlt: input.bannerImageAlt ?? null,
    bannerTargetProductId: input.bannerTargetProductId ?? null,
    bannerTargetVariantId: input.bannerTargetVariantId ?? null,
    finderHeading: input.finderHeading ?? null,
    galleryHeading: input.galleryHeading ?? null,
    comparisonHeading: input.comparisonHeading ?? null,
    comparisonLeftPrice: input.comparisonLeftPrice ?? null,
    comparisonLeftLines: input.comparisonLeftLines,
    comparisonRightPrice: input.comparisonRightPrice ?? null,
    comparisonRightLines: input.comparisonRightLines,
    reviewsHeading: input.reviewsHeading ?? null,
    faqsHeading: input.faqsHeading ?? null,
    stickyIdleTitle: input.stickyIdleTitle ?? null,
    stickyIdleSubtitle: input.stickyIdleSubtitle ?? null,
    stickyIdleCtaLabel: input.stickyIdleCtaLabel ?? null,
    stickyTargetProductId: input.stickyTargetProductId ?? null,
    stickyTargetVariantId: input.stickyTargetVariantId ?? null,
    upsellCtaLabel: input.upsellCtaLabel ?? null,
    upsellTargetProductId: input.upsellTargetProductId ?? null,
    upsellTargetVariantId: input.upsellTargetVariantId ?? null,
  };
}

async function syncCategoryOptionGroups(
  db: Database,
  categoryId: string,
  bindings: UpsertCategoryInput["optionGroups"],
) {
  if (bindings === undefined) return;
  await db.categoryOptionGroup.deleteMany({ where: { categoryId } });
  const seen = new Set<string>();
  const rows: {
    categoryId: string;
    optionGroupId: string;
    placement: NonNullable<UpsertCategoryInput["optionGroups"]>[number]["placement"];
    headingOverride: string | null;
    includeAllOption: boolean;
    allOptionLabel: string | null;
    sortOrder: number;
  }[] = [];
  for (let i = 0; i < bindings.length; i++) {
    const b = bindings[i];
    if (!b) continue;
    const dedupeKey = `${b.optionGroupId}:${b.placement}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    rows.push({
      categoryId,
      optionGroupId: b.optionGroupId,
      placement: b.placement,
      headingOverride: b.headingOverride ?? null,
      includeAllOption: b.includeAllOption,
      allOptionLabel: b.allOptionLabel ?? null,
      sortOrder: b.sortOrder ?? i,
    });
  }
  if (rows.length > 0) {
    await db.categoryOptionGroup.createMany({ data: rows });
  }
}

export async function createCategory(
  db: Database,
  input: UpsertCategoryInput,
): Promise<AdminCategoryDetail> {
  try {
    const created = await db.category.create({ data: buildCategoryScalarData(input) });
    await Promise.all([
      syncCategoryOptionGroups(db, created.id, input.optionGroups),
      syncSeeWhyConfig(db, { categoryId: created.id }, input.seeWhyConfig),
    ]);
    return getCategoryById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "category");
  }
}

export async function updateCategory(
  db: Database,
  id: string,
  input: UpsertCategoryInput,
): Promise<AdminCategoryDetail> {
  if (input.parentId && input.parentId === id) {
    throw new BadRequestError("A category cannot be its own parent.");
  }
  try {
    const existing = await db.category.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundError("Category not found");

    await db.category.update({ where: { id }, data: buildCategoryScalarData(input) });
    await Promise.all([
      syncCategoryOptionGroups(db, id, input.optionGroups),
      syncSeeWhyConfig(db, { categoryId: id }, input.seeWhyConfig),
    ]);
    return getCategoryById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "category");
  }
}

export async function patchCategoryQuick(
  db: Database,
  id: string,
  patch: {
    showInHeader?: boolean;
    showInRituals?: boolean;
    showInSearch?: boolean;
    isActive?: boolean;
  },
): Promise<AdminCategoryDetail> {
  try {
    await db.category.update({ where: { id }, data: patch });
    return getCategoryById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "category");
  }
}

export async function deleteCategory(db: Database, id: string) {
  try {
    const productCount = await db.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      throw new BadRequestError(
        `Cannot delete category because ${productCount} product(s) still belong to it. Reassign those products first.`,
      );
    }
    await db.category.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "category");
  }
}

// ── Products & Variants ──────────────────────────────────────────────────────

export async function listProducts(
  db: Database,
  query: ProductListQuery,
): Promise<{ items: AdminProductSummary[]; meta: PageMeta | null }> {
  const { isPaginated, page, limit, skip } = parsePagination(query);
  const search = query.search?.trim();

  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { fullName: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
            { shortDescription: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.flag === "featured" ? { isFeatured: true } : {}),
    ...(query.flag === "bestseller" ? { isBestseller: true } : {}),
    ...(query.flag === "new" ? { isNew: true } : {}),
    ...(query.flag === "crossSell" ? { showInCartCrossSell: true } : {}),
    ...(query.flag === "lowStock"
      ? { variants: { some: { stockCount: { lte: 10 }, isActive: true } } }
      : {}),
  };

  const orderBy =
    query.sortBy === "name_asc"
      ? [{ name: "asc" as const }]
      : query.sortBy === "name_desc"
        ? [{ name: "desc" as const }]
        : query.sortBy === "rating_desc"
          ? [{ rating: "desc" as const }]
          : query.sortBy === "newest"
            ? [{ createdAt: "desc" as const }]
            : [{ sortOrder: "asc" as const }, { name: "asc" as const }];

  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      ...(isPaginated ? { skip, take: limit } : {}),
      select: {
        id: true,
        slug: true,
        name: true,
        fullName: true,
        hindiName: true,
        shortDescription: true,
        categoryId: true,
        status: true,
        primaryImageUrl: true,
        badgeTag: true,
        isFeatured: true,
        isBestseller: true,
        isNew: true,
        showInCartCrossSell: true,
        rating: true,
        reviewCount: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { name: true } },
        variants: {
          orderBy: { sortOrder: "asc" },
          select: { price: true, isDefault: true, stockCount: true },
        },
      },
    }),
    isPaginated ? db.product.count({ where }) : Promise.resolve(0),
  ]);

  return {
    items: rows.map((p) => {
      const defVar = p.variants.find((v) => v.isDefault) ?? p.variants[0];
      const totalStock = p.variants.reduce((acc, v) => acc + v.stockCount, 0);
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        fullName: p.fullName,
        hindiName: p.hindiName,
        shortDescription: p.shortDescription,
        categoryId: p.categoryId,
        categoryName: p.category.name,
        status: p.status,
        primaryImageUrl: p.primaryImageUrl,
        badgeTag: p.badgeTag,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNew: p.isNew,
        showInCartCrossSell: p.showInCartCrossSell,
        rating: p.rating,
        reviewCount: p.reviewCount,
        sortOrder: p.sortOrder,
        defaultPrice: defVar?.price ?? null,
        variantCount: p.variants.length,
        totalStock,
        createdAt: toIso(p.createdAt),
        updatedAt: toIso(p.updatedAt),
      };
    }),
    meta: isPaginated ? buildPageMeta(page, limit, total) : null,
  };
}

export async function getProductById(
  db: Database,
  id: string,
): Promise<AdminProductDetail> {
  const p = await db.product.findUnique({
    where: { id },
    include: {
      variants: { orderBy: { sortOrder: "asc" } },
      media: { orderBy: { sortOrder: "asc" } },
      notes: { orderBy: { sortOrder: "asc" } },
      specs: { orderBy: { sortOrder: "asc" } },
      ingredients: { orderBy: { sortOrder: "asc" } },
      craftNotes: { orderBy: { sortOrder: "asc" } },
      usageSteps: { orderBy: { sortOrder: "asc" } },
      options: { orderBy: { sortOrder: "asc" } },
      collections: { orderBy: { sortOrder: "asc" } },
      seeWhyConfig: { include: { craftNotes: { orderBy: { sortOrder: "asc" } } } },
      relatedFrom: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!p) throw new NotFoundError("Product not found");

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    fullName: p.fullName,
    hindiName: p.hindiName,
    hindiLine: p.hindiLine,
    meaning: p.meaning,
    tagline: p.tagline,
    shortDescription: p.shortDescription,
    fullDescription: p.fullDescription,
    wearPrompt: p.wearPrompt,
    categoryId: p.categoryId,
    status: p.status,
    primaryImageUrl: p.primaryImageUrl,
    primaryImageAlt: p.primaryImageAlt,
    secondSlideImageUrl: p.secondSlideImageUrl,
    secondSlideAlt: p.secondSlideAlt,
    secondSlideLabel: p.secondSlideLabel,
    notesImageUrl: p.notesImageUrl,
    notesTagline: p.notesTagline,
    accentColor: p.accentColor,
    mistColor: p.mistColor,
    badgeTag: p.badgeTag,
    badgeIsTop: p.badgeIsTop,
    badgeDesktopHidden: p.badgeDesktopHidden,
    isWideCard: p.isWideCard,
    isFeatured: p.isFeatured,
    isBestseller: p.isBestseller,
    isNew: p.isNew,
    showInCartCrossSell: p.showInCartCrossSell,
    rating: p.rating,
    reviewCount: p.reviewCount,
    reviewsLabel: p.reviewsLabel,
    ratingAriaLabel: p.ratingAriaLabel,
    smellNoteLabel: p.smellNoteLabel,
    smellNoteTitle: p.smellNoteTitle,
    smellStrengthPercent: p.smellStrengthPercent,
    smellStrengthLabel: p.smellStrengthLabel,
    feelsLike: p.feelsLike,
    notInsideText: p.notInsideText,
    packSummaryLabel: p.packSummaryLabel,
    packSummaryStrike: p.packSummaryStrike,
    boxNudgeTitle: p.boxNudgeTitle,
    boxNudgeSubtitle: p.boxNudgeSubtitle,
    boxNudgeHref: p.boxNudgeHref,
    ugcSummaryLabel: p.ugcSummaryLabel,
    trustBadgesImageUrl: p.trustBadgesImageUrl,
    trustBadgesAlt: p.trustBadgesAlt,
    trustBadgeLabels: p.trustBadgeLabels,
    whatsappUrl: p.whatsappUrl,
    searchKeywords: p.searchKeywords,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    sortOrder: p.sortOrder,
    variants: p.variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      slug: v.slug,
      externalVariantId: v.externalVariantId,
      sku: v.sku,
      label: v.label,
      quantity: v.quantity,
      unitName: v.unitName,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      prepaidPrice: v.prepaidPrice,
      pricePerUnitLabel: v.pricePerUnitLabel,
      unitWord: v.unitWord,
      description: v.description,
      freeNote: v.freeNote,
      badge: v.badge,
      tooltipTitle: v.tooltipTitle,
      whySummary: v.whySummary,
      imageUrl: v.imageUrl,
      href: v.href,
      isRefillPack: v.isRefillPack,
      refillScentName: v.refillScentName,
      isPerfume: v.isPerfume,
      isDefault: v.isDefault,
      stockCount: v.stockCount,
      isActive: v.isActive,
      sortOrder: v.sortOrder,
    })),
    media: p.media.map((m) => ({
      id: m.id,
      role: m.role,
      url: m.url,
      thumbUrl: m.thumbUrl,
      alt: m.alt,
      width: m.width,
      height: m.height,
      sortOrder: m.sortOrder,
    })),
    notes: p.notes.map((n) => ({
      id: n.id,
      label: n.label,
      timeLabel: n.timeLabel,
      value: n.value,
      cutoutImageUrl: n.cutoutImageUrl,
      topPercent: n.topPercent,
      sortOrder: n.sortOrder,
    })),
    specs: p.specs.map((s) => ({
      id: s.id,
      kind: s.kind,
      iconKey: s.iconKey,
      label: s.label,
      value: s.value,
      scoreOutOfFive: s.scoreOutOfFive,
      ariaLabel: s.ariaLabel,
      sortOrder: s.sortOrder,
    })),
    ingredients: p.ingredients.map((ing) => ({
      id: ing.id,
      name: ing.name,
      sortOrder: ing.sortOrder,
    })),
    craftNotes: p.craftNotes.map((cn) => ({
      id: cn.id,
      term: cn.term,
      detail: cn.detail,
      sortOrder: cn.sortOrder,
    })),
    usageSteps: p.usageSteps.map((us) => ({
      id: us.id,
      iconKey: us.iconKey,
      label: us.label,
      description: us.description,
      sortOrder: us.sortOrder,
    })),
    optionValueIds: p.options.map((o) => o.optionValueId),
    collectionIds: p.collections.map((c) => c.collectionId),
    seeWhyConfig: p.seeWhyConfig
      ? {
          id: p.seeWhyConfig.id,
          title: p.seeWhyConfig.title,
          heading: p.seeWhyConfig.heading,
          subline: p.seeWhyConfig.subline,
          checks: p.seeWhyConfig.checks,
          benefitsHeading: p.seeWhyConfig.benefitsHeading,
          benefits: p.seeWhyConfig.benefits,
          materialsImageUrl: p.seeWhyConfig.materialsImageUrl,
          materialsImageAlt: p.seeWhyConfig.materialsImageAlt,
          ingredients: p.seeWhyConfig.ingredients,
          bullets: p.seeWhyConfig.bullets,
          noMaterialsNote: p.seeWhyConfig.noMaterialsNote,
          upsellNote: p.seeWhyConfig.upsellNote,
          upsellCtaLabel: p.seeWhyConfig.upsellCtaLabel,
          upsellTargetProductId: p.seeWhyConfig.upsellTargetProductId,
          upsellTargetVariantId: p.seeWhyConfig.upsellTargetVariantId,
          craftNotes: p.seeWhyConfig.craftNotes.map((cn) => ({
            id: cn.id,
            term: cn.term,
            detail: cn.detail,
            sortOrder: cn.sortOrder,
          })),
        }
      : null,
    relatedFrom: p.relatedFrom.map((rel) => ({
      id: rel.id,
      targetProductId: rel.targetProductId,
      targetVariantId: rel.targetVariantId,
      relationType: rel.relationType,
      customHeading: rel.customHeading,
      customDescription: rel.customDescription,
      customPrice: rel.customPrice,
      customCompareAtPrice: rel.customCompareAtPrice,
      customCtaLabel: rel.customCtaLabel,
      customImageUrl: rel.customImageUrl,
      sortOrder: rel.sortOrder,
    })),
    createdAt: toIso(p.createdAt),
    updatedAt: toIso(p.updatedAt),
  };
}

function buildProductScalarData(input: UpsertProductInput) {
  return {
    slug: input.slug,
    name: input.name,
    fullName: input.fullName,
    hindiName: input.hindiName ?? null,
    hindiLine: input.hindiLine ?? null,
    meaning: input.meaning ?? null,
    tagline: input.tagline ?? null,
    shortDescription: input.shortDescription,
    fullDescription: input.fullDescription ?? null,
    wearPrompt: input.wearPrompt ?? null,
    categoryId: input.categoryId,
    status: input.status,
    primaryImageUrl: input.primaryImageUrl,
    primaryImageAlt: input.primaryImageAlt ?? null,
    secondSlideImageUrl: input.secondSlideImageUrl ?? null,
    secondSlideAlt: input.secondSlideAlt ?? null,
    secondSlideLabel: input.secondSlideLabel ?? null,
    notesImageUrl: input.notesImageUrl ?? null,
    notesTagline: input.notesTagline ?? null,
    accentColor: input.accentColor ?? null,
    mistColor: input.mistColor ?? null,
    badgeTag: input.badgeTag ?? null,
    badgeIsTop: input.badgeIsTop,
    badgeDesktopHidden: input.badgeDesktopHidden,
    isWideCard: input.isWideCard,
    isFeatured: input.isFeatured,
    isBestseller: input.isBestseller,
    isNew: input.isNew,
    showInCartCrossSell: input.showInCartCrossSell,
    rating: input.rating,
    reviewCount: input.reviewCount,
    reviewsLabel: input.reviewsLabel ?? null,
    ratingAriaLabel: input.ratingAriaLabel ?? null,
    smellNoteLabel: input.smellNoteLabel ?? null,
    smellNoteTitle: input.smellNoteTitle ?? null,
    smellStrengthPercent: input.smellStrengthPercent ?? null,
    smellStrengthLabel: input.smellStrengthLabel ?? null,
    feelsLike: input.feelsLike ?? null,
    notInsideText: input.notInsideText ?? null,
    packSummaryLabel: input.packSummaryLabel ?? null,
    packSummaryStrike: input.packSummaryStrike ?? null,
    boxNudgeTitle: input.boxNudgeTitle ?? null,
    boxNudgeSubtitle: input.boxNudgeSubtitle ?? null,
    boxNudgeHref: input.boxNudgeHref ?? null,
    ugcSummaryLabel: input.ugcSummaryLabel ?? null,
    trustBadgesImageUrl: input.trustBadgesImageUrl ?? null,
    trustBadgesAlt: input.trustBadgesAlt ?? null,
    trustBadgeLabels: input.trustBadgeLabels,
    whatsappUrl: input.whatsappUrl ?? null,
    searchKeywords: input.searchKeywords,
    seoTitle: input.seoTitle ?? null,
    seoDescription: input.seoDescription ?? null,
    sortOrder: input.sortOrder,
  };
}

async function syncProductVariants(
  db: Database,
  productId: string,
  variants: UpsertProductInput["variants"],
) {
  if (variants === undefined) return;
  const existing = await db.productVariant.findMany({ where: { productId } });
  const existingIds = new Set(existing.map((v) => v.id));
  const incomingIds = new Set(
    variants
      .map((v) => v.id)
      .filter((id): id is string => Boolean(id && existingIds.has(id))),
  );

  const toDeleteIds = existing
    .filter((old) => !incomingIds.has(old.id))
    .map((old) => old.id);
  const toCreate: {
    productId: string;
    slug: string;
    externalVariantId: string | null;
    sku: string | null;
    label: string;
    quantity: number;
    unitName: string | null;
    price: number;
    compareAtPrice: number | null;
    prepaidPrice: number | null;
    pricePerUnitLabel: string | null;
    unitWord: string | null;
    description: string | null;
    freeNote: string | null;
    badge: string | null;
    tooltipTitle: string | null;
    whySummary: string | null;
    imageUrl: string | null;
    href: string | null;
    isRefillPack: boolean;
    refillScentName: string | null;
    isPerfume: boolean;
    isDefault: boolean;
    stockCount: number;
    isActive: boolean;
    sortOrder: number;
  }[] = [];
  const updateOps: Promise<unknown>[] = [];

  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    if (!v) continue;
    const data = {
      slug: v.slug,
      externalVariantId: v.externalVariantId ?? null,
      sku: v.sku ?? null,
      label: v.label,
      quantity: v.quantity,
      unitName: v.unitName ?? null,
      price: v.price,
      compareAtPrice: v.compareAtPrice ?? null,
      prepaidPrice: v.prepaidPrice ?? null,
      pricePerUnitLabel: v.pricePerUnitLabel ?? null,
      unitWord: v.unitWord ?? null,
      description: v.description ?? null,
      freeNote: v.freeNote ?? null,
      badge: v.badge ?? null,
      tooltipTitle: v.tooltipTitle ?? null,
      whySummary: v.whySummary ?? null,
      imageUrl: v.imageUrl ?? null,
      href: v.href ?? null,
      isRefillPack: v.isRefillPack,
      refillScentName: v.refillScentName ?? null,
      isPerfume: v.isPerfume,
      isDefault: v.isDefault,
      stockCount: v.stockCount,
      isActive: v.isActive,
      sortOrder: v.sortOrder ?? i,
    };

    if (v.id && existingIds.has(v.id)) {
      updateOps.push(db.productVariant.update({ where: { id: v.id }, data }));
    } else {
      toCreate.push({ productId, ...data });
    }
  }

  await Promise.all([
    ...(toDeleteIds.length > 0
      ? [db.productVariant.deleteMany({ where: { id: { in: toDeleteIds } } })]
      : []),
    ...(toCreate.length > 0 ? [db.productVariant.createMany({ data: toCreate })] : []),
    ...updateOps,
  ]);
}

async function syncProductChildren(
  db: Database,
  productId: string,
  input: UpsertProductInput,
) {
  const tasks: Promise<unknown>[] = [syncProductVariants(db, productId, input.variants)];

  if (input.media !== undefined) {
    const list = input.media;
    tasks.push(
      (async () => {
        await db.productMedia.deleteMany({ where: { productId } });
        if (list.length > 0) {
          await db.productMedia.createMany({
            data: list.map((m, i) => ({
              productId,
              role: m.role,
              url: m.url,
              thumbUrl: m.thumbUrl ?? null,
              alt: m.alt ?? null,
              width: m.width ?? null,
              height: m.height ?? null,
              sortOrder: m.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.notes !== undefined) {
    const list = input.notes;
    tasks.push(
      (async () => {
        await db.productNote.deleteMany({ where: { productId } });
        if (list.length > 0) {
          await db.productNote.createMany({
            data: list.map((n, i) => ({
              productId,
              label: n.label,
              timeLabel: n.timeLabel ?? null,
              value: n.value,
              cutoutImageUrl: n.cutoutImageUrl ?? null,
              topPercent: n.topPercent ?? null,
              sortOrder: n.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.specs !== undefined) {
    const list = input.specs;
    tasks.push(
      (async () => {
        await db.productSpec.deleteMany({ where: { productId } });
        if (list.length > 0) {
          await db.productSpec.createMany({
            data: list.map((s, i) => ({
              productId,
              kind: s.kind,
              iconKey: s.iconKey ?? null,
              label: s.label,
              value: s.value,
              scoreOutOfFive: s.scoreOutOfFive ?? null,
              ariaLabel: s.ariaLabel ?? null,
              sortOrder: s.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.ingredients !== undefined) {
    const list = input.ingredients;
    tasks.push(
      (async () => {
        await db.productIngredient.deleteMany({ where: { productId } });
        if (list.length > 0) {
          await db.productIngredient.createMany({
            data: list.map((ing, i) => ({
              productId,
              name: ing.name,
              sortOrder: ing.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.craftNotes !== undefined) {
    const list = input.craftNotes;
    tasks.push(
      (async () => {
        await db.productCraftNote.deleteMany({ where: { productId } });
        if (list.length > 0) {
          await db.productCraftNote.createMany({
            data: list.map((cn, i) => ({
              productId,
              term: cn.term,
              detail: cn.detail,
              sortOrder: cn.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.usageSteps !== undefined) {
    const list = input.usageSteps;
    tasks.push(
      (async () => {
        await db.productUsageStep.deleteMany({ where: { productId } });
        if (list.length > 0) {
          await db.productUsageStep.createMany({
            data: list.map((us, i) => ({
              productId,
              iconKey: us.iconKey,
              label: us.label,
              description: us.description ?? null,
              sortOrder: us.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.optionValueIds !== undefined) {
    const list = input.optionValueIds;
    tasks.push(
      (async () => {
        await db.productOption.deleteMany({ where: { productId } });
        const seen = new Set<string>();
        const rows: { productId: string; optionValueId: string; sortOrder: number }[] =
          [];
        for (let i = 0; i < list.length; i++) {
          const optionValueId = list[i];
          if (!optionValueId || seen.has(optionValueId)) continue;
          seen.add(optionValueId);
          rows.push({ productId, optionValueId, sortOrder: i });
        }
        if (rows.length > 0) await db.productOption.createMany({ data: rows });
      })(),
    );
  }

  if (input.collectionIds !== undefined) {
    const list = input.collectionIds;
    tasks.push(
      (async () => {
        await db.collectionProduct.deleteMany({ where: { productId } });
        const seen = new Set<string>();
        const rows: { productId: string; collectionId: string; sortOrder: number }[] = [];
        for (let i = 0; i < list.length; i++) {
          const collectionId = list[i];
          if (!collectionId || seen.has(collectionId)) continue;
          seen.add(collectionId);
          rows.push({ productId, collectionId, sortOrder: i });
        }
        if (rows.length > 0) await db.collectionProduct.createMany({ data: rows });
      })(),
    );
  }

  tasks.push(syncSeeWhyConfig(db, { productId }, input.seeWhyConfig));

  if (input.relatedFrom !== undefined) {
    const list = input.relatedFrom;
    tasks.push(
      (async () => {
        await db.productRelation.deleteMany({ where: { sourceProductId: productId } });
        const seen = new Set<string>();
        const rows: {
          sourceProductId: string;
          targetProductId: string;
          targetVariantId: string | null;
          relationType: NonNullable<
            UpsertProductInput["relatedFrom"]
          >[number]["relationType"];
          customHeading: string | null;
          customDescription: string | null;
          customPrice: number | null;
          customCompareAtPrice: number | null;
          customCtaLabel: string | null;
          customImageUrl: string | null;
          sortOrder: number;
        }[] = [];
        for (let i = 0; i < list.length; i++) {
          const rel = list[i];
          if (!rel || rel.targetProductId === productId) continue;
          const key = `${rel.targetProductId}:${rel.relationType}`;
          if (seen.has(key)) continue;
          seen.add(key);
          rows.push({
            sourceProductId: productId,
            targetProductId: rel.targetProductId,
            targetVariantId: rel.targetVariantId ?? null,
            relationType: rel.relationType,
            customHeading: rel.customHeading ?? null,
            customDescription: rel.customDescription ?? null,
            customPrice: rel.customPrice ?? null,
            customCompareAtPrice: rel.customCompareAtPrice ?? null,
            customCtaLabel: rel.customCtaLabel ?? null,
            customImageUrl: rel.customImageUrl ?? null,
            sortOrder: rel.sortOrder ?? i,
          });
        }
        if (rows.length > 0) await db.productRelation.createMany({ data: rows });
      })(),
    );
  }

  await Promise.all(tasks);
}

export async function createProduct(
  db: Database,
  input: UpsertProductInput,
): Promise<AdminProductDetail> {
  try {
    const created = await db.product.create({ data: buildProductScalarData(input) });
    await syncProductChildren(db, created.id, input);
    return getProductById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "product");
  }
}

export async function updateProduct(
  db: Database,
  id: string,
  input: UpsertProductInput,
): Promise<AdminProductDetail> {
  try {
    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Product not found");

    await db.product.update({ where: { id }, data: buildProductScalarData(input) });
    await syncProductChildren(db, id, input);
    return getProductById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "product");
  }
}

export async function patchProductQuick(
  db: Database,
  id: string,
  patch: {
    status?: AdminProductDetail["status"];
    isFeatured?: boolean;
    isBestseller?: boolean;
    isNew?: boolean;
    showInCartCrossSell?: boolean;
  },
): Promise<AdminProductDetail> {
  try {
    await db.product.update({ where: { id }, data: patch });
    return getProductById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "product");
  }
}

export async function deleteProduct(db: Database, id: string) {
  try {
    await db.product.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "product");
  }
}

import type { Database } from "@repo/db";
import type {
  AdminCategoryRecord,
  AdminCategoryUpsertInput,
  AdminProductDetail,
  AdminProductListItem,
  AdminProductStatus,
  AdminProductUpsertInput,
} from "@repo/shared";
import { BadRequestError, ConflictError, NotFoundError } from "../../errors/app-error.ts";
import { rethrowPrismaError, toIso } from "./admin-utils.ts";

// ============================================================================
// CATEGORIES
// ============================================================================

async function getCategoryCountMaps(db: Database): Promise<{
  primaryByCat: Map<string, number>;
  allByCat: Map<string, Set<string>>;
}> {
  const [products, links] = await Promise.all([
    db.product.findMany({
      select: { id: true, primaryCategoryId: true },
      orderBy: [{ id: "asc" }],
    }),
    db.productCategory.findMany({
      select: { categoryId: true, productId: true },
      orderBy: [{ id: "asc" }],
    }),
  ]);

  const primaryByCat = new Map<string, number>();
  const allByCat = new Map<string, Set<string>>();

  const addProductToCat = (catId: string, prodId: string) => {
    let set = allByCat.get(catId);
    if (!set) {
      set = new Set<string>();
      allByCat.set(catId, set);
    }
    set.add(prodId);
  };

  for (const prod of products) {
    primaryByCat.set(prod.primaryCategoryId, (primaryByCat.get(prod.primaryCategoryId) ?? 0) + 1);
    addProductToCat(prod.primaryCategoryId, prod.id);
  }

  for (const link of links) {
    addProductToCat(link.categoryId, link.productId);
  }

  return { primaryByCat, allByCat };
}

async function getSingleCategoryCounts(
  db: Database,
  categoryId: string,
): Promise<{ primaryProductCount: number; productCount: number }> {
  const [primaryProducts, links] = await Promise.all([
    db.product.findMany({
      where: { primaryCategoryId: categoryId },
      select: { id: true },
      orderBy: [{ id: "asc" }],
    }),
    db.productCategory.findMany({
      where: { categoryId },
      select: { productId: true },
      orderBy: [{ id: "asc" }],
    }),
  ]);

  const allSet = new Set<string>();
  for (const p of primaryProducts) allSet.add(p.id);
  for (const l of links) allSet.add(l.productId);

  return {
    primaryProductCount: primaryProducts.length,
    productCount: allSet.size,
  };
}

async function assertCategoryUnique(
  db: Database,
  params: { name: string; slug: string; excludeId?: string },
): Promise<void> {
  const [slugCollision, nameCollision] = await Promise.all([
    db.category.findFirst({
      where: {
        slug: params.slug,
        ...(params.excludeId ? { id: { not: params.excludeId } } : {}),
      },
      select: { id: true },
    }),
    db.category.findFirst({
      where: {
        name: { equals: params.name, mode: "insensitive" },
        ...(params.excludeId ? { id: { not: params.excludeId } } : {}),
      },
      select: { id: true },
    }),
  ]);

  if (nameCollision) {
    throw new ConflictError(
      "A category with that name already exists. Please choose a slightly different name.",
    );
  }
  if (slugCollision) {
    throw new ConflictError(
      "A category with that web link address already exists. Please use a slightly different name or link.",
    );
  }
}

export async function listCategories(db: Database): Promise<AdminCategoryRecord[]> {
  const [rows, { primaryByCat, allByCat }] = await Promise.all([
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    }),
    getCategoryCountMaps(db),
  ]);

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    hindiName: row.hindiName,
    description: row.description,
    imageUrl: row.imageUrl,
    showInHeader: row.showInHeader,
    showOnHome: row.showOnHome,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    primaryProductCount: primaryByCat.get(row.id) ?? 0,
    productCount: allByCat.get(row.id)?.size ?? 0,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  }));
}

export async function getCategoryById(db: Database, id: string): Promise<AdminCategoryRecord> {
  const [row, counts] = await Promise.all([
    db.category.findUnique({ where: { id } }),
    getSingleCategoryCounts(db, id),
  ]);
  if (!row) throw new NotFoundError("Category not found");

  return {
    ...row,
    primaryProductCount: counts.primaryProductCount,
    productCount: counts.productCount,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

export async function createCategory(
  db: Database,
  input: AdminCategoryUpsertInput,
): Promise<AdminCategoryRecord> {
  await assertCategoryUnique(db, { name: input.name, slug: input.slug });

  try {
    const created = await db.category.create({
      data: {
        slug: input.slug,
        name: input.name,
        hindiName: input.hindiName ?? null,
        description: input.description ?? null,
        imageUrl: input.imageUrl ?? null,
        showInHeader: input.showInHeader,
        showOnHome: input.showOnHome,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      ...created,
      primaryProductCount: 0,
      productCount: 0,
      createdAt: toIso(created.createdAt),
      updatedAt: toIso(created.updatedAt),
    };
  } catch (err) {
    rethrowPrismaError(err, "category");
  }
}

export async function updateCategory(
  db: Database,
  id: string,
  input: AdminCategoryUpsertInput,
): Promise<AdminCategoryRecord> {
  const existing = await db.category.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new NotFoundError("Category not found");

  await assertCategoryUnique(db, { name: input.name, slug: input.slug, excludeId: id });

  try {
    const [updated, counts] = await Promise.all([
      db.category.update({
        where: { id },
        data: {
          slug: input.slug,
          name: input.name,
          hindiName: input.hindiName ?? null,
          description: input.description ?? null,
          imageUrl: input.imageUrl ?? null,
          showInHeader: input.showInHeader,
          showOnHome: input.showOnHome,
          sortOrder: input.sortOrder,
          isActive: input.isActive,
        },
      }),
      getSingleCategoryCounts(db, id),
    ]);
    return {
      ...updated,
      primaryProductCount: counts.primaryProductCount,
      productCount: counts.productCount,
      createdAt: toIso(updated.createdAt),
      updatedAt: toIso(updated.updatedAt),
    };
  } catch (err) {
    rethrowPrismaError(err, "category");
  }
}

export async function patchCategoryQuick(
  db: Database,
  id: string,
  patch: { isActive?: boolean; showInHeader?: boolean; showOnHome?: boolean },
): Promise<AdminCategoryRecord> {
  try {
    const [updated, counts] = await Promise.all([
      db.category.update({
        where: { id },
        data: {
          ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
          ...(patch.showInHeader !== undefined ? { showInHeader: patch.showInHeader } : {}),
          ...(patch.showOnHome !== undefined ? { showOnHome: patch.showOnHome } : {}),
        },
      }),
      getSingleCategoryCounts(db, id),
    ]);
    return {
      ...updated,
      primaryProductCount: counts.primaryProductCount,
      productCount: counts.productCount,
      createdAt: toIso(updated.createdAt),
      updatedAt: toIso(updated.updatedAt),
    };
  } catch (err) {
    rethrowPrismaError(err, "category");
  }
}

export async function deleteCategory(
  db: Database,
  id: string,
  reassignToCategoryId?: string,
): Promise<{ deleted: true; id: string }> {
  const existing = await db.category.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!existing) throw new NotFoundError("Category not found");

  const primaryProducts = await db.product.findMany({
    where: { primaryCategoryId: id },
    select: { id: true },
    orderBy: [{ id: "asc" }],
  });

  if (primaryProducts.length > 0) {
    if (!reassignToCategoryId) {
      throw new ConflictError(
        `Cannot delete "${existing.name}" because ${primaryProducts.length} product${primaryProducts.length === 1 ? " uses" : "s use"} it as their primary category. Choose a replacement category first.`,
      );
    }
    if (reassignToCategoryId === id) {
      throw new BadRequestError("Please select a different replacement category.");
    }

    const targetCategory = await db.category.findUnique({
      where: { id: reassignToCategoryId },
      select: { id: true },
    });
    if (!targetCategory) {
      throw new NotFoundError("Selected replacement category could not be found.");
    }

    await db.productCategory.createMany({
      data: primaryProducts.map((p) => ({
        productId: p.id,
        categoryId: reassignToCategoryId,
        sortOrder: 0,
      })),
      skipDuplicates: true,
    });

    await db.product.updateMany({
      where: { primaryCategoryId: id },
      data: { primaryCategoryId: reassignToCategoryId },
    });
  }

  try {
    await db.category.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "category");
  }
}

// ============================================================================
// PRODUCTS (Incense Sticks & Multi-Packs)
// ============================================================================

function mergeProductCategoryRefs(
  primaryCategory: { id: string; slug: string; name: string },
  links: Array<{ category: { id: string; slug: string; name: string } }>,
): {
  additionalCategoryIds: string[];
  categoryIds: string[];
  categoryNames: string[];
} {
  const additionalCategoryIds: string[] = [];
  const categoryIds: string[] = [primaryCategory.id];
  const categoryNames: string[] = [primaryCategory.name];
  const seen = new Set<string>([primaryCategory.id]);

  for (const link of links) {
    const cat = link.category;
    if (seen.has(cat.id)) continue;
    seen.add(cat.id);
    additionalCategoryIds.push(cat.id);
    categoryIds.push(cat.id);
    categoryNames.push(cat.name);
  }

  return { additionalCategoryIds, categoryIds, categoryNames };
}

export async function listProducts(db: Database): Promise<AdminProductListItem[]> {
  const rows = await db.product.findMany({
    include: {
      primaryCategory: { select: { id: true, slug: true, name: true } },
      categories: {
        include: { category: { select: { id: true, slug: true, name: true } } },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      variants: {
        select: { price: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      media: {
        where: { role: "PRIMARY" },
        select: { url: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        take: 1,
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
  });

  return rows.map((row) => {
    const prices = row.variants.map((v) => v.price);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const { additionalCategoryIds, categoryIds, categoryNames } = mergeProductCategoryRefs(
      row.primaryCategory,
      row.categories,
    );

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      shortTitle: row.shortTitle,
      hindiName: row.hindiName,
      subtitle: row.subtitle,
      scentGroup: row.scentGroup,
      badge: row.badge,
      status: row.status,
      isBestseller: row.isBestseller,
      showOnHome: row.showOnHome,
      sortOrder: row.sortOrder,
      primaryImage: row.media[0]?.url ?? "",
      minPrice,
      maxPrice,
      variantCount: row.variants.length,
      primaryCategoryId: row.primaryCategory.id,
      primaryCategoryName: row.primaryCategory.name,
      primaryCategorySlug: row.primaryCategory.slug,
      additionalCategoryIds,
      categoryIds,
      categoryNames,
      updatedAt: toIso(row.updatedAt),
    };
  });
}

export async function getProductById(db: Database, id: string): Promise<AdminProductDetail> {
  const row = await db.product.findUnique({
    where: { id },
    include: {
      primaryCategory: { select: { id: true, slug: true, name: true } },
      categories: {
        include: { category: { select: { id: true, slug: true, name: true } } },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      variants: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      media: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      notes: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      specs: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      ingredients: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      craftNotes: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      usageSteps: { orderBy: [{ stepNumber: "asc" }, { id: "asc" }] },
    },
  });

  if (!row) throw new NotFoundError("Product not found");

  const { additionalCategoryIds, categoryIds } = mergeProductCategoryRefs(
    row.primaryCategory,
    row.categories,
  );

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortTitle: row.shortTitle,
    hindiName: row.hindiName,
    subtitle: row.subtitle,
    description: row.description,
    quote: row.quote,
    scentGroup: row.scentGroup,
    badge: row.badge,
    burnTime: row.burnTime,
    stickLength: row.stickLength,
    netWeight: row.netWeight,
    cardBgColor: row.cardBgColor,
    status: row.status,
    isBestseller: row.isBestseller,
    showOnHome: row.showOnHome,
    sortOrder: row.sortOrder,
    ratingAvg: row.ratingAvg,
    ratingCount: row.ratingCount,
    primaryCategoryId: row.primaryCategory.id,
    primaryCategoryName: row.primaryCategory.name,
    primaryCategorySlug: row.primaryCategory.slug,
    additionalCategoryIds,
    categoryIds,
    variants: row.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      title: v.title,
      stickCount: v.stickCount,
      weightGrams: v.weightGrams,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      stockCount: v.stockCount,
      isDefault: v.isDefault,
      sortOrder: v.sortOrder,
      isActive: v.isActive,
    })),
    media: row.media.map((m) => ({
      id: m.id,
      role: m.role,
      url: m.url,
      altText: m.altText,
      sortOrder: m.sortOrder,
    })),
    notes: row.notes.map((n) => ({
      id: n.id,
      stage: n.stage,
      title: n.title,
      description: n.description,
      sortOrder: n.sortOrder,
    })),
    specs: row.specs.map((s) => ({
      id: s.id,
      kind: s.kind,
      label: s.label,
      value: s.value,
      score: s.score,
      iconName: s.iconName,
      sortOrder: s.sortOrder,
    })),
    ingredients: row.ingredients.map((i) => ({
      id: i.id,
      name: i.name,
      role: i.role,
      origin: i.origin,
      description: i.description,
      sortOrder: i.sortOrder,
    })),
    craftNotes: row.craftNotes.map((c) => ({
      id: c.id,
      title: c.title,
      body: c.body,
      iconName: c.iconName,
      sortOrder: c.sortOrder,
    })),
    usageSteps: row.usageSteps.map((u) => ({
      id: u.id,
      stepNumber: u.stepNumber,
      title: u.title,
      instruction: u.instruction,
    })),
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

async function assertProductWriteValid(
  db: Database,
  input: AdminProductUpsertInput,
  excludeProductId?: string,
): Promise<void> {
  const allCatIds = Array.from(new Set([input.primaryCategoryId, ...input.additionalCategoryIds]));
  const skus = input.variants.map((v) => v.sku.trim());

  const [foundCats, slugCollision, skuCollisions] = await Promise.all([
    db.category.findMany({
      where: { id: { in: allCatIds } },
      select: { id: true },
      orderBy: [{ id: "asc" }],
    }),
    db.product.findFirst({
      where: {
        slug: input.slug,
        ...(excludeProductId ? { id: { not: excludeProductId } } : {}),
      },
      select: { id: true },
    }),
    db.productVariant.findMany({
      where: {
        sku: { in: skus },
        ...(excludeProductId ? { productId: { not: excludeProductId } } : {}),
      },
      include: { product: { select: { name: true } } },
      orderBy: [{ id: "asc" }],
      take: 1,
    }),
  ]);

  if (foundCats.length !== allCatIds.length) {
    throw new BadRequestError(
      "Selected category no longer exists. Please refresh and choose an available category.",
    );
  }
  if (slugCollision) {
    throw new ConflictError(
      "A product with that name or web link already exists. Please try a slightly different name.",
    );
  }
  const firstSkuCollision = skuCollisions[0];
  if (firstSkuCollision) {
    throw new ConflictError(
      `Pack item code "${firstSkuCollision.sku}" is already used by "${firstSkuCollision.product.name}". Please use a unique code.`,
    );
  }
}

async function syncProductVariants(
  db: Database,
  productId: string,
  inputVariants: AdminProductUpsertInput["variants"],
): Promise<void> {
  const existingRows = await db.productVariant.findMany({
    where: { productId },
    select: { id: true },
    orderBy: [{ id: "asc" }],
  });
  const existingIds = new Set(existingRows.map((r) => r.id));

  const firstDefaultIdx = inputVariants.findIndex((v) => v.isDefault);
  const resolvedDefaultIdx = firstDefaultIdx >= 0 ? firstDefaultIdx : 0;

  const keptIds = new Set<string>();
  const toUpdate: Array<{
    id: string;
    sku: string;
    title: string;
    stickCount: number | null;
    weightGrams: number | null;
    price: number;
    compareAtPrice: number | null;
    stockCount: number;
    isDefault: boolean;
    sortOrder: number;
    isActive: boolean;
  }> = [];
  const toCreate: Array<{
    productId: string;
    sku: string;
    title: string;
    stickCount: number | null;
    weightGrams: number | null;
    price: number;
    compareAtPrice: number | null;
    stockCount: number;
    isDefault: boolean;
    sortOrder: number;
    isActive: boolean;
  }> = [];

  inputVariants.forEach((v, idx) => {
    const baseData = {
      sku: v.sku.trim(),
      title: v.title,
      stickCount: v.stickCount ?? null,
      weightGrams: v.weightGrams ?? null,
      price: v.price,
      compareAtPrice: v.compareAtPrice ?? null,
      stockCount: v.stockCount,
      isDefault: idx === resolvedDefaultIdx,
      sortOrder: v.sortOrder ?? idx,
      isActive: v.isActive,
    };

    if (v.id && existingIds.has(v.id)) {
      keptIds.add(v.id);
      toUpdate.push({ id: v.id, ...baseData });
    } else {
      toCreate.push({ productId, ...baseData });
    }
  });

  const removedIds = existingRows.map((r) => r.id).filter((id) => !keptIds.has(id));

  if (removedIds.length > 0) {
    await db.productVariant.deleteMany({
      where: { productId, id: { in: removedIds } },
    });
  }

  for (const item of toUpdate) {
    const { id, ...data } = item;
    await db.productVariant.update({ where: { id }, data });
  }

  if (toCreate.length > 0) {
    await db.productVariant.createMany({ data: toCreate });
  }
}

async function replaceProductChildren(
  db: Database,
  productId: string,
  input: AdminProductUpsertInput,
): Promise<void> {
  await Promise.all([
    db.productCategory.deleteMany({ where: { productId } }),
    db.productMedia.deleteMany({ where: { productId } }),
    db.productNote.deleteMany({ where: { productId } }),
    db.productSpec.deleteMany({ where: { productId } }),
    db.productIngredient.deleteMany({ where: { productId } }),
    db.productCraftNote.deleteMany({ where: { productId } }),
    db.productUsageStep.deleteMany({ where: { productId } }),
  ]);

  const orderedCatIds = Array.from(
    new Set([
      input.primaryCategoryId,
      ...input.additionalCategoryIds.filter((cId) => cId !== input.primaryCategoryId),
    ]),
  );

  const ops: Promise<unknown>[] = [
    syncProductVariants(db, productId, input.variants),
    db.productCategory.createMany({
      data: orderedCatIds.map((categoryId, sortOrder) => ({
        productId,
        categoryId,
        sortOrder,
      })),
    }),
    db.productMedia.createMany({
      data: input.media.map((m, idx) => ({
        productId,
        role: m.role,
        url: m.url,
        altText: m.altText ?? null,
        sortOrder: m.sortOrder ?? idx,
      })),
    }),
  ];

  if (input.notes.length > 0) {
    ops.push(
      db.productNote.createMany({
        data: input.notes.map((n, idx) => ({
          productId,
          stage: n.stage,
          title: n.title,
          description: n.description ?? null,
          sortOrder: n.sortOrder ?? idx,
        })),
      }),
    );
  }

  if (input.specs.length > 0) {
    ops.push(
      db.productSpec.createMany({
        data: input.specs.map((s, idx) => ({
          productId,
          kind: s.kind,
          label: s.label,
          value: s.value ?? null,
          score: s.score ?? null,
          iconName: s.iconName ?? null,
          sortOrder: s.sortOrder ?? idx,
        })),
      }),
    );
  }

  if (input.ingredients.length > 0) {
    ops.push(
      db.productIngredient.createMany({
        data: input.ingredients.map((i, idx) => ({
          productId,
          name: i.name,
          role: i.role,
          origin: i.origin ?? null,
          description: i.description ?? null,
          sortOrder: i.sortOrder ?? idx,
        })),
      }),
    );
  }

  if (input.craftNotes.length > 0) {
    ops.push(
      db.productCraftNote.createMany({
        data: input.craftNotes.map((c, idx) => ({
          productId,
          title: c.title,
          body: c.body,
          iconName: c.iconName ?? null,
          sortOrder: c.sortOrder ?? idx,
        })),
      }),
    );
  }

  if (input.usageSteps.length > 0) {
    ops.push(
      db.productUsageStep.createMany({
        data: input.usageSteps.map((u, idx) => ({
          productId,
          stepNumber: u.stepNumber || idx + 1,
          title: u.title,
          instruction: u.instruction,
        })),
      }),
    );
  }

  await Promise.all(ops);
}

export async function createProduct(
  db: Database,
  input: AdminProductUpsertInput,
): Promise<AdminProductDetail> {
  await assertProductWriteValid(db, input);

  let createdId: string | null = null;
  try {
    const created = await db.product.create({
      data: {
        slug: input.slug,
        name: input.name,
        shortTitle: input.shortTitle ?? null,
        hindiName: input.hindiName ?? null,
        subtitle: input.subtitle ?? null,
        description: input.description,
        quote: input.quote ?? null,
        scentGroup: input.scentGroup ?? null,
        badge: input.badge ?? null,
        burnTime: input.burnTime ?? null,
        stickLength: input.stickLength ?? null,
        netWeight: input.netWeight ?? null,
        cardBgColor: input.cardBgColor ?? null,
        status: input.status,
        isBestseller: input.isBestseller,
        showOnHome: input.showOnHome,
        sortOrder: input.sortOrder,
        primaryCategoryId: input.primaryCategoryId,
      },
    });
    createdId = created.id;
    await replaceProductChildren(db, created.id, input);
    return await getProductById(db, created.id);
  } catch (err) {
    if (createdId) {
      await db.product.delete({ where: { id: createdId } }).catch(() => {});
    }
    rethrowPrismaError(err, "product");
  }
}

export async function updateProduct(
  db: Database,
  id: string,
  input: AdminProductUpsertInput,
): Promise<AdminProductDetail> {
  const existing = await db.product.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new NotFoundError("Product not found");

  await assertProductWriteValid(db, input, id);

  try {
    await db.product.update({
      where: { id },
      data: {
        slug: input.slug,
        name: input.name,
        shortTitle: input.shortTitle ?? null,
        hindiName: input.hindiName ?? null,
        subtitle: input.subtitle ?? null,
        description: input.description,
        quote: input.quote ?? null,
        scentGroup: input.scentGroup ?? null,
        badge: input.badge ?? null,
        burnTime: input.burnTime ?? null,
        stickLength: input.stickLength ?? null,
        netWeight: input.netWeight ?? null,
        cardBgColor: input.cardBgColor ?? null,
        status: input.status,
        isBestseller: input.isBestseller,
        showOnHome: input.showOnHome,
        sortOrder: input.sortOrder,
        primaryCategoryId: input.primaryCategoryId,
      },
    });
    await replaceProductChildren(db, id, input);
    return await getProductById(db, id);
  } catch (err) {
    rethrowPrismaError(err, "product");
  }
}

export async function patchProductQuick(
  db: Database,
  id: string,
  patch: { status?: AdminProductStatus; isBestseller?: boolean; showOnHome?: boolean },
): Promise<AdminProductListItem> {
  try {
    await db.product.update({
      where: { id },
      data: {
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.isBestseller !== undefined ? { isBestseller: patch.isBestseller } : {}),
        ...(patch.showOnHome !== undefined ? { showOnHome: patch.showOnHome } : {}),
      },
    });
    const list = await listProducts(db);
    const match = list.find((p) => p.id === id);
    if (!match) throw new NotFoundError("Product not found");
    return match;
  } catch (err) {
    rethrowPrismaError(err, "product");
  }
}

export async function deleteProduct(db: Database, id: string): Promise<{ deleted: true; id: string }> {
  try {
    await db.product.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "product");
  }
}

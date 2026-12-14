import type { Database } from "@repo/db";
import type {
  AdminCategoryRecord,
  AdminCategoryUpsertInput,
  AdminProductDetail,
  AdminProductListItem,
  AdminProductStatus,
  AdminProductUpsertInput,
} from "@repo/shared";
import { NotFoundError } from "../../errors/app-error.ts";
import { rethrowPrismaError, toIso } from "./admin-utils.ts";

// ============================================================================
// CATEGORIES
// ============================================================================

export async function listCategories(db: Database): Promise<AdminCategoryRecord[]> {
  const [rows, counts] = await Promise.all([
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    }),
    db.productCategory.findMany({
      select: { categoryId: true },
      orderBy: [{ id: "asc" }],
    }),
  ]);

  const byCat = new Map<string, number>();
  for (const link of counts) {
    byCat.set(link.categoryId, (byCat.get(link.categoryId) ?? 0) + 1);
  }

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
    productCount: byCat.get(row.id) ?? 0,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  }));
}

export async function createCategory(
  db: Database,
  input: AdminCategoryUpsertInput,
): Promise<AdminCategoryRecord> {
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

  try {
    const [updated, productCount] = await Promise.all([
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
      db.productCategory.count({ where: { categoryId: id } }),
    ]);
    return {
      ...updated,
      productCount,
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
    const [updated, productCount] = await Promise.all([
      db.category.update({
        where: { id },
        data: {
          ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
          ...(patch.showInHeader !== undefined ? { showInHeader: patch.showInHeader } : {}),
          ...(patch.showOnHome !== undefined ? { showOnHome: patch.showOnHome } : {}),
        },
      }),
      db.productCategory.count({ where: { categoryId: id } }),
    ]);
    return {
      ...updated,
      productCount,
      createdAt: toIso(updated.createdAt),
      updatedAt: toIso(updated.updatedAt),
    };
  } catch (err) {
    rethrowPrismaError(err, "category");
  }
}

export async function deleteCategory(db: Database, id: string): Promise<{ deleted: true; id: string }> {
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

export async function listProducts(db: Database): Promise<AdminProductListItem[]> {
  const rows = await db.product.findMany({
    include: {
      categories: {
        include: { category: { select: { id: true, name: true } } },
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
      categoryIds: row.categories.map((c) => c.category.id),
      categoryNames: row.categories.map((c) => c.category.name),
      updatedAt: toIso(row.updatedAt),
    };
  });
}

export async function getProductById(db: Database, id: string): Promise<AdminProductDetail> {
  const row = await db.product.findUnique({
    where: { id },
    include: {
      categories: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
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
    categoryIds: row.categories.map((c) => c.categoryId),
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

async function replaceProductChildren(
  db: Database,
  productId: string,
  input: AdminProductUpsertInput,
): Promise<void> {
  await Promise.all([
    db.productCategory.deleteMany({ where: { productId } }),
    db.productVariant.deleteMany({ where: { productId } }),
    db.productMedia.deleteMany({ where: { productId } }),
    db.productNote.deleteMany({ where: { productId } }),
    db.productSpec.deleteMany({ where: { productId } }),
    db.productIngredient.deleteMany({ where: { productId } }),
    db.productCraftNote.deleteMany({ where: { productId } }),
    db.productUsageStep.deleteMany({ where: { productId } }),
  ]);

  const uniqueCatIds = Array.from(new Set(input.categoryIds));
  const ops: Promise<unknown>[] = [];

  if (uniqueCatIds.length > 0) {
    ops.push(
      db.productCategory.createMany({
        data: uniqueCatIds.map((categoryId, sortOrder) => ({ productId, categoryId, sortOrder })),
      }),
    );
  }

  const hasExplicitDefault = input.variants.some((v) => v.isDefault);
  ops.push(
    db.productVariant.createMany({
      data: input.variants.map((v, idx) => ({
        productId,
        sku: v.sku,
        title: v.title,
        stickCount: v.stickCount ?? null,
        weightGrams: v.weightGrams ?? null,
        price: v.price,
        compareAtPrice: v.compareAtPrice ?? null,
        stockCount: v.stockCount,
        isDefault: hasExplicitDefault ? v.isDefault : idx === 0,
        sortOrder: v.sortOrder ?? idx,
        isActive: v.isActive,
      })),
    }),
  );

  ops.push(
    db.productMedia.createMany({
      data: input.media.map((m, idx) => ({
        productId,
        role: m.role,
        url: m.url,
        altText: m.altText ?? null,
        sortOrder: m.sortOrder ?? idx,
      })),
    }),
  );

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
      },
    });
    await replaceProductChildren(db, created.id, input);
    return await getProductById(db, created.id);
  } catch (err) {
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

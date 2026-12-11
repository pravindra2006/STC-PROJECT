import {
  adminListQuerySchema,
  CATEGORY_LAYOUT_TYPES,
  idParamSchema,
  optionGroupListQuerySchema,
  productListQuerySchema,
  quickCategoryPatchSchema,
  quickCollectionPatchSchema,
  quickProductPatchSchema,
  upsertCategorySchema,
  upsertCollectionSchema,
  upsertOptionGroupSchema,
  upsertProductSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { z } from "zod";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";
import {
  createCategory,
  createCollection,
  createOptionGroup,
  createProduct,
  deleteCategory,
  deleteCollection,
  deleteOptionGroup,
  deleteProduct,
  getCategoryById,
  getCollectionById,
  getProductById,
  listCategories,
  listCollections,
  listOptionGroups,
  listProducts,
  patchCategoryQuick,
  patchCollectionQuick,
  patchProductQuick,
  updateCategory,
  updateCollection,
  updateOptionGroup,
  updateProduct,
} from "./catalog.service.ts";

const categoryListQuerySchema = adminListQuerySchema.extend({
  layoutType: z.enum(CATEGORY_LAYOUT_TYPES).optional(),
});

export const adminCatalogRoutes = new Hono<AppEnv>()
  // ── Products ──
  .get("/products", validate("query", productListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await listProducts(c.var.services.db, query);
    return ok(c, result);
  })
  .get("/products/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const product = await getProductById(c.var.services.db, id);
    return ok(c, product);
  })
  .post("/products", validate("json", upsertProductSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createProduct(c.var.services.db, input);
    await c.var.services.cache.invalidate(
      "catalog",
      "products",
      "categories",
      "collections",
      "pages",
      "offers",
      "navigation",
    );
    return ok(c, created, 201);
  })
  .put(
    "/products/:id",
    validate("param", idParamSchema),
    validate("json", upsertProductSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateProduct(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(
        "catalog",
        "products",
        "categories",
        "collections",
        "pages",
        "offers",
        "navigation",
      );
      return ok(c, updated);
    },
  )
  .patch(
    "/products/:id/quick",
    validate("param", idParamSchema),
    validate("json", quickProductPatchSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const patch = c.req.valid("json");
      const updated = await patchProductQuick(c.var.services.db, id, patch);
      await c.var.services.cache.invalidate(
        "catalog",
        "products",
        "categories",
        "collections",
        "pages",
        "offers",
        "navigation",
      );
      return ok(c, updated);
    },
  )
  .delete("/products/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteProduct(c.var.services.db, id);
    await c.var.services.cache.invalidate(
      "catalog",
      "products",
      "categories",
      "collections",
      "pages",
      "offers",
      "navigation",
    );
    return ok(c, result);
  })

  // ── Categories ──
  .get("/categories", validate("query", categoryListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await listCategories(c.var.services.db, query);
    return ok(c, result);
  })
  .get("/categories/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const category = await getCategoryById(c.var.services.db, id);
    return ok(c, category);
  })
  .post("/categories", validate("json", upsertCategorySchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createCategory(c.var.services.db, input);
    await c.var.services.cache.invalidate("catalog", "categories", "navigation", "pages");
    return ok(c, created, 201);
  })
  .put(
    "/categories/:id",
    validate("param", idParamSchema),
    validate("json", upsertCategorySchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateCategory(c.var.services.db, id, input);
      await c.var.services.cache.invalidate("catalog", "categories", "navigation", "pages");
      return ok(c, updated);
    },
  )
  .patch(
    "/categories/:id/quick",
    validate("param", idParamSchema),
    validate("json", quickCategoryPatchSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const patch = c.req.valid("json");
      const updated = await patchCategoryQuick(c.var.services.db, id, patch);
      await c.var.services.cache.invalidate("catalog", "categories", "navigation", "pages");
      return ok(c, updated);
    },
  )
  .delete("/categories/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteCategory(c.var.services.db, id);
    await c.var.services.cache.invalidate("catalog", "categories", "navigation", "pages");
    return ok(c, result);
  })

  // ── Collections ──
  .get("/collections", validate("query", adminListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await listCollections(c.var.services.db, query);
    return ok(c, result);
  })
  .get("/collections/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const collection = await getCollectionById(c.var.services.db, id);
    return ok(c, collection);
  })
  .post("/collections", validate("json", upsertCollectionSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createCollection(c.var.services.db, input);
    await c.var.services.cache.invalidate("catalog", "collections", "navigation", "pages");
    return ok(c, created, 201);
  })
  .put(
    "/collections/:id",
    validate("param", idParamSchema),
    validate("json", upsertCollectionSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateCollection(c.var.services.db, id, input);
      await c.var.services.cache.invalidate("catalog", "collections", "navigation", "pages");
      return ok(c, updated);
    },
  )
  .patch(
    "/collections/:id/quick",
    validate("param", idParamSchema),
    validate("json", quickCollectionPatchSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const patch = c.req.valid("json");
      const updated = await patchCollectionQuick(c.var.services.db, id, patch);
      await c.var.services.cache.invalidate("catalog", "collections", "navigation", "pages");
      return ok(c, updated);
    },
  )
  .delete("/collections/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteCollection(c.var.services.db, id);
    await c.var.services.cache.invalidate("catalog", "collections", "navigation", "pages");
    return ok(c, result);
  })

  // ── Options & Facets ──
  .get("/options", validate("query", optionGroupListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const items = await listOptionGroups(c.var.services.db, query);
    return ok(c, { items });
  })
  .post("/options", validate("json", upsertOptionGroupSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createOptionGroup(c.var.services.db, input);
    await c.var.services.cache.invalidate("catalog", "categories", "offers");
    return ok(c, created, 201);
  })
  .put(
    "/options/:id",
    validate("param", idParamSchema),
    validate("json", upsertOptionGroupSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateOptionGroup(c.var.services.db, id, input);
      await c.var.services.cache.invalidate("catalog", "categories", "offers");
      return ok(c, updated);
    },
  )
  .delete("/options/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteOptionGroup(c.var.services.db, id);
    await c.var.services.cache.invalidate("catalog", "categories", "offers");
    return ok(c, result);
  });

import {
  ADMIN_PRODUCT_STATUSES,
  adminCategoryDeleteQuerySchema,
  adminCategoryUpsertSchema,
  adminProductUpsertSchema,
  idParamSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { z } from "zod";
import { CACHE_NAMESPACES } from "../../lib/cache-namespaces.ts";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getCategoryById,
  getProductById,
  listCategories,
  listProducts,
  patchCategoryQuick,
  patchProductQuick,
  updateCategory,
  updateProduct,
} from "./catalog.service.ts";

const quickProductPatchSchema = z.object({
  status: z.enum(ADMIN_PRODUCT_STATUSES).optional(),
  isBestseller: z.boolean().optional(),
  showOnHome: z.boolean().optional(),
});

const quickCategoryPatchSchema = z.object({
  isActive: z.boolean().optional(),
  showInHeader: z.boolean().optional(),
  showOnHome: z.boolean().optional(),
});

export const adminCatalogRoutes = new Hono<AppEnv>()
  // ── Products ──
  .get("/products", async (c) => {
    const items = await listProducts(c.var.services.db);
    return ok(c, { items });
  })
  .get("/products/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const product = await getProductById(c.var.services.db, id);
    return ok(c, product);
  })
  .post("/products", validate("json", adminProductUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createProduct(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PRODUCT);
    return ok(c, created, 201);
  })
  .put(
    "/products/:id",
    validate("param", idParamSchema),
    validate("json", adminProductUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateProduct(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PRODUCT);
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
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PRODUCT);
      return ok(c, updated);
    },
  )
  .delete("/products/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteProduct(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PRODUCT);
    return ok(c, result);
  })

  // ── Categories ──
  .get("/categories", async (c) => {
    const items = await listCategories(c.var.services.db);
    return ok(c, { items });
  })
  .get("/categories/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const category = await getCategoryById(c.var.services.db, id);
    return ok(c, category);
  })
  .post("/categories", validate("json", adminCategoryUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createCategory(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.CATEGORY);
    return ok(c, created, 201);
  })
  .put(
    "/categories/:id",
    validate("param", idParamSchema),
    validate("json", adminCategoryUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateCategory(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.CATEGORY);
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
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.CATEGORY);
      return ok(c, updated);
    },
  )
  .delete(
    "/categories/:id",
    validate("param", idParamSchema),
    validate("query", adminCategoryDeleteQuerySchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const { reassignTo } = c.req.valid("query");
      const result = await deleteCategory(c.var.services.db, id, reassignTo);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.CATEGORY);
      return ok(c, result);
    },
  );

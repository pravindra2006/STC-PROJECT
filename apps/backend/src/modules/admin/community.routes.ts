import {
  adminFaqUpsertSchema,
  adminReviewUpdateSchema,
  adminUserRoleUpdateSchema,
  idParamSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { UnauthorizedError } from "../../errors/app-error.ts";
import { CACHE_NAMESPACES } from "../../lib/cache-namespaces.ts";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";
import {
  createFaq,
  deleteFaq,
  deleteReview,
  listFaqs,
  listReviews,
  listUsers,
  updateFaq,
  updateReview,
  updateUserRole,
} from "./community.service.ts";

export const adminCommunityRoutes = new Hono<AppEnv>()
  .get("/reviews", async (c) => {
    const items = await listReviews(c.var.services.db);
    return ok(c, { items });
  })
  .patch(
    "/reviews/:id",
    validate("param", idParamSchema),
    validate("json", adminReviewUpdateSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateReview(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.REVIEW);
      return ok(c, updated);
    },
  )
  .delete("/reviews/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteReview(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.REVIEW);
    return ok(c, result);
  })
  .get("/faqs", async (c) => {
    const items = await listFaqs(c.var.services.db);
    return ok(c, { items });
  })
  .post("/faqs", validate("json", adminFaqUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createFaq(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.FAQ);
    return ok(c, created, 201);
  })
  .put(
    "/faqs/:id",
    validate("param", idParamSchema),
    validate("json", adminFaqUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateFaq(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.FAQ);
      return ok(c, updated);
    },
  )
  .delete("/faqs/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteFaq(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.FAQ);
    return ok(c, result);
  })
  .get("/users", async (c) => {
    const items = await listUsers(c.var.services.db);
    return ok(c, { items });
  })
  .patch(
    "/users/:id/role",
    validate("param", idParamSchema),
    validate("json", adminUserRoleUpdateSchema),
    async (c) => {
      const actor = c.var.user;
      if (!actor) throw new UnauthorizedError("Authentication required");
      const { id } = c.req.valid("param");
      const { role } = c.req.valid("json");
      const updated = await updateUserRole(c.var.services.db, actor.id, id, role);
      return ok(c, updated);
    },
  );

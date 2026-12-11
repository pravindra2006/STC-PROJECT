import {
  faqListQuerySchema,
  idParamSchema,
  quickReviewPatchSchema,
  reviewListQuerySchema,
  updateUserRoleSchema,
  upsertFaqSchema,
  upsertReviewSchema,
  userListQuerySchema,
} from "@repo/shared";
import { Hono } from "hono";
import { UnauthorizedError } from "../../errors/app-error.ts";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";
import {
  createFaq,
  createReview,
  deleteFaq,
  deleteReview,
  listFaqs,
  listReviews,
  listUsers,
  patchReviewQuick,
  updateFaq,
  updateReview,
  updateUserRole,
} from "./community.service.ts";

export const adminCommunityRoutes = new Hono<AppEnv>()
  // ── Reviews ──
  .get("/reviews", validate("query", reviewListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await listReviews(c.var.services.db, query);
    return ok(c, result);
  })
  .post("/reviews", validate("json", upsertReviewSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createReview(c.var.services.db, input);
    await c.var.services.cache.invalidate(
      "reviews",
      "catalog",
      "products",
      "categories",
      "pages",
      "offers",
    );
    return ok(c, created, 201);
  })
  .put(
    "/reviews/:id",
    validate("param", idParamSchema),
    validate("json", upsertReviewSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateReview(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(
      "reviews",
      "catalog",
      "products",
      "categories",
      "pages",
      "offers",
    );
      return ok(c, updated);
    },
  )
  .patch(
    "/reviews/:id/quick",
    validate("param", idParamSchema),
    validate("json", quickReviewPatchSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const patch = c.req.valid("json");
      const updated = await patchReviewQuick(c.var.services.db, id, patch);
      await c.var.services.cache.invalidate(
      "reviews",
      "catalog",
      "products",
      "categories",
      "pages",
      "offers",
    );
      return ok(c, updated);
    },
  )
  .delete("/reviews/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteReview(c.var.services.db, id);
    await c.var.services.cache.invalidate(
      "reviews",
      "catalog",
      "products",
      "categories",
      "pages",
      "offers",
    );
    return ok(c, result);
  })

  // ── FAQs ──
  .get("/faqs", validate("query", faqListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await listFaqs(c.var.services.db, query);
    return ok(c, result);
  })
  .post("/faqs", validate("json", upsertFaqSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createFaq(c.var.services.db, input);
    await c.var.services.cache.invalidate(
      "faqs",
      "catalog",
      "offers",
      "products",
      "categories",
    );
    return ok(c, created, 201);
  })
  .put(
    "/faqs/:id",
    validate("param", idParamSchema),
    validate("json", upsertFaqSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateFaq(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(
      "faqs",
      "catalog",
      "offers",
      "products",
      "categories",
    );
      return ok(c, updated);
    },
  )
  .delete("/faqs/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteFaq(c.var.services.db, id);
    await c.var.services.cache.invalidate(
      "faqs",
      "catalog",
      "offers",
      "products",
      "categories",
    );
    return ok(c, result);
  })

  // ── Users ──
  .get("/users", validate("query", userListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await listUsers(c.var.services.db, query);
    return ok(c, result);
  })
  .patch(
    "/users/:id/role",
    validate("param", idParamSchema),
    validate("json", updateUserRoleSchema),
    async (c) => {
      const actor = c.var.user;
      if (!actor) throw new UnauthorizedError();
      const { id } = c.req.valid("param");
      const { role } = c.req.valid("json");
      const updated = await updateUserRole(c.var.services.db, id, role, actor.id);
      return ok(c, updated);
    },
  );

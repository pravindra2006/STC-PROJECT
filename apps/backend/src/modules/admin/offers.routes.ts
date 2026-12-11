import {
  adminListQuerySchema,
  idParamSchema,
  OFFER_TYPES,
  quickOfferPatchSchema,
  upsertOfferSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { z } from "zod";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";
import {
  createOffer,
  deleteOffer,
  getOfferById,
  listOffers,
  patchOfferQuick,
  updateOffer,
} from "./offers.service.ts";

const offerListQuerySchema = adminListQuerySchema.extend({
  offerType: z.enum(OFFER_TYPES).optional(),
  isActive: z.enum(["true", "false"]).optional(),
});

export const adminOffersRoutes = new Hono<AppEnv>()
  .get("/offers", validate("query", offerListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await listOffers(c.var.services.db, query);
    return ok(c, result);
  })
  .get("/offers/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const offer = await getOfferById(c.var.services.db, id);
    return ok(c, offer);
  })
  .post("/offers", validate("json", upsertOfferSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createOffer(c.var.services.db, input);
    await c.var.services.cache.invalidate("offers", "catalog", "categories", "pages");
    return ok(c, created, 201);
  })
  .put(
    "/offers/:id",
    validate("param", idParamSchema),
    validate("json", upsertOfferSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateOffer(c.var.services.db, id, input);
      await c.var.services.cache.invalidate("offers", "catalog", "categories", "pages");
      return ok(c, updated);
    },
  )
  .patch(
    "/offers/:id/quick",
    validate("param", idParamSchema),
    validate("json", quickOfferPatchSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const { isActive } = c.req.valid("json");
      const updated = await patchOfferQuick(c.var.services.db, id, isActive);
      await c.var.services.cache.invalidate("offers", "catalog", "categories", "pages");
      return ok(c, updated);
    },
  )
  .delete("/offers/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteOffer(c.var.services.db, id);
    await c.var.services.cache.invalidate("offers", "catalog", "categories", "pages");
    return ok(c, result);
  });

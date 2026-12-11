import {
  announcementListQuerySchema,
  idParamSchema,
  marqueeListQuerySchema,
  NAV_LOCATIONS,
  trustFactListQuerySchema,
  updateSiteSettingsSchema,
  upsertAnnouncementSchema,
  upsertCarouselSlideSchema,
  upsertMarqueeItemSchema,
  upsertNavMenuGroupSchema,
  upsertPageConfigSchema,
  upsertPageSectionSchema,
  upsertSocialLinkSchema,
  upsertTrustFactSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { z } from "zod";
import { CACHE_NAMESPACES } from "../../lib/cache-namespaces.ts";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";
import {
  createAnnouncement,
  createCarouselSlide,
  createMarqueeItem,
  createNavMenuGroup,
  createPageConfig,
  createPageSection,
  createSocialLink,
  createTrustFact,
  deleteAnnouncement,
  deleteCarouselSlide,
  deleteMarqueeItem,
  deleteNavMenuGroup,
  deletePageConfig,
  deletePageSection,
  deleteSocialLink,
  deleteTrustFact,
  getSiteSettings,
  listAnnouncements,
  listCarouselSlides,
  listMarqueeItems,
  listNavMenuGroups,
  listPages,
  listSocialLinks,
  listTrustFacts,
  patchAnnouncementQuick,
  updateAnnouncement,
  updateCarouselSlide,
  updateMarqueeItem,
  updateNavMenuGroup,
  updatePageConfig,
  updatePageSection,
  updateSiteSettings,
  updateSocialLink,
  updateTrustFact,
} from "./cms.service.ts";

const navQuerySchema = z.object({
  location: z.enum(NAV_LOCATIONS).optional(),
});

const quickActiveSchema = z.object({
  isActive: z.boolean(),
});

export const adminCmsRoutes = new Hono<AppEnv>()
  // ── Site Settings ──
  .get("/settings", async (c) => {
    const settings = await getSiteSettings(c.var.services.db);
    return ok(c, settings);
  })
  .put("/settings", validate("json", updateSiteSettingsSchema), async (c) => {
    const input = c.req.valid("json");
    const updated = await updateSiteSettings(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.SETTINGS);
    return ok(c, updated);
  })

  // ── Announcements ──
  .get("/announcements", validate("query", announcementListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const items = await listAnnouncements(c.var.services.db, query);
    return ok(c, { items });
  })
  .post("/announcements", validate("json", upsertAnnouncementSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createAnnouncement(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.ANNOUNCEMENT);
    return ok(c, created, 201);
  })
  .put(
    "/announcements/:id",
    validate("param", idParamSchema),
    validate("json", upsertAnnouncementSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateAnnouncement(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.ANNOUNCEMENT);
      return ok(c, updated);
    },
  )
  .patch(
    "/announcements/:id/quick",
    validate("param", idParamSchema),
    validate("json", quickActiveSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const { isActive } = c.req.valid("json");
      const updated = await patchAnnouncementQuick(c.var.services.db, id, isActive);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.ANNOUNCEMENT);
      return ok(c, updated);
    },
  )
  .delete("/announcements/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteAnnouncement(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.ANNOUNCEMENT);
    return ok(c, result);
  })

  // ── Marquees ──
  .get("/marquees", validate("query", marqueeListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const items = await listMarqueeItems(c.var.services.db, query);
    return ok(c, { items });
  })
  .post("/marquees", validate("json", upsertMarqueeItemSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createMarqueeItem(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.MARQUEE);
    return ok(c, created, 201);
  })
  .put(
    "/marquees/:id",
    validate("param", idParamSchema),
    validate("json", upsertMarqueeItemSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateMarqueeItem(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.MARQUEE);
      return ok(c, updated);
    },
  )
  .delete("/marquees/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteMarqueeItem(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.MARQUEE);
    return ok(c, result);
  })

  // ── Trust Facts ──
  .get("/trust-facts", validate("query", trustFactListQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const items = await listTrustFacts(c.var.services.db, query);
    return ok(c, { items });
  })
  .post("/trust-facts", validate("json", upsertTrustFactSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createTrustFact(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.TRUST_AND_SOCIAL);
    return ok(c, created, 201);
  })
  .put(
    "/trust-facts/:id",
    validate("param", idParamSchema),
    validate("json", upsertTrustFactSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateTrustFact(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.TRUST_AND_SOCIAL);
      return ok(c, updated);
    },
  )
  .delete("/trust-facts/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteTrustFact(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.TRUST_AND_SOCIAL);
    return ok(c, result);
  })

  // ── Social Links ──
  .get("/social-links", async (c) => {
    const items = await listSocialLinks(c.var.services.db);
    return ok(c, { items });
  })
  .post("/social-links", validate("json", upsertSocialLinkSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createSocialLink(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.TRUST_AND_SOCIAL);
    return ok(c, created, 201);
  })
  .put(
    "/social-links/:id",
    validate("param", idParamSchema),
    validate("json", upsertSocialLinkSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateSocialLink(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.TRUST_AND_SOCIAL);
      return ok(c, updated);
    },
  )
  .delete("/social-links/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteSocialLink(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.TRUST_AND_SOCIAL);
    return ok(c, result);
  })

  // ── Pages & Sections ──
  .get("/pages", async (c) => {
    const items = await listPages(c.var.services.db);
    return ok(c, { items });
  })
  .post("/pages", validate("json", upsertPageConfigSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createPageConfig(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
    return ok(c, created, 201);
  })
  .put(
    "/pages/:id",
    validate("param", idParamSchema),
    validate("json", upsertPageConfigSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updatePageConfig(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
      return ok(c, updated);
    },
  )
  .delete("/pages/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deletePageConfig(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
    return ok(c, result);
  })
  .post("/sections", validate("json", upsertPageSectionSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createPageSection(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
    return ok(c, created, 201);
  })
  .put(
    "/sections/:id",
    validate("param", idParamSchema),
    validate("json", upsertPageSectionSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updatePageSection(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
      return ok(c, updated);
    },
  )
  .delete("/sections/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deletePageSection(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
    return ok(c, result);
  })

  // ── Carousel Slides ──
  .get("/carousel", async (c) => {
    const items = await listCarouselSlides(c.var.services.db);
    return ok(c, { items });
  })
  .post("/carousel", validate("json", upsertCarouselSlideSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createCarouselSlide(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
    return ok(c, created, 201);
  })
  .put(
    "/carousel/:id",
    validate("param", idParamSchema),
    validate("json", upsertCarouselSlideSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateCarouselSlide(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
      return ok(c, updated);
    },
  )
  .delete("/carousel/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteCarouselSlide(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.PAGE);
    return ok(c, result);
  })

  // ── Navigation ──
  .get("/navigation", validate("query", navQuerySchema), async (c) => {
    const { location } = c.req.valid("query");
    const items = await listNavMenuGroups(c.var.services.db, location);
    return ok(c, { items });
  })
  .post("/navigation", validate("json", upsertNavMenuGroupSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createNavMenuGroup(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.NAVIGATION);
    return ok(c, created, 201);
  })
  .put(
    "/navigation/:id",
    validate("param", idParamSchema),
    validate("json", upsertNavMenuGroupSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateNavMenuGroup(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.NAVIGATION);
      return ok(c, updated);
    },
  )
  .delete("/navigation/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteNavMenuGroup(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.NAVIGATION);
    return ok(c, result);
  });

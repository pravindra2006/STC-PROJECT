import {
  adminAnnouncementUpsertSchema,
  adminFooterLinkUpsertSchema,
  adminHeroSlideUpsertSchema,
  adminHomeSectionUpdateSchema,
  adminMarqueeItemUpsertSchema,
  adminScentPlaceUpsertSchema,
  adminSectionKeyParamSchema,
  adminSiteSettingsUpdateSchema,
  adminSocialLinkUpsertSchema,
  adminTrustFactUpsertSchema,
  idParamSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { CACHE_NAMESPACES } from "../../lib/cache-namespaces.ts";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";
import {
  createAnnouncement,
  createFooterLink,
  createHeroSlide,
  createMarqueeItem,
  createScentPlace,
  createSocialLink,
  createTrustFact,
  deleteAnnouncement,
  deleteFooterLink,
  deleteHeroSlide,
  deleteMarqueeItem,
  deleteScentPlace,
  deleteSocialLink,
  deleteTrustFact,
  getHomepageBundle,
  getSiteSettings,
  updateAnnouncement,
  updateFooterLink,
  updateHeroSlide,
  updateHomeSection,
  updateMarqueeItem,
  updateScentPlace,
  updateSiteSettings,
  updateSocialLink,
  updateTrustFact,
} from "./cms.service.ts";

export const adminCmsRoutes = new Hono<AppEnv>()
  // ── Settings ──
  .get("/settings", async (c) => {
    const settings = await getSiteSettings(c.var.services.db);
    return ok(c, settings);
  })
  .put("/settings", validate("json", adminSiteSettingsUpdateSchema), async (c) => {
    const input = c.req.valid("json");
    const updated = await updateSiteSettings(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.SETTINGS);
    return ok(c, updated);
  })

  // ── Unified Homepage & Banners Bundle ──
  .get("/homepage", async (c) => {
    const bundle = await getHomepageBundle(c.var.services.db);
    return ok(c, bundle);
  })

  // ── Hero Slides ──
  .post("/hero-slides", validate("json", adminHeroSlideUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createHeroSlide(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, created, 201);
  })
  .put(
    "/hero-slides/:id",
    validate("param", idParamSchema),
    validate("json", adminHeroSlideUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateHeroSlide(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )
  .delete("/hero-slides/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteHeroSlide(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, result);
  })

  // ── Section Copy ──
  .put(
    "/home-sections/:key",
    validate("param", adminSectionKeyParamSchema),
    validate("json", adminHomeSectionUpdateSchema),
    async (c) => {
      const { key } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateHomeSection(c.var.services.db, key, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )

  // ── Announcements ──
  .post("/announcements", validate("json", adminAnnouncementUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createAnnouncement(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, created, 201);
  })
  .put(
    "/announcements/:id",
    validate("param", idParamSchema),
    validate("json", adminAnnouncementUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateAnnouncement(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )
  .delete("/announcements/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteAnnouncement(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, result);
  })

  // ── Scent Places ──
  .post("/scent-places", validate("json", adminScentPlaceUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createScentPlace(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, created, 201);
  })
  .put(
    "/scent-places/:id",
    validate("param", idParamSchema),
    validate("json", adminScentPlaceUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateScentPlace(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )
  .delete("/scent-places/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteScentPlace(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, result);
  })

  // ── Marquee Items ──
  .post("/marquee-items", validate("json", adminMarqueeItemUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createMarqueeItem(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, created, 201);
  })
  .put(
    "/marquee-items/:id",
    validate("param", idParamSchema),
    validate("json", adminMarqueeItemUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateMarqueeItem(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )
  .delete("/marquee-items/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteMarqueeItem(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, result);
  })

  // ── Trust Facts / Craft Pillars ──
  .post("/trust-facts", validate("json", adminTrustFactUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createTrustFact(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, created, 201);
  })
  .put(
    "/trust-facts/:id",
    validate("param", idParamSchema),
    validate("json", adminTrustFactUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateTrustFact(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )
  .delete("/trust-facts/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteTrustFact(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, result);
  })

  // ── Social Links ──
  .post("/social-links", validate("json", adminSocialLinkUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createSocialLink(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, created, 201);
  })
  .put(
    "/social-links/:id",
    validate("param", idParamSchema),
    validate("json", adminSocialLinkUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateSocialLink(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )
  .delete("/social-links/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteSocialLink(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, result);
  })

  // ── Footer Links ──
  .post("/footer-links", validate("json", adminFooterLinkUpsertSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createFooterLink(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, created, 201);
  })
  .put(
    "/footer-links/:id",
    validate("param", idParamSchema),
    validate("json", adminFooterLinkUpsertSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const updated = await updateFooterLink(c.var.services.db, id, input);
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
      return ok(c, updated);
    },
  )
  .delete("/footer-links/:id", validate("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await deleteFooterLink(c.var.services.db, id);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.HOMEPAGE);
    return ok(c, result);
  });

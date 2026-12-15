import type { AdminStatsOverview } from "@repo/shared";
import { Hono } from "hono";
import { ok } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";

export const adminStatsRoutes = new Hono<AppEnv>().get("/overview", async (c) => {
  const { db } = c.var.services;

  const [
    products,
    activeProducts,
    categories,
    activeCategories,
    offers,
    activeOffers,
    reviews,
    pendingReviews,
    faqs,
    heroSlides,
    scentPlaces,
    announcements,
    users,
  ] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { status: "ACTIVE" } }),
    db.category.count(),
    db.category.count({ where: { isActive: true } }),
    db.offer.count(),
    db.offer.count({ where: { isActive: true } }),
    db.review.count(),
    db.review.count({ where: { isApproved: false } }),
    db.faq.count(),
    db.heroSlide.count(),
    db.scentPlace.count(),
    db.announcement.count(),
    db.user.count(),
  ]);

  const data: AdminStatsOverview = {
    counts: {
      products,
      activeProducts,
      categories,
      activeCategories,
      offers,
      activeOffers,
      reviews,
      pendingReviews,
      faqs,
      heroSlides,
      scentPlaces,
      announcements,
      users,
    },
    tabCounts: {
      catalog: products,
      products,
      categories,
      offers,
      homepage: heroSlides + scentPlaces + announcements,
      reviewsFaqs: reviews + faqs,
      settings: 1,
      users,
    },
  };

  return ok(c, data);
});

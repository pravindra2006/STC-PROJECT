import type { AdminOverviewStats, AdminTabCounts } from "@repo/shared";
import { Hono } from "hono";
import { ok } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";

export const adminStatsRoutes = new Hono<AppEnv>()
  .get("/overview", async (c) => {
    const { db } = c.var.services;

    const [
      productGroups,
      totalVariants,
      lowStockVariants,
      outOfStockVariants,
      totalCategories,
      totalCollections,
      offerGroups,
      totalPages,
      totalSections,
      totalSlides,
      activeAnnouncements,
      totalNavGroups,
      totalMarqueeItems,
      totalTrustFacts,
      totalSocialLinks,
      reviewGroups,
      totalFaqs,
      userGroups,
    ] = await Promise.all([
      db.product.groupBy({ by: ["status"], _count: { _all: true } }),
      db.productVariant.count(),
      db.productVariant.count({
        where: { stockCount: { gt: 0, lte: 10 }, isActive: true },
      }),
      db.productVariant.count({ where: { stockCount: { lte: 0 }, isActive: true } }),
      db.category.count(),
      db.collection.count(),
      db.offer.groupBy({ by: ["offerType", "isActive"], _count: { _all: true } }),
      db.pageConfig.count(),
      db.pageSection.count(),
      db.carouselSlide.count(),
      db.announcement.count({ where: { isActive: true } }),
      db.navMenuGroup.count(),
      db.marqueeItem.count(),
      db.storeTrustFact.count(),
      db.socialLink.count(),
      db.review.groupBy({ by: ["isApproved", "isFeatured"], _count: { _all: true } }),
      db.faq.count(),
      db.user.groupBy({ by: ["role"], _count: { _all: true } }),
    ]);

    let activeProducts = 0;
    let draftProducts = 0;
    let archivedProducts = 0;
    for (const row of productGroups) {
      if (row.status === "ACTIVE") activeProducts = row._count._all;
      else if (row.status === "DRAFT") draftProducts = row._count._all;
      else if (row.status === "ARCHIVED") archivedProducts = row._count._all;
    }
    const totalProducts = activeProducts + draftProducts + archivedProducts;

    let totalOffers = 0;
    let activeOffers = 0;
    let buildABoxOffers = 0;
    for (const row of offerGroups) {
      totalOffers += row._count._all;
      if (row.isActive) activeOffers += row._count._all;
      if (row.offerType === "BUILD_A_BOX") buildABoxOffers += row._count._all;
    }

    let totalReviews = 0;
    let approvedReviews = 0;
    let featuredReviews = 0;
    for (const row of reviewGroups) {
      totalReviews += row._count._all;
      if (row.isApproved) approvedReviews += row._count._all;
      if (row.isFeatured) featuredReviews += row._count._all;
    }

    let totalUsers = 0;
    let adminUsers = 0;
    for (const row of userGroups) {
      totalUsers += row._count._all;
      if (row.role === "ADMIN") adminUsers = row._count._all;
    }

    const data: AdminOverviewStats = {
      catalog: {
        totalProducts,
        activeProducts,
        draftProducts,
        archivedProducts,
        totalVariants,
        lowStockVariants,
        outOfStockVariants,
        totalCategories,
        totalCollections,
      },
      offers: {
        totalOffers,
        activeOffers,
        buildABoxOffers,
        bundleOffers: totalOffers - buildABoxOffers,
      },
      cms: {
        totalPages,
        totalSections,
        totalSlides,
        activeAnnouncements,
        totalNavGroups,
        totalMarqueeItems,
        totalTrustFacts,
        totalSocialLinks,
      },
      community: {
        totalReviews,
        approvedReviews,
        pendingReviews: totalReviews - approvedReviews,
        featuredReviews,
        totalFaqs,
        totalUsers,
        adminUsers,
      },
    };

    return ok(c, data);
  })
  .get("/tab-counts", async (c) => {
    const { db } = c.var.services;

    const [
      products,
      categories,
      collections,
      options,
      offers,
      pages,
      carousel,
      navigation,
      announcements,
      marquees,
      trustFacts,
      socialLinks,
      reviews,
      pendingReviews,
      faqs,
      users,
    ] = await Promise.all([
      db.product.count(),
      db.category.count(),
      db.collection.count(),
      db.optionGroup.count(),
      db.offer.count(),
      db.pageConfig.count(),
      db.carouselSlide.count(),
      db.navMenuGroup.count(),
      db.announcement.count(),
      db.marqueeItem.count(),
      db.storeTrustFact.count(),
      db.socialLink.count(),
      db.review.count(),
      db.review.count({ where: { isApproved: false } }),
      db.faq.count(),
      db.user.count(),
    ]);

    const counts: AdminTabCounts = {
      products,
      categories,
      collections,
      options,
      offers,
      pages,
      carousel,
      navigation,
      announcements: announcements + marquees,
      trustSocial: trustFacts + socialLinks,
      reviews,
      pendingReviews,
      faqs,
      users,
    };

    return ok(c, counts);
  });

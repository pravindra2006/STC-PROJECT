import { z } from "zod";

export const adminOverviewStatsSchema = z.object({
  catalog: z.object({
    totalProducts: z.number().int(),
    activeProducts: z.number().int(),
    draftProducts: z.number().int(),
    archivedProducts: z.number().int(),
    totalVariants: z.number().int(),
    lowStockVariants: z.number().int(),
    outOfStockVariants: z.number().int(),
    totalCategories: z.number().int(),
    totalCollections: z.number().int(),
  }),
  offers: z.object({
    totalOffers: z.number().int(),
    activeOffers: z.number().int(),
    buildABoxOffers: z.number().int(),
    bundleOffers: z.number().int(),
  }),
  cms: z.object({
    totalPages: z.number().int(),
    totalSections: z.number().int(),
    totalSlides: z.number().int(),
    activeAnnouncements: z.number().int(),
    totalNavGroups: z.number().int(),
    totalMarqueeItems: z.number().int(),
    totalTrustFacts: z.number().int(),
    totalSocialLinks: z.number().int(),
  }),
  community: z.object({
    totalReviews: z.number().int(),
    approvedReviews: z.number().int(),
    pendingReviews: z.number().int(),
    featuredReviews: z.number().int(),
    totalFaqs: z.number().int(),
    totalUsers: z.number().int(),
    adminUsers: z.number().int(),
  }),
});
export type AdminOverviewStats = z.infer<typeof adminOverviewStatsSchema>;

export const adminTabCountsSchema = z.object({
  products: z.number().int(),
  categories: z.number().int(),
  collections: z.number().int(),
  options: z.number().int(),
  offers: z.number().int(),
  pages: z.number().int(),
  carousel: z.number().int(),
  navigation: z.number().int(),
  announcements: z.number().int(),
  trustSocial: z.number().int(),
  reviews: z.number().int(),
  pendingReviews: z.number().int(),
  faqs: z.number().int(),
  users: z.number().int(),
});
export type AdminTabCounts = z.infer<typeof adminTabCountsSchema>;

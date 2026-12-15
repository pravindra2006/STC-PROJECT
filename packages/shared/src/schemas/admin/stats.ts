import { z } from "zod";

export const adminStatsOverviewSchema = z.object({
  counts: z.object({
    products: z.number().int(),
    activeProducts: z.number().int(),
    categories: z.number().int(),
    activeCategories: z.number().int(),
    offers: z.number().int(),
    activeOffers: z.number().int(),
    reviews: z.number().int(),
    pendingReviews: z.number().int(),
    faqs: z.number().int(),
    heroSlides: z.number().int(),
    scentPlaces: z.number().int(),
    announcements: z.number().int(),
    users: z.number().int(),
  }),
  tabCounts: z.object({
    catalog: z.number().int(),
    products: z.number().int(),
    categories: z.number().int(),
    offers: z.number().int(),
    homepage: z.number().int(),
    reviewsFaqs: z.number().int(),
    settings: z.number().int(),
    users: z.number().int(),
  }),
});

export type AdminStatsOverview = z.infer<typeof adminStatsOverviewSchema>;
export type AdminTabCounts = AdminStatsOverview["tabCounts"];

import type { AdminTabCounts } from "@repo/shared";

export const ADMIN_TABS = [
  "products",
  "categories",
  "collections",
  "options",
  "offers",
  "pages",
  "carousel",
  "navigation",
  "announcements",
  "trust-social",
  "reviews",
  "faqs",
  "settings",
  "users",
] as const;

export type AdminTabId = (typeof ADMIN_TABS)[number];

export const DEFAULT_ADMIN_TAB: AdminTabId = "products";

export type AdminNavLayoutMode = "sidebar" | "topbar";

export type AdminIconName =
  | "catalog"
  | "products"
  | "categories"
  | "collections"
  | "options"
  | "offers"
  | "storefront"
  | "pages"
  | "carousel"
  | "navigation"
  | "announcements"
  | "trustSocial"
  | "community"
  | "reviews"
  | "faqs"
  | "system"
  | "settings"
  | "users";

export interface NavItemConfig {
  id: AdminTabId;
  label: string;
  shortLabel: string;
  icon: AdminIconName;
  countKey?: keyof AdminTabCounts;
  description: string;
  keywords: string[];
}

export interface NavCategoryConfig {
  id: string;
  label: string;
  shortLabel: string;
  icon: AdminIconName;
  description: string;
  items: NavItemConfig[];
}

export const ADMIN_NAV_CATEGORIES: NavCategoryConfig[] = [
  {
    id: "catalog",
    label: "Catalog & Products",
    shortLabel: "Catalog",
    icon: "catalog",
    description: "Products, variants, categories, collections & scent filters",
    items: [
      {
        id: "products",
        label: "Products & Variants",
        shortLabel: "Products",
        icon: "products",
        countKey: "products",
        description: "Incense, havan cups, dhoop, attar, perfumes & pack variants",
        keywords: [
          "products",
          "variants",
          "skus",
          "stock",
          "pricing",
          "media",
          "incense",
        ],
      },
      {
        id: "categories",
        label: "Categories & Layouts",
        shortLabel: "Categories",
        icon: "categories",
        countKey: "categories",
        description: "Storefront categories, hero banners & attached filter groups",
        keywords: ["categories", "landing", "hero", "comparison", "taxonomy"],
      },
      {
        id: "collections",
        label: "Curated Collections",
        shortLabel: "Collections",
        icon: "collections",
        countKey: "collections",
        description: "Directory showcase cards & curated product sorting",
        keywords: ["collections", "directory", "bestseller", "curated", "featured"],
      },
      {
        id: "options",
        label: "Filters & Scent Attributes",
        shortLabel: "Filters",
        icon: "options",
        countKey: "options",
        description: "Scent Finder moods, category filter pills & persona cards",
        keywords: ["options", "facets", "filters", "aroma", "persona", "finder", "mood"],
      },
    ],
  },
  {
    id: "offers",
    label: "Offers & Merchandising",
    shortLabel: "Offers",
    icon: "offers",
    description: "Build-a-box campaigns, tiered bundles, combos & free gifts",
    items: [
      {
        id: "offers",
        label: "Offers & Box Builders",
        shortLabel: "Offers",
        icon: "offers",
        countKey: "offers",
        description: "Any-3 box builders, combo deals, free gifts & value breakdowns",
        keywords: [
          "offers",
          "box builder",
          "combo",
          "bundles",
          "free gift",
          "999",
          "1099",
        ],
      },
    ],
  },
  {
    id: "storefront",
    label: "Storefront Pages & CMS",
    shortLabel: "Storefront CMS",
    icon: "storefront",
    description: "Landing pages, hero slides, menus, announcements & brand trust",
    items: [
      {
        id: "pages",
        label: "Page Layouts & Sections",
        shortLabel: "Pages",
        icon: "pages",
        countKey: "pages",
        description: "Page SEO, ordered homepage sections, buttons & highlight cards",
        keywords: ["pages", "sections", "seo", "homepage", "cta", "stats"],
      },
      {
        id: "carousel",
        label: "Hero Slider Banners",
        shortLabel: "Hero Slider",
        icon: "carousel",
        countKey: "carousel",
        description: "Rotating homepage banners with desktop/mobile photos & buttons",
        keywords: ["carousel", "hero", "banners", "slides", "homepage"],
      },
      {
        id: "navigation",
        label: "Header & Footer Menus",
        shortLabel: "Menus",
        icon: "navigation",
        countKey: "navigation",
        description: "Top mega-menu panels, mobile drawer shelves & footer link lists",
        keywords: ["navigation", "menu", "header", "mega menu", "drawer", "footer"],
      },
      {
        id: "announcements",
        label: "Top Bar & Scrolling Ribbons",
        shortLabel: "Banners & Ticker",
        icon: "announcements",
        countKey: "announcements",
        description: "Top announcement strip & marquee text tickers across pages",
        keywords: ["announcement", "ticker", "marquee", "ribbon", "bar", "promo"],
      },
      {
        id: "trust-social",
        label: "Trust Badges, Pillars & Social",
        shortLabel: "Trust & Social",
        icon: "trustSocial",
        countKey: "trustSocial",
        description: "Purity pillars, policy promises, cart assurances & social links",
        keywords: [
          "trust",
          "facts",
          "pillars",
          "social",
          "instagram",
          "youtube",
          "whatsapp",
        ],
      },
    ],
  },
  {
    id: "community",
    label: "Community & Support",
    shortLabel: "Community",
    icon: "community",
    description: "Customer reviews, UGC photos & scoped FAQs",
    items: [
      {
        id: "reviews",
        label: "Reviews & UGC Gallery",
        shortLabel: "Reviews",
        icon: "reviews",
        countKey: "reviews",
        description: "Customer testimonials, UGC photos, approval & placement control",
        keywords: ["reviews", "ratings", "ugc", "testimonials", "photos", "voices"],
      },
      {
        id: "faqs",
        label: "FAQs",
        shortLabel: "FAQs",
        icon: "faqs",
        countKey: "faqs",
        description: "Product, category, offer, landing & global FAQ entries",
        keywords: ["faqs", "questions", "answers", "hindi", "help", "support"],
      },
    ],
  },
  {
    id: "system",
    label: "Settings & Team",
    shortLabel: "Settings",
    icon: "system",
    description: "Global store settings, shipping rules & admin team roles",
    items: [
      {
        id: "settings",
        label: "Site Settings",
        shortLabel: "Site Settings",
        icon: "settings",
        description: "Brand identity, legal entity, WhatsApp/support, COD & search terms",
        keywords: ["settings", "brand", "gstin", "cod", "shipping", "whatsapp", "footer"],
      },
      {
        id: "users",
        label: "Users & Admin Roles",
        shortLabel: "Users",
        icon: "users",
        countKey: "users",
        description: "Registered accounts, verification status & ADMIN role assignment",
        keywords: ["users", "roles", "admin", "team", "accounts", "permissions"],
      },
    ],
  },
];

export function isValidAdminTab(tab: string | null): tab is AdminTabId {
  return tab !== null && (ADMIN_TABS as readonly string[]).includes(tab);
}

export function findCategoryForTab(tabId: AdminTabId): NavCategoryConfig | undefined {
  return ADMIN_NAV_CATEGORIES.find((cat) => cat.items.some((item) => item.id === tabId));
}

export function findItemConfig(tabId: AdminTabId): NavItemConfig | undefined {
  for (const cat of ADMIN_NAV_CATEGORIES) {
    const found = cat.items.find((item) => item.id === tabId);
    if (found) return found;
  }
  return undefined;
}

export function computeCategoryCount(
  cat: NavCategoryConfig,
  tabCounts: Partial<AdminTabCounts>,
): number {
  let total = 0;
  for (const item of cat.items) {
    if (item.countKey && typeof tabCounts[item.countKey] === "number") {
      total += tabCounts[item.countKey] ?? 0;
    }
  }
  return total;
}

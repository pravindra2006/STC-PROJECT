import type { AdminTabCounts } from "@repo/shared";

export const ADMIN_TABS = [
  "catalog",
  "offers",
  "homepage",
  "reviews-faqs",
  "settings",
  "users",
] as const;

export type AdminTabId = (typeof ADMIN_TABS)[number];
export type AdminCatalogFocus = "categories" | "products";

export const DEFAULT_ADMIN_TAB: AdminTabId = "catalog";

export type AdminNavLayoutMode = "sidebar" | "topbar";

export type AdminIconName =
  | "catalog"
  | "products"
  | "categories"
  | "offers"
  | "storefront"
  | "homepage"
  | "community"
  | "reviews"
  | "system"
  | "settings"
  | "users";

export interface AdminNavItemConfig {
  id: AdminTabId;
  label: string;
  description: string;
  icon: AdminIconName;
  countKey?: keyof AdminTabCounts;
}

export interface AdminNavCategoryConfig {
  id: string;
  label: string;
  shortLabel: string;
  icon: AdminIconName;
  items: AdminNavItemConfig[];
}

export const ADMIN_NAV_CATEGORIES: AdminNavCategoryConfig[] = [
  {
    id: "catalog",
    label: "Products & Offers",
    shortLabel: "Catalog",
    icon: "catalog",
    items: [
      {
        id: "catalog",
        label: "Categories & Products",
        description: "Create categories on top, then add products below linked via category dropdown",
        icon: "products",
        countKey: "catalog",
      },
      {
        id: "offers",
        label: "Cart Offers",
        description: "Automatic discounts in the shopping bag by pack count or total",
        icon: "offers",
        countKey: "offers",
      },
    ],
  },
  {
    id: "storefront",
    label: "Homepage & Reviews",
    shortLabel: "Storefront",
    icon: "storefront",
    items: [
      {
        id: "homepage",
        label: "Homepage & Banners",
        description: "Update your main banner, top notices, scent spaces, and footer",
        icon: "homepage",
        countKey: "homepage",
      },
      {
        id: "reviews-faqs",
        label: "Reviews & FAQs",
        description: "Approve customer reviews, buyer photos, and common questions",
        icon: "reviews",
        countKey: "reviewsFaqs",
      },
    ],
  },
  {
    id: "system",
    label: "Settings & Team",
    shortLabel: "Settings",
    icon: "system",
    items: [
      {
        id: "settings",
        label: "Store Settings",
        description: "Brand details, logos, WhatsApp support, and shipping rules",
        icon: "settings",
        countKey: "settings",
      },
      {
        id: "users",
        label: "Team & Customers",
        description: "View customer accounts and grant Admin access to team members",
        icon: "users",
        countKey: "users",
      },
    ],
  },
];

export const ADMIN_NAV_ITEMS: AdminNavItemConfig[] = ADMIN_NAV_CATEGORIES.flatMap(
  (c) => c.items,
);

export function isValidAdminTab(tab: string | null | undefined): tab is AdminTabId {
  if (!tab) return false;
  return (ADMIN_TABS as readonly string[]).includes(tab);
}

export function resolveAdminTab(rawTab: string | null | undefined): {
  tab: AdminTabId;
  catalogFocus?: AdminCatalogFocus;
} {
  if (rawTab === "categories") {
    return { tab: "catalog", catalogFocus: "categories" };
  }
  if (rawTab === "products") {
    return { tab: "catalog", catalogFocus: "products" };
  }
  if (isValidAdminTab(rawTab)) {
    return { tab: rawTab };
  }
  return { tab: DEFAULT_ADMIN_TAB };
}

export function findCategoryForTab(tab: AdminTabId): AdminNavCategoryConfig | undefined {
  return ADMIN_NAV_CATEGORIES.find((c) => c.items.some((item) => item.id === tab));
}

export function findItemConfig(tab: AdminTabId): AdminNavItemConfig | undefined {
  return ADMIN_NAV_ITEMS.find((item) => item.id === tab);
}

export function computeCategoryCount(
  cat: AdminNavCategoryConfig,
  counts: Partial<AdminTabCounts>,
): number {
  let total = 0;
  for (const item of cat.items) {
    if (item.countKey) {
      total += counts[item.countKey] ?? 0;
    }
  }
  return total;
}

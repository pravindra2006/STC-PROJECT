export type CartLineItem = {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  rating?: string;
  href: string;
  quantity: number;
  refillScent?: string;
  isPerfume?: boolean;
};

export type AnnouncementSlide = {
  id: string;
  text: string;
};

export type DesktopNavKey =
  "incense" | "havan" | "dhoop" | "attar" | "perfume" | "gifts" | "offers";

export type DesktopNavLink = {
  key: DesktopNavKey;
  label: string;
  href: string;
};

export type MegaMenuFeatured = {
  title: string;
  meta: string;
  price: string;
  href: string;
  image: string;
  aspectRatio: "1/1" | "4/5";
};

export type MegaMenuColumn = {
  heading: string;
  links: { label: string; href: string }[];
};

export type MegaMenuPanelData = {
  key: DesktopNavKey;
  eyebrow: string;
  bigLinks: { label: string; href: string }[];
  allLink: { label: string; href: string };
  columns: MegaMenuColumn[];
  featured: [MegaMenuFeatured, MegaMenuFeatured];
};

export type MobileSubMenuKey =
  "incense" | "havan" | "dhoop" | "spray" | "perfume" | "gifts";

export type MobileCategoryTile = {
  key: MobileSubMenuKey;
  title: string;
  hindi: string;
  priceHint: string;
  image: string;
  lqipGradient: string;
  isNew?: boolean;
};

export type MobileDrawerProduct = {
  title: string;
  href: string;
  image: string;
  rating?: string;
  reviews?: string;
  price: string;
  tag?: string;
};

export type MobileSubMenuData = {
  key: MobileSubMenuKey;
  title: string;
  hindi: string;
  seeAllLabel: string;
  seeAllHref: string;
  highlights: string[];
  nudge: {
    title: string;
    subtitle: string;
    href: string;
    image: string;
  };
  products: MobileDrawerProduct[];
};

export type CatalogSearchItem = {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  href: string;
  keywords: string[];
};

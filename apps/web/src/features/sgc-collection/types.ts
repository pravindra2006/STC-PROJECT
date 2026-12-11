export interface SgcHeroConfig {
  eyebrow: string;
  lineMain: string;
  lineEm: string;
}

export interface SgcFilterOption {
  key: string;
  label: string;
}

export interface SgcVariant {
  id: string;
  label: string;
  quantity: number;
  price: number;
  compareAtPrice?: number;
  pricePerUnit: string;
  description: string;
  freeNote?: string;
  tooltipTitle: string;
  whySummary: string;
  href: string;
  defaultSelected?: boolean;
}

export interface SgcNotesOverlay {
  tagline?: string;
  image?: string;
  layers: readonly {
    label: string;
    value: string;
  }[];
}

export interface SgcProduct {
  name: string;
  filterFlags: string;
  finderTokens?: Partial<Record<string, string>>;
  image: string;
  imageAlt: string;
  secondSlideImage?: string;
  secondSlideAlt?: string;
  secondSlideLabel?: string;
  notesOverlay?: SgcNotesOverlay;
  tag: string;
  isDesktopHiddenTag?: boolean;
  isWide?: boolean;
  href: string;
  reviewsLabel: string;
  ratingAriaLabel: string;
  packSummaryLabel?: string;
  packSummaryStrike?: number;
  boxNudge?: {
    title: string;
    subtitle: string;
    href: string;
    ariaLabel: string;
  };
  variants: readonly SgcVariant[];
}

export interface SgcOfferBannerConfig {
  title: string;
  description: string;
  compareAtPrice?: string;
  price: string;
  unitPrice?: string;
  ctaLabel: string;
  targetProductName: string;
  targetVariantQuantity?: number;
  href?: string;
}

export interface SgcFinderOption {
  value: string;
  label: string;
  image?: string;
}

export interface SgcFinderGroup {
  key: string;
  heading: string;
  kind: "tiles" | "pills";
  equalWidthOnDesktop?: boolean;
  options: readonly SgcFinderOption[];
}

export interface SgcFinderConfig {
  heading: string;
  groups: readonly SgcFinderGroup[];
}

export interface SgcGalleryItem {
  image: string;
  alt: string;
  stars: string;
  quote: string;
  author: string;
}

export interface SgcComparisonColumn {
  price: string;
  lines: readonly string[];
}

export interface SgcComparisonConfig {
  heading: string;
  left: SgcComparisonColumn;
  right: SgcComparisonColumn;
}

export interface SgcReviewItem {
  id?: string;
  author: string;
  quote: string;
  rating?: number;
  photo?: string;
  productName: string;
  dateLabel?: string | null;
  isVerified?: boolean;
  roleLabel?: string | null;
}

export interface SgcFaqItem {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export interface SgcStickyBarConfig {
  idleTitle: string;
  idleSubtitle: string;
  idleCtaLabel: string;
  idleTargetProductName: string;
  idleTargetQuantity?: number;
}

export interface SgcCollectionConfig {
  slug?: string;
  hero: SgcHeroConfig;
  filters: readonly SgcFilterOption[];
  marqueeItems: readonly string[];
  marqueeAfterIndex: number;
  banner: SgcOfferBannerConfig;
  bannerAfterIndex: number;
  finderAfterIndex?: number;
  products: readonly SgcProduct[];
  finder: SgcFinderConfig;
  gallery: {
    heading: string;
    items: readonly SgcGalleryItem[];
  };
  comparison?: SgcComparisonConfig;
  reviews: {
    heading: string;
    categories: readonly string[];
    items: readonly SgcReviewItem[];
  };
  faqs: {
    heading: string;
    items: readonly SgcFaqItem[];
  };
  stickyBar: SgcStickyBarConfig;
  upsellCta?: {
    label: string;
    targetProductName: string;
    targetQuantity?: number;
  };
  wideLayoutOnDesktop?: boolean;
  threeColumnOnDesktop?: boolean;
  preserveGridFlow?: boolean;
}

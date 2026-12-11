export type PerfumeId = string;

export type PerfumeSortBy = "featured" | "az" | "za";

export type PerfumeScentCategory = string;

export interface PerfumeItem {
  id: PerfumeId;
  slug: string;
  variantId: string;
  name: string;
  hindi: string;
  meaning: string;
  line: string;
  wear: string;
  nudge?: {
    text: string;
    isTop?: boolean;
  };
  persona: {
    title: string;
    subtitle: string;
    fullLabel: string;
  };
  scents: readonly PerfumeScentCategory[];
  rating: number;
  reviewCount: number;
  price: number;
  mrp: number;
  prepaidPrice: number;
  notes: {
    top: string;
    heart: string;
    base: string;
  };
  noteCutouts: {
    top: string;
    heart: string;
    base: string;
  };
  accent: string;
  mist: string;
  popImage: string;
  cardImage: string;
  nicheImage: string;
  url: string;
}

export interface PerfumeFaqItem {
  question: string;
  answer: string;
}

export interface PerfumeOfferConfig {
  price: number;
  mrp: number;
  saveSingle: number;
  prepaidPrice: number;
  trioPrice: number;
  trioMrp: number;
  trioSave: number;
  trioTag: string;
  trioSubtitle: string;
  sixPrice: number;
  sixMrp: number;
  sixSave: number;
  sixTag: string;
  sixSubtitle: string;
  freeGiftTitle: string;
  freeGiftBadge: string;
  freeGiftSubtitle: string;
  freeGiftImage: string;
}

export interface PerfumeHeroConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  bannerUrl: string;
  bannerAlt: string;
}

export interface PerfumeMappedCatalog {
  hero: PerfumeHeroConfig;
  perfumes: readonly PerfumeItem[];
  scentFilters: readonly PerfumeScentCategory[];
  offer: PerfumeOfferConfig;
  faqs: readonly PerfumeFaqItem[];
  faqsHeading: string;
}

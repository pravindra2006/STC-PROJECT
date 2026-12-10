export type PerfumeId =
  | "samriddh"
  | "kavach"
  | "sthir"
  | "abhay"
  | "yash"
  | "yoddha";

export type PerfumeSortBy = "featured" | "az" | "za";

export type PerfumeScentCategory =
  | "Fresh & citrusy"
  | "Warm & spicy"
  | "Earthy & woody"
  | "Rosy & floral"
  | "Soft & creamy"
  | "Deep & leathery";

export interface PerfumeItem {
  id: PerfumeId;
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
  notes: {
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

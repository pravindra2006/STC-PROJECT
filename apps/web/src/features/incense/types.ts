export type IncenseFilterKey = "" | "p" | "c" | "b" | "t";

export type ScentName =
  | "Chandan"
  | "Mogra"
  | "Nagchampa"
  | "Kesar Chandan"
  | "Gulaab"
  | "Devi"
  | "Bhairav"
  | "Camphor"
  | "Havan"
  | "Oudh"
  | "Kasturi"
  | "Tulsi Rani";

export type PurposeFacet = "p" | "c" | "g" | "m" | "f";
export type TimeFacet = "a" | "e";
export type AromaFacet = "w" | "l" | "r" | "h";

export interface IncenseNoteLayer {
  readonly label: "Top" | "Middle" | "Base";
  readonly value: string;
  readonly topPercent: string;
}

export interface IncensePackVariant {
  readonly quantity: 40 | 100;
  readonly price: number;
  readonly compareAtPrice: number;
  readonly href: string;
  readonly handle: string;
  readonly label: string;
  readonly ariaLabel: string;
}

export interface IncenseProduct {
  readonly name: ScentName;
  readonly href: string;
  readonly variantId100: string;
  readonly variantId40: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly notesImage: string;
  readonly tag: string;
  readonly isDesktopHiddenTag?: boolean;
  readonly description: string;
  readonly reviewsLabel: string;
  readonly filterFlags: readonly IncenseFilterKey[];
  readonly purposeFacets: readonly PurposeFacet[];
  readonly timeFacets: readonly TimeFacet[];
  readonly aromaFacets: readonly AromaFacet[];
  readonly notesTagline: string;
  readonly notesLayers: readonly IncenseNoteLayer[];
  readonly packs: readonly [IncensePackVariant, IncensePackVariant];
}

export interface IncenseFilterOption {
  readonly key: IncenseFilterKey;
  readonly label: string;
}

export interface ScentFinderVisualOption {
  readonly value: AromaFacet;
  readonly label: string;
  readonly image: string;
}

export interface ScentFinderPillOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface ReorderPhotoItem {
  readonly image: string;
  readonly alt: string;
  readonly quote?: string;
  readonly author: string;
}

export interface BuyerReviewEntry {
  readonly author: string;
  readonly quote: string;
  readonly scent: ScentName;
  readonly photoImage?: string;
}

export interface IncenseFaqItem {
  readonly question: string;
  readonly answer: string;
  readonly defaultOpen?: boolean;
}

export interface WhyModalQuoteCard {
  readonly image: string;
  readonly alt: string;
  readonly quote: string;
  readonly author: string;
}

export interface ScentTraitMetric {
  readonly label: string;
  readonly valueText: string;
  readonly dots: readonly ("full" | "half" | "empty")[];
  readonly ariaLabel: string;
}

export type IncenseFilterKey = string;

export type ScentName = string;

export type PurposeFacet = string;
export type TimeFacet = string;
export type AromaFacet = string;

export interface IncenseNoteLayer {
  readonly label: "Top" | "Middle" | "Base" | string;
  readonly value: string;
  readonly topPercent: string;
}

export interface IncensePackVariant {
  readonly id?: string;
  readonly slug?: string;
  readonly quantity: number;
  readonly price: number;
  readonly compareAtPrice: number;
  readonly href: string;
  readonly handle: string;
  readonly label: string;
  readonly ariaLabel: string;
}

export interface IncenseProduct {
  readonly id: string;
  readonly slug: string;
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
  readonly rating?: number;
  readonly reviewsLabel: string;
  readonly filterFlags: readonly IncenseFilterKey[];
  readonly purposeFacets: readonly PurposeFacet[];
  readonly timeFacets: readonly TimeFacet[];
  readonly aromaFacets: readonly AromaFacet[];
  readonly notesTagline: string;
  readonly notesLayers: readonly IncenseNoteLayer[];
  readonly packs: readonly IncensePackVariant[];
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

export interface IncenseFinderConfig {
  readonly heading: string;
  readonly aromaHeading: string;
  readonly aromaOptions: readonly ScentFinderVisualOption[];
  readonly purposeHeading: string;
  readonly purposeOptions: readonly ScentFinderPillOption<PurposeFacet>[];
  readonly timeHeading: string;
  readonly timeOptions: readonly ScentFinderPillOption<TimeFacet>[];
}

export interface ReorderPhotoItem {
  readonly image: string;
  readonly alt: string;
  readonly quote?: string;
  readonly author: string;
}

export interface BuyerReviewEntry {
  readonly id?: string;
  readonly author: string;
  readonly quote: string;
  readonly scent: ScentName;
  readonly rating?: number;
  readonly photoImage?: string;
  readonly dateLabel?: string | null;
  readonly isVerified?: boolean;
  readonly roleLabel?: string | null;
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

export interface CraftNoteEntry {
  readonly term: string;
  readonly detail: string;
}

export interface ScentTraitMetric {
  readonly label: string;
  readonly valueText: string;
  readonly ariaLabel: string;
  readonly dots: readonly ("full" | "half" | "empty")[];
}

export interface IncenseSeeWhyData {
  readonly benefitsHeading: string;
  readonly benefits: readonly string[];
  readonly ingredients: readonly string[];
  readonly craftNotes: readonly CraftNoteEntry[];
  readonly noMaterialsNote: string;
  readonly materialsImageUrl: string;
  readonly materialsImageAlt: string;
  readonly purposeLabels: Readonly<Record<string, string>>;
  readonly priceQuotes: readonly WhyModalQuoteCard[];
  readonly familyQuotes: readonly WhyModalQuoteCard[];
  readonly trustPolicies: readonly CraftNoteEntry[];
  readonly upsellNote: string;
  readonly upsellCtaLabel: string;
  readonly boxOfferPrice: number;
  readonly boxCompareAtPrice: number;
  readonly boxRequiredSlots: number;
  readonly perStickBoxPrice: string;
}

export interface IncenseBannerConfig {
  readonly headline: string;
  readonly emphasis: string;
  readonly description: string;
  readonly priceText: string;
  readonly unitSummary: string;
  readonly ctaLabel: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
}

export interface IncenseBoxDialogConfig {
  readonly requiredSlots: number;
  readonly offerPrice: number;
  readonly compareAtPrice: number;
  readonly unitPriceText: string;
  readonly freeAttarImage: string;
  readonly freeAttarAlt: string;
  readonly freeAttarLabel: string;
  readonly freeStandsImage: string;
  readonly freeStandsAlt: string;
  readonly freeStandsLabel: string;
  readonly boxImage: string;
  readonly heroHref: string;
}

export interface IncenseHeroConfig {
  readonly eyebrow: string;
  readonly titleMain: string;
  readonly titleEm: string;
}

export interface IncenseComparisonConfig {
  readonly heading: string;
  readonly leftPrice: string;
  readonly leftLines: readonly string[];
  readonly rightPrice: string;
  readonly rightLines: readonly string[];
}

export interface IncenseMappedCatalog {
  readonly hero: IncenseHeroConfig;
  readonly filters: readonly IncenseFilterOption[];
  readonly products: readonly IncenseProduct[];
  readonly marqueeItems: readonly string[];
  readonly finder: IncenseFinderConfig;
  readonly banner: IncenseBannerConfig;
  readonly reorderHeading: string;
  readonly reorderPhotos: readonly ReorderPhotoItem[];
  readonly comparison: IncenseComparisonConfig;
  readonly reviewsByScent: Readonly<Record<string, readonly BuyerReviewEntry[]>>;
  readonly reviewTabs: readonly string[];
  readonly reviewsHeading: string;
  readonly faqs: readonly IncenseFaqItem[];
  readonly faqsHeading: string;
  readonly seeWhyData: IncenseSeeWhyData;
  readonly boxDialog: IncenseBoxDialogConfig;
  readonly stickyIdleTitle: string;
  readonly stickyIdleSubtitle: string;
  readonly stickyIdleCtaLabel: string;
}

export interface PdpGalleryImage {
  src: string;
  thumb: string;
  alt: string;
}

export interface PdpPackOption {
  id: string;
  label: string;
  badge?: string;
  image: string;
  price: number;
  compareAtPrice: number;
  unitText: string;
  unitWord: string;
  cupsCount: number;
  defaultSelected?: boolean;
}

export interface PdpUgcItem {
  image: string;
  author: string;
  productName: string;
  quote: string;
}

export interface PdpReviewItem {
  author: string;
  date: string;
  body: string;
}

export interface PdpCrossSellItem {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  image: string;
  href: string;
}

export interface PdpFaqItem {
  question: string;
  hindiQuestion?: string;
  answer: string;
}

export interface ProductDetailConfig {
  slug: string;
  seoTitle: string;
  seoDescription: string;
  name: string;
  fullName: string;
  hindiLine: string;
  rating: string;
  reviewCount: number;
  gallery: readonly PdpGalleryImage[];
  packs: readonly PdpPackOption[];
  whatsappUrl: string;
  specs4: readonly {
    icon: "cup" | "clock" | "noCoal" | "stand";
    label: string;
  }[];
  upsellBundle: {
    id: string;
    heading: string;
    image: string;
    imageAlt: string;
    description: string;
    price: number;
    compareAtPrice: number;
    ctaLabel: string;
  };
  whyModal: {
    title: string;
    heading: string;
    subline: string;
    checks: readonly string[];
    bullets: readonly string[];
    upsellNote: string;
    upsellCtaLabel: string;
  };
  buyerHighlightImages: readonly {
    src: string;
    alt: string;
  }[];
  ugcItems: readonly PdpUgcItem[];
  ugcSummaryLabel: string;
  schemaReviews: readonly PdpReviewItem[];
  smell: {
    noteLabel: string;
    noteTitle: string;
    strengthPercent: number;
    strengthAriaLabel: string;
    feelsLike: string;
  };
  inside: {
    ingredients: readonly string[];
    craftNotes: readonly {
      term: string;
      detail: string;
    }[];
    notInside: string;
  };
  howToUse: readonly {
    icon: "plate" | "flame" | "sit";
    label: string;
  }[];
  trust: {
    badgesImage: string;
    badgesAlt: string;
    badgeLabels: readonly string[];
    whatsappUrl: string;
  };
  faqs: readonly PdpFaqItem[];
  productSpecs: readonly {
    term: string;
    detail: string;
  }[];
  goesWellWith: readonly PdpCrossSellItem[];
}

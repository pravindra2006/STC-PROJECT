export type RitualCategory = {
  title: string;
  meta: string;
  href: string;
  image: string;
  alt: string;
};

export type BestsellerProduct = {
  id: string;
  title: string;
  href: string;
  image: string;
  tag?: string;
  rating: string;
  reviewsCount: number;
  meta: string;
  price: number;
  priceFormatted: string;
  unitLabel: string;
  refillScent?: string;
  isPerfume?: boolean;
};

export type ScentPlace = {
  name: string;
  description: string;
  ctaLabel: string;
  href: string;
  image: string;
  alt: string;
};

export type PerfumeLineItem = {
  name: string;
  meaning: string;
  href: string;
  image: string;
  alt: string;
};

export type CraftPillar = {
  id: "bambooless" | "charcoal" | "ifra" | "sundried" | "alcohol" | "shipping";
  title: string;
  description: string;
};

export type TestimonialItem = {
  quote: string;
  author: string;
  initial: string;
  role: string;
};

export type GiftListItem = {
  title: string;
  subtitle: string;
  price: string;
  href: string;
  image: string;
};

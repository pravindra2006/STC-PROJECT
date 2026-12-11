import {
  INCENSE_PRODUCTS,
  type IncenseFaqItem,
  type ScentName,
} from "@/features/incense";

const BOX_SCENT_NAMES: ReadonlySet<ScentName> = new Set<ScentName>([
  "Chandan",
  "Mogra",
  "Nagchampa",
  "Kesar Chandan",
  "Gulaab",
  "Devi",
  "Bhairav",
  "Camphor",
  "Oudh",
  "Kasturi",
]);

export const OFFER_BOX_PRODUCTS = INCENSE_PRODUCTS.filter((p) =>
  BOX_SCENT_NAMES.has(p.name),
);

export const OFFER_BOX_CONFIG = {
  requiredSlots: 3,
  price: 1099,
  compareAtPrice: 1797,
  unitPriceText: "₹3.66",
  heroImage: "/assets/offers/sgc-gp-attar.webp",
  heroImageAlt: "3 Sadhna packs with free attar and 2 stands",
  freeAttarImage: "/assets/attar/sgc-x-at-chandan-1.webp",
  freeStandsImage: "/assets/offers/sgc-x-stand-free.webp",
} as const;

export const OFFER_VALUE_BREAKDOWN: readonly {
  label: string;
  value: string;
  emphasis?: boolean;
}[] = [
  { label: "3 packs of 100 sticks", value: "₹1,797" },
  { label: "Chandan attar spray, 100 ml", value: "Free" },
  { label: "2 ceramic stands", value: "Free" },
  { label: "You pay", value: "₹1,099", emphasis: true },
];

export const OFFER_FAQS: readonly IncenseFaqItem[] = [
  {
    question: "What do I get for ₹1,099?",
    answer:
      "3 packs of 100 sticks, in the scents you pick. A free 100 ml Chandan attar spray. 2 free stands.",
    defaultOpen: true,
  },
  {
    question: "Can I pick the same scent twice?",
    answer: 'Yes. Tap "Add to box" again on the same scent.',
  },
  {
    question: "How long do 300 sticks last?",
    answer: "One stick a day lasts 300 days.",
  },
  {
    question: "Do I need to add the attar?",
    answer: "No. It is added for you.",
  },
  {
    question: "When will it come?",
    answer: "Ships in 24 hours. Delivered in 3–4 days.",
  },
  {
    question: "What if it comes broken or wrong?",
    answer:
      "Send us a photo or video within 24 hours. We will change a broken, wrong or missing item. We can't take back an opened pack.",
  },
  {
    question: "How can I pay?",
    answer:
      "Pay by UPI, card or cash. Pay online: free delivery. Cash on delivery: ₹50 extra.",
  },
];

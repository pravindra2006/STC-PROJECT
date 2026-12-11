export type StoreIconCategory =
  "Craft & Purity" | "Ritual & Specs" | "Delivery & Trust" | "UI & Actions";

export interface StoreIconOption {
  key: string;
  label: string;
  category: StoreIconCategory;
  description: string;
}

export const STORE_ICON_OPTIONS: readonly StoreIconOption[] = [
  {
    key: "bambooless",
    label: "Bambooless Stick",
    category: "Craft & Purity",
    description: "Hand-rolled incense stick without bamboo core",
  },
  {
    key: "charcoal",
    label: "Zero Charcoal Cone",
    category: "Craft & Purity",
    description: "Clean-burning dhoop cone without black charcoal",
  },
  {
    key: "ifra",
    label: "IFRA Drop Check",
    category: "Craft & Purity",
    description: "Skin & home-safe fragrance oil compliance",
  },
  {
    key: "sundried",
    label: "Sun-Dried",
    category: "Craft & Purity",
    description: "Slowly cured in natural warmth",
  },
  {
    key: "alcohol",
    label: "Botanical / Zero Alcohol",
    category: "Craft & Purity",
    description: "Pure essential & botanical oil blend",
  },
  {
    key: "leaf",
    label: "Natural Botanicals",
    category: "Craft & Purity",
    description: "Raw temple herbs, resins, and flowers",
  },
  {
    key: "cup",
    label: "Steaming Havan Cup",
    category: "Ritual & Specs",
    description: "Traditional sambrani & guggal cup",
  },
  {
    key: "stand",
    label: "Ceramic Stand & Stick",
    category: "Ritual & Specs",
    description: "Complimentary resting holder included",
  },
  {
    key: "plate",
    label: "Brass / Clay Dish",
    category: "Ritual & Specs",
    description: "Fire-safe plate for lighting incense",
  },
  {
    key: "flame",
    label: "Ritual Flame",
    category: "Ritual & Specs",
    description: "Lighting the tip for steady embers",
  },
  {
    key: "sit",
    label: "Peaceful Meditation",
    category: "Ritual & Specs",
    description: "Quiet daily prayer & calm space",
  },
  {
    key: "clock",
    label: "Burn Duration",
    category: "Ritual & Specs",
    description: "Minutes of steady fragrance release",
  },
  {
    key: "noCoal",
    label: "No Chemicals / No Coal",
    category: "Ritual & Specs",
    description: "Clean inhalation with zero toxins",
  },
  {
    key: "shipping",
    label: "Express Dispatch",
    category: "Delivery & Trust",
    description: "Fast pan-India dispatch from workshop",
  },
  {
    key: "box",
    label: "Packed Order",
    category: "Delivery & Trust",
    description: "Hand-packed box ready to ship",
  },
  {
    key: "gift",
    label: "Complimentary Gift",
    category: "Delivery & Trust",
    description: "Free bonus item or festive gifting",
  },
  {
    key: "shield",
    label: "Purity Seal",
    category: "Delivery & Trust",
    description: "Guaranteed genuine Sadhna batch",
  },
  {
    key: "swap",
    label: "Easy Replacement",
    category: "Delivery & Trust",
    description: "24-hour damage replacement support",
  },
  {
    key: "lock",
    label: "Secure Checkout",
    category: "Delivery & Trust",
    description: "Encrypted UPI, card & COD payments",
  },
  {
    key: "whatsapp",
    label: "WhatsApp Concierge",
    category: "Delivery & Trust",
    description: "Direct artisan support via WhatsApp",
  },
  {
    key: "star",
    label: "Featured Rating",
    category: "UI & Actions",
    description: "Verified customer review highlight",
  },
  {
    key: "spark",
    label: "Sacred Spark",
    category: "UI & Actions",
    description: "Spiritual highlight / bestseller marker",
  },
  {
    key: "tag",
    label: "Offer Tag",
    category: "UI & Actions",
    description: "Special value bundle or discount",
  },
  {
    key: "heart",
    label: "Devotee Favorite",
    category: "UI & Actions",
    description: "Saved & loved by repeat families",
  },
  {
    key: "bag",
    label: "Shopping Bag",
    category: "UI & Actions",
    description: "Add to cart or open drawer",
  },
  {
    key: "arrow-right",
    label: "Forward Arrow",
    category: "UI & Actions",
    description: "Navigate or continue action",
  },
  {
    key: "check",
    label: "Checkmark",
    category: "UI & Actions",
    description: "Confirmed item or verification step",
  },
];

const OPTION_BY_KEY = new Map(
  STORE_ICON_OPTIONS.map((item) => [item.key.toLowerCase(), item]),
);

export function findStoreIconOption(
  key: string | null | undefined,
): StoreIconOption | undefined {
  if (!key) return undefined;
  return OPTION_BY_KEY.get(key.trim().toLowerCase());
}

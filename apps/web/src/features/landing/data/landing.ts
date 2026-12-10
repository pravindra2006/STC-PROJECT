import type {
  BestsellerProduct,
  CraftPillar,
  GiftListItem,
  PerfumeLineItem,
  RitualCategory,
  ScentPlace,
  TestimonialItem,
} from "../types";

export const RIBBON_SCENTS = [
  "Chandan",
  "Mogra",
  "Nagchampa",
  "Kesar Chandan",
  "Gulaab",
  "Devi",
  "Bhairav",
  "Kapoor",
  "Oudh",
  "Kasturi",
  "Tulsi",
] as const;

export const RITUAL_CATEGORIES: RitualCategory[] = [
  {
    title: "Incense",
    meta: "12 scents",
    href: "/collections/incense-sticks",
    image: "/assets/landing/sandalwood-refill-pack-480.png",
    alt: "Incense",
  },
  {
    title: "Havan cups",
    meta: "3 scents",
    href: "/collections/organic-havan-cups",
    image: "/assets/landing/sandalwood-havan-cup-480.png",
    alt: "Havan cups",
  },
  {
    title: "Dhoop cones",
    meta: "6 scents",
    href: "/collections/charcoal-free-dhoop-cones",
    image: "/assets/landing/dhoop-cone-combo-480.png",
    alt: "Dhoop cones",
  },
  {
    title: "Attar spray",
    meta: "6 scents",
    href: "/collections/attar-spray",
    image: "/assets/landing/chandan-attar-480.png",
    alt: "Attar spray",
  },
  {
    title: "Body perfume",
    meta: "6 scents",
    href: "/collections/body-perfume",
    image: "/assets/landing/kavach-perfume-480.jpg",
    alt: "Body perfume",
  },
  {
    title: "Gifts & sets",
    meta: "Pooja sets & gift boxes",
    href: "/collections/combos",
    image: "/assets/landing/ganesha-pujan-combo-480.png",
    alt: "Gifts & sets",
  },
];

export const OFFER_STATS = [
  { value: "₹1,099", label: "for 3 packs" },
  { value: "300", label: "sticks, ₹3.66 each" },
  { value: "₹698", label: "less than 3 singles" },
] as const;

export const BESTSELLER_PRODUCTS: BestsellerProduct[] = [
  {
    id: "49988015718685",
    title: "Chandan Refill Pack",
    href: "https://sadhna.co/products/sandalwood-refill-pack",
    image: "/assets/landing/sandalwood-refill-pack-800.png",
    tag: "Most reviewed",
    rating: "4.7",
    reviewsCount: 1629,
    meta: "100 bambooless sticks",
    price: 599,
    priceFormatted: "₹599",
    unitLabel: "₹5.99 a stick",
    refillScent: "Chandan",
  },
  {
    id: "49988015456541",
    title: "Havan Cups, All 3",
    href: "https://sadhna.co/products/havan-cup-combo-pack",
    image: "/assets/landing/havan-cup-combo-800.jpg",
    tag: "Best value",
    rating: "4.8",
    reviewsCount: 467,
    meta: "60 cups · Chandan, Guggal, Lobaan",
    price: 1299,
    priceFormatted: "₹1,299",
    unitLabel: "₹21.65 a havan",
  },
  {
    id: "67741500801309",
    title: "Kavach Body Perfume",
    href: "https://sadhna.co/products/kavach-body-perfume-30-ml",
    image: "/assets/landing/kavach-perfume-800.jpg",
    tag: "New",
    rating: "4.9",
    reviewsCount: 40,
    meta: "30 ml · alcohol-free",
    price: 999,
    priceFormatted: "₹999",
    unitLabel: "Unisex",
    isPerfume: true,
  },
  {
    id: "49988015259933",
    title: "Mogra Refill Pack",
    href: "https://sadhna.co/products/jasmine-refill-pack",
    image: "/assets/landing/mogra-refill-pack-800.png",
    rating: "4.7",
    reviewsCount: 551,
    meta: "100 bambooless sticks",
    price: 599,
    priceFormatted: "₹599",
    unitLabel: "₹5.99 a stick",
    refillScent: "Mogra",
  },
  {
    id: "49988015685917",
    title: "Gulaab Refill Pack",
    href: "https://sadhna.co/products/rose-refill-pack",
    image: "/assets/landing/rose-refill-pack-800.png",
    rating: "4.7",
    reviewsCount: 533,
    meta: "100 bambooless sticks",
    price: 599,
    priceFormatted: "₹599",
    unitLabel: "₹5.99 a stick",
    refillScent: "Gulaab",
  },
  {
    id: "50401177174301",
    title: "Ananta",
    href: "https://sadhna.co/products/ananta-an-incense-experience",
    image: "/assets/landing/ananta-800.png",
    tag: "Premium",
    rating: "4.8",
    reviewsCount: 292,
    meta: "Our rarest stick",
    price: 999,
    priceFormatted: "₹999",
    unitLabel: "Premium incense",
  },
  {
    id: "49988013392157",
    title: "Dhoop Cones, All 6",
    href: "https://sadhna.co/products/combo-pack-charcoal-free-dhoop-cones",
    image: "/assets/landing/dhoop-cone-combo-800.png",
    rating: "4.8",
    reviewsCount: 217,
    meta: "240 charcoal-free cones",
    price: 1299,
    priceFormatted: "₹1,299",
    unitLabel: "₹5.41 a cone",
  },
  {
    id: "49988015063325",
    title: "Kesar Chandan Refill Pack",
    href: "https://sadhna.co/products/kesar-chandan-refill-pack",
    image: "/assets/landing/kesar-chandan-refill-pack-800.png",
    rating: "4.7",
    reviewsCount: 473,
    meta: "100 bambooless sticks",
    price: 599,
    priceFormatted: "₹599",
    unitLabel: "₹5.99 a stick",
    refillScent: "Kesar Chandan",
  },
];

export const SCENT_PLACES: ScentPlace[] = [
  {
    name: "Chandan",
    description: "A sandalwood forest at first light.",
    ctaLabel: "Shop Chandan · ₹599",
    href: "https://sadhna.co/products/sandalwood-refill-pack",
    image: "/assets/landing/sd-home-place-chandan.png",
    alt: "Sandalwood forest at first light",
  },
  {
    name: "Mogra",
    description: "A haveli courtyard strung with jasmine.",
    ctaLabel: "Shop Mogra · ₹599",
    href: "https://sadhna.co/products/jasmine-refill-pack",
    image: "/assets/landing/sd-home-place-mogra.png",
    alt: "Jasmine garlands on a haveli window at night",
  },
  {
    name: "Gulaab",
    description: "A rose garden as the sun goes down.",
    ctaLabel: "Shop Gulaab · ₹599",
    href: "https://sadhna.co/products/rose-refill-pack",
    image: "/assets/landing/sd-home-place-gulaab.png",
    alt: "Basket of roses at golden hour",
  },
  {
    name: "Nagchampa",
    description: "A temple corridor after evening aarti.",
    ctaLabel: "Shop Nagchampa · ₹599",
    href: "https://sadhna.co/products/nagchampa-refill-pack",
    image: "/assets/landing/sd-home-place-nagchampa.png",
    alt: "Champa flowers in a stone temple corridor",
  },
];

export const HAVAN_POINTS = [
  "60 cups across Chandan, Guggal and Lobaan",
  "A ceramic holder free in every box",
  "A Nagchampa trial pack free with the set",
] as const;

export const PERFUME_STRIP: PerfumeLineItem[] = [
  {
    name: "Kavach",
    meaning: "Shield",
    href: "https://sadhna.co/products/kavach-body-perfume-30-ml",
    image: "/assets/landing/kavach-perfume-400.jpg",
    alt: "Kavach Body Perfume | 30 ml",
  },
  {
    name: "Samriddh",
    meaning: "Abundance",
    href: "https://sadhna.co/products/samriddh-body-perfume-30-ml",
    image: "/assets/landing/samriddh-perfume-400.jpg",
    alt: "Samriddh Body Perfume | 30 ml",
  },
  {
    name: "Abhay",
    meaning: "Fearless",
    href: "https://sadhna.co/products/abhay-body-perfume-30-ml",
    image: "/assets/landing/abhay-perfume-400.jpg",
    alt: "Abhay Body Perfume | 30 ml",
  },
  {
    name: "Sthir",
    meaning: "Steady",
    href: "https://sadhna.co/products/sthir-body-perfume-30-ml",
    image: "/assets/landing/sthir-perfume-400.jpg",
    alt: "Sthir Body Perfume | 30 ml",
  },
  {
    name: "Yash",
    meaning: "Glory",
    href: "https://sadhna.co/products/yash-body-perfume-30-ml",
    image: "/assets/landing/yash-perfume-400.jpg",
    alt: "Yash Body Perfume | 30 ml",
  },
  {
    name: "Yoddha",
    meaning: "Warrior",
    href: "https://sadhna.co/products/yoddha-body-perfume-30-ml",
    image: "/assets/landing/yoddha-perfume-400.jpg",
    alt: "Yoddha Body Perfume | 30 ml",
  },
];

export const CRAFT_PILLARS: CraftPillar[] = [
  {
    id: "bambooless",
    title: "Bambooless",
    description: "No bamboo stick inside",
  },
  {
    id: "charcoal",
    title: "Charcoal-free dhoop",
    description: "Six scents, no charcoal",
  },
  {
    id: "ifra",
    title: "IFRA-compliant",
    description: "Fragrance oils to global standard",
  },
  {
    id: "sundried",
    title: "Sun-dried by hand",
    description: "Havan cups of desi cow dung and herbs",
  },
  {
    id: "alcohol",
    title: "Alcohol-free",
    description: "Every attar spray and perfume",
  },
  {
    id: "shipping",
    title: "Ships in 24 hours",
    description: "Delivered in 3 to 4 days",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote: "“I feel the same energy of love.”",
    author: "Aarathi",
    initial: "A",
    role: "Verified buyer",
  },
  {
    quote: "“Brilliant packaging. Loved it.”",
    author: "Navneet",
    initial: "N",
    role: "Verified buyer",
  },
  {
    quote: "“My family is pretty happy.”",
    author: "Brihaspati",
    initial: "B",
    role: "Verified buyer",
  },
  {
    quote: "“Very nice and subtle.”",
    author: "Aman",
    initial: "A",
    role: "Verified buyer",
  },
];

export const GIFT_LIST_ITEMS: GiftListItem[] = [
  {
    title: "Ganesha Pujan Set",
    subtitle: "★ 4.9 · 163 reviews",
    price: "₹799",
    href: "https://sadhna.co/products/ganesha-pujan-combo",
    image: "/assets/landing/ganesha-pujan-combo-200.png",
  },
  {
    title: "Lakshmi Pujan Set",
    subtitle: "★ 4.8 · 180 reviews",
    price: "₹799",
    href: "https://sadhna.co/products/maa-lakshmi-pujan-combo",
    image: "/assets/landing/lakshmi-pujan-combo-200.png",
  },
  {
    title: "Trial Pack Combo",
    subtitle: "Try the scents first",
    price: "₹899",
    href: "https://sadhna.co/products/trial-pack-combo",
    image: "/assets/landing/trial-pack-combo-200.png",
  },
];

export const BULK_GIFTING_WHATSAPP_URL =
  "https://api.whatsapp.com/send?phone=919205809634&text=Namaste%20ji%2C%20I%20want%20to%20plan%20bulk%20gifting";

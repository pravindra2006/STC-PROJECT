import type { PerfumeFaqItem, PerfumeItem, PerfumeScentCategory } from "../types";

export const PERFUME_OFFER = {
  price: 999,
  mrp: 1499,
  prepaidPrice: 969,
  saveSingle: 500,
  trioPrice: 1999,
  trioMrp: 2997,
  trioSave: 998,
  sixPrice: 3999,
  sixMrp: 5994,
  sixSave: 1995,
} as const;

export const PERFUME_SCENT_FILTERS: readonly PerfumeScentCategory[] = [
  "Fresh & citrusy",
  "Warm & spicy",
  "Earthy & woody",
  "Rosy & floral",
  "Soft & creamy",
  "Deep & leathery",
];

export const PERFUME_PERSONA_ORDER: readonly PerfumeItem["id"][] = [
  "samriddh",
  "sthir",
  "abhay",
  "kavach",
  "yoddha",
  "yash",
];

export const PERFUME_ITEMS: readonly PerfumeItem[] = [
  {
    id: "samriddh",
    variantId: "67745564918045",
    name: "Samriddh",
    hindi: "समृद्ध",
    meaning: "abundant",
    line: "Bright mandarin over creamy sandalwood",
    wear: "the house is full and the table is laid",
    nudge: { text: "#1 Best seller", isTop: true },
    persona: {
      title: "Warm",
      subtitle: "& magnetic",
      fullLabel: "Warm & magnetic",
    },
    scents: ["Fresh & citrusy", "Soft & creamy"],
    rating: 4.75,
    reviewCount: 52,
    notes: {
      top: "Mandarin",
      heart: "Sandalwood",
      base: "Vanilla",
    },
    accent: "#C96A14",
    mist: "#FFE9BF",
    popImage: "/assets/perfume/pv5-pop-samriddh.webp",
    cardImage: "/assets/perfume/pv5-card-samriddh.webp",
    nicheImage: "/assets/perfume/pv5-niche-samriddh.webp",
    url: "https://sadhna.co/products/samriddh-body-perfume-30-ml",
  },
  {
    id: "kavach",
    variantId: "67741500801309",
    name: "Kavach",
    hindi: "कवच",
    meaning: "armour",
    line: "Fresh citrus with a peppery, woody edge",
    wear: "the room is new and the day is full",
    nudge: { text: "The fresh one" },
    persona: {
      title: "Sharp",
      subtitle: "& grounded",
      fullLabel: "Sharp & grounded",
    },
    scents: ["Fresh & citrusy", "Earthy & woody"],
    rating: 4.85,
    reviewCount: 40,
    notes: {
      top: "Bergamot",
      heart: "Black pepper",
      base: "Patchouli",
    },
    accent: "#4F6E3F",
    mist: "#F2FFE9",
    popImage: "/assets/perfume/pv5-pop-kavach.webp",
    cardImage: "/assets/perfume/pv5-card-kavach.webp",
    nicheImage: "/assets/perfume/pv5-niche-kavach.webp",
    url: "https://sadhna.co/products/kavach-body-perfume-30-ml",
  },
  {
    id: "sthir",
    variantId: "67745565278493",
    name: "Sthir",
    hindi: "स्थिर",
    meaning: "still",
    line: "Rain on dry earth, warmed with cinnamon",
    wear: "the morning is slow and the evening is quiet",
    nudge: { text: "700+ bottles sold" },
    persona: {
      title: "Calm",
      subtitle: "& composed",
      fullLabel: "Calm & composed",
    },
    scents: ["Warm & spicy", "Earthy & woody"],
    rating: 4.8,
    reviewCount: 44,
    notes: {
      top: "Petrichor",
      heart: "Cinnamon",
      base: "Sandalwood",
    },
    accent: "#7A4A2B",
    mist: "#E6F1F2",
    popImage: "/assets/perfume/pv5-pop-sthir.webp",
    cardImage: "/assets/perfume/pv5-card-sthir.webp",
    nicheImage: "/assets/perfume/pv5-niche-sthir.webp",
    url: "https://sadhna.co/products/sthir-body-perfume-30-ml",
  },
  {
    id: "abhay",
    variantId: "67745564852509",
    name: "Abhay",
    hindi: "अभय",
    meaning: "fearless",
    line: "Warm saffron spice on an ambery base",
    wear: "it is your turn to speak",
    nudge: { text: "Top 3 best seller" },
    persona: {
      title: "Bold",
      subtitle: "& fearless",
      fullLabel: "Bold & fearless",
    },
    scents: ["Warm & spicy", "Earthy & woody"],
    rating: 4.72,
    reviewCount: 47,
    notes: {
      top: "Saffron",
      heart: "Vetiver",
      base: "Amber",
    },
    accent: "#B8400F",
    mist: "#FFD9A6",
    popImage: "/assets/perfume/pv5-pop-abhay.webp",
    cardImage: "/assets/perfume/pv5-card-abhay.webp",
    nicheImage: "/assets/perfume/pv5-niche-abhay.webp",
    url: "https://sadhna.co/products/abhay-body-perfume-30-ml",
  },
  {
    id: "yash",
    variantId: "68114622185757",
    name: "Yash",
    hindi: "यश",
    meaning: "glory",
    line: "Bright cardamom over a fresh rose heart",
    wear: "the result is out and the news is good",
    nudge: { text: "Rose & cardamom" },
    persona: {
      title: "Polished",
      subtitle: "& expressive",
      fullLabel: "Polished & expressive",
    },
    scents: ["Rosy & floral"],
    rating: 4.87,
    reviewCount: 30,
    notes: {
      top: "Cardamom",
      heart: "Rose",
      base: "Cedarwood",
    },
    accent: "#A8385A",
    mist: "#FFE6EC",
    popImage: "/assets/perfume/pv5-pop-yash.webp",
    cardImage: "/assets/perfume/pv5-card-yash.webp",
    nicheImage: "/assets/perfume/pv5-niche-yash.webp",
    url: "https://sadhna.co/products/yash-body-perfume-30-ml",
  },
  {
    id: "yoddha",
    variantId: "68114622316829",
    name: "Yoddha",
    hindi: "योद्धा",
    meaning: "warrior",
    line: "Peppery spice on a deep leather base",
    wear: "the alarm is early and the work is hard",
    nudge: { text: "The bold one" },
    persona: {
      title: "Focused",
      subtitle: "& intense",
      fullLabel: "Focused & intense",
    },
    scents: ["Warm & spicy", "Deep & leathery"],
    rating: 4.85,
    reviewCount: 26,
    notes: {
      top: "Pink pepper",
      heart: "Saffron",
      base: "Leather",
    },
    accent: "#E0703A",
    mist: "#FFC9A8",
    popImage: "/assets/perfume/pv5-pop-yoddha.webp",
    cardImage: "/assets/perfume/pv5-card-yoddha.webp",
    nicheImage: "/assets/perfume/pv5-niche-yoddha.webp",
    url: "https://sadhna.co/products/yoddha-body-perfume-30-ml",
  },
];

export const PERFUME_FAQS: readonly PerfumeFaqItem[] = [
  {
    question: "Can I tell how it smells from a screen?",
    answer:
      "No. A screen cannot carry a scent. The three notes and the one-line description of each perfume are the closest guide we can give.",
  },
  {
    question: "Are the notes the ingredients?",
    answer:
      "No. Notes such as mandarin, rose or sandalwood describe how the perfume smells, not what it contains. The declared ingredients are Isopropylidene Glycerol and Parfum (Fragrance).",
  },
  {
    question: "How does three for ₹1,999 work?",
    answer:
      "Add any three bottles. The third is free and the discount is applied automatically. All six together are ₹3,999.",
  },
  {
    question: "What is the free gift?",
    answer:
      "A Panch Mukhi Rudraksh bracelet. One comes free with your order. We add it to your cart for you.",
  },
  {
    question: "Is it cheaper if I pay online?",
    answer: "Yes. One bottle is ₹969 when you pay by UPI or card.",
  },
  {
    question: "What is a body perfume?",
    answer: "A perfume made without alcohol. Each bottle holds 30 ml.",
  },
];

export function noteCutoutImage(note: string): string {
  const slug = note.toLowerCase().replace(/\s+/g, "-");
  return `/assets/perfume/pv5-cut-${slug}.webp`;
}

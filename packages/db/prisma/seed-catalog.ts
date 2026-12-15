import { ProductStatus } from "../src/index.ts";

export interface SeedCategorySpec {
  slug: string;
  name: string;
  hindiName: string;
  description: string;
  imageUrl: string;
  showInHeader: boolean;
  showOnHome: boolean;
  sortOrder: number;
}

export interface SeedVariantSpec {
  sku: string;
  title: string;
  stickCount: number;
  weightGrams: number;
  price: number;
  compareAtPrice: number;
  stockCount: number;
  isDefault?: boolean;
}

export interface SeedNoteSpec {
  stage: "Top Note" | "Heart Note" | "Base Note";
  title: string;
  description: string;
}

export interface SeedIngredientSpec {
  name: string;
  role: string;
  origin: string;
  description: string;
}

export interface SeedProductSpec {
  slug: string;
  name: string;
  shortTitle: string;
  hindiName: string;
  subtitle: string;
  description: string;
  quote: string;
  scentGroup: string;
  badge: string;
  burnTime: string;
  stickLength: string;
  netWeight: string;
  cardBgColor: string;
  status: ProductStatus;
  isBestseller: boolean;
  showOnHome: boolean;
  ratingAvg: number;
  ratingCount: number;
  sortOrder: number;
  primaryCategorySlug: string;
  categorySlugs: string[];
  primaryImage: string;
  cardImage: string;
  galleryImages: string[];
  variants: SeedVariantSpec[];
  notes: SeedNoteSpec[];
  highlightChips: string[];
  traitMeters: Array<{ label: string; value: string; score: number }>;
  ingredients: SeedIngredientSpec[];
  craftNotes: Array<{ title: string; body: string }>;
  usageSteps: Array<{ stepNumber: number; title: string; instruction: string }>;
}

export const SEED_CATEGORIES: SeedCategorySpec[] = [
  {
    slug: "bestsellers",
    name: "Bestsellers",
    hindiName: "सबसे लोकप्रिय",
    description: "Our highest-rated bamboo-less incense sticks reordered every month.",
    imageUrl: "/assets/incense/sgc-z-sandalwood.webp",
    showInHeader: true,
    showOnHome: true,
    sortOrder: 0,
  },
  {
    slug: "daily-pooja",
    name: "Daily Pooja",
    hindiName: "दैनिक पूजा",
    description: "Traditional sandalwood, kesar, and camphor notes for morning and evening aarti.",
    imageUrl: "/assets/incense/sgc-z-kesar-chandan.webp",
    showInHeader: true,
    showOnHome: true,
    sortOrder: 1,
  },
  {
    slug: "floral",
    name: "Sacred Floral",
    hindiName: "पुष्प सुगंध",
    description: "Hand-rolled from sun-dried jasmine, gulab petals, and temple champa blossoms.",
    imageUrl: "/assets/incense/sgc-z-jasmine.webp",
    showInHeader: true,
    showOnHome: true,
    sortOrder: 2,
  },
  {
    slug: "woody-resin",
    name: "Woody & Resin",
    hindiName: "चंदन व लोबान",
    description: "Warm heartwoods, sacred oudh, and slow-burning tree resins.",
    imageUrl: "/assets/incense/sgc-z-oudh.webp",
    showInHeader: true,
    showOnHome: true,
    sortOrder: 3,
  },
  {
    slug: "meditation-calm",
    name: "Meditation & Calm",
    hindiName: "ध्यान व शांति",
    description: "Purifying camphor, havan herbs, and tulsi crafted for stillness and focus.",
    imageUrl: "/assets/incense/sgc-z-camphor.webp",
    showInHeader: true,
    showOnHome: true,
    sortOrder: 4,
  },
  {
    slug: "multi-packs",
    name: "Multi-Packs & Trials",
    hindiName: "ट्रायल व कॉम्बो पैक",
    description: "Multi-scent incense packs and discovery vaults built for exploration and gifting.",
    imageUrl: "/assets/combos/sgc-x-co-ananta-1.webp",
    showInHeader: true,
    showOnHome: true,
    sortOrder: 5,
  },
];

const DEFAULT_USAGE_STEPS = [
  {
    stepNumber: 1,
    title: "Light the tip",
    instruction: "Hold a flame to the coated tip of the bamboo-less stick until it glows evenly.",
  },
  {
    stepNumber: 2,
    title: "Gently fan out the flame",
    instruction: "Blow or wave out the open flame so a thin, steady ember releases pure fragrance.",
  },
  {
    stepNumber: 3,
    title: "Place in an upright holder",
    instruction: "Rest the stick in a ceramic or brass holder away from drafts for a 40+ minute burn.",
  },
];

const STANDARD_CRAFT_NOTES = [
  {
    title: "100% Bamboo-Less Core",
    body: "No bamboo stick burning inside—so you breathe clean herbs, resins, and flowers without harsh wood-smoke ash.",
  },
  {
    title: "Zero Charcoal & Clean Ash",
    body: "Pressed using natural jiggat tree-bark binder instead of synthetic black charcoal dust.",
  },
  {
    title: "Hand-Rolled Small Batches",
    body: "Sun-dried slowly in trays so the natural essential oils mature cleanly into each stick.",
  },
];

export const SEED_PRODUCTS: SeedProductSpec[] = [
  {
    slug: "chandan-incense",
    name: "Chandan Incense Sticks",
    shortTitle: "Chandan",
    hindiName: "चन्दन",
    subtitle: "Creamy heartwood sandalwood for daily pooja and quiet mornings",
    description:
      "Hand-rolled from sweet woodheart sandalwood powder, aged botanical fixatives, and pure resin oils. Designed to smell smooth, lactonic, and sacred without chemical throat sting.",
    quote: "Not your regular sandalwood—creamy, calm, and lingers softly all morning.",
    scentGroup: "Woody & Warm",
    badge: "#1 Bestseller",
    burnTime: "40–45 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#f7efe1",
    status: ProductStatus.ACTIVE,
    isBestseller: true,
    showOnHome: true,
    ratingAvg: 4.9,
    ratingCount: 1629,
    sortOrder: 0,
    primaryCategorySlug: "daily-pooja",
    categorySlugs: ["bestsellers", "daily-pooja", "woody-resin"],
    primaryImage: "/assets/incense/sgc-z-sandalwood.webp",
    cardImage: "/assets/incense/sgc-d-chandan.webp",
    galleryImages: [
      "/assets/landing/sandalwood-refill-pack-800.png",
      "/assets/pdp/sandalwood-cathana-9608613.png",
      "/assets/pdp/sandalwood-refill-pack-1961384.png",
    ],
    variants: [
      {
        sku: "STC-INC-CHN-40",
        title: "40 Sticks",
        stickCount: 40,
        weightGrams: 50,
        price: 349,
        compareAtPrice: 449,
        stockCount: 180,
      },
      {
        sku: "STC-INC-CHN-100",
        title: "100 Sticks",
        stickCount: 100,
        weightGrams: 120,
        price: 599,
        compareAtPrice: 849,
        stockCount: 240,
        isDefault: true,
      },
    ],
    notes: [
      { stage: "Top Note", title: "Soft Cedar Mist", description: "Fresh dry timber warmth on first ember" },
      { stage: "Heart Note", title: "Mysore Sandalwood", description: "Creamy, grounding sacred wood core" },
      { stage: "Base Note", title: "White Resin Fixative", description: "Calm trailing sweetness for hours" },
    ],
    highlightChips: ["Zero Charcoal", "Bamboo-Less", "45 Min Burn", "Pure Sandalwood"],
    traitMeters: [
      { label: "Woody Warmth", value: "Rich", score: 5 },
      { label: "Sweetness", value: "Soft", score: 3 },
      { label: "Projection", value: "Balanced", score: 4 },
    ],
    ingredients: [
      { name: "Sandalwood Heartwood", role: "Primary Scent", origin: "Southern Forests", description: "Finely milled aged sandalwood dust." },
      { name: "Jiggat Bark Gum", role: "Natural Binder", origin: "Central India", description: "Plant gum binding every stick without bamboo." },
      { name: "Sambrani Resin", role: "Fixative", origin: "Small-batch Resin", description: "Slows combustion for gentle aroma diffusion." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "nagchampa-incense",
    name: "Nagchampa Incense Sticks",
    shortTitle: "Nagchampa",
    hindiName: "नागचम्पा",
    subtitle: "Temple-garden golden champa blossom over halmaddi resin",
    description:
      "Classic ashram and sanctuary aroma pairing honeyed golden plumeria blossoms with moisture-rich halmaddi tree sap. Earthy, meditative, and deeply nostalgic.",
    quote: "Fills the whole verandah with that unhurried temple-courtyard stillness.",
    scentGroup: "Temple & Resin",
    badge: "Most Reordered",
    burnTime: "45 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#f5ebd8",
    status: ProductStatus.ACTIVE,
    isBestseller: true,
    showOnHome: true,
    ratingAvg: 4.9,
    ratingCount: 1184,
    sortOrder: 1,
    primaryCategorySlug: "meditation-calm",
    categorySlugs: ["bestsellers", "daily-pooja", "meditation-calm"],
    primaryImage: "/assets/incense/sgc-z-nagchampa.webp",
    cardImage: "/assets/incense/sgc-d-nagchampa.webp",
    galleryImages: [
      "/assets/pdp/nagchampa-nagacapa-4997655.png",
      "/assets/pdp/nagchampa-refill-pack-1281889.png",
    ],
    variants: [
      { sku: "STC-INC-NAG-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 150 },
      { sku: "STC-INC-NAG-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 220, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Golden Champa Petal", description: "Bright nectar-like blossom lift" },
      { stage: "Heart Note", title: "Halmaddi Tree Sap", description: "Soft honeyed resin depth" },
      { stage: "Base Note", title: "Earthy Vetiver", description: "Anchored, meditative finish" },
    ],
    highlightChips: ["Pure Halmaddi", "Bamboo-Less", "Low Smoke", "45 Min Burn"],
    traitMeters: [
      { label: "Resin Depth", value: "Lush", score: 5 },
      { label: "Floral Lift", value: "Medium", score: 4 },
      { label: "Projection", value: "Strong", score: 5 },
    ],
    ingredients: [
      { name: "Champa Flower Meal", role: "Primary Scent", origin: "Temple Collectives", description: "Sun-dried golden champa petals." },
      { name: "Natural Halmaddi", role: "Resin Core", origin: "Western Ghats", description: "Hygroscopic resin prized in classic nagchampa." },
      { name: "Khus Root", role: "Base Note", origin: "North India", description: "Earthy cooling vetiver root." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "mogra-incense",
    name: "Mogra Incense Sticks",
    shortTitle: "Mogra",
    hindiName: "मोगरा",
    subtitle: "Fresh twilight jasmine gajra captured in pure botanical oil",
    description:
      "Crisp, green-stemmed evening mogra blossoms—never syrupy or synthetic. Crafted from dehydrated jasmine buds and white wood base so your living room feels like monsoon twilight.",
    quote: "Crisp fresh gajra buds—not artificial candy sweetness.",
    scentGroup: "Sacred Floral",
    badge: "Fan Favourite",
    burnTime: "40 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#f8f4ea",
    status: ProductStatus.ACTIVE,
    isBestseller: true,
    showOnHome: true,
    ratingAvg: 4.8,
    ratingCount: 742,
    sortOrder: 2,
    primaryCategorySlug: "floral",
    categorySlugs: ["bestsellers", "floral"],
    primaryImage: "/assets/incense/sgc-z-jasmine.webp",
    cardImage: "/assets/incense/sgc-d-mogra.webp",
    galleryImages: [
      "/assets/landing/mogra-refill-pack-800.png",
      "/assets/pdp/jasmine-magara-6066010.png",
    ],
    variants: [
      { sku: "STC-INC-MOG-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 160 },
      { sku: "STC-INC-MOG-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 195, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Dewy Green Leaf", description: "Fresh stem crispness like woven buds" },
      { stage: "Heart Note", title: "Night-Blooming Mogra", description: "Lush ivory jasmine sambac" },
      { stage: "Base Note", title: "Soft Sandalwood", description: "Clean creamy dry-down" },
    ],
    highlightChips: ["Real Jasmine Buds", "Zero Phthalates", "Bamboo-Less", "Evening Calm"],
    traitMeters: [
      { label: "Floral Lift", value: "Pure", score: 5 },
      { label: "Green Freshness", value: "Bright", score: 4 },
      { label: "Projection", value: "Airy", score: 4 },
    ],
    ingredients: [
      { name: "Mogra Petals", role: "Floral Base", origin: "Madurai & Kannauj", description: "Sun-cured jasmine sambac petals." },
      { name: "Jasmine Concrete", role: "Aroma Extract", origin: "Kannauj", description: "Steam-free solvent-clean floral essence." },
      { name: "White Wood Meal", role: "Clean Burn Base", origin: "Sustainable Wood", description: "Light neutral combustion carrier." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "kesar-chandan-incense",
    name: "Kesar Chandan Incense Sticks",
    shortTitle: "Kesar Chandan",
    hindiName: "केसर चन्दन",
    subtitle: "Festive Kashmiri saffron threads folded into smooth sandalwood",
    description:
      "Warm, celebratory, and ceremonial—pairings of golden kesar strands with velvet chandan wood create an unmistakable welcoming presence for family pujas and Fridays.",
    quote: "Feels like a festival morning the moment the first wisp lifts.",
    scentGroup: "Woody & Festive",
    badge: "Festive Classic",
    burnTime: "42 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#fbf0dc",
    status: ProductStatus.ACTIVE,
    isBestseller: true,
    showOnHome: true,
    ratingAvg: 4.9,
    ratingCount: 912,
    sortOrder: 3,
    primaryCategorySlug: "daily-pooja",
    categorySlugs: ["bestsellers", "daily-pooja", "woody-resin"],
    primaryImage: "/assets/incense/sgc-z-kesar-chandan.webp",
    cardImage: "/assets/incense/sgc-d-kesark.webp",
    galleryImages: [
      "/assets/landing/kesar-chandan-refill-pack-800.png",
      "/assets/pdp/kesar-chandan-refill-pack-8536940.png",
    ],
    variants: [
      { sku: "STC-INC-KES-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 140 },
      { sku: "STC-INC-KES-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 210, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Golden Saffron", description: "Warm spiced honeyed shimmer" },
      { stage: "Heart Note", title: "Royal Sandalwood", description: "Rich, silky sacred heartwood" },
      { stage: "Base Note", title: "Soft Amber Glow", description: "Comforting ceremonial linger" },
    ],
    highlightChips: ["Kashmiri Kesar", "Pure Chandan", "Zero Charcoal", "42 Min Burn"],
    traitMeters: [
      { label: "Warmth", value: "Radiant", score: 5 },
      { label: "Spice Nuance", value: "Gentle", score: 3 },
      { label: "Projection", value: "Enveloping", score: 4 },
    ],
    ingredients: [
      { name: "Saffron Infusion", role: "Top Nuance", origin: "Pampore", description: "Warm golden spice accord." },
      { name: "Chandan Dust", role: "Wood Core", origin: "Aged Stocks", description: "Smooth grounding sandalwood." },
      { name: "Benzoin Tears", role: "Resin", origin: "Natural Forest Gum", description: "Subtle vanilla-like temple warmth." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "gulaab-incense",
    name: "Gulaab Incense Sticks",
    shortTitle: "Gulaab",
    hindiName: "गुलाब",
    subtitle: "Kannauj damask rose water distilled onto sun-dried petals",
    description:
      "Velvety Indian damask rose without cloying perfume sharpness. Hand-blended with real sun-dried desi gulab petals and subtle palmarosa greens for openhearted calm.",
    quote: "True desi gulab—soft, floral, never overpowering.",
    scentGroup: "Sacred Floral",
    badge: "Temple Rose",
    burnTime: "40 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#faeef0",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.8,
    ratingCount: 486,
    sortOrder: 4,
    primaryCategorySlug: "floral",
    categorySlugs: ["floral", "daily-pooja"],
    primaryImage: "/assets/incense/sgc-z-rose.webp",
    cardImage: "/assets/incense/sgc-d-gulaab.webp",
    galleryImages: [
      "/assets/landing/rose-refill-pack-800.png",
      "/assets/pdp/rose-refill-pack-9558282.png",
    ],
    variants: [
      { sku: "STC-INC-GUL-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 130 },
      { sku: "STC-INC-GUL-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 175, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Morning Dew Rose", description: "Bright fresh-cut rose petal lift" },
      { stage: "Heart Note", title: "Damask Rose Attar", description: "Rich Kannauj copper-deg rose heart" },
      { stage: "Base Note", title: "Soft Palmarosa", description: "Clean herbaceous finish" },
    ],
    highlightChips: ["Sun-Dried Rose", "Kannauj Attar", "Zero Charcoal", "Bamboo-Less"],
    traitMeters: [
      { label: "Floral Lift", value: "Velvety", score: 5 },
      { label: "Sweetness", value: "Light", score: 3 },
      { label: "Projection", value: "Gentle", score: 3 },
    ],
    ingredients: [
      { name: "Desi Gulab Petals", role: "Base", origin: "Pushkar & Kannauj", description: "Upcycled dehydrated rose petals." },
      { name: "Rose Oil", role: "Heart", origin: "Kannauj", description: "Warm authentic damask rose character." },
      { name: "Jiggat Binder", role: "Structure", origin: "India", description: "Clean burning plant gum." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "devi-incense",
    name: "Devi Incense Sticks",
    shortTitle: "Devi",
    hindiName: "देवी",
    subtitle: "Red hibiscus, festive camphor, and sacred temple florals",
    description:
      "Formulated specifically for Shakti prayers, Navratri, and deep devotional evening lamps—bright red floral energy anchored in warm kumkum-spiced woods and camphor.",
    quote: "Brings the unmistakable warmth of an evening devi mandir right indoors.",
    scentGroup: "Temple & Floral",
    badge: "Sacred Offer",
    burnTime: "42 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#faeceb",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.9,
    ratingCount: 398,
    sortOrder: 5,
    primaryCategorySlug: "daily-pooja",
    categorySlugs: ["daily-pooja", "floral"],
    primaryImage: "/assets/incense/sgc-z-devi.webp",
    cardImage: "/assets/incense/sgc-d-devi.webp",
    galleryImages: ["/assets/incense/sgc-z-devi.webp", "/assets/incense/sgc-d-devi.webp"],
    variants: [
      { sku: "STC-INC-DEV-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 110 },
      { sku: "STC-INC-DEV-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 145, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Bhimseni Lift", description: "Crisp temple air clarity" },
      { stage: "Heart Note", title: "Red Temple Blossoms", description: "Hibiscus, lotus, and spiced rose" },
      { stage: "Base Note", title: "Guggul & Cedar", description: "Solemn luminous sanctuary base" },
    ],
    highlightChips: ["Navratri Favorite", "Temple Herbs", "Bamboo-Less", "42 Min Burn"],
    traitMeters: [
      { label: "Devotional Warmth", value: "High", score: 5 },
      { label: "Floral Spice", value: "Balanced", score: 4 },
      { label: "Projection", value: "Vibrant", score: 4 },
    ],
    ingredients: [
      { name: "Hibiscus & Rose Petals", role: "Floral Note", origin: "Temple Garlands", description: "Rich scarlet floral core." },
      { name: "Guggul Resin", role: "Resin", origin: "Rajasthan", description: "Purifying aromatic gum." },
      { name: "Trace Camphor", role: "Lift", origin: "Pine Derived", description: "Lifts the bouquet into open rooms." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "bhairav-incense",
    name: "Bhairav Incense Sticks",
    shortTitle: "Bhairav",
    hindiName: "भैरव",
    subtitle: "Bold black pepper, cloves, and dark roasted cedarwood resin",
    description:
      "Intense, grounded, and unapologetically austere. Built for focused evening sadhana or clearing heavy stale rooms with smoked vetiver, warm clove bud, and dark tree resin.",
    quote: "Deep, spicy, grounded—clears the head within thirty seconds.",
    scentGroup: "Woody & Spiced",
    badge: "Deep Sadhana",
    burnTime: "45 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#efe9e3",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.8,
    ratingCount: 312,
    sortOrder: 6,
    primaryCategorySlug: "woody-resin",
    categorySlugs: ["woody-resin", "meditation-calm"],
    primaryImage: "/assets/incense/sgc-z-bhairav.webp",
    cardImage: "/assets/incense/sgc-d-bhairav.webp",
    galleryImages: ["/assets/incense/sgc-z-bhairav.webp", "/assets/incense/sgc-d-bhairav.webp"],
    variants: [
      { sku: "STC-INC-BHR-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 95 },
      { sku: "STC-INC-BHR-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 130, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Warm Clove & Pepper", description: "Crisp spiced spark" },
      { stage: "Heart Note", title: "Dark Loban & Jatamansi", description: "Meditative Himalayan root depth" },
      { stage: "Base Note", title: "Roasted Cedar", description: "Dry solemn timber trail" },
    ],
    highlightChips: ["Jatamansi Root", "Zero Charcoal", "Bamboo-Less", "Deep Aroma"],
    traitMeters: [
      { label: "Spice & Resin", value: "Bold", score: 5 },
      { label: "Sweetness", value: "Dry", score: 1 },
      { label: "Projection", value: "Intense", score: 5 },
    ],
    ingredients: [
      { name: "Jatamansi & Vetiver", role: "Earthy Heart", origin: "Himalayan Foothills", description: "Calming aromatic root powder." },
      { name: "Clove & Black Pepper", role: "Warm Spice", origin: "Malabar", description: "Subtle invigorating warmth." },
      { name: "Black Dammar", role: "Dark Resin", origin: "India", description: "Clear slow-smoldering sap." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "camphor-incense",
    name: "Bhimseni Camphor Incense Sticks",
    shortTitle: "Camphor",
    hindiName: "भीमसेनी कपूर",
    subtitle: "Crisp cooling pine camphor for fresh morning air and meditation",
    description:
      "Distilled from crystalline Bhimseni camphor rather than petroleum synthetic flakes. Clears lingering kitchen or rainy-day dampness fast and resets the room for pranayama.",
    quote: "Cleanest room reset—feels like opening every window to mountain air.",
    scentGroup: "Fresh & Clearing",
    badge: "Air Purifier",
    burnTime: "38–42 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#eff5f4",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.8,
    ratingCount: 419,
    sortOrder: 7,
    primaryCategorySlug: "meditation-calm",
    categorySlugs: ["meditation-calm", "daily-pooja"],
    primaryImage: "/assets/incense/sgc-z-camphor.webp",
    cardImage: "/assets/incense/sgc-d-camphor.webp",
    galleryImages: ["/assets/incense/sgc-z-camphor.webp", "/assets/incense/sgc-d-camphor.webp"],
    variants: [
      { sku: "STC-INC-CAM-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 120 },
      { sku: "STC-INC-CAM-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 165, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Bhimseni Crystal", description: "Instant cool pine clarity" },
      { stage: "Heart Note", title: "Eucalyptus & Basil", description: "Green breathable lift" },
      { stage: "Base Note", title: "Dry Cedar Leaf", description: "Spotless, crisp linger" },
    ],
    highlightChips: ["Pure Bhimseni", "Mood Reset", "Bamboo-Less", "Zero Charcoal"],
    traitMeters: [
      { label: "Cooling Freshness", value: "Crisp", score: 5 },
      { label: "Sweetness", value: "None", score: 1 },
      { label: "Projection", value: "Clearing", score: 5 },
    ],
    ingredients: [
      { name: "Pine-Derived Bhimseni Camphor", role: "Active Botanical", origin: "Pine Trees", description: "Traditional cooling crystals." },
      { name: "Cedarwood Leaf", role: "Herb Base", origin: "Himalayas", description: "Supports clean even burning." },
      { name: "Natural Gum", role: "Binder", origin: "India", description: "Bamboo-free binding medium." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "havan-incense",
    name: "Havan Incense Sticks",
    shortTitle: "Havan",
    hindiName: "हवन",
    subtitle: "32-herb yagya samagri blend rolled into an effortless daily stick",
    description:
      "All the comforting serenity of a Sunday morning havan—kapoor kachri, nagarmotha, loban, and cows-ghee warmth—ready on days you cannot light full wood coals.",
    quote: "Instant sacred havan atmosphere on busy weekday mornings.",
    scentGroup: "Herbal & Ritual",
    badge: "32 Sacred Herbs",
    burnTime: "42 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#f6efe2",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.9,
    ratingCount: 528,
    sortOrder: 8,
    primaryCategorySlug: "daily-pooja",
    categorySlugs: ["daily-pooja", "meditation-calm"],
    primaryImage: "/assets/incense/sgc-z-havan.webp",
    cardImage: "/assets/incense/sgc-d-havan.webp",
    galleryImages: ["/assets/incense/sgc-z-havan.webp", "/assets/incense/sgc-d-havan.webp"],
    variants: [
      { sku: "STC-INC-HAV-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 115 },
      { sku: "STC-INC-HAV-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 185, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Kapoor Kachri & Bay", description: "Aromatic dried ritual roots" },
      { stage: "Heart Note", title: "Loban & Guggul", description: "Sacred purifying smoke heart" },
      { stage: "Base Note", title: "Warm Sandal & Khus", description: "Calming household warmth" },
    ],
    highlightChips: ["Yagya Samagri", "Zero Charcoal", "Bamboo-Less", "42 Min Burn"],
    traitMeters: [
      { label: "Herbal Depth", value: "Rich", score: 5 },
      { label: "Smokiness", value: "Soft", score: 2 },
      { label: "Projection", value: "Steady", score: 4 },
    ],
    ingredients: [
      { name: "Kapoor Kachri & Nagarmotha", role: "Herb Core", origin: "Central India", description: "Traditional aromatic yagya roots." },
      { name: "Loban Benzoin", role: "Purifier", origin: "Sumatra & India", description: "Sacred resin tears." },
      { name: "Guggul", role: "Fixative", origin: "Arid Forests", description: "Warm earthy ritual resin." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "oudh-incense",
    name: "Oudh Incense Sticks",
    shortTitle: "Oudh",
    hindiName: "ऊद",
    subtitle: "Aged agarwood, smoky frankincense, and dark honeyed amber",
    description:
      "Rich nocturnal elegance drawn from aged Assamese agarwood accords, olibanum tears, and spiced leather-warm amber. Made for slow evenings, reading corners, and guests.",
    quote: "Quiet luxury in a stick—warm agarwood without synthetic sweetness.",
    scentGroup: "Woody & Resin",
    badge: "Royal Agarwood",
    burnTime: "45 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#eee6dd",
    status: ProductStatus.ACTIVE,
    isBestseller: true,
    showOnHome: true,
    ratingAvg: 4.9,
    ratingCount: 641,
    sortOrder: 9,
    primaryCategorySlug: "woody-resin",
    categorySlugs: ["bestsellers", "woody-resin"],
    primaryImage: "/assets/incense/sgc-z-oudh.webp",
    cardImage: "/assets/incense/sgc-d-oudh.webp",
    galleryImages: ["/assets/incense/sgc-z-oudh.webp", "/assets/incense/sgc-d-oudh.webp"],
    variants: [
      { sku: "STC-INC-OUD-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 399, compareAtPrice: 499, stockCount: 125 },
      { sku: "STC-INC-OUD-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 699, compareAtPrice: 899, stockCount: 190, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Warm Saffron & Olibanum", description: "Crisp resinous opening" },
      { stage: "Heart Note", title: "Aged Agarwood (Oudh)", description: "Deep smoky wood complexity" },
      { stage: "Base Note", title: "Balsamic Amber", description: "Long lingering evening glow" },
    ],
    highlightChips: ["Assam Oudh Accord", "Evening Burn", "Bamboo-Less", "Zero Charcoal"],
    traitMeters: [
      { label: "Woody Depth", value: "Maximum", score: 5 },
      { label: "Warm Amber", value: "Velvet", score: 4 },
      { label: "Projection", value: "Rich", score: 5 },
    ],
    ingredients: [
      { name: "Agarwood Dust", role: "Hero Wood", origin: "Northeast India", description: "Resin-infused heartwood base." },
      { name: "Frankincense Tears", role: "Top Resin", origin: "Dry Regions", description: "Clean lifting balsamic smoke." },
      { name: "Sandalwood Carrier", role: "Body", origin: "Southern Forests", description: "Rounds out sharp edges cleanly." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "kasturi-incense",
    name: "Kasturi Incense Sticks",
    shortTitle: "Kasturi",
    hindiName: "कस्तूरी",
    subtitle: "Ethical plant-derived ambrette seed musk with soft cashmere woods",
    description:
      "100% cruelty-free botanical musk blended from kasthuri manjal (wild turmeric) and hibiscus ambrette seeds over warm cedarwood. Soft, comforting, and skin-warm.",
    quote: "Subtle powdery musk—comforting on rainy evenings.",
    scentGroup: "Musk & Woods",
    badge: "Botanical Musk",
    burnTime: "40 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#f3ece4",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.8,
    ratingCount: 365,
    sortOrder: 10,
    primaryCategorySlug: "woody-resin",
    categorySlugs: ["woody-resin", "meditation-calm"],
    primaryImage: "/assets/incense/sgc-z-kasturi.webp",
    cardImage: "/assets/incense/sgc-d-kasturi.webp",
    galleryImages: ["/assets/incense/sgc-z-kasturi.webp", "/assets/incense/sgc-d-kasturi.webp"],
    variants: [
      { sku: "STC-INC-KAS-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 100 },
      { sku: "STC-INC-KAS-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 145, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Ambrette Seed", description: "Silky natural plant musk" },
      { stage: "Heart Note", title: "Kasthuri Turmeric & Iris", description: "Soft velvety spice" },
      { stage: "Base Note", title: "Warm Chandan", description: "Cozy enveloping wood base" },
    ],
    highlightChips: ["100% Plant-Derived", "Zero Charcoal", "Bamboo-Less", "Warm Musk"],
    traitMeters: [
      { label: "Warmth", value: "Soft", score: 4 },
      { label: "Musky Depth", value: "Smooth", score: 5 },
      { label: "Projection", value: "Intimate", score: 3 },
    ],
    ingredients: [
      { name: "Ambrette Botanical Seeds", role: "Plant Musk", origin: "Central India", description: "Cruelty-free natural musk seed oil." },
      { name: "Kasthuri Manjal", role: "Warm Herb", origin: "South India", description: "Fragrant yellow rhizome powder." },
      { name: "Cedarwood Powder", role: "Wood Body", origin: "Himalayas", description: "Clean grounding base." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "tulsi-incense",
    name: "Tulsi Incense Sticks",
    shortTitle: "Tulsi",
    hindiName: "तुलसी",
    subtitle: "Crisp courtyard holy basil leaves with clean morning herbs",
    description:
      "Pure dried Krishna Tulsi leaves folded into soothing green herbal notes and light sandalwood. Ideal for sunrise surya prayers, yoga mats, and bright open homes.",
    quote: "Smells just like crushing fresh backyard tulsi leaves between your fingers.",
    scentGroup: "Fresh & Herbal",
    badge: "Morning Aarti",
    burnTime: "40 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#eef3eb",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.8,
    ratingCount: 384,
    sortOrder: 11,
    primaryCategorySlug: "daily-pooja",
    categorySlugs: ["daily-pooja", "meditation-calm"],
    primaryImage: "/assets/incense/sgc-z-tulsi.webp",
    cardImage: "/assets/incense/sgc-d-tulsik.webp",
    galleryImages: ["/assets/incense/sgc-z-tulsi.webp", "/assets/incense/sgc-d-tulsik.webp"],
    variants: [
      { sku: "STC-INC-TUL-40", title: "40 Sticks", stickCount: 40, weightGrams: 50, price: 349, compareAtPrice: 449, stockCount: 110 },
      { sku: "STC-INC-TUL-100", title: "100 Sticks", stickCount: 100, weightGrams: 120, price: 599, compareAtPrice: 849, stockCount: 155, isDefault: true },
    ],
    notes: [
      { stage: "Top Note", title: "Crushed Tulsi Leaf", description: "Bright aromatic garden pepperiness" },
      { stage: "Heart Note", title: "Green Cardamom & Camphor", description: "Clear breathing freshness" },
      { stage: "Base Note", title: "Light Sandalwood", description: "Grounding pure herb trail" },
    ],
    highlightChips: ["Krishna Tulsi Leaf", "Zero Charcoal", "Bamboo-Less", "Morning Yoga"],
    traitMeters: [
      { label: "Herbal Crispness", value: "Bright", score: 5 },
      { label: "Sweetness", value: "Very Low", score: 1 },
      { label: "Projection", value: "Fresh", score: 4 },
    ],
    ingredients: [
      { name: "Shade-Dried Krishna Tulsi", role: "Hero Herb", origin: "UP Herb Farms", description: "Whole crushed basil leaves." },
      { name: "Elaichi & Bay", role: "Sub-Note", origin: "South India", description: "Subtle green spice crispness." },
      { name: "White Wood Base", role: "Clean Carrier", origin: "India", description: "Smooth smoke-light burn." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },

  // ==== 4 PURE INCENSE MULTI-PACKS ====
  {
    slug: "ananta-incense-box",
    name: "Ananta Signature 6-Scent Incense Box",
    shortTitle: "Ananta Box",
    hindiName: "अनन्त",
    subtitle: "60 sticks across 6 signature scents with ceramic burner",
    description:
      "Six individually sleeved bamboo-less scents (Chandan, Nagchampa, Oudh, Mogra, Kesar Chandan, Gulaab) crafted for effortless gifting or finding your signature scent at home.",
    quote: "The cleanest introduction to every mood of STC pure incense.",
    scentGroup: "Curated Multi-Pack",
    badge: "Gift Ready · 6 Scents",
    burnTime: "42 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "60 Sticks (6 × 10)",
    cardBgColor: "#f7eedb",
    status: ProductStatus.ACTIVE,
    isBestseller: true,
    showOnHome: true,
    ratingAvg: 4.9,
    ratingCount: 682,
    sortOrder: 12,
    primaryCategorySlug: "multi-packs",
    categorySlugs: ["bestsellers", "multi-packs"],
    primaryImage: "/assets/combos/sgc-x-co-ananta-1.webp",
    cardImage: "/assets/landing/ananta-800.png",
    galleryImages: [
      "/assets/combos/sgc-x-co-ananta-1.webp",
      "/assets/landing/ananta-800.png",
    ],
    variants: [
      {
        sku: "STC-PCK-ANA-60",
        title: "60 Sticks (6 Scents)",
        stickCount: 60,
        weightGrams: 95,
        price: 799,
        compareAtPrice: 999,
        stockCount: 140,
        isDefault: true,
      },
    ],
    notes: [
      { stage: "Top Note", title: "Mogra & Rose", description: "Crisp opening floral moods" },
      { stage: "Heart Note", title: "Chandan & Kesar", description: "Warm ceremonial pooja classics" },
      { stage: "Base Note", title: "Oudh & Nagchampa", description: "Deep meditative twilight resins" },
    ],
    highlightChips: ["6 Signature Scents", "Free Stand Inside", "Bamboo-Less", "Gift Box"],
    traitMeters: [
      { label: "Variety", value: "6 Scents", score: 5 },
      { label: "Gift Appeal", value: "Gold-Foil Box", score: 5 },
      { label: "Value", value: "Assorted", score: 4 },
    ],
    ingredients: [
      { name: "Assorted Flowers & Woods", role: "Six Blends", origin: "India", description: "Chandan, Nagchampa, Oudh, Mogra, Kesar & Rose." },
      { name: "Natural Tree Gums", role: "Binders", origin: "India", description: "100% charcoal-free and bamboo-less." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "trial-5-scents-pack",
    name: "5-Scent Incense Trial Pack",
    shortTitle: "5-Scent Trial",
    hindiName: "पंचगंध ट्रायल",
    subtitle: "120 bamboo-less sticks across our 5 highest-rated everyday scents",
    description:
      "Start with five everyday favorites (Chandan, Mogra, Nagchampa, Kesar Chandan, and Tulsi) bundled at an approachable everyday price so your household can pick favorites.",
    quote: "Zero guesswork—enough sticks in each scent to enjoy for weeks.",
    scentGroup: "Curated Multi-Pack",
    badge: "Best Starter Pack",
    burnTime: "40 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120 Sticks (5 × 24)",
    cardBgColor: "#f5efe2",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: true,
    ratingAvg: 4.8,
    ratingCount: 514,
    sortOrder: 13,
    primaryCategorySlug: "multi-packs",
    categorySlugs: ["multi-packs", "daily-pooja"],
    primaryImage: "/assets/combos/sgc-x-co-t5-1.webp",
    cardImage: "/assets/landing/trial-pack-combo-200.png",
    galleryImages: [
      "/assets/combos/sgc-x-co-t5-1.webp",
      "/assets/landing/trial-pack-combo-200.png",
    ],
    variants: [
      {
        sku: "STC-PCK-TR5-120",
        title: "120 Sticks (5 Scents)",
        stickCount: 120,
        weightGrams: 160,
        price: 699,
        compareAtPrice: 899,
        stockCount: 160,
        isDefault: true,
      },
    ],
    notes: [
      { stage: "Top Note", title: "Tulsi & Mogra", description: "Morning garden crispness" },
      { stage: "Heart Note", title: "Kesar & Chandan", description: "Daily prayer sanctity" },
      { stage: "Base Note", title: "Nagchampa", description: "Restful evening calm" },
    ],
    highlightChips: ["5 Full Scents", "120 Sticks Total", "Bamboo-Less", "Great Starter"],
    traitMeters: [
      { label: "Breadth", value: "5 Scents", score: 5 },
      { label: "Daily Utility", value: "All-Day", score: 5 },
      { label: "Savings", value: "22% Value", score: 4 },
    ],
    ingredients: [
      { name: "Five Heritage Blends", role: "Pure Herbs & Wood", origin: "India", description: "Every stick pressed without bamboo or charcoal." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "all-11-scents-pack",
    name: "All 11 Scents Discovery Vault",
    shortTitle: "11-Scent Vault",
    hindiName: "एकादश संग्रह",
    subtitle: "440 incense sticks across 11 pure fragrances—nearly a full year's supply",
    description:
      "Every classic STC scent in one refillable cupboard chest (11 boxes × 40 sticks). Designed for devoted incense households, yoga studios, and festive family gifting.",
    quote: "Open the box and match your mood every day for eight months.",
    scentGroup: "Curated Multi-Pack",
    badge: "Mega 440-Stick Vault",
    burnTime: "42 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "440 Sticks (11 × 40)",
    cardBgColor: "#f3e9d6",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.9,
    ratingCount: 289,
    sortOrder: 14,
    primaryCategorySlug: "multi-packs",
    categorySlugs: ["multi-packs"],
    primaryImage: "/assets/combos/sgc-x-co-eleven-1.webp",
    cardImage: "/assets/combos/sgc-x-co-eleven-1.webp",
    galleryImages: ["/assets/combos/sgc-x-co-eleven-1.webp"],
    variants: [
      {
        sku: "STC-PCK-ALL-440",
        title: "440 Sticks (11 Scents)",
        stickCount: 440,
        weightGrams: 550,
        price: 2499,
        compareAtPrice: 3299,
        stockCount: 75,
        isDefault: true,
      },
    ],
    notes: [
      { stage: "Top Note", title: "Camphor, Tulsi & Mogra", description: "Crisp purifying morning blends" },
      { stage: "Heart Note", title: "Chandan, Kesar & Devi", description: "Heartfelt pooja warmth" },
      { stage: "Base Note", title: "Oudh, Bhairav & Kasturi", description: "Rich resinous dusk scents" },
    ],
    highlightChips: ["440 Bamboo-Less Sticks", "11 Scents Included", "Zero Charcoal", "Studio Size"],
    traitMeters: [
      { label: "Complete Range", value: "11 Scents", score: 5 },
      { label: "Longevity", value: "8+ Months", score: 5 },
      { label: "Per-Stick Value", value: "Best Rate", score: 5 },
    ],
    ingredients: [
      { name: "Full Botanical Collection", role: "Eleven Recipes", origin: "India", description: "Woods, blossoms, roots, and gums—zero charcoal." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
  {
    slug: "shubh-labh-incense-duo",
    name: "Shubh Labh Daily Incense Pair",
    shortTitle: "Shubh Labh Duo",
    hindiName: "शुभ लाभ जोड़ी",
    subtitle: "80 sticks of Chandan + Kesar Chandan for morning and evening prayer",
    description:
      "Two timeless prayer-room staples paired in one festive wrap—classic Chandan for calm weekday focus and saffron-warm Kesar Chandan for lamps and guests.",
    quote: "Our easiest housewarming gift and daily mandir restock.",
    scentGroup: "Curated Multi-Pack",
    badge: "Festive Pair",
    burnTime: "42 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "80 Sticks (2 × 40)",
    cardBgColor: "#f7ecd9",
    status: ProductStatus.ACTIVE,
    isBestseller: false,
    showOnHome: false,
    ratingAvg: 4.8,
    ratingCount: 342,
    sortOrder: 15,
    primaryCategorySlug: "multi-packs",
    categorySlugs: ["multi-packs", "daily-pooja"],
    primaryImage: "/assets/combos/sgc-x-co-shubh-1.webp",
    cardImage: "/assets/combos/sgc-x-co-shubh-1.webp",
    galleryImages: ["/assets/combos/sgc-x-co-shubh-1.webp"],
    variants: [
      {
        sku: "STC-PCK-SHB-80",
        title: "80 Sticks (2 Scents)",
        stickCount: 80,
        weightGrams: 100,
        price: 549,
        compareAtPrice: 749,
        stockCount: 120,
        isDefault: true,
      },
    ],
    notes: [
      { stage: "Top Note", title: "Kashmiri Saffron", description: "Celebratory golden shimmer" },
      { stage: "Heart Note", title: "Pure Sandalwood", description: "Creamy morning prayer wood" },
      { stage: "Base Note", title: "Benzoin Warmth", description: "Soft welcoming trail" },
    ],
    highlightChips: ["Chandan + Kesar", "80 Sticks Total", "Bamboo-Less", "Housewarming Favorite"],
    traitMeters: [
      { label: "Sacred Warmth", value: "Creamy", score: 5 },
      { label: "Everyday Fit", value: "Classic", score: 5 },
      { label: "Value", value: "Pair Savings", score: 4 },
    ],
    ingredients: [
      { name: "Chandan & Saffron Woods", role: "Twin Blends", origin: "India", description: "40 Chandan + 40 Kesar Chandan sticks." },
    ],
    craftNotes: STANDARD_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  },
];

export const SEED_UGC_PHOTOS = Array.from({ length: 16 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  return `/assets/pdp/sgc-ugc-${num}.webp`;
});

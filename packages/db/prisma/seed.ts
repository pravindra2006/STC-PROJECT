/**
 * Seed script (runs under Bun on your machine, NOT in the Worker).
 * Usage: bun run db:seed   (reads DATABASE_URL from packages/db/.env)
 *
 * INVARIANT: Neon HTTP mode has no `$transaction` or `include:` on writes.
 */
import "dotenv/config";
import { randomBytes, randomUUID, scrypt } from "node:crypto";
import {
  createDb,
  FaqScope,
  MarqueePlacement,
  OfferConditionType,
  OfferDiscountType,
  ProductMediaRole,
  ProductSpecKind,
  Role,
  SocialPlatform,
  TrustFactPlacement,
} from "../src/index.ts";
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_UGC_PHOTOS } from "./seed-catalog.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required to seed");

const db = createDb({ databaseUrl: url });

function hashScryptPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString("hex");
    scrypt(
      password.normalize("NFKC"),
      salt,
      64,
      { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 },
      (err, derivedKey) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(`${salt}:${derivedKey.toString("hex")}`);
      },
    );
  });
}

async function seedSiteSettings() {
  await db.siteSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      brandName: "STC",
      legalEntityName: "Ashtaveda Wellness LLP (STC)",
      copyrightText: "© 2026 Ashtaveda Wellness LLP (STC)",
      registeredAddress:
        "Ground Floor, Graphix Tower, A-13A, Sector 62, Noida, Uttar Pradesh – 201301",
      llpin: "ACE-3936",
      gstin: "09ACEFA1278Q1ZV",
      headerLogoUrl: "/assets/brand/stc-lockup.svg",
      footerLogoUrl: "/assets/brand/stc-footer-logo.svg",
      sanskritMotto: "शुद्धं समर्पयामि।",
      mottoTranslation: "Śuddhaṁ Samarpayāmi · “I offer that which is pure.”",
      mantraText: "ॐ भूर् भुवः स्वः। तत् सवितुर्वरेण्यं। भर्गो देवस्य धीमहि। धियो यो नः प्रचोदयात् ॥",
      antiCounterfeitHeading: "Watch out for fake websites.",
      antiCounterfeitBody: "Our only official store is stc.store",
      supportPhone: "+91 92058 09634",
      supportEmail: "support@stc.store",
      supportHours: "Open 10:00 am to 6:00 pm · Mon–Sat",
      whatsappUrl: "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji",
      whatsappTrackUrl:
        "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji%2C%20please%20track%20my%20order.%20Order%20number%3A%20",
      wholesaleInquiryUrl:
        "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji%2C%20I%20want%20to%20enquire%20about%20bulk%20incense%20orders",
      shipsInLabel: "Ships in 24 hours",
      deliveryWindowLabel: "Delivered in 2–4 days",
      minDispatchDays: 2,
      maxDispatchDays: 4,
      codFee: 50,
      freeShippingThreshold: 599,
      prepaidShippingLabel: "Pay online: free delivery",
      codShippingLabel: "Cash on delivery: ₹50 extra",
      exchangeWindowHours: 24,
      happyCustomersLabel: "5 lakh+",
      repeatCustomersLabel: "55,000+",
      popularSearchTerms: ["Chandan", "Mogra", "Nagchampa", "Kesar Chandan", "Trial Pack"],
      searchPlaceholder: "Search Chandan, Mogra, Nagchampa incense sticks…",
      footerAboutHeading: "Pure Bamboo-Less Incense",
      footerAboutBody:
        "Hand-rolled in small batches using sacred woods, temple blossoms, and natural resins—zero bamboo core, zero synthetic charcoal.",
      footerContactEyebrow: "Namaste ji",
    },
    update: {
      brandName: "STC",
      headerLogoUrl: "/assets/brand/stc-lockup.svg",
      footerLogoUrl: "/assets/brand/stc-footer-logo.svg",
      popularSearchTerms: ["Chandan", "Mogra", "Nagchampa", "Kesar Chandan", "Trial Pack"],
      searchPlaceholder: "Search Chandan, Mogra, Nagchampa incense sticks…",
    },
  });
}

async function seedHeroAndChrome() {
  await db.announcement.deleteMany({});
  await db.announcement.createMany({
    data: [
      {
        badgeText: "PURE CRAFT",
        text: "शुद्धं समर्पयामि — Bamboo-less temple incense sticks, zero charcoal.",
        href: "/products",
        sortOrder: 0,
        isActive: true,
      },
      {
        badgeText: "CART SAVINGS",
        text: "Buy 3+ incense packs for 15% off · Orders above ₹1,000 save ₹200",
        href: "/products",
        sortOrder: 1,
        isActive: true,
      },
      {
        badgeText: "EXPRESS",
        text: "Ships in 24 hours · Free prepaid shipping across India",
        href: "/products",
        sortOrder: 2,
        isActive: true,
      },
    ],
  });

  await db.heroSlide.deleteMany({});
  await db.heroSlide.create({
    data: {
      eyebrow: "STC Hand-Rolled Agarbatti",
      title: "Pure incense, rolled without a bamboo stick.",
      hindiSubtitle: "शुद्धं समर्पयामि",
      subtitle:
        "Twelve heritage single scents and pure incense multi-packs rolled from temple flowers, sandalwood, and natural resins.",
      imageUrl: "/assets/landing/sd-home-hero-desktop.png",
      ctaLabel: "Shop All Products",
      ctaHref: "/products",
      secondaryCtaLabel: "Explore Bestsellers",
      secondaryCtaHref: "/products?category=bestsellers",
      badgeText: "Zero Charcoal · Bamboo-Less",
      sortOrder: 0,
      isActive: true,
    },
  });

  await db.homeSectionConfig.deleteMany({});
  await db.homeSectionConfig.createMany({
    data: [
      {
        key: "categories",
        eyebrow: "Browse By Ritual & Mood",
        heading: "Every incense stick, sorted by how you burn",
        hindiHeading: "सुगंध श्रेणियाँ",
        subtitle: "Pick a category below to filter our entire bamboo-less incense collection.",
        ctaLabel: "View All Products",
        ctaHref: "/products",
        isVisible: true,
      },
      {
        key: "bestsellers",
        eyebrow: "Most Loved At Home",
        heading: "Reordered incense favourites",
        hindiHeading: "सबसे लोकप्रिय धूप व अगरबत्ती",
        subtitle: "Our signature hand-rolled scents trusted for morning aarti and peaceful evenings.",
        ctaLabel: "See All Scents",
        ctaHref: "/products",
        isVisible: true,
      },
      {
        key: "places",
        eyebrow: "Atmosphere Guide",
        heading: "Where STC belongs",
        hindiHeading: "घर के हर कोने के लिए",
        subtitle: "Match the scent profile cleanly to your morning altar, study, or dusk unwind.",
        ctaLabel: "Explore Products",
        ctaHref: "/products",
        isVisible: true,
      },
      {
        key: "craft",
        eyebrow: "Inside Every Stick",
        heading: "Why ours smells like nature, never soot",
        hindiHeading: "हमारी शुद्धता",
        subtitle: "No bamboo stick core and no black charcoal filler—only botanical woods, roots, and gums.",
        ctaLabel: "Explore All Ingredients",
        ctaHref: "/products",
        isVisible: true,
      },
      {
        key: "voices",
        eyebrow: "Trusted Across India",
        heading: "Homes that switched to bamboo-less",
        hindiHeading: "ग्राहकों के अनुभव",
        subtitle: "Verified notes from families who burn STC incense every day.",
        ctaLabel: "Read Reviews",
        ctaHref: "/products#reviews",
        isVisible: true,
      },
      {
        key: "products_catalog",
        eyebrow: "Pure Bamboo-Less Incense",
        heading: "All Incense Sticks & Multi-Packs",
        hindiHeading: "संपूर्ण संग्रह",
        subtitle:
          "Switch categories below to filter scents—cart discounts apply automatically when your bag qualifies.",
        ctaLabel: null,
        ctaHref: null,
        isVisible: true,
      },
      {
        key: "cart_empty",
        eyebrow: "Your Bag Is Empty",
        heading: "Pick your first incense scent",
        hindiHeading: null,
        subtitle:
          "Add 3+ packs for 15% off or build a ₹1,000+ cart to save ₹200 instantly.",
        ctaLabel: "Browse Incense Sticks",
        ctaHref: "/products",
        isVisible: true,
      },
    ],
  });

  await db.scentPlace.deleteMany({});
  await db.scentPlace.createMany({
    data: [
      {
        title: "Morning Home Mandir",
        hindiTitle: "प्रातः पूजा",
        scentLabel: "Chandan · Kesar Chandan · Tulsi",
        description: "Clean, sacred heartwood scents that calm the morning prayer corner without smoke sting.",
        imageUrl: "/assets/landing/sd-home-place-chandan.png",
        linkHref: "/products?category=daily-pooja",
        sortOrder: 0,
        isActive: true,
      },
      {
        title: "Twilight Living Room",
        hindiTitle: "संध्या विश्राम",
        scentLabel: "Mogra · Gulaab",
        description: "Fresh evening jasmine gajra and soft rose notes while the home winds down.",
        imageUrl: "/assets/landing/sd-home-place-mogra.png",
        linkHref: "/products?category=floral",
        sortOrder: 1,
        isActive: true,
      },
      {
        title: "Meditation & Study",
        hindiTitle: "ध्यान व एकाग्रता",
        scentLabel: "Nagchampa · Bhimseni Camphor",
        description: "Pure resin stillness and crisp pine camphor to anchor breathing and focus.",
        imageUrl: "/assets/landing/sd-home-place-nagchampa.png",
        linkHref: "/products?category=meditation-calm",
        sortOrder: 2,
        isActive: true,
      },
      {
        title: "Festive Evenings & Hosting",
        hindiTitle: "उत्सव व स्वागत",
        scentLabel: "Oudh · Ananta Box · Kasturi",
        description: "Warm agarwood and heirloom multi-scent packs designed to welcome guests.",
        imageUrl: "/assets/landing/sd-home-place-gulaab.png",
        linkHref: "/products?category=woody-resin",
        sortOrder: 3,
        isActive: true,
      },
    ],
  });

  await db.marqueeItem.deleteMany({});
  const ribbonItems = [
    { text: "Chandan", hindiText: "चन्दन" },
    { text: "Mogra", hindiText: "मोगरा" },
    { text: "Nagchampa", hindiText: "नागचम्पा" },
    { text: "Kesar Chandan", hindiText: "केसर चन्दन" },
    { text: "Gulaab", hindiText: "गुलाब" },
    { text: "Oudh", hindiText: "ऊद" },
    { text: "Bhimseni Camphor", hindiText: "भीमसेनी कपूर" },
    { text: "Havan", hindiText: "हवन" },
    { text: "Devi", hindiText: "देवी" },
    { text: "Bhairav", hindiText: "भैरव" },
    { text: "Kasturi", hindiText: "कस्तूरी" },
    { text: "Tulsi", hindiText: "तुलसी" },
  ];
  const catalogMarquee = [
    "Bamboo-Less Pure Herbs",
    "Zero Synthetic Charcoal",
    "40–45 Min Clean Burn",
    "Hand-Rolled Small Batches",
    "Cart Discounts Unlock Automatically",
    "Ships Within 24 Hours",
  ];
  await db.marqueeItem.createMany({
    data: [
      ...ribbonItems.map((item, sortOrder) => ({
        placement: MarqueePlacement.LANDING_RIBBON,
        text: item.text,
        hindiText: item.hindiText,
        sortOrder,
        isActive: true,
      })),
      ...catalogMarquee.map((text, sortOrder) => ({
        placement: MarqueePlacement.PRODUCTS_MARQUEE,
        text,
        hindiText: null,
        sortOrder,
        isActive: true,
      })),
    ],
  });

  await db.trustFact.deleteMany({});
  await db.trustFact.createMany({
    data: [
      {
        placement: TrustFactPlacement.CRAFT_PILLAR,
        iconName: "bambooless",
        title: "Bamboo-Less Core",
        subtitle: "No bamboo stick burning inside—so there's no harsh wood smoke or eye irritation.",
        sortOrder: 0,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.CRAFT_PILLAR,
        iconName: "charcoal",
        title: "Zero Charcoal",
        subtitle: "Bound with natural jiggat bark gum instead of black charcoal dust.",
        sortOrder: 1,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.CRAFT_PILLAR,
        iconName: "floral",
        title: "Temple Flowers & Woods",
        subtitle: "Sun-dried rose, mogra, heartwood sandalwood, and halmaddi resins.",
        sortOrder: 2,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.CRAFT_PILLAR,
        iconName: "ifra",
        title: "IFRA-Safe Botanicals",
        subtitle: "Clean natural aroma extracts balanced for indoor daily burning.",
        sortOrder: 3,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.CRAFT_PILLAR,
        iconName: "flame",
        title: "40–45 Min Slow Burn",
        subtitle: "Dense hand-rolled masala dough releases fragrance gently from tip to base.",
        sortOrder: 4,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.CRAFT_PILLAR,
        iconName: "shipping",
        title: "Ships in 24 Hours",
        subtitle: "Freshly packed pouches delivered across India in 2–4 working days.",
        sortOrder: 5,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.FOOTER,
        iconName: "box",
        title: "Delivery",
        subtitle: "Ships in 24 hours · Delivered in 2–4 days",
        sortOrder: 6,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.FOOTER,
        iconName: "card",
        title: "Payments & COD",
        subtitle: "Free prepaid delivery · Cash on delivery ₹50 extra",
        sortOrder: 7,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.FOOTER,
        iconName: "swap",
        title: "24h Damage Replacement",
        subtitle: "Broken or wrong pack? Send a photo within 24 hours for an instant swap.",
        sortOrder: 8,
        isActive: true,
      },
      { placement: TrustFactPlacement.PDP_CHIP, iconName: "bambooless", title: "100% Bamboo-Less", sortOrder: 9, isActive: true },
      { placement: TrustFactPlacement.PDP_CHIP, iconName: "charcoal", title: "Zero Charcoal", sortOrder: 10, isActive: true },
      { placement: TrustFactPlacement.PDP_CHIP, iconName: "clock", title: "40–45 Min Burn", sortOrder: 11, isActive: true },
      { placement: TrustFactPlacement.PDP_CHIP, iconName: "shipping", title: "Ships in 24 Hours", sortOrder: 12, isActive: true },
      {
        placement: TrustFactPlacement.SEE_WHY_POLICY,
        title: "Why zero bamboo matters",
        subtitle:
          "Burning bamboo emits heavy smoke and acrid wood tars. Our bamboo-less dough uses only aromatic herbs, woods, and jiggat gum.",
        sortOrder: 13,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.SEE_WHY_POLICY,
        title: "How our cart discounts work",
        subtitle:
          "Offers apply automatically in your cart bag whenever your pack count or cart total reaches a threshold—no coupon codes needed.",
        sortOrder: 14,
        isActive: true,
      },
      {
        placement: TrustFactPlacement.SEE_WHY_POLICY,
        title: "Shipping & easy replacement",
        subtitle:
          "Prepaid orders ship free within 24 hours. Report any transit damage with a quick photo within 24 hours for free replacement.",
        sortOrder: 15,
        isActive: true,
      },
    ],
  });

  await db.socialLink.deleteMany({});
  await db.socialLink.createMany({
    data: [
      { platform: SocialPlatform.INSTAGRAM, label: "Instagram", href: "https://www.instagram.com/stc.store/", sortOrder: 0, isActive: true },
      { platform: SocialPlatform.FACEBOOK, label: "Facebook", href: "https://www.facebook.com/stc.store/", sortOrder: 1, isActive: true },
      { platform: SocialPlatform.YOUTUBE, label: "YouTube", href: "https://www.youtube.com/@stc_store", sortOrder: 2, isActive: true },
      { platform: SocialPlatform.PINTEREST, label: "Pinterest", href: "https://www.pinterest.com/ashtavedawellnesss/", sortOrder: 3, isActive: true },
      {
        platform: SocialPlatform.WHATSAPP,
        label: "WhatsApp",
        href: "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji",
        sortOrder: 4,
        isActive: true,
      },
    ],
  });

  await db.footerLink.deleteMany({});
  await db.footerLink.createMany({
    data: [
      { columnTitle: "Shop", label: "All Incense Sticks", href: "/products", isExternal: false, sortOrder: 0, isActive: true },
      { columnTitle: "Shop", label: "Bestsellers", href: "/products?category=bestsellers", isExternal: false, sortOrder: 1, isActive: true },
      { columnTitle: "Shop", label: "Daily Pooja", href: "/products?category=daily-pooja", isExternal: false, sortOrder: 2, isActive: true },
      { columnTitle: "Shop", label: "Sacred Floral", href: "/products?category=floral", isExternal: false, sortOrder: 3, isActive: true },
      { columnTitle: "Shop", label: "Woody & Resin", href: "/products?category=woody-resin", isExternal: false, sortOrder: 4, isActive: true },
      { columnTitle: "Shop", label: "Multi-Packs & Trials", href: "/products?category=multi-packs", isExternal: false, sortOrder: 5, isActive: true },
      {
        columnTitle: "Support",
        label: "Track Order on WhatsApp",
        href: "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji%2C%20please%20track%20my%20order",
        isExternal: true,
        sortOrder: 6,
        isActive: true,
      },
      {
        columnTitle: "Support",
        label: "Bulk & Temple Enquires",
        href: "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji%2C%20bulk%20enquiry",
        isExternal: true,
        sortOrder: 7,
        isActive: true,
      },
      { columnTitle: "Support", label: "Common Questions (FAQs)", href: "/products#faq", isExternal: false, sortOrder: 8, isActive: true },
      { columnTitle: "Support", label: "Buyer Reviews", href: "/products#reviews", isExternal: false, sortOrder: 9, isActive: true },
    ],
  });
}

async function seedCategoriesAndProducts(): Promise<Map<string, string>> {
  await db.productCategory.deleteMany({});
  await db.productMedia.deleteMany({});
  await db.productNote.deleteMany({});
  await db.productSpec.deleteMany({});
  await db.productIngredient.deleteMany({});
  await db.productCraftNote.deleteMany({});
  await db.productUsageStep.deleteMany({});
  await db.productVariant.deleteMany({});
  await db.product.deleteMany({});
  await db.category.deleteMany({});

  const categoryIdBySlug = new Map<string, string>();
  for (const cat of SEED_CATEGORIES) {
    const created = await db.category.create({
      data: {
        slug: cat.slug,
        name: cat.name,
        hindiName: cat.hindiName,
        description: cat.description,
        imageUrl: cat.imageUrl,
        showInHeader: cat.showInHeader,
        showOnHome: cat.showOnHome,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    });
    categoryIdBySlug.set(cat.slug, created.id);
  }

  const productIdBySlug = new Map<string, string>();
  const allProductCategories: Array<{ productId: string; categoryId: string; sortOrder: number }> = [];
  const allVariants: Array<{
    productId: string;
    sku: string;
    title: string;
    stickCount: number;
    weightGrams: number;
    price: number;
    compareAtPrice: number;
    stockCount: number;
    isDefault: boolean;
    sortOrder: number;
    isActive: boolean;
  }> = [];
  const allMedia: Array<{
    productId: string;
    role: ProductMediaRole;
    url: string;
    altText: string;
    sortOrder: number;
  }> = [];
  const allNotes: Array<{
    productId: string;
    stage: string;
    title: string;
    description: string;
    sortOrder: number;
  }> = [];
  const allSpecs: Array<{
    productId: string;
    kind: ProductSpecKind;
    label: string;
    value: string | null;
    score: number | null;
    sortOrder: number;
  }> = [];
  const allIngredients: Array<{
    productId: string;
    name: string;
    role: string;
    origin: string;
    description: string;
    sortOrder: number;
  }> = [];
  const allCraftNotes: Array<{
    productId: string;
    title: string;
    body: string;
    sortOrder: number;
  }> = [];
  const allUsageSteps: Array<{
    productId: string;
    stepNumber: number;
    title: string;
    instruction: string;
  }> = [];

  for (const item of SEED_PRODUCTS) {
    const primaryCategoryId = categoryIdBySlug.get(item.primaryCategorySlug);
    if (!primaryCategoryId) {
      throw new Error(
        `Missing primary category "${item.primaryCategorySlug}" for product "${item.slug}"`,
      );
    }

    const product = await db.product.create({
      data: {
        slug: item.slug,
        name: item.name,
        shortTitle: item.shortTitle,
        hindiName: item.hindiName,
        subtitle: item.subtitle,
        description: item.description,
        quote: item.quote,
        scentGroup: item.scentGroup,
        badge: item.badge,
        burnTime: item.burnTime,
        stickLength: item.stickLength,
        netWeight: item.netWeight,
        cardBgColor: item.cardBgColor,
        status: item.status,
        isBestseller: item.isBestseller,
        showOnHome: item.showOnHome,
        ratingAvg: item.ratingAvg,
        ratingCount: item.ratingCount,
        sortOrder: item.sortOrder,
        primaryCategoryId,
      },
    });
    productIdBySlug.set(item.slug, product.id);

    const orderedCatSlugs = Array.from(
      new Set([item.primaryCategorySlug, ...item.categorySlugs]),
    );
    orderedCatSlugs.forEach((catSlug, sortOrder) => {
      const catId = categoryIdBySlug.get(catSlug);
      if (catId) {
        allProductCategories.push({ productId: product.id, categoryId: catId, sortOrder });
      }
    });

    item.variants.forEach((variant, sortOrder) => {
      allVariants.push({
        productId: product.id,
        sku: variant.sku,
        title: variant.title,
        stickCount: variant.stickCount,
        weightGrams: variant.weightGrams,
        price: variant.price,
        compareAtPrice: variant.compareAtPrice,
        stockCount: variant.stockCount,
        isDefault: Boolean(variant.isDefault ?? sortOrder === 0),
        sortOrder,
        isActive: true,
      });
    });

    allMedia.push(
      {
        productId: product.id,
        role: ProductMediaRole.PRIMARY,
        url: item.primaryImage,
        altText: item.name,
        sortOrder: 0,
      },
      {
        productId: product.id,
        role: ProductMediaRole.CARD,
        url: item.cardImage,
        altText: `${item.name} scent notes`,
        sortOrder: 1,
      },
      ...item.galleryImages.map((img, i) => ({
        productId: product.id,
        role: ProductMediaRole.GALLERY,
        url: img,
        altText: `${item.name} view ${i + 1}`,
        sortOrder: i + 2,
      })),
    );

    item.notes.forEach((note, sortOrder) => {
      allNotes.push({ productId: product.id, ...note, sortOrder });
    });

    item.highlightChips.forEach((chip, sortOrder) => {
      allSpecs.push({
        productId: product.id,
        kind: ProductSpecKind.HIGHLIGHT_CHIP,
        label: chip,
        value: chip,
        score: null,
        sortOrder,
      });
    });

    item.traitMeters.forEach((meter, sortOrder) => {
      allSpecs.push({
        productId: product.id,
        kind: ProductSpecKind.TRAIT_METER,
        label: meter.label,
        value: meter.value,
        score: meter.score,
        sortOrder,
      });
    });

    item.ingredients.forEach((ing, sortOrder) => {
      allIngredients.push({ productId: product.id, ...ing, sortOrder });
    });

    item.craftNotes.forEach((craft, sortOrder) => {
      allCraftNotes.push({ productId: product.id, ...craft, sortOrder });
    });

    item.usageSteps.forEach((step) => {
      allUsageSteps.push({ productId: product.id, ...step });
    });
  }

  await db.productCategory.createMany({ data: allProductCategories });
  await db.productVariant.createMany({ data: allVariants });
  await db.productMedia.createMany({ data: allMedia });
  await db.productNote.createMany({ data: allNotes });
  await db.productSpec.createMany({ data: allSpecs });
  await db.productIngredient.createMany({ data: allIngredients });
  await db.productCraftNote.createMany({ data: allCraftNotes });
  await db.productUsageStep.createMany({ data: allUsageSteps });

  return productIdBySlug;
}

async function seedCartOffers() {
  await db.offer.deleteMany({});
  await db.offer.createMany({
    data: [
      {
        title: "Buy 3+ Packs, Get 15% Off",
        subtitle: "Automatic cart savings whenever you pick 3 or more incense packs.",
        badgeText: "15% OFF · 3+ PACKS",
        conditionType: OfferConditionType.PRODUCT_COUNT,
        minProductCount: 3,
        minCartAmount: null,
        discountType: OfferDiscountType.PERCENTAGE,
        discountValue: 15,
        maxDiscountAmount: 1000,
        priority: 10,
        isActive: true,
      },
      {
        title: "Save ₹200 on Orders Above ₹1,000",
        subtitle: "Reach ₹1,000 in your bag and unlock flat ₹200 instant discount.",
        badgeText: "₹200 OFF · ₹1,000+",
        conditionType: OfferConditionType.CART_TOTAL,
        minProductCount: null,
        minCartAmount: 1000,
        discountType: OfferDiscountType.FIXED_AMOUNT,
        discountValue: 200,
        maxDiscountAmount: null,
        priority: 20,
        isActive: true,
      },
      {
        title: "Buy 5+ Packs, Get 22% Off",
        subtitle: "Best household restock tier—unlock 22% off automatically with 5+ packs.",
        badgeText: "22% OFF · 5+ PACKS",
        conditionType: OfferConditionType.PRODUCT_COUNT,
        minProductCount: 5,
        minCartAmount: null,
        discountType: OfferDiscountType.PERCENTAGE,
        discountValue: 22,
        maxDiscountAmount: 1500,
        priority: 30,
        isActive: true,
      },
    ],
  });
}

async function seedReviewsAndFaqs(productIdBySlug: Map<string, string>) {
  await db.review.deleteMany({});
  const reviewsData = [
    {
      productId: productIdBySlug.get("chandan-incense") ?? null,
      authorName: "Madhuri Deshmukh",
      authorCity: "Pune",
      rating: 5,
      title: "Zero headache, smells like real aged chandan",
      body: "Earlier I would cough from black charcoal agarbattis in a closed room. These Chandan sticks burn softly for 45 minutes and leave pure temple wood fragrance behind.",
      variantLabel: "100 Sticks",
      mediaUrls: ["/assets/pdp/sgc-pdp-rv-madhuri.webp", SEED_UGC_PHOTOS[0] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: true,
      showInGallery: true,
      sortOrder: 0,
    },
    {
      productId: productIdBySlug.get("nagchampa-incense") ?? null,
      authorName: "Rajeev Kulkarni",
      authorCity: "Bengaluru",
      rating: 5,
      title: "Our entire family refuses any other agarbatti now",
      body: "Bought Nagchampa and Kesar Chandan together to hit the 3-pack cart offer. Even hours after morning aarti the foyer feels peaceful.",
      variantLabel: "100 Sticks",
      mediaUrls: ["/assets/pdp/sgc-pdp-rv-rajeev.webp", SEED_UGC_PHOTOS[1] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: true,
      showInGallery: true,
      sortOrder: 1,
    },
    {
      productId: productIdBySlug.get("mogra-incense") ?? null,
      authorName: "Neeraj Sharma",
      authorCity: "Jaipur",
      rating: 5,
      title: "Fresh evening gajra without artificial sweetness",
      body: "Most jasmine incense smells syrupy. STC Mogra actually has that crisp green flower stem note.",
      variantLabel: "100 Sticks",
      mediaUrls: ["/assets/pdp/sgc-pdp-rv-neeraj.webp", SEED_UGC_PHOTOS[2] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: true,
      showInGallery: true,
      sortOrder: 2,
    },
    {
      productId: productIdBySlug.get("kesar-chandan-incense") ?? null,
      authorName: "Rahul Iyer",
      authorCity: "Chennai",
      rating: 5,
      title: "Friday evenings feel genuinely festive",
      body: "Subtle saffron warmth over sandalwood. Ash drops cleanly in one piece because there is no bamboo stick.",
      variantLabel: "100 Sticks",
      mediaUrls: ["/assets/pdp/sgc-pdp-rv-rahul.webp", SEED_UGC_PHOTOS[3] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: true,
      showInGallery: true,
      sortOrder: 3,
    },
    {
      productId: productIdBySlug.get("ananta-incense-box") ?? null,
      authorName: "Kavita Menon",
      authorCity: "Kochi",
      rating: 5,
      title: "Best introduction to all STC signature scents",
      body: "Ordered Ananta for housewarming and ended up keeping it. Having Oudh, Nagchampa, and Mogra in one keepsake box made choosing our 100-stick refill effortless.",
      variantLabel: "60 Sticks (6 Scents)",
      mediaUrls: [SEED_UGC_PHOTOS[4] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: true,
      showInGallery: true,
      sortOrder: 4,
    },
    {
      productId: productIdBySlug.get("oudh-incense") ?? null,
      authorName: "Arjun Malhotra",
      authorCity: "New Delhi",
      rating: 5,
      title: "Deep woody oudh that doesn't choke the room",
      body: "Light one Oudh stick after dinner and it gives warm agarwood ambiance for nearly an hour without harsh smoke.",
      variantLabel: "100 Sticks",
      mediaUrls: [SEED_UGC_PHOTOS[5] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: true,
      showInGallery: true,
      sortOrder: 5,
    },
    {
      productId: productIdBySlug.get("camphor-incense") ?? null,
      authorName: "Sneha Joshi",
      authorCity: "Ahmedabad",
      rating: 5,
      title: "Instant morning reset before yoga",
      body: "Clean cooling Bhimseni camphor clears monsoon dampness in minutes.",
      variantLabel: "100 Sticks",
      mediaUrls: [SEED_UGC_PHOTOS[6] ?? "", SEED_UGC_PHOTOS[7] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: false,
      showInGallery: true,
      sortOrder: 6,
    },
    {
      productId: productIdBySlug.get("trial-5-scents-pack") ?? null,
      authorName: "Devika Nair",
      authorCity: "Hyderabad",
      rating: 5,
      title: "Tried five scents and reordered three big packs",
      body: "Great packaging, fast 2-day delivery, and automatic cart savings kicked in right in the bag.",
      variantLabel: "120 Sticks (5 Scents)",
      mediaUrls: [SEED_UGC_PHOTOS[8] ?? "", SEED_UGC_PHOTOS[9] ?? ""].filter(Boolean),
      isVerifiedPurchase: true,
      isApproved: true,
      showOnHome: false,
      showInGallery: true,
      sortOrder: 7,
    },
  ];
  await db.review.createMany({ data: reviewsData });

  await db.faq.deleteMany({});
  await db.faq.createMany({
    data: [
      {
        scope: FaqScope.GLOBAL,
        productId: null,
        question: "Why are STC incense sticks bamboo-less?",
        answer:
          "Regular agarbattis wrap fragrance around an inner bamboo splint that burns into bitter wood smoke. Our sticks are rolled entirely from aromatic woods, herbs, dried petals, and natural jiggat gum for cleaner breathing indoors.",
        sortOrder: 0,
        isActive: true,
      },
      {
        scope: FaqScope.GLOBAL,
        productId: null,
        question: "How do cart offers and discounts apply?",
        answer:
          "No coupon code is needed. Whenever your cart meets a pack-count rule (like 3+ packs for 15% off) or a cart-total threshold (like ₹200 off above ₹1,000), the highest eligible discount applies automatically in your bag.",
        sortOrder: 1,
        isActive: true,
      },
      {
        scope: FaqScope.PRODUCTS,
        productId: null,
        question: "How long does each bamboo-less incense stick burn?",
        answer:
          "Every 19 cm hand-rolled stick burns slowly for 40 to 45 minutes depending on room breeze and ventilation.",
        sortOrder: 2,
        isActive: true,
      },
      {
        scope: FaqScope.PRODUCTS,
        productId: null,
        question: "Which pack is best if I am ordering for the first time?",
        answer:
          "If you love classic sandalwood, start with the Chandan 100-Stick Pack. To explore multiple scents at once, pick the 5-Scent Trial Pack (120 sticks) or Ananta 6-Scent Signature Box.",
        sortOrder: 3,
        isActive: true,
      },
      {
        scope: FaqScope.PRODUCTS,
        productId: null,
        question: "What if a box arrives damaged or an item is missing?",
        answer:
          "Message us on WhatsApp with a quick photo within 24 hours of delivery and we send a fresh replacement immediately.",
        sortOrder: 4,
        isActive: true,
      },
      {
        scope: FaqScope.PRODUCT,
        productId: productIdBySlug.get("chandan-incense") ?? null,
        question: "Should I pick 40 sticks or 100 sticks for daily pooja?",
        answer:
          "For morning aarti once a day, the 100-Stick Refill lasts over three months and brings the per-stick cost down significantly.",
        sortOrder: 5,
        isActive: true,
      },
    ],
  });
}

async function seedOptionalAdminUser() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD?.trim();
  if (!email || !password) return;

  const name = process.env.SEED_ADMIN_NAME?.trim() || "STC Admin";
  const passwordHash = await hashScryptPassword(password);

  const existing = await db.user.findUnique({ where: { email } });
  const user = existing
    ? await db.user.update({
        where: { id: existing.id },
        data: { name, role: Role.ADMIN, emailVerified: true },
      })
    : await db.user.create({
        data: {
          id: randomUUID(),
          name,
          email,
          role: Role.ADMIN,
          emailVerified: true,
        },
      });

  const existingAccount = await db.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });
  if (existingAccount) {
    await db.account.update({
      where: { id: existingAccount.id },
      data: { password: passwordHash, accountId: user.id },
    });
  } else {
    await db.account.create({
      data: {
        id: randomUUID(),
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password: passwordHash,
      },
    });
  }
}

async function main() {
  console.log("Seeding STC Incense Storefront database...");
  await seedSiteSettings();
  await seedHeroAndChrome();
  const productIdBySlug = await seedCategoriesAndProducts();
  await seedCartOffers();
  await seedReviewsAndFaqs(productIdBySlug);
  await seedOptionalAdminUser();
  console.log(
    `Done! Seeded ${SEED_CATEGORIES.length} categories, ${SEED_PRODUCTS.length} incense products, cart offers, hero & chrome.`,
  );
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

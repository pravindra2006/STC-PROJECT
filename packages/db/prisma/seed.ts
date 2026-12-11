/**
 * Seed script (runs under Bun on your machine, NOT in the Worker).
 * Usage: bun run db:seed   (reads DATABASE_URL from packages/db/.env)
 *
 * Keep seeds idempotent (upsert by unique key or delete+recreate child rows)
 * so they can be re-run safely.
 *
 * INVARIANT: Neon HTTP mode has no `$transaction` or `include:` on writes.
 */
import "dotenv/config";
import { randomBytes, randomUUID, scrypt } from "node:crypto";
import {
  ButtonActionType,
  ButtonVariant,
  CategoryLayoutType,
  createDb,
  FaqScope,
  MarqueePlacement,
  NavColumnKind,
  NavLocation,
  OfferType,
  OptionDisplayKind,
  OptionGroupPlacement,
  PageSectionType,
  ProductMediaRole,
  ProductRelationType,
  ProductSpecKind,
  ProductStatus,
  ReviewPlacement,
  SectionItemType,
  SocialPlatform,
  TrustFactPlacement,
} from "../src/index.ts";
import { seedStorefrontComplete } from "./seed-storefront.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required to seed");

const db = createDb({ databaseUrl: url });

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
      antiCounterfeitBody: "Our only website is stc.store",
      supportPhone: "+91 92058 09634",
      supportEmail: "support@stc.store",
      supportHours: "Open 10:00 am to 6:00 pm",
      whatsappUrl: "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji",
      whatsappTrackUrl:
        "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji%2C%20please%20track%20my%20order.%20Order%20number%3A%20",
      bulkGiftingWhatsappUrl:
        "https://api.whatsapp.com/send?phone=919205809634&text=Namaste%20ji%2C%20I%20want%20to%20plan%20bulk%20gifting",
      newsletterSignupUrl: "https://app.powerfulform.com/share/f1xegw-fe/92300?locale=en",
      wholesaleInquiryUrl:
        "https://app.powerfulform.com/share/f1xegw-fe/101344?locale=en",
      accountUrl: "/account",
      primaryOfferUrl: "/pages/999-combo-free-chandan-attar-spray",
      megaMenuOfferLabel: "Any 3 packs + free attar spray: ₹1,099",
      megaMenuOfferHref: "/pages/999-combo-free-chandan-attar-spray",
      shipsInLabel: "Ships in 24 hours",
      deliveryWindowLabel: "Delivered in 3–4 days",
      minDispatchDays: 3,
      maxDispatchDays: 4,
      codFee: 50,
      prepaidShippingLabel: "Pay online: free delivery",
      codShippingLabel: "Cash on delivery: ₹50 extra",
      exchangeWindowHours: 24,
      happyCustomersLabel: "5 lakh+",
      repeatCustomersLabel: "55,000+",
      popularSearchTerms: ["Chandan", "Havan cups", "Gulaab", "Perfume", "Gift sets"],
      searchPlaceholder: "Search Chandan, havan cups, gifts…",
      footerContactEyebrow: "Namaste ji",
      footerContactHeading: "We are here to help",
      footerBandHeading: "Pooja samagri & vidhi",
      collectionsFooterHeading: "Stay Connected to Daily Pooja Essentials",
    },
    update: {
      brandName: "STC",
      legalEntityName: "Ashtaveda Wellness LLP (STC)",
      copyrightText: "© 2026 Ashtaveda Wellness LLP (STC)",
      headerLogoUrl: "/assets/brand/stc-lockup.svg",
      footerLogoUrl: "/assets/brand/stc-footer-logo.svg",
      antiCounterfeitBody: "Our only website is stc.store",
      supportEmail: "support@stc.store",
      popularSearchTerms: ["Chandan", "Havan cups", "Gulaab", "Perfume", "Gift sets"],
    },
  });
}

async function seedAnnouncementsAndTrust() {
  await db.announcement.deleteMany({});
  const announcements = [
    "शुद्धं समर्पयामि — I offer only what is pure.",
    "Not your regular incense. Made the way it was made for centuries.",
    "Light it, and invite prosperity home.",
  ];
  for (let i = 0; i < announcements.length; i++) {
    const text = announcements[i];
    if (!text) continue;
    await db.announcement.create({
      data: { text, sortOrder: i, isActive: true },
    });
  }

  await db.socialLink.deleteMany({});
  const socials: Array<{ platform: SocialPlatform; label: string; href: string }> = [
    {
      platform: SocialPlatform.INSTAGRAM,
      label: "Instagram",
      href: "https://www.instagram.com/stc.store/",
    },
    {
      platform: SocialPlatform.FACEBOOK,
      label: "Facebook",
      href: "https://www.facebook.com/stc.store/",
    },
    {
      platform: SocialPlatform.YOUTUBE,
      label: "YouTube",
      href: "https://www.youtube.com/@stc_store",
    },
    {
      platform: SocialPlatform.LINKEDIN,
      label: "LinkedIn",
      href: "https://in.linkedin.com/company/stc-store",
    },
    {
      platform: SocialPlatform.PINTEREST,
      label: "Pinterest",
      href: "https://www.pinterest.com/ashtavedawellnesss/",
    },
  ];
  for (let i = 0; i < socials.length; i++) {
    const soc = socials[i];
    if (!soc) continue;
    await db.socialLink.create({ data: { ...soc, sortOrder: i, isActive: true } });
  }

  await db.storeTrustFact.deleteMany({});
  const facts: Array<{
    placement: TrustFactPlacement;
    iconKey?: string;
    title: string;
    subtitle?: string;
    description?: string;
  }> = [
    {
      placement: TrustFactPlacement.FOOTER,
      iconKey: "box",
      title: "Delivery",
      subtitle: "Ships in 24 hours · Delivered in 3–4 days",
      description: "Ships in 24 hours. Delivered in 3–4 days.",
    },
    {
      placement: TrustFactPlacement.FOOTER,
      iconKey: "card",
      title: "Payment",
      subtitle: "UPI, card or cash on delivery",
      description:
        "UPI, card or cash on delivery. Pay online and delivery is free. Cash on delivery is ₹50 extra.",
    },
    {
      placement: TrustFactPlacement.FOOTER,
      iconKey: "swap",
      title: "Exchange",
      subtitle: "Tell us within 24 hours",
      description:
        "Tell us within 24 hours of delivery. Send a photo or video. We exchange damaged, wrong or missing items. Opened or used items cannot be exchanged.",
    },
    {
      placement: TrustFactPlacement.CRAFT_PILLAR,
      iconKey: "bambooless",
      title: "Bambooless",
      description: "No bamboo stick inside",
    },
    {
      placement: TrustFactPlacement.CRAFT_PILLAR,
      iconKey: "charcoal",
      title: "Charcoal-free dhoop",
      description: "Six scents, no charcoal",
    },
    {
      placement: TrustFactPlacement.CRAFT_PILLAR,
      iconKey: "ifra",
      title: "IFRA-compliant",
      description: "Fragrance oils to global standard",
    },
    {
      placement: TrustFactPlacement.CRAFT_PILLAR,
      iconKey: "sundried",
      title: "Sun-dried by hand",
      description: "Havan cups of desi cow dung and herbs",
    },
    {
      placement: TrustFactPlacement.CRAFT_PILLAR,
      iconKey: "alcohol",
      title: "Alcohol-free",
      description: "Every attar spray and perfume",
    },
    {
      placement: TrustFactPlacement.CRAFT_PILLAR,
      iconKey: "shipping",
      title: "Ships in 24 hours",
      description: "Delivered in 3 to 4 days",
    },
    {
      placement: TrustFactPlacement.PERFUME_FACT,
      iconKey: "bottle",
      title: "30 ml",
      subtitle: "In each bottle",
    },
    {
      placement: TrustFactPlacement.PERFUME_FACT,
      iconKey: "drop",
      title: "Alcohol-free",
      subtitle: "Body perfume",
    },
    {
      placement: TrustFactPlacement.PERFUME_FACT,
      iconKey: "card",
      title: "₹969",
      subtitle: "For one bottle when you pay by UPI or card",
    },
    {
      placement: TrustFactPlacement.PERFUME_FACT,
      iconKey: "gift",
      title: "Gift box",
      subtitle: "Every bottle arrives boxed",
    },
    {
      placement: TrustFactPlacement.SEE_WHY_POLICY,
      title: "Cash on delivery",
      description: "Yes. Cash on delivery is ₹50 extra. Pay online: free delivery.",
    },
    {
      placement: TrustFactPlacement.SEE_WHY_POLICY,
      title: "Delivery",
      description: "Ships in 24 hours. Delivered in 3–4 days.",
    },
    {
      placement: TrustFactPlacement.SEE_WHY_POLICY,
      title: "If it comes broken",
      description:
        "Send us a photo or video within 24 hours. We will change a broken, wrong or missing item.",
    },
    {
      placement: TrustFactPlacement.SEE_WHY_POLICY,
      title: "Our only website",
      description: "stc.store",
    },
  ];
  for (let i = 0; i < facts.length; i++) {
    const f = facts[i];
    if (!f) continue;
    await db.storeTrustFact.create({ data: { ...f, sortOrder: i, isActive: true } });
  }
}

async function seedCollectionsAndCategories() {
  const collectionRows = [
    {
      slug: "all",
      title: "All Products",
      href: "/collections",
      imageUrl: "/assets/collections/sthir-body-perfume-30-ml-4021083.jpg",
      imageAlt: "Sthir Body Perfume | 30 ml - STC™",
      imageWidth: 960,
      imageHeight: 1200,
      isFeatured: true,
    },
    {
      slug: "bestseller",
      title: "Bestseller",
      href: "/collections/bestseller",
      imageUrl: "/assets/collections/samriddh-body-perfume-30-ml-8752556.jpg",
      imageAlt: "Samriddh Body Perfume | 30 ml - STC™",
      imageWidth: 960,
      imageHeight: 1200,
      isFeatured: true,
    },
    {
      slug: "incense-sticks",
      title: "Bambooless Incense Sticks",
      href: "/collections/incense-sticks",
      imageUrl: "/assets/collections/bestseller-combo-refill-pack-5041082.png",
      imageAlt: "Bestseller Combo (Refill Pack) - STC™",
      imageWidth: 1080,
      imageHeight: 1350,
      isFeatured: true,
    },
    {
      slug: "organic-havan-cups",
      title: "Organic Havan Cups",
      href: "/collections/organic-havan-cups",
      imageUrl: "/assets/collections/sandalwood-havan-cup-1077202.png",
      imageAlt: "Sandalwood Havan Cup - STC™",
      imageWidth: 960,
      imageHeight: 1200,
      isFeatured: true,
    },
    {
      slug: "charcoal-free-dhoop-cones",
      title: "Charcoal Free Dhoop Cones",
      href: "/collections/charcoal-free-dhoop-cones",
      imageUrl: "/assets/collections/sandalwood-cathana-9608613.png",
      imageAlt: "Sandalwood (चंदन) - STC™",
      imageWidth: 960,
      imageHeight: 1200,
      isFeatured: true,
    },
    {
      slug: "attar-spray",
      title: "Attar Spray",
      href: "/collections/attar-spray",
      imageUrl: "/assets/collections/chandan-cathana-7612101.png",
      imageAlt: "Chandan (चंदन) - STC™",
      imageWidth: 960,
      imageHeight: 1200,
      isFeatured: true,
    },
    {
      slug: "body-perfume",
      title: "Body Perfume",
      href: "/collections/body-perfume",
      imageUrl: "/assets/collections/samriddh-body-perfume-30-ml-8752556.jpg",
      imageAlt: "Samriddh Body Perfume | 30 ml - STC™",
      imageWidth: 960,
      imageHeight: 1200,
      isFeatured: true,
    },
    {
      slug: "combos",
      title: "Combos",
      href: "/collections/combos",
      imageUrl:
        "/assets/collections/3-in-1-havan-cup-combo-nagchampa-trial-pack-free-5757374.jpg",
      imageAlt: "3-in-1 Havan Cup Combo + Nagchampa Trial Pack Free - STC™",
      imageWidth: 967,
      imageHeight: 1200,
      isFeatured: true,
    },
    {
      slug: "gift-boxes",
      title: "Gift Boxes",
      href: "/collections/gift-boxes",
      imageUrl:
        "/assets/collections/shri-ram-uphaar-ram-gift-collection-luxury-pooja-gift-box-4389234.jpg",
      imageAlt: "Shri Ram Uphaar - Luxury Pooja Gift Box - STC™",
      imageWidth: 967,
      imageHeight: 1200,
      isFeatured: false,
    },
    {
      slug: "daily-ritual-kits",
      title: "Daily Ritual Kits",
      href: "/collections/daily-ritual-kits",
      imageUrl: null,
      imageAlt: null,
      isFeatured: false,
    },
  ];

  const collections = new Map<string, string>();
  for (let i = 0; i < collectionRows.length; i++) {
    const row = collectionRows[i];
    if (!row) continue;
    const saved = await db.collection.upsert({
      where: { slug: row.slug },
      create: {
        slug: row.slug,
        title: row.title,
        href: row.href,
        imageUrl: row.imageUrl,
        imageAlt: row.imageAlt,
        imageWidth: row.imageWidth,
        imageHeight: row.imageHeight,
        showInDirectory: true,
        isFeatured: row.isFeatured,
        sortOrder: i,
        isActive: true,
      },
      update: {
        title: row.title,
        href: row.href,
        imageUrl: row.imageUrl,
        imageAlt: row.imageAlt,
        sortOrder: i,
      },
    });
    collections.set(row.slug, saved.id);
  }

  const categoryRows = [
    {
      slug: "incense-sticks",
      name: "Incense",
      hindiName: "अगरबत्ती",
      metaLabel: "12 scents",
      priceHint: "from ₹349",
      imageUrl: "/assets/landing/sandalwood-refill-pack-480.png",
      imageAlt: "Incense",
      collectionSlug: "incense-sticks",
      layoutType: CategoryLayoutType.INCENSE_BOX,
      seoTitle: "Bambooless Incense Sticks – Low Smoke & Eco-Friendly – STC™",
      seoDescription:
        "Handcrafted bambooless incense sticks with zero bamboo core, low smoke, and 40+ minutes burn time across 12 traditional Indian scents from STC.",
      heroEyebrow: "Bambooless Incense Sticks",
      heroTitleMain: "Even my neighbour",
      heroTitleEm: "loves the smell",
      bannerTitle: "Pick any 3 scents.",
      bannerDescription: "100 ml Chandan attar spray · 300 sticks and 2 free stands",
      bannerPriceText: "₹1,099",
      bannerCtaLabel: "Choose my 3",
      bannerHref: "/pages/999-combo-free-chandan-attar-spray",
      finderHeading: "Need help choosing?",
      galleryHeading: "55,000+ ordered again",
      comparisonHeading: "One stick for daily pooja",
      comparisonLeftPrice: "₹5.99",
      comparisonLeftLines: ["100 sticks", "100 days"],
      comparisonRightPrice: "₹3.66",
      comparisonRightLines: ["Box of 300", "300 days"],
      reviewsHeading: "What buyers say",
      faqsHeading: "Good to know first",
      stickyIdleTitle: "Any 3 packs ₹1,099",
      stickyIdleSubtitle: "+ a free attar spray + 2 free stands",
      stickyIdleCtaLabel: "Choose my 3",
      marqueeAfterIndex: 1,
      bannerAfterIndex: 3,
    },
    {
      slug: "organic-havan-cups",
      name: "Havan cups",
      hindiName: "हवन कप",
      metaLabel: "3 scents",
      priceHint: "from ₹599",
      imageUrl: "/assets/landing/sandalwood-havan-cup-480.png",
      imageAlt: "Havan cups",
      collectionSlug: "organic-havan-cups",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      seoTitle: "Organic Havan Cups - Pure Ingredients, Low Smoke – STC™",
      seoDescription:
        "Handcrafted desi cow dung and resin havan cups in Chandan, Guggal, and Loban. Each box includes a free ceramic holder.",
      heroEyebrow: "Havan Cups",
      heroTitleMain: "Quick little havan",
      heroTitleEm: "for your home",
      bannerTitle: "7 things for ₹1,299",
      bannerDescription:
        "20 Chandan + 20 Guggal + 20 Loban cups. 3 stands. A free Nagchampa pack.",
      bannerCompareAtText: "₹1,499",
      bannerPriceText: "₹1,299",
      bannerUnitPriceText: "₹21.65 a cup",
      bannerCtaLabel: "Add all 3 boxes",
      finderHeading: "Need help choosing?",
      galleryHeading: "In homes like yours",
      comparisonHeading: "One havan a day",
      comparisonLeftPrice: "₹29.95",
      comparisonLeftLines: ["1 box of 20", "20 days"],
      comparisonRightPrice: "₹21.65",
      comparisonRightLines: ["3 boxes, 60 cups", "60 days"],
      reviewsHeading: "What buyers say",
      faqsHeading: "Good to know first",
      stickyIdleTitle: "All 3 havan boxes ₹1,299",
      stickyIdleSubtitle: "+ 3 ceramic stands + free Nagchampa pack",
      stickyIdleCtaLabel: "Add all 3 boxes",
      upsellCtaLabel: "Add all 3 boxes for ₹1,299",
      marqueeAfterIndex: 1,
      bannerAfterIndex: 3,
    },
    {
      slug: "charcoal-free-dhoop-cones",
      name: "Dhoop cones",
      hindiName: "धूप",
      metaLabel: "6 scents",
      priceHint: "from ₹399",
      imageUrl: "/assets/landing/dhoop-cone-combo-480.png",
      imageAlt: "Dhoop cones",
      collectionSlug: "charcoal-free-dhoop-cones",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      wideLayoutOnDesktop: true,
      seoTitle:
        "Dhoop Cones for Pooja – 100% Natural & Fragrant | Low Smoke – STC™",
      seoDescription:
        "Charcoal-free Indian dhoop cones made with herbs, ghee, and cow dung in 6 natural scents. Free ceramic stand inside every pack.",
      heroEyebrow: "Charcoal-Free Dhoop Cones",
      heroTitleMain: "Traditional Indian dhoopam",
      heroTitleEm: "made with herbs and ghee",
      marqueeAfterIndex: 1,
      bannerAfterIndex: 3,
      finderAfterIndex: 5,
    },
    {
      slug: "attar-spray",
      name: "Attar spray",
      hindiName: "इत्र स्प्रे",
      metaLabel: "6 scents",
      priceHint: "from ₹499",
      imageUrl: "/assets/landing/chandan-attar-480.png",
      imageAlt: "Attar spray",
      collectionSlug: "attar-spray",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      seoTitle: "Chandan Attar Spray for Pooja – Alcohol-Free Fragrance – STC™",
      seoDescription:
        "Alcohol-free sacred pooja attar sprays crafted with Ganga Jal and rose water in 6 traditional scents.",
      heroEyebrow: "Attar Spray",
      heroTitleMain: "2 sprays to turn",
      heroTitleEm: "your home into a temple",
    },
    {
      slug: "body-perfume",
      name: "Body perfume",
      hindiName: "परफ्यूम",
      metaLabel: "6 scents",
      priceHint: "₹999",
      badgeText: "NEW",
      imageUrl: "/assets/landing/kavach-perfume-480.jpg",
      imageAlt: "Body perfume",
      collectionSlug: "body-perfume",
      layoutType: CategoryLayoutType.PERFUME_DISCOVERY,
      seoTitle: "Body Perfume — STC™",
      seoDescription:
        "Alcohol-free 30 ml body perfumes — Samriddh, Sthir, Abhay, Yash, Kavach & Yoddha. Buy 2, get 1 free (any three for ₹1,999).",
      heroEyebrow: "STC Body Perfumes",
      heroTitleMain: "Find the fragrance",
      heroTitleEm: "that feels like you.",
      heroBannerImageUrl: "/assets/perfume/pv5-banner.webp",
      heroBannerImageAlt: "STC alcohol-free body perfumes",
    },
    {
      slug: "combos",
      name: "Gifts & sets",
      hindiName: "उपहार",
      metaLabel: "Pooja sets & gift boxes",
      priceHint: "from ₹749",
      imageUrl: "/assets/landing/ganesha-pujan-combo-480.png",
      imageAlt: "Gifts & sets",
      collectionSlug: "combos",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      preserveGridFlow: true,
      seoTitle: "Pooja Combos — STC™",
      seoDescription:
        "Curated pooja and fragrance combo sets — sticks, dhoop cones, havan cups, and attar sprays bundled to save.",
      heroEyebrow: "Pooja Combos",
      heroTitleMain: "Perfect combo",
      heroTitleEm: "for pooja",
    },
  ];

  const categories = new Map<string, string>();
  for (let i = 0; i < categoryRows.length; i++) {
    const row = categoryRows[i];
    if (!row) continue;
    const saved = await db.category.upsert({
      where: { slug: row.slug },
      create: {
        slug: row.slug,
        name: row.name,
        hindiName: row.hindiName,
        metaLabel: row.metaLabel,
        priceHint: row.priceHint,
        badgeText: row.badgeText,
        imageUrl: row.imageUrl,
        imageAlt: row.imageAlt,
        collectionId: collections.get(row.collectionSlug) ?? null,
        layoutType: row.layoutType,
        wideLayoutOnDesktop: row.wideLayoutOnDesktop ?? false,
        preserveGridFlow: row.preserveGridFlow ?? false,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        heroEyebrow: row.heroEyebrow,
        heroTitleMain: row.heroTitleMain,
        heroTitleEm: row.heroTitleEm,
        heroBannerImageUrl: row.heroBannerImageUrl,
        heroBannerImageAlt: row.heroBannerImageAlt,
        bannerTitle: row.bannerTitle,
        bannerDescription: row.bannerDescription,
        bannerCompareAtText: row.bannerCompareAtText,
        bannerPriceText: row.bannerPriceText,
        bannerUnitPriceText: row.bannerUnitPriceText,
        bannerCtaLabel: row.bannerCtaLabel,
        bannerHref: row.bannerHref,
        finderHeading: row.finderHeading,
        galleryHeading: row.galleryHeading,
        comparisonHeading: row.comparisonHeading,
        comparisonLeftPrice: row.comparisonLeftPrice,
        comparisonLeftLines: row.comparisonLeftLines ?? [],
        comparisonRightPrice: row.comparisonRightPrice,
        comparisonRightLines: row.comparisonRightLines ?? [],
        reviewsHeading: row.reviewsHeading,
        faqsHeading: row.faqsHeading,
        stickyIdleTitle: row.stickyIdleTitle,
        stickyIdleSubtitle: row.stickyIdleSubtitle,
        stickyIdleCtaLabel: row.stickyIdleCtaLabel,
        upsellCtaLabel: row.upsellCtaLabel,
        marqueeAfterIndex: row.marqueeAfterIndex,
        bannerAfterIndex: row.bannerAfterIndex,
        finderAfterIndex: row.finderAfterIndex,
        showInHeader: true,
        showInRituals: true,
        showInSearch: true,
        sortOrder: i,
        isActive: true,
      },
      update: {
        name: row.name,
        collectionId: collections.get(row.collectionSlug) ?? null,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        heroEyebrow: row.heroEyebrow,
        heroBannerImageAlt: row.heroBannerImageAlt,
        sortOrder: i,
      },
    });
    categories.set(row.slug, saved.id);
  }

  return { collections, categories };
}

async function seedOptionGroups(categories: Map<string, string>) {
  const groupsSpec = [
    {
      slug: "time-of-day",
      name: "When?",
      displayKind: OptionDisplayKind.PILL,
      equalWidthOnDesktop: false,
      values: [
        { slug: "morning", code: "a", label: "Morning" },
        { slug: "evening", code: "e", label: "Evening" },
      ],
    },
    {
      slug: "incense-purpose",
      name: "What is it for?",
      displayKind: OptionDisplayKind.PILL,
      equalWidthOnDesktop: false,
      values: [
        { slug: "daily-pooja", code: "p", label: "Daily pooja" },
        { slug: "calm-home", code: "c", label: "Calm home" },
        { slug: "nice-smell", code: "g", label: "Nice smell" },
        { slug: "meditation", code: "m", label: "Meditation" },
        { slug: "festivals", code: "f", label: "Festivals" },
      ],
    },
    {
      slug: "incense-aroma",
      name: "Which smell do you love?",
      displayKind: OptionDisplayKind.TILE,
      equalWidthOnDesktop: false,
      values: [
        {
          slug: "woody",
          code: "w",
          label: "Woody",
          imageUrl: "/assets/incense/sgc-z-sandalwood.webp",
        },
        {
          slug: "flowery",
          code: "l",
          label: "Flowery",
          imageUrl: "/assets/incense/sgc-z-rose.webp",
        },
        {
          slug: "fresh",
          code: "r",
          label: "Fresh",
          imageUrl: "/assets/incense/sgc-z-tulsi.webp",
        },
        {
          slug: "havan",
          code: "h",
          label: "Havan",
          imageUrl: "/assets/incense/sgc-z-havan.webp",
        },
      ],
    },
    {
      slug: "incense-filter",
      name: "Filter",
      displayKind: OptionDisplayKind.FILTER_TAB,
      equalWidthOnDesktop: false,
      values: [
        { slug: "daily-pooja", code: "p", label: "Daily pooja" },
        { slug: "calm-home", code: "c", label: "Calm home" },
        { slug: "most-bought", code: "b", label: "Most bought" },
        { slug: "top-rated", code: "t", label: "Top rated" },
      ],
    },
    {
      slug: "perfume-scent",
      name: "Choose by scent",
      displayKind: OptionDisplayKind.CHIP,
      equalWidthOnDesktop: false,
      values: [
        { slug: "fresh-citrusy", label: "Fresh & citrusy" },
        { slug: "warm-spicy", label: "Warm & spicy" },
        { slug: "earthy-woody", label: "Earthy & woody" },
        { slug: "rosy-floral", label: "Rosy & floral" },
        { slug: "soft-creamy", label: "Soft & creamy" },
        { slug: "deep-leathery", label: "Deep & leathery" },
      ],
    },
    {
      slug: "perfume-persona",
      name: "Which feels most like you?",
      displayKind: OptionDisplayKind.TILE,
      equalWidthOnDesktop: false,
      values: [
        {
          slug: "warm-magnetic",
          label: "Warm",
          subtitle: "& magnetic",
          accentColor: "#C96A14",
        },
        {
          slug: "sharp-grounded",
          label: "Sharp",
          subtitle: "& grounded",
          accentColor: "#4F6E3F",
        },
        {
          slug: "calm-composed",
          label: "Calm",
          subtitle: "& composed",
          accentColor: "#7A4A2B",
        },
      ],
    },
  ];

  const groupIds = new Map<string, string>();
  const valueIds = new Map<string, string>();

  for (let gi = 0; gi < groupsSpec.length; gi++) {
    const g = groupsSpec[gi];
    if (!g) continue;
    const savedGroup = await db.optionGroup.upsert({
      where: { slug: g.slug },
      create: {
        slug: g.slug,
        name: g.name,
        displayKind: g.displayKind,
        equalWidthOnDesktop: g.equalWidthOnDesktop,
        sortOrder: gi,
      },
      update: { name: g.name, displayKind: g.displayKind, sortOrder: gi },
    });
    groupIds.set(g.slug, savedGroup.id);

    for (let vi = 0; vi < g.values.length; vi++) {
      const v = g.values[vi];
      if (!v) continue;
      const savedVal = await db.optionValue.upsert({
        where: { groupId_slug: { groupId: savedGroup.id, slug: v.slug } },
        create: {
          groupId: savedGroup.id,
          slug: v.slug,
          code: "code" in v ? v.code : undefined,
          label: v.label,
          subtitle: "subtitle" in v ? v.subtitle : undefined,
          imageUrl: "imageUrl" in v ? v.imageUrl : undefined,
          accentColor: "accentColor" in v ? v.accentColor : undefined,
          sortOrder: vi,
        },
        update: { label: v.label, sortOrder: vi },
      });
      valueIds.set(`${g.slug}:${v.slug}`, savedVal.id);
    }
  }

  const incenseId = categories.get("incense-sticks");
  if (incenseId) {
    const bindings: Array<{
      groupSlug: string;
      placement: OptionGroupPlacement;
      includeAllOption?: boolean;
      allOptionLabel?: string;
    }> = [
      {
        groupSlug: "incense-filter",
        placement: OptionGroupPlacement.FILTER_BAR,
        includeAllOption: true,
        allOptionLabel: "All",
      },
      { groupSlug: "incense-aroma", placement: OptionGroupPlacement.FINDER },
      { groupSlug: "incense-purpose", placement: OptionGroupPlacement.FINDER },
      { groupSlug: "time-of-day", placement: OptionGroupPlacement.FINDER },
    ];
    for (let i = 0; i < bindings.length; i++) {
      const b = bindings[i];
      const optionGroupId = b ? groupIds.get(b.groupSlug) : undefined;
      if (!b || !optionGroupId) continue;
      await db.categoryOptionGroup.upsert({
        where: {
          categoryId_optionGroupId_placement: {
            categoryId: incenseId,
            optionGroupId,
            placement: b.placement,
          },
        },
        create: {
          categoryId: incenseId,
          optionGroupId,
          placement: b.placement,
          includeAllOption: b.includeAllOption ?? false,
          allOptionLabel: b.allOptionLabel,
          sortOrder: i,
        },
        update: { sortOrder: i },
      });
    }
  }

  const perfumeId = categories.get("body-perfume");
  if (perfumeId) {
    const scentGroupId = groupIds.get("perfume-scent");
    const personaGroupId = groupIds.get("perfume-persona");
    if (scentGroupId) {
      await db.categoryOptionGroup.upsert({
        where: {
          categoryId_optionGroupId_placement: {
            categoryId: perfumeId,
            optionGroupId: scentGroupId,
            placement: OptionGroupPlacement.EDITORIAL_TAB,
          },
        },
        create: {
          categoryId: perfumeId,
          optionGroupId: scentGroupId,
          placement: OptionGroupPlacement.EDITORIAL_TAB,
          includeAllOption: true,
          allOptionLabel: "All six",
          sortOrder: 0,
        },
        update: { sortOrder: 0 },
      });
    }
    if (personaGroupId) {
      await db.categoryOptionGroup.upsert({
        where: {
          categoryId_optionGroupId_placement: {
            categoryId: perfumeId,
            optionGroupId: personaGroupId,
            placement: OptionGroupPlacement.PERSONA_DISCOVERY,
          },
        },
        create: {
          categoryId: perfumeId,
          optionGroupId: personaGroupId,
          placement: OptionGroupPlacement.PERSONA_DISCOVERY,
          sortOrder: 1,
        },
        update: { sortOrder: 1 },
      });
    }
  }

  return { groupIds, valueIds };
}

async function seedProductsAndDetails(
  collections: Map<string, string>,
  categories: Map<string, string>,
  valueIds: Map<string, string>,
) {
  await db.productVariant.updateMany({
    where: { externalVariantId: { not: null } },
    data: { externalVariantId: null },
  });

  const incenseCatId = categories.get("incense-sticks");
  const havanCatId = categories.get("organic-havan-cups");
  const perfumeCatId = categories.get("body-perfume");
  const combosCatId = categories.get("combos");
  if (!incenseCatId || !havanCatId || !perfumeCatId || !combosCatId) {
    throw new Error("Core categories missing during seed");
  }

  // 1) Chandan Incense
  const chandan = await db.product.upsert({
    where: { slug: "chandan-incense" },
    create: {
      slug: "chandan-incense",
      name: "Chandan",
      fullName: "Chandan Refill Pack",
      shortDescription: "Soft sandalwood for daily pooja",
      categoryId: incenseCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/incense/sgc-z-sandalwood.webp",
      primaryImageAlt: "Chandan incense pack",
      notesImageUrl: "/assets/incense/sgc-d-chandan.webp",
      notesTagline: "Not your regular sandalwood",
      badgeTag: "#1 Bestseller",
      isFeatured: true,
      isBestseller: true,
      rating: 4.7,
      reviewCount: 1629,
      reviewsLabel: "900+ reviews",
      searchKeywords: [
        "chandan",
        "sandalwood",
        "incense",
        "agarbatti",
        "refill",
        "bambooless",
      ],
      sortOrder: 0,
    },
    update: { rating: 4.7, reviewCount: 1629 },
  });

  await db.productVariant.upsert({
    where: { slug: "godly-sandalwood" },
    create: {
      productId: chandan.id,
      slug: "godly-sandalwood",
      externalVariantId: "49988015751453",
      label: "40",
      quantity: 40,
      unitName: "stick",
      price: 349,
      compareAtPrice: 449,
      pricePerUnitLabel: "₹8.73 a stick",
      href: "/products/godly-sandalwood",
      sortOrder: 0,
    },
    update: { price: 349, compareAtPrice: 449 },
  });

  const chandan100 = await db.productVariant.upsert({
    where: { slug: "sandalwood-refill-pack" },
    create: {
      productId: chandan.id,
      slug: "sandalwood-refill-pack",
      externalVariantId: "49988015718685",
      label: "100 sticks",
      quantity: 100,
      unitName: "stick",
      price: 599,
      compareAtPrice: 849,
      pricePerUnitLabel: "₹5.99 a stick",
      description: "100 bambooless sticks",
      freeNote: "With a free ceramic stand",
      imageUrl: "/assets/landing/sandalwood-refill-pack-800.png",
      href: "/products/sandalwood-refill-pack",
      isRefillPack: true,
      refillScentName: "Chandan",
      isDefault: true,
      sortOrder: 1,
    },
    update: { price: 599, compareAtPrice: 849 },
  });

  // 2) Mogra & Gulaab Incense (to demonstrate Morning vs Evening option filtering!)
  const mogra = await db.product.upsert({
    where: { slug: "mogra-incense" },
    create: {
      slug: "mogra-incense",
      name: "Mogra",
      fullName: "Mogra Refill Pack",
      shortDescription: "Fresh gajra for a warm evening",
      categoryId: incenseCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/incense/sgc-z-jasmine.webp",
      primaryImageAlt: "Mogra incense pack",
      notesImageUrl: "/assets/incense/sgc-d-mogra.webp",
      notesTagline: "Not just sweet. Fresh too",
      badgeTag: "Fan favourite",
      isBestseller: true,
      rating: 4.7,
      reviewCount: 551,
      reviewsLabel: "300+ reviews",
      searchKeywords: ["mogra", "jasmine", "incense", "agarbatti", "refill"],
      sortOrder: 1,
    },
    update: { rating: 4.7, reviewCount: 551 },
  });

  const mogra100 = await db.productVariant.upsert({
    where: { slug: "jasmine-refill-pack" },
    create: {
      productId: mogra.id,
      slug: "jasmine-refill-pack",
      externalVariantId: "49988015259933",
      label: "100 sticks",
      quantity: 100,
      unitName: "stick",
      price: 599,
      compareAtPrice: 849,
      pricePerUnitLabel: "₹5.99 a stick",
      description: "100 bambooless sticks",
      freeNote: "With a free ceramic stand",
      imageUrl: "/assets/landing/mogra-refill-pack-800.png",
      href: "/products/jasmine-refill-pack",
      isRefillPack: true,
      refillScentName: "Mogra",
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 599 },
  });

  const gulaab = await db.product.upsert({
    where: { slug: "gulaab-incense" },
    create: {
      slug: "gulaab-incense",
      name: "Gulaab",
      fullName: "Gulaab Refill Pack",
      shortDescription: "Fresh roses on your pooja thali",
      categoryId: incenseCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/incense/sgc-z-rose.webp",
      primaryImageAlt: "Gulaab incense pack",
      notesImageUrl: "/assets/incense/sgc-d-gulaab.webp",
      notesTagline: "Rose with a fresh green side",
      badgeTag: "Top 3",
      isBestseller: true,
      rating: 4.7,
      reviewCount: 533,
      reviewsLabel: "350+ reviews",
      searchKeywords: ["gulaab", "rose", "incense", "agarbatti", "refill"],
      sortOrder: 2,
    },
    update: { rating: 4.7, reviewCount: 533 },
  });

  const gulaab100 = await db.productVariant.upsert({
    where: { slug: "rose-refill-pack" },
    create: {
      productId: gulaab.id,
      slug: "rose-refill-pack",
      externalVariantId: "49988015685917",
      label: "100 sticks",
      quantity: 100,
      unitName: "stick",
      price: 599,
      compareAtPrice: 849,
      pricePerUnitLabel: "₹5.99 a stick",
      description: "100 bambooless sticks",
      freeNote: "With a free ceramic stand",
      imageUrl: "/assets/landing/rose-refill-pack-800.png",
      href: "/products/rose-refill-pack",
      isRefillPack: true,
      refillScentName: "Gulaab",
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 599 },
  });

  // 3) Guggal Havan Cup (Full PDP record)
  const guggal = await db.product.upsert({
    where: { slug: "guggal-havan-cup" },
    create: {
      slug: "guggal-havan-cup",
      name: "Guggal havan cups",
      fullName: "Guggal Havan Cup",
      hindiLine: "गुग्गल हवन कप · कोयले की ज़रूरत नहीं · 20 cups",
      shortDescription: "Deep, earthy guggal\nfor pooja days",
      categoryId: havanCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/havan/sgc-x-hv-guggal-1.webp",
      primaryImageAlt: "Guggal Havan Cup",
      secondSlideImageUrl: "/assets/havan/sgc-hv-stand.webp",
      secondSlideAlt: "Ceramic havan cup holder",
      secondSlideLabel: "Stand",
      badgeTag: "“Smell is so good”",
      rating: 4.8,
      reviewCount: 337,
      reviewsLabel: "140+ reviews",
      ratingAriaLabel: "★ 140+ reviews of Guggal",
      packSummaryLabel: "20 cups",
      packSummaryStrike: 799,
      smellNoteLabel: "Top note",
      smellNoteTitle: "Deep, earthy guggal",
      smellStrengthPercent: 75,
      smellStrengthLabel: "Strength: medium to strong",
      feelsLike: "a big pooja day",
      notInsideText: "No coal needed",
      ugcSummaryLabel: "58 real buyers shared photos · ★4.8",
      trustBadgesImageUrl: "/assets/pdp/sgc-pdp-badges.webp",
      trustBadgesAlt: "IFRA, MSME and Made in India badges",
      trustBadgeLabels: ["IFRA compliant", "MSME", "Made in India"],
      whatsappUrl:
        "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste+ji%2C+I+have+a+question+about+Guggal+havan+cups",
      seoTitle: "Guggal Havan Cup — STC™",
      seoDescription:
        "Low-smoke charcoal-free Guggal Havan Cups — 20 cups with free ceramic stand. Hand sun-dried with olibanum, benzoin, guggul, and desi cow dung.",
      sortOrder: 0,
    },
    update: { rating: 4.8, reviewCount: 337, seoTitle: "Guggal Havan Cup — STC™" },
  });

  const guggalPack1 = await db.productVariant.upsert({
    where: { slug: "guggal-havan-cup-1-box" },
    create: {
      productId: guggal.id,
      slug: "guggal-havan-cup-1-box",
      externalVariantId: "49988014047517",
      label: "1 box",
      quantity: 20,
      unitName: "cup",
      price: 599,
      compareAtPrice: 799,
      pricePerUnitLabel: "₹29.95",
      unitWord: "a cup",
      description: "Deep, earthy guggal\nfor pooja days",
      freeNote: "With a free ceramic stand",
      tooltipTitle: "20 cups",
      whySummary: "20 cups and a free ceramic stand. One cup is one small havan.",
      imageUrl: "/assets/pdp/guggal-havan-cup-19944383.png",
      href: "/products/guggal-havan-cup",
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 599 },
  });

  const havanCombo = await db.product.upsert({
    where: { slug: "havan-cup-combo-pack" },
    create: {
      slug: "havan-cup-combo-pack",
      name: "All 3 boxes",
      fullName: "Havan Cups, All 3",
      shortDescription: "60 cups · Chandan, Guggal, Lobaan",
      categoryId: havanCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/havan/sgc-x-cup-combo-1.webp",
      primaryImageAlt: "All 3 havan cup boxes",
      secondSlideImageUrl: "/assets/havan/sgc-hv-stand.webp",
      secondSlideAlt: "Ceramic havan cup holder",
      secondSlideLabel: "Stand",
      badgeTag: "Best value",
      isBestseller: true,
      showInCartCrossSell: true,
      rating: 4.8,
      reviewCount: 467,
      reviewsLabel: "160+ reviews",
      searchKeywords: ["havan", "cups", "chandan", "guggal", "lobaan", "combo"],
      sortOrder: 1,
    },
    update: { rating: 4.8, reviewCount: 467 },
  });

  const havanCombo60 = await db.productVariant.upsert({
    where: { slug: "havan-cup-combo-60" },
    create: {
      productId: havanCombo.id,
      slug: "havan-cup-combo-60",
      externalVariantId: "49988015456541",
      label: "60 cups",
      quantity: 60,
      unitName: "cup",
      price: 1299,
      compareAtPrice: 1499,
      pricePerUnitLabel: "₹21.65 a cup",
      unitWord: "a havan",
      description: "20 Chandan, 20 Guggal,\n20 Loban",
      freeNote: "3 stands + free pack",
      badge: "Best price",
      imageUrl:
        "/assets/pdp/3-in-1-havan-cup-combo-nagchampa-trial-pack-free-5757374.jpg",
      href: "/products/havan-cup-combo-pack",
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 1299 },
  });

  // 4) Perfumes (Samriddh & Kavach)
  const samriddh = await db.product.upsert({
    where: { slug: "samriddh-body-perfume-30-ml" },
    create: {
      slug: "samriddh-body-perfume-30-ml",
      name: "Samriddh",
      fullName: "Samriddh Body Perfume",
      hindiName: "समृद्ध",
      meaning: "abundant",
      tagline: "Bright mandarin over creamy sandalwood",
      shortDescription: "30 ml · alcohol-free",
      wearPrompt: "the house is full and the table is laid",
      categoryId: perfumeCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/perfume/pv5-card-samriddh.webp",
      primaryImageAlt: "Samriddh body perfume, 30 ml",
      accentColor: "#C96A14",
      mistColor: "#FFE9BF",
      badgeTag: "#1 Best seller",
      badgeIsTop: true,
      rating: 4.75,
      reviewCount: 52,
      searchKeywords: ["samriddh", "perfume", "body perfume"],
      sortOrder: 0,
    },
    update: { rating: 4.75, reviewCount: 52 },
  });

  await db.productVariant.upsert({
    where: { slug: "samriddh-30ml" },
    create: {
      productId: samriddh.id,
      slug: "samriddh-30ml",
      externalVariantId: "67745564918045",
      label: "30 ml",
      quantity: 30,
      unitName: "ml",
      price: 999,
      compareAtPrice: 1499,
      prepaidPrice: 969,
      isPerfume: true,
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 999 },
  });

  const kavach = await db.product.upsert({
    where: { slug: "kavach-body-perfume-30-ml" },
    create: {
      slug: "kavach-body-perfume-30-ml",
      name: "Kavach",
      fullName: "Kavach Body Perfume",
      hindiName: "कवच",
      meaning: "armour",
      tagline: "Fresh citrus with a peppery, woody edge",
      shortDescription: "30 ml · alcohol-free",
      wearPrompt: "the room is new and the day is full",
      categoryId: perfumeCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/perfume/pv5-card-kavach.webp",
      primaryImageAlt: "Kavach body perfume, 30 ml",
      accentColor: "#4F6E3F",
      mistColor: "#F2FFE9",
      badgeTag: "The fresh one",
      isBestseller: true,
      isNew: true,
      rating: 4.85,
      reviewCount: 40,
      searchKeywords: ["kavach", "perfume", "body perfume", "alcohol-free"],
      sortOrder: 1,
    },
    update: { rating: 4.85, reviewCount: 40 },
  });

  await db.productVariant.upsert({
    where: { slug: "kavach-30ml" },
    create: {
      productId: kavach.id,
      slug: "kavach-30ml",
      externalVariantId: "67741500801309",
      label: "30 ml",
      quantity: 30,
      unitName: "ml",
      price: 999,
      compareAtPrice: 1499,
      prepaidPrice: 969,
      isPerfume: true,
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 999 },
  });

  // 5) Gift box & Combo (Shri Ram Uphaar & Ananta)
  const shriRam = await db.product.upsert({
    where: { slug: "shri-ram-uphaar-gift-box" },
    create: {
      slug: "shri-ram-uphaar-gift-box",
      name: "Shri Ram Uphaar",
      fullName: "Shri Ram Uphaar Gift Box",
      shortDescription: "A luxury pooja gift box for the people who matter.",
      categoryId: combosCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/landing/shri-ram-uphaar.jpg",
      primaryImageAlt: "Shri Ram Uphaar luxury pooja gift box",
      badgeTag: "GIFT BOX",
      isFeatured: true,
      rating: 4.9,
      reviewCount: 87,
      searchKeywords: ["shri ram", "uphaar", "gift", "gift sets", "box"],
      sortOrder: 0,
    },
    update: { rating: 4.9, reviewCount: 87 },
  });

  await db.productVariant.upsert({
    where: { slug: "shri-ram-uphaar-box" },
    create: {
      productId: shriRam.id,
      slug: "shri-ram-uphaar-box",
      label: "Gift box",
      quantity: 1,
      price: 1999,
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 1999 },
  });

  const ananta = await db.product.upsert({
    where: { slug: "ananta-an-incense-experience" },
    create: {
      slug: "ananta-an-incense-experience",
      name: "Ananta",
      fullName: "Ananta — Our Rarest Stick",
      shortDescription: "Sandalwood oil and oudh oil",
      categoryId: combosCatId,
      status: ProductStatus.ACTIVE,
      primaryImageUrl: "/assets/combos/sgc-x-co-ananta-1.webp",
      primaryImageAlt: "Ananta incense box",
      badgeTag: "Premium",
      isBestseller: true,
      showInCartCrossSell: true,
      rating: 4.8,
      reviewCount: 292,
      reviewsLabel: "70+ reviews",
      searchKeywords: ["ananta", "premium", "incense", "rarest"],
      sortOrder: 1,
    },
    update: { rating: 4.8, reviewCount: 292 },
  });

  await db.productVariant.upsert({
    where: { slug: "ananta-60" },
    create: {
      productId: ananta.id,
      slug: "ananta-60",
      externalVariantId: "50401177174301",
      label: "60 sticks",
      quantity: 60,
      unitName: "stick",
      price: 999,
      compareAtPrice: 1899,
      pricePerUnitLabel: "₹16.65 a stick",
      isDefault: true,
      sortOrder: 0,
    },
    update: { price: 999 },
  });

  // Link Products -> Collections
  const colBindings: Array<[string, string]> = [
    ["all", chandan.id],
    ["all", mogra.id],
    ["all", gulaab.id],
    ["all", guggal.id],
    ["all", havanCombo.id],
    ["all", samriddh.id],
    ["all", kavach.id],
    ["all", shriRam.id],
    ["all", ananta.id],
    ["incense-sticks", chandan.id],
    ["incense-sticks", mogra.id],
    ["incense-sticks", gulaab.id],
    ["organic-havan-cups", guggal.id],
    ["organic-havan-cups", havanCombo.id],
    ["body-perfume", samriddh.id],
    ["body-perfume", kavach.id],
    ["combos", shriRam.id],
    ["combos", ananta.id],
    ["bestseller", chandan.id],
    ["bestseller", havanCombo.id],
    ["bestseller", kavach.id],
  ];
  for (let i = 0; i < colBindings.length; i++) {
    const pair = colBindings[i];
    if (!pair) continue;
    const collectionId = collections.get(pair[0]);
    if (!collectionId) continue;
    await db.collectionProduct.upsert({
      where: { collectionId_productId: { collectionId, productId: pair[1] } },
      create: { collectionId, productId: pair[1], sortOrder: i },
      update: { sortOrder: i },
    });
  }

  // Assign Product Options (Morning / Evening / Purpose / Aroma / Filter / Persona)
  const productOptionPairs: Array<[string, string]> = [
    [chandan.id, "time-of-day:morning"],
    [chandan.id, "incense-purpose:daily-pooja"],
    [chandan.id, "incense-purpose:calm-home"],
    [chandan.id, "incense-purpose:meditation"],
    [chandan.id, "incense-aroma:woody"],
    [chandan.id, "incense-filter:daily-pooja"],
    [chandan.id, "incense-filter:most-bought"],
    [mogra.id, "time-of-day:evening"],
    [mogra.id, "incense-purpose:daily-pooja"],
    [mogra.id, "incense-purpose:calm-home"],
    [mogra.id, "incense-aroma:flowery"],
    [mogra.id, "incense-aroma:fresh"],
    [mogra.id, "incense-filter:top-rated"],
    [gulaab.id, "time-of-day:morning"],
    [gulaab.id, "incense-purpose:daily-pooja"],
    [gulaab.id, "incense-aroma:flowery"],
    [gulaab.id, "incense-filter:most-bought"],
    [samriddh.id, "perfume-scent:fresh-citrusy"],
    [samriddh.id, "perfume-scent:soft-creamy"],
    [samriddh.id, "perfume-persona:warm-magnetic"],
    [kavach.id, "perfume-scent:fresh-citrusy"],
    [kavach.id, "perfume-scent:earthy-woody"],
    [kavach.id, "perfume-persona:sharp-grounded"],
  ];
  for (let i = 0; i < productOptionPairs.length; i++) {
    const pair = productOptionPairs[i];
    if (!pair) continue;
    const optionValueId = valueIds.get(pair[1]);
    if (!optionValueId) continue;
    await db.productOption.upsert({
      where: { productId_optionValueId: { productId: pair[0], optionValueId } },
      create: { productId: pair[0], optionValueId, sortOrder: i },
      update: { sortOrder: i },
    });
  }

  // Child details for Guggal PDP (Media, Specs, Ingredients, Craft Notes, Usage Steps, SeeWhy, Relations)
  await db.productMedia.deleteMany({ where: { productId: guggal.id } });
  const guggalGallery = [
    {
      role: ProductMediaRole.GALLERY,
      url: "/assets/pdp/guggal-havan-cup-19944381.png",
      thumbUrl: "/assets/pdp/guggal-havan-cup-19944382.png",
      alt: "Guggal Havan Cup",
      width: 960,
      height: 1200,
    },
    {
      role: ProductMediaRole.GALLERY,
      url: "/assets/pdp/guggal-havan-cup-9003479.png",
      thumbUrl: "/assets/pdp/guggal-havan-cup-90034791.png",
      alt: "Guggal Havan Cup box contents",
      width: 960,
      height: 1200,
    },
    {
      role: ProductMediaRole.GALLERY,
      url: "/assets/pdp/guggal-havan-cup-6145262.png",
      thumbUrl: "/assets/pdp/guggal-havan-cup-61452621.png",
      alt: "Guggal Havan Cup ceramic holder and smoke",
      width: 960,
      height: 1200,
    },
  ];
  for (let i = 0; i < guggalGallery.length; i++) {
    const m = guggalGallery[i];
    if (!m) continue;
    await db.productMedia.create({ data: { productId: guggal.id, ...m, sortOrder: i } });
  }

  await db.productSpec.deleteMany({ where: { productId: guggal.id } });
  const guggalSpecs = [
    {
      kind: ProductSpecKind.HIGHLIGHT_ICON,
      iconKey: "cup",
      label: "20 cups",
      value: "20 cups",
    },
    {
      kind: ProductSpecKind.HIGHLIGHT_ICON,
      iconKey: "clock",
      label: "Burns about 20 min",
      value: "20 min",
    },
    {
      kind: ProductSpecKind.HIGHLIGHT_ICON,
      iconKey: "noCoal",
      label: "No coal needed",
      value: "No coal",
    },
    {
      kind: ProductSpecKind.HIGHLIGHT_ICON,
      iconKey: "stand",
      label: "Free ceramic stand",
      value: "Included",
    },
    {
      kind: ProductSpecKind.DETAIL_ROW,
      label: "Country of origin",
      value: "Made In India",
    },
    { kind: ProductSpecKind.DETAIL_ROW, label: "Item form", value: "Havan Cups" },
    {
      kind: ProductSpecKind.DETAIL_ROW,
      label: "Best before",
      value: "24 Months of Manufacturing",
    },
  ];
  for (let i = 0; i < guggalSpecs.length; i++) {
    const s = guggalSpecs[i];
    if (!s) continue;
    await db.productSpec.create({ data: { productId: guggal.id, ...s, sortOrder: i } });
  }

  await db.productIngredient.deleteMany({ where: { productId: guggal.id } });
  for (const [i, name] of [
    "Olibanum",
    "Benzoin",
    "Guggul",
    "Desi cow dung",
    "STC secret herbs",
  ].entries()) {
    await db.productIngredient.create({
      data: { productId: guggal.id, name, sortOrder: i },
    });
  }

  await db.productUsageStep.deleteMany({ where: { productId: guggal.id } });
  const steps = [
    { iconKey: "plate", label: "Place on a plate" },
    { iconKey: "flame", label: "Light 60 sec" },
    { iconKey: "sit", label: "Sit about 20 min" },
  ];
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (!step) continue;
    await db.productUsageStep.create({
      data: { productId: guggal.id, ...step, sortOrder: i },
    });
  }

  await db.seeWhyConfig.upsert({
    where: { productId: guggal.id },
    create: {
      productId: guggal.id,
      title: "Why ₹599 is worth it",
      heading: "Why it costs more",
      subline: "You pay for what goes into each cup.",
      checks: [
        "Olibanum, benzoin, guggul, desi cow dung and STC secret herbs",
        "Real resins. Sun-dried by hand.",
        "No coal needed",
      ],
      bullets: [
        "1 cup a day = ₹30 a day",
        "20 cups last 20 days",
        "1 cup = 1 small havan",
        "Free stand in the box",
        "★4.8 from 337 reviews",
      ],
      upsellNote:
        "Want it for less? All 3 boxes = ₹21.65 a cup. 60 cups, 3 free stands and a free Nagchampa pack.",
      upsellCtaLabel: "Get all 3 · ₹1,299",
      upsellTargetProductId: havanCombo.id,
      upsellTargetVariantId: havanCombo60.id,
    },
    update: { title: "Why ₹599 is worth it" },
  });

  await db.productRelation.upsert({
    where: {
      sourceProductId_targetProductId_relationType: {
        sourceProductId: guggal.id,
        targetProductId: havanCombo.id,
        relationType: ProductRelationType.UPSELL_BUNDLE,
      },
    },
    create: {
      sourceProductId: guggal.id,
      targetProductId: havanCombo.id,
      targetVariantId: havanCombo60.id,
      relationType: ProductRelationType.UPSELL_BUNDLE,
      customHeading: "All 3 havan boxes · ₹1,299",
      customDescription:
        "20 Chandan + 20 Guggal + 20 Loban cups. 3 free stands. Free Nagchampa pack. You save ₹498.",
      customPrice: 1299,
      customCompareAtPrice: 1797,
      customCtaLabel: "Get all 3 · ₹1,299",
      customImageUrl:
        "/assets/pdp/3-in-1-havan-cup-combo-nagchampa-trial-pack-free-57573741.jpg",
      sortOrder: 0,
    },
    update: { customPrice: 1299 },
  });

  await db.productRelation.upsert({
    where: {
      sourceProductId_targetProductId_relationType: {
        sourceProductId: guggal.id,
        targetProductId: chandan.id,
        relationType: ProductRelationType.CROSS_SELL,
      },
    },
    create: {
      sourceProductId: guggal.id,
      targetProductId: chandan.id,
      targetVariantId: chandan100.id,
      relationType: ProductRelationType.CROSS_SELL,
      sortOrder: 0,
    },
    update: { sortOrder: 0 },
  });

  // Perfume notes with cutouts
  await db.productNote.deleteMany({ where: { productId: samriddh.id } });
  for (const [i, n] of [
    {
      label: "Top",
      value: "Mandarin",
      cutoutImageUrl: "/assets/perfume/pv5-cut-mandarin.webp",
    },
    {
      label: "Heart",
      value: "Sandalwood",
      cutoutImageUrl: "/assets/perfume/pv5-cut-sandalwood.webp",
    },
    {
      label: "Base",
      value: "Vanilla",
      cutoutImageUrl: "/assets/perfume/pv5-cut-vanilla.webp",
    },
  ].entries()) {
    await db.productNote.create({ data: { productId: samriddh.id, ...n, sortOrder: i } });
  }

  return {
    products: {
      chandan,
      mogra,
      gulaab,
      guggal,
      havanCombo,
      samriddh,
      kavach,
      shriRam,
      ananta,
    },
    variants: { chandan100, mogra100, gulaab100, guggalPack1, havanCombo60 },
  };
}

async function seedOffers(
  products: {
    chandan: { id: string };
    mogra: { id: string };
    gulaab: { id: string };
    samriddh: { id: string };
    kavach: { id: string };
  },
  variants: {
    chandan100: { id: string };
    mogra100: { id: string };
    gulaab100: { id: string };
  },
  groupIds: Map<string, string>,
) {
  const any3 = await db.offer.upsert({
    where: { slug: "999-combo-free-chandan-attar-spray" },
    create: {
      slug: "999-combo-free-chandan-attar-spray",
      name: "Any 3 Packs + Free Chandan Attar Spray",
      offerType: OfferType.BUILD_A_BOX,
      headlineEmpty: "Pick any\n3 scents",
      headlineComplete: "Your 3 scents\nare ready",
      emblemTag: "The attar is free",
      hangingTagTitle: "Free attar",
      hangingTagSubtitle: "100 ml",
      desktopGiftHighlight: "100 ml Chandan attar spray and 2 ceramic stands",
      heroImageUrl: "/assets/offers/sgc-gp-attar.webp",
      heroImageAlt: "3 STC packs with free attar and 2 stands",
      backLinkLabel: "‹ All incense",
      backLinkHref: "/collections/incense-sticks",
      requiredSlots: 3,
      allowDuplicatePicks: true,
      offerPrice: 1099,
      compareAtPrice: 1797,
      unitPriceText: "₹3.66",
      unitSummaryText: "300 sticks and 2 free stands",
      valueSummaryHeading: "What you get",
      valueSummaryFootnote: "The 3 packs alone are ₹1,797.",
      ctaLabel: "Add box, ₹1,099",
      seoTitle: "999 Combo + Free Chandan Attar Spray — STC™",
      seoDescription:
        "Pick any 3 incense refill packs (300 sticks) for ₹1,099 — includes a free 100 ml Chandan attar spray and 2 ceramic stands.",
      isActive: true,
      sortOrder: 0,
    },
    update: {
      offerPrice: 1099,
      compareAtPrice: 1797,
      heroImageAlt: "3 STC packs with free attar and 2 stands",
      seoTitle: "999 Combo + Free Chandan Attar Spray — STC™",
    },
  });

  // Eligible incense refill products on Offers page (carrying Morning/Evening/Purpose options!)
  const eligible = [
    { productId: products.chandan.id, variantId: variants.chandan100.id },
    { productId: products.mogra.id, variantId: variants.mogra100.id },
    { productId: products.gulaab.id, variantId: variants.gulaab100.id },
  ];
  for (let i = 0; i < eligible.length; i++) {
    const item = eligible[i];
    if (!item) continue;
    await db.offerProduct.upsert({
      where: { offerId_productId: { offerId: any3.id, productId: item.productId } },
      create: {
        offerId: any3.id,
        productId: item.productId,
        variantId: item.variantId,
        sortOrder: i,
      },
      update: { variantId: item.variantId, sortOrder: i },
    });
  }

  // Bind OptionGroups (including Morning / Evening!) to Offers Page
  const offerGroups: Array<{
    slug: string;
    placement: OptionGroupPlacement;
    all?: string;
  }> = [
    { slug: "incense-filter", placement: OptionGroupPlacement.FILTER_BAR, all: "All" },
    { slug: "incense-aroma", placement: OptionGroupPlacement.FINDER },
    { slug: "incense-purpose", placement: OptionGroupPlacement.FINDER },
    { slug: "time-of-day", placement: OptionGroupPlacement.FINDER },
  ];
  for (let i = 0; i < offerGroups.length; i++) {
    const og = offerGroups[i];
    const optionGroupId = og ? groupIds.get(og.slug) : undefined;
    if (!og || !optionGroupId) continue;
    await db.offerOptionGroup.upsert({
      where: {
        offerId_optionGroupId_placement: {
          offerId: any3.id,
          optionGroupId,
          placement: og.placement,
        },
      },
      create: {
        offerId: any3.id,
        optionGroupId,
        placement: og.placement,
        includeAllOption: Boolean(og.all),
        allOptionLabel: og.all,
        sortOrder: i,
      },
      update: { sortOrder: i },
    });
  }

  await db.offerFreeGift.deleteMany({ where: { offerId: any3.id } });
  await db.offerFreeGift.create({
    data: {
      offerId: any3.id,
      title: "Chandan attar spray, 100 ml",
      badgeText: "Free",
      quantity: 1,
      imageUrl: "/assets/attar/sgc-x-at-chandan-1.webp",
      imageAlt: "Free attar spray",
      sortOrder: 0,
    },
  });
  await db.offerFreeGift.create({
    data: {
      offerId: any3.id,
      title: "2 ceramic stands",
      badgeText: "Free",
      quantity: 2,
      imageUrl: "/assets/offers/sgc-x-stand-free.webp",
      imageAlt: "Free 2 ceramic stands",
      sortOrder: 1,
    },
  });

  await db.offerValueRow.deleteMany({ where: { offerId: any3.id } });
  const rows = [
    { label: "3 packs of 100 sticks", value: "₹1,797", isEmphasis: false },
    { label: "Chandan attar spray, 100 ml", value: "Free", isEmphasis: false },
    { label: "2 ceramic stands", value: "Free", isEmphasis: false },
    { label: "You pay", value: "₹1,099", isEmphasis: true },
  ];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    await db.offerValueRow.create({ data: { offerId: any3.id, ...row, sortOrder: i } });
  }

  return any3;
}

async function seedLandingPagesAndMenus(
  categories: Map<string, string>,
  products: {
    chandan: { id: string };
    mogra: { id: string };
    gulaab: { id: string };
    havanCombo: { id: string };
    kavach: { id: string };
    samriddh: { id: string };
    shriRam: { id: string };
    ananta: { id: string };
  },
) {
  const homePage = await db.pageConfig.upsert({
    where: { pageKey: "home" },
    create: {
      pageKey: "home",
      title: "Home",
      seoTitle: "STC – STC™",
      seoDescription:
        "Offer only what is pure. Bambooless incense, charcoal-free dhoop cones, handmade havan cups, and alcohol-free attar & body perfume from STC.",
      exactTitle: true,
    },
    update: {
      seoTitle: "STC – STC™",
      seoDescription:
        "Offer only what is pure. Bambooless incense, charcoal-free dhoop cones, handmade havan cups, and alcohol-free attar & body perfume from STC.",
    },
  });

  // Hero Carousel Section + Slide + Buttons + Stats
  const heroSection = await db.pageSection.upsert({
    where: { pageId_sectionKey: { pageId: homePage.id, sectionKey: "hero" } },
    create: {
      pageId: homePage.id,
      sectionKey: "hero",
      sectionType: PageSectionType.HERO_CAROUSEL,
      sortOrder: 0,
    },
    update: { sortOrder: 0 },
  });

  await db.carouselSlide.deleteMany({ where: { sectionId: heroSection.id } });
  const slide1 = await db.carouselSlide.create({
    data: {
      sectionId: heroSection.id,
      eyebrow: "Bambooless · Charcoal-free · Handmade havan",
      title: "Offer only",
      titleHighlight: "what is pure.",
      description:
        "Incense, dhoop and havan cups made the way they were made for centuries, for the pooja room in a modern home.",
      desktopImageUrl: "/assets/landing/sd-home-hero-desktop.png",
      desktopImageAlt:
        "STC Chandan refill pack on a carved stone plinth beside a burning bambooless stick and a brass diya",
      desktopImageWidth: 2400,
      desktopImageHeight: 1357,
      mobileImageUrl: "/assets/landing/sd-home-hero-mobile.png",
      mobileImageAlt:
        "STC Chandan refill pack on a carved stone plinth with incense smoke rising",
      mobileImageWidth: 1080,
      mobileImageHeight: 1350,
      linkedProductId: products.chandan.id,
      sortOrder: 0,
      isActive: true,
    },
  });

  await db.actionButton.deleteMany({ where: { slideId: slide1.id } });
  await db.actionButton.create({
    data: {
      slideId: slide1.id,
      label: "Shop incense",
      href: "/collections/incense-sticks",
      variant: ButtonVariant.PRIMARY,
      actionType: ButtonActionType.NAVIGATE,
      sortOrder: 0,
    },
  });
  await db.actionButton.create({
    data: {
      slideId: slide1.id,
      label: "Any 3 for ₹1,099",
      href: "/pages/999-combo-free-chandan-attar-spray",
      variant: ButtonVariant.OUTLINE,
      actionType: ButtonActionType.NAVIGATE,
      sortOrder: 1,
    },
  });

  await db.sectionStat.deleteMany({ where: { sectionId: heroSection.id } });
  await db.sectionStat.create({
    data: {
      sectionId: heroSection.id,
      value: "4.7",
      label: "Chandan, 1629 reviews",
      iconKey: "star",
      sortOrder: 0,
    },
  });
  await db.sectionStat.create({
    data: {
      sectionId: heroSection.id,
      value: "5 lakh+",
      label: "happy customers",
      sortOrder: 1,
    },
  });

  // Bestsellers section on Home
  const bestsellersSection = await db.pageSection.upsert({
    where: { pageId_sectionKey: { pageId: homePage.id, sectionKey: "bestsellers" } },
    create: {
      pageId: homePage.id,
      sectionKey: "bestsellers",
      sectionType: PageSectionType.PRODUCT_GRID,
      eyebrow: "Most loved",
      title: "Chosen again and again",
      sortOrder: 4,
    },
    update: { eyebrow: "Most loved", title: "Chosen again and again" },
  });

  await db.actionButton.deleteMany({ where: { sectionId: bestsellersSection.id } });
  await db.actionButton.create({
    data: {
      sectionId: bestsellersSection.id,
      label: "View all bestsellers",
      href: "/collections/bestseller",
      variant: ButtonVariant.LINK,
      actionType: ButtonActionType.NAVIGATE,
      sortOrder: 0,
    },
  });

  await db.sectionItem.deleteMany({ where: { sectionId: bestsellersSection.id } });
  for (const [i, prod] of [
    products.chandan,
    products.havanCombo,
    products.kavach,
    products.mogra,
    products.gulaab,
    products.ananta,
  ].entries()) {
    await db.sectionItem.create({
      data: {
        sectionId: bestsellersSection.id,
        itemType: SectionItemType.PRODUCT,
        productId: prod.id,
        sortOrder: i,
      },
    });
  }

  // Scent Ribbon + Collection Marquees
  await db.marqueeItem.deleteMany({});
  for (const [i, text] of [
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
  ].entries()) {
    await db.marqueeItem.create({
      data: { placement: MarqueePlacement.LANDING_RIBBON, text, sortOrder: i },
    });
  }

  // Header Nav Menu Groups
  const navSpecs = [
    {
      key: "incense",
      label: "Incense",
      href: "/collections/incense-sticks",
      catSlug: "incense-sticks",
      eyebrow: "Shop incense",
      allLabel: "All 12 scents",
    },
    {
      key: "havan",
      label: "Havan cups",
      href: "/collections/organic-havan-cups",
      catSlug: "organic-havan-cups",
      eyebrow: "Shop havan cups",
      allLabel: "All havan cups",
    },
    {
      key: "dhoop",
      label: "Dhoop cones",
      href: "/collections/charcoal-free-dhoop-cones",
      catSlug: "charcoal-free-dhoop-cones",
      eyebrow: "Shop dhoop cones",
      allLabel: "All 6 dhoop scents",
    },
    {
      key: "attar",
      label: "Attar spray",
      href: "/collections/attar-spray",
      catSlug: "attar-spray",
      eyebrow: "Shop attar spray",
      allLabel: "All 6 sprays",
    },
    {
      key: "perfume",
      label: "Perfume",
      href: "/collections/body-perfume",
      catSlug: "body-perfume",
      eyebrow: "Shop perfume",
      allLabel: "All perfumes",
    },
    {
      key: "gifts",
      label: "Gifts & combos",
      href: "/collections/combos",
      catSlug: "combos",
      eyebrow: "Shop gifts & combos",
      allLabel: "All sets",
    },
    {
      key: "offers",
      label: "Offers",
      href: "/pages/999-combo-free-chandan-attar-spray",
      catSlug: null,
      eyebrow: "Shop offers",
      allLabel: "Any 3 for ₹1,099",
    },
  ];
  for (let i = 0; i < navSpecs.length; i++) {
    const nav = navSpecs[i];
    if (!nav) continue;
    const catId = nav.catSlug ? (categories.get(nav.catSlug) ?? null) : null;
    const group = await db.navMenuGroup.upsert({
      where: { location_key: { location: NavLocation.HEADER, key: nav.key } },
      create: {
        location: NavLocation.HEADER,
        key: nav.key,
        label: nav.label,
        href: nav.href,
        eyebrow: nav.eyebrow,
        allLinkLabel: nav.allLabel,
        allLinkHref: nav.href,
        categoryId: catId,
        sortOrder: i,
        isActive: true,
      },
      update: { label: nav.label, href: nav.href, categoryId: catId, sortOrder: i },
    });

    if (nav.key === "incense") {
      await db.navLinkColumn.deleteMany({ where: { menuGroupId: group.id } });
      const bigCol = await db.navLinkColumn.create({
        data: { menuGroupId: group.id, kind: NavColumnKind.BIG_LINK, sortOrder: 0 },
      });
      await db.navLinkItem.create({
        data: {
          columnId: bigCol.id,
          label: "Chandan",
          href: "/products/sandalwood-refill-pack",
          productId: products.chandan.id,
          sortOrder: 0,
        },
      });
      await db.navFeaturedProduct.deleteMany({ where: { menuGroupId: group.id } });
      await db.navFeaturedProduct.create({
        data: {
          menuGroupId: group.id,
          productId: products.chandan.id,
          customTitle: "Chandan",
          customMeta: "★ 4.7 · 1,629 reviews",
          customPriceLabel: "₹599",
          customImageUrl: "/assets/menu/sgc-z-sandalwood.webp",
          aspectRatio: "1/1",
          sortOrder: 0,
        },
      });
    }
  }
}

async function seedReviewsAndFaqs(
  categories: Map<string, string>,
  products: { chandan: { id: string }; guggal: { id: string } },
  offerId: string,
) {
  const incenseCatId = categories.get("incense-sticks") ?? null;
  const havanCatId = categories.get("organic-havan-cups") ?? null;

  await db.review.deleteMany({});
  const reviews = [
    {
      authorName: "Aarathi",
      authorInitial: "A",
      quote: "I feel the same energy of love.",
      productId: products.chandan.id,
      categoryId: incenseCatId,
      photoUrl: "/assets/incense/sgc-u400.webp",
      placements: [ReviewPlacement.LANDING_VOICES, ReviewPlacement.UGC_GALLERY],
      isFeatured: true,
    },
    {
      authorName: "Neha",
      authorInitial: "N",
      quote: "Very refreshing fregnance...I really love this product",
      productId: products.chandan.id,
      categoryId: incenseCatId,
      productLabel: "Chandan",
      photoUrl: "/assets/incense/sgc-hv-j114.webp",
      placements: [ReviewPlacement.CATEGORY_REVIEWS, ReviewPlacement.PRODUCT_REVIEWS],
      isFeatured: true,
    },
    {
      authorName: "Priya",
      authorInitial: "P",
      quote: "Feels god presence with the product. Home feels like a spiritual place.",
      productId: products.guggal.id,
      categoryId: havanCatId,
      productLabel: "Guggal",
      reviewDateLabel: "22 Nov 2026",
      placements: [ReviewPlacement.PRODUCT_REVIEWS, ReviewPlacement.CATEGORY_REVIEWS],
      isFeatured: true,
    },
    {
      authorName: "Ashween",
      authorInitial: "A",
      quote:
        "A divine product with a clear purpose and clear intents which are fulfilled. Blessings",
      productId: products.guggal.id,
      categoryId: havanCatId,
      productLabel: "Guggal Havan Cups",
      photoUrl: "/assets/pdp/sgc-ugc-21.webp",
      placements: [ReviewPlacement.UGC_GALLERY, ReviewPlacement.PRODUCT_REVIEWS],
      isFeatured: true,
    },
  ];
  for (let i = 0; i < reviews.length; i++) {
    const r = reviews[i];
    if (!r) continue;
    await db.review.create({
      data: { ...r, sortOrder: i, isApproved: true, isVerified: true },
    });
  }

  await db.faq.deleteMany({});
  const faqs = [
    {
      scope: FaqScope.CATEGORY,
      categoryId: incenseCatId,
      question: "Why is it ₹599?",
      answer:
        "You get 100 handmade sticks and a free stand. ₹5.99 a stick. Any 3 packs: ₹3.66 a stick.",
      defaultOpen: true,
    },
    {
      scope: FaqScope.PRODUCT,
      productId: products.guggal.id,
      question: "Why ₹599?",
      hindiQuestion: "Itna price kyun?",
      answer:
        "You get 20 cups. 1 havan = just ₹30. The stand is free. Real resins, sun-dried by hand.",
      defaultOpen: true,
    },
    {
      scope: FaqScope.OFFER,
      offerId,
      question: "What do I get for ₹1,099?",
      answer:
        "3 packs of 100 sticks, in the scents you pick. A free 100 ml Chandan attar spray. 2 free stands.",
      defaultOpen: true,
    },
  ];
  for (let i = 0; i < faqs.length; i++) {
    const f = faqs[i];
    if (!f) continue;
    await db.faq.create({ data: { ...f, sortOrder: i, isActive: true } });
  }
}

async function hashCredentialPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password.normalize("NFKC"),
      salt,
      64,
      { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 },
      (err, derivedKey) => {
        if (err) reject(err);
        else resolve(derivedKey);
      },
    );
  });
  return `${salt}:${key.toString("hex")}`;
}

async function seedOptionalAdminUser() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "STC Admin";

  if (!email || !password) {
    console.log(
      "Skipping admin user seed (set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in packages/db/.env to seed a dev admin).",
    );
    return;
  }

  const passwordHash = await hashCredentialPassword(password);
  const existing = await db.user.findUnique({ where: { email } });

  const user = existing
    ? await db.user.update({
        where: { id: existing.id },
        data: { name, role: "ADMIN", emailVerified: true },
      })
    : await db.user.create({
        data: {
          id: randomUUID(),
          name,
          email,
          role: "ADMIN",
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

  console.log(`Seeded ADMIN user -> ${email}`);
}

async function main() {
  await seedOptionalAdminUser();
  await seedSiteSettings();
  await seedAnnouncementsAndTrust();
  const { collections, categories } = await seedCollectionsAndCategories();
  const { groupIds, valueIds } = await seedOptionGroups(categories);
  const { products, variants } = await seedProductsAndDetails(
    collections,
    categories,
    valueIds,
  );
  const offer = await seedOffers(products, variants, groupIds);
  await seedLandingPagesAndMenus(categories, products);
  await seedReviewsAndFaqs(categories, products, offer.id);
  await seedStorefrontComplete(db);

  const [
    collectionCount,
    categoryCount,
    productCount,
    optionValueCount,
    slideCount,
    reviewCount,
  ] = await Promise.all([
    db.collection.count(),
    db.category.count(),
    db.product.count(),
    db.optionValue.count(),
    db.carouselSlide.count(),
    db.review.count(),
  ]);

  console.log(
    `Seed complete via PrismaNeonHttp -> collections=${collectionCount}, categories=${categoryCount}, products=${productCount}, optionValues=${optionValueCount}, carouselSlides=${slideCount}, reviews=${reviewCount}`,
  );
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});

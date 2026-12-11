import {
  ButtonActionType,
  ButtonVariant,
  CategoryLayoutType,
  type Database,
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
  TrustFactPlacement,
} from "../src/index.ts";
import { STOREFRONT_SEED_DATA as D } from "./seed-data.ts";

function extractSlugFromHref(href: string | null | undefined, fallback: string): string {
  if (!href) return fallback;
  const clean = href.split("?")[0]?.split("#")[0] ?? "";
  const idx = clean.indexOf("/products/");
  if (idx !== -1) {
    return clean.slice(idx + "/products/".length) || fallback;
  }
  const colIdx = clean.indexOf("/collections/");
  if (colIdx !== -1) {
    return clean.slice(colIdx + "/collections/".length) || fallback;
  }
  return fallback;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseReviewCount(label: string | undefined): number {
  if (!label) return 0;
  const match = /(\d[\d,]*)/.exec(label);
  if (!match?.[1]) return 0;
  return Number.parseInt(match[1].replace(/,/g, ""), 10);
}

type IdMaps = {
  collections: Map<string, string>;
  categories: Map<string, string>;
  optionGroups: Map<string, string>;
  optionValues: Map<string, string>;
  productsBySlug: Map<string, string>;
  productsByName: Map<string, string>;
  variantsBySlug: Map<string, string>;
};

async function upsertProductWithVariant(
  db: Database,
  maps: IdMaps,
  input: {
    slug: string;
    name: string;
    fullName: string;
    hindiName?: string | null;
    hindiLine?: string | null;
    meaning?: string | null;
    tagline?: string | null;
    shortDescription: string;
    fullDescription?: string | null;
    wearPrompt?: string | null;
    categorySlug: string;
    primaryImageUrl: string;
    primaryImageAlt?: string | null;
    secondSlideImageUrl?: string | null;
    secondSlideAlt?: string | null;
    secondSlideLabel?: string | null;
    notesImageUrl?: string | null;
    notesTagline?: string | null;
    accentColor?: string | null;
    mistColor?: string | null;
    badgeTag?: string | null;
    badgeIsTop?: boolean;
    badgeDesktopHidden?: boolean;
    isWideCard?: boolean;
    isFeatured?: boolean;
    isBestseller?: boolean;
    isNew?: boolean;
    showInCartCrossSell?: boolean;
    rating?: number;
    reviewCount?: number;
    reviewsLabel?: string | null;
    ratingAriaLabel?: string | null;
    smellNoteLabel?: string | null;
    smellNoteTitle?: string | null;
    smellStrengthPercent?: number | null;
    smellStrengthLabel?: string | null;
    feelsLike?: string | null;
    notInsideText?: string | null;
    packSummaryLabel?: string | null;
    packSummaryStrike?: number | null;
    boxNudgeTitle?: string | null;
    boxNudgeSubtitle?: string | null;
    boxNudgeHref?: string | null;
    ugcSummaryLabel?: string | null;
    trustBadgesImageUrl?: string | null;
    trustBadgesAlt?: string | null;
    trustBadgeLabels?: string[];
    whatsappUrl?: string | null;
    searchKeywords?: string[];
    seoTitle?: string | null;
    seoDescription?: string | null;
    sortOrder: number;
    variants: Array<{
      slug: string;
      externalVariantId?: string | null;
      label: string;
      quantity: number;
      unitName?: string | null;
      price: number;
      compareAtPrice?: number | null;
      prepaidPrice?: number | null;
      pricePerUnitLabel?: string | null;
      unitWord?: string | null;
      description?: string | null;
      freeNote?: string | null;
      badge?: string | null;
      tooltipTitle?: string | null;
      whySummary?: string | null;
      imageUrl?: string | null;
      href?: string | null;
      isRefillPack?: boolean;
      refillScentName?: string | null;
      isPerfume?: boolean;
      isDefault?: boolean;
      sortOrder: number;
    }>;
    notes?: Array<{
      label: string;
      timeLabel?: string | null;
      value: string;
      cutoutImageUrl?: string | null;
      topPercent?: string | null;
      sortOrder: number;
    }>;
    media?: Array<{
      role: ProductMediaRole;
      url: string;
      thumbUrl?: string | null;
      alt?: string | null;
      width?: number | null;
      height?: number | null;
      sortOrder: number;
    }>;
    specs?: Array<{
      kind: ProductSpecKind;
      iconKey?: string | null;
      label: string;
      value: string;
      scoreOutOfFive?: number | null;
      ariaLabel?: string | null;
      sortOrder: number;
    }>;
    ingredients?: string[];
    craftNotes?: Array<{ term: string; detail: string }>;
    usageSteps?: Array<{ iconKey: string; label: string; description?: string | null }>;
    collectionSlugs?: string[];
    optionValueKeys?: string[];
  },
): Promise<string> {
  const categoryId = maps.categories.get(input.categorySlug);
  if (!categoryId) {
    throw new Error(`Missing category "${input.categorySlug}" for product "${input.slug}"`);
  }

  const productData = {
    name: input.name,
    fullName: input.fullName,
    hindiName: input.hindiName ?? null,
    hindiLine: input.hindiLine ?? null,
    meaning: input.meaning ?? null,
    tagline: input.tagline ?? null,
    shortDescription: input.shortDescription,
    fullDescription: input.fullDescription ?? null,
    wearPrompt: input.wearPrompt ?? null,
    categoryId,
    status: ProductStatus.ACTIVE,
    primaryImageUrl: input.primaryImageUrl,
    primaryImageAlt: input.primaryImageAlt ?? input.fullName,
    secondSlideImageUrl: input.secondSlideImageUrl ?? null,
    secondSlideAlt: input.secondSlideAlt ?? null,
    secondSlideLabel: input.secondSlideLabel ?? null,
    notesImageUrl: input.notesImageUrl ?? null,
    notesTagline: input.notesTagline ?? null,
    accentColor: input.accentColor ?? null,
    mistColor: input.mistColor ?? null,
    badgeTag: input.badgeTag ?? null,
    badgeIsTop: input.badgeIsTop ?? false,
    badgeDesktopHidden: input.badgeDesktopHidden ?? false,
    isWideCard: input.isWideCard ?? false,
    isFeatured: input.isFeatured ?? false,
    isBestseller: input.isBestseller ?? false,
    isNew: input.isNew ?? false,
    showInCartCrossSell: input.showInCartCrossSell ?? false,
    rating: input.rating ?? 4.8,
    reviewCount: input.reviewCount ?? 0,
    reviewsLabel: input.reviewsLabel ?? null,
    ratingAriaLabel: input.ratingAriaLabel ?? null,
    smellNoteLabel: input.smellNoteLabel ?? null,
    smellNoteTitle: input.smellNoteTitle ?? null,
    smellStrengthPercent: input.smellStrengthPercent ?? null,
    smellStrengthLabel: input.smellStrengthLabel ?? null,
    feelsLike: input.feelsLike ?? null,
    notInsideText: input.notInsideText ?? null,
    packSummaryLabel: input.packSummaryLabel ?? null,
    packSummaryStrike: input.packSummaryStrike ?? null,
    boxNudgeTitle: input.boxNudgeTitle ?? null,
    boxNudgeSubtitle: input.boxNudgeSubtitle ?? null,
    boxNudgeHref: input.boxNudgeHref ?? null,
    ugcSummaryLabel: input.ugcSummaryLabel ?? null,
    trustBadgesImageUrl: input.trustBadgesImageUrl ?? null,
    trustBadgesAlt: input.trustBadgesAlt ?? null,
    trustBadgeLabels: input.trustBadgeLabels ?? [],
    whatsappUrl: input.whatsappUrl ?? null,
    searchKeywords: input.searchKeywords ?? [],
    seoTitle: input.seoTitle ?? input.fullName,
    seoDescription: input.seoDescription ?? input.shortDescription,
    sortOrder: input.sortOrder,
  };

  const product = await db.product.upsert({
    where: { slug: input.slug },
    create: { slug: input.slug, ...productData },
    update: productData,
  });

  maps.productsBySlug.set(input.slug, product.id);
  maps.productsByName.set(`${input.categorySlug}:${input.name}`, product.id);
  if (!maps.productsByName.has(input.name)) {
    maps.productsByName.set(input.name, product.id);
  }

  for (const v of input.variants) {
    const extId = v.externalVariantId ?? undefined;
    // Check if another product didn't claim externalVariantId; clear if reusing or upsert by slug
    if (extId) {
      const existingExt = await db.productVariant.findFirst({
        where: { externalVariantId: extId, slug: { not: v.slug } },
        select: { id: true },
      });
      if (existingExt) {
        await db.productVariant.update({
          where: { id: existingExt.id },
          data: { externalVariantId: null },
        });
      }
    }

    const existingVariant = await db.productVariant.findFirst({
      where: { slug: v.slug },
      select: { id: true },
    });

    const variantPayload = {
      productId: product.id,
      externalVariantId: v.externalVariantId ?? null,
      label: v.label,
      quantity: v.quantity,
      unitName: v.unitName ?? null,
      price: v.price,
      compareAtPrice: v.compareAtPrice ?? null,
      prepaidPrice: v.prepaidPrice ?? null,
      pricePerUnitLabel: v.pricePerUnitLabel ?? null,
      unitWord: v.unitWord ?? null,
      description: v.description ?? null,
      freeNote: v.freeNote ?? null,
      badge: v.badge ?? null,
      tooltipTitle: v.tooltipTitle ?? null,
      whySummary: v.whySummary ?? null,
      imageUrl: v.imageUrl ?? input.primaryImageUrl,
      href: `/products/${input.slug}`,
      isRefillPack: v.isRefillPack ?? false,
      refillScentName: v.refillScentName ?? null,
      isPerfume: v.isPerfume ?? false,
      isDefault: v.isDefault ?? false,
      isActive: true,
      sortOrder: v.sortOrder,
    };

    let savedVariantId: string;
    if (existingVariant) {
      const updated = await db.productVariant.update({
        where: { id: existingVariant.id },
        data: variantPayload,
      });
      savedVariantId = updated.id;
    } else {
      const created = await db.productVariant.create({
        data: { slug: v.slug, ...variantPayload },
      });
      savedVariantId = created.id;
    }
    maps.variantsBySlug.set(v.slug, savedVariantId);
  }

  // Cleanly remove obsolete auto-variants like older mismatched `mogra-incense` / `gulaab-incense` variant slugs if replaced
  const validSlugs = input.variants.map((v) => v.slug);
  await db.productVariant.deleteMany({
    where: {
      productId: product.id,
      slug: { notIn: validSlugs },
    },
  });

  // Delete child rows in two bounded parallel batches (max 4 concurrent <= limiter's 6)
  await Promise.all([
    input.notes ? db.productNote.deleteMany({ where: { productId: product.id } }) : Promise.resolve(),
    input.media ? db.productMedia.deleteMany({ where: { productId: product.id } }) : Promise.resolve(),
    input.specs ? db.productSpec.deleteMany({ where: { productId: product.id } }) : Promise.resolve(),
    input.ingredients ? db.productIngredient.deleteMany({ where: { productId: product.id } }) : Promise.resolve(),
  ]);
  await Promise.all([
    input.craftNotes ? db.productCraftNote.deleteMany({ where: { productId: product.id } }) : Promise.resolve(),
    input.usageSteps ? db.productUsageStep.deleteMany({ where: { productId: product.id } }) : Promise.resolve(),
    input.optionValueKeys ? db.productOption.deleteMany({ where: { productId: product.id } }) : Promise.resolve(),
  ]);

  const uniqueColIds = input.collectionSlugs
    ? Array.from(
        new Set(
          input.collectionSlugs
            .map((colSlug) => maps.collections.get(colSlug))
            .filter((id): id is string => Boolean(id)),
        ),
      )
    : [];
  const uniqueOptIds = input.optionValueKeys
    ? Array.from(
        new Set(
          input.optionValueKeys
            .map((valKey) => maps.optionValues.get(valKey))
            .filter((id): id is string => Boolean(id)),
        ),
      )
    : [];

  await Promise.all([
    input.notes && input.notes.length > 0
      ? db.productNote.createMany({
          data: input.notes.map((n) => ({
            productId: product.id,
            label: n.label,
            timeLabel: n.timeLabel ?? null,
            value: n.value,
            cutoutImageUrl: n.cutoutImageUrl ?? null,
            topPercent: n.topPercent ?? null,
            sortOrder: n.sortOrder,
          })),
        })
      : Promise.resolve(),
    input.media && input.media.length > 0
      ? db.productMedia.createMany({
          data: input.media.map((m) => ({
            productId: product.id,
            role: m.role,
            url: m.url,
            thumbUrl: m.thumbUrl ?? null,
            alt: m.alt ?? null,
            width: m.width ?? null,
            height: m.height ?? null,
            sortOrder: m.sortOrder,
          })),
        })
      : Promise.resolve(),
    input.specs && input.specs.length > 0
      ? db.productSpec.createMany({
          data: input.specs.map((s) => ({
            productId: product.id,
            kind: s.kind,
            iconKey: s.iconKey ?? null,
            label: s.label,
            value: s.value,
            scoreOutOfFive: s.scoreOutOfFive ?? null,
            ariaLabel: s.ariaLabel ?? null,
            sortOrder: s.sortOrder,
          })),
        })
      : Promise.resolve(),
    input.ingredients && input.ingredients.length > 0
      ? db.productIngredient.createMany({
          data: input.ingredients.map((name, idx) => ({
            productId: product.id,
            name,
            sortOrder: idx,
          })),
        })
      : Promise.resolve(),
  ]);

  await Promise.all([
    input.craftNotes && input.craftNotes.length > 0
      ? db.productCraftNote.createMany({
          data: input.craftNotes.map((cn, idx) => ({
            productId: product.id,
            term: cn.term,
            detail: cn.detail,
            sortOrder: idx,
          })),
        })
      : Promise.resolve(),
    input.usageSteps && input.usageSteps.length > 0
      ? db.productUsageStep.createMany({
          data: input.usageSteps.map((st, idx) => ({
            productId: product.id,
            iconKey: st.iconKey,
            label: st.label,
            description: st.description ?? null,
            sortOrder: idx,
          })),
        })
      : Promise.resolve(),
    uniqueColIds.length > 0
      ? db.collectionProduct.createMany({
          data: uniqueColIds.map((colId, idx) => ({
            collectionId: colId,
            productId: product.id,
            sortOrder: input.sortOrder * 10 + idx,
            isFeatured: input.isFeatured ?? false,
          })),
          skipDuplicates: true,
        })
      : Promise.resolve(),
    uniqueOptIds.length > 0
      ? db.productOption.createMany({
          data: uniqueOptIds.map((optionValueId, idx) => ({
            productId: product.id,
            optionValueId,
            sortOrder: idx,
          })),
          skipDuplicates: true,
        })
      : Promise.resolve(),
  ]);

  return product.id;
}

async function seedDirectoryCollections(db: Database, maps: IdMaps) {
  await db.collection.updateMany({
    data: { showInDirectory: false },
  });

  const extraCollections: Array<{ slug: string; title: string; subtitle?: string }> = [
    { slug: "all", title: "All Products" },
    { slug: "bestseller", title: "Bestsellers", subtitle: "Most loved daily rituals" },
    { slug: "incense-sticks", title: "Bambooless Incense Sticks", subtitle: "100% charcoal & bamboo free" },
    { slug: "organic-havan-cups", title: "Handmade Havan Cups", subtitle: "Desi cow dung & natural resins" },
    { slug: "charcoal-free-dhoop-cones", title: "Charcoal-Free Dhoop Cones", subtitle: "Pure aromatic cones" },
    { slug: "attar-spray", title: "Alcohol-Free Attar Spray", subtitle: "Pure concentrated sprays" },
    { slug: "body-perfume", title: "Alcohol-Free Body Perfume", subtitle: "Sovereign scent signatures" },
    { slug: "combos", title: "Combos & Sets", subtitle: "Curated daily ritual bundles" },
    { slug: "gift-boxes", title: "Gift Boxes", subtitle: "Blessed gift hampers" },
    { slug: "daily-ritual-kits", title: "Daily Ritual Kits", subtitle: "Morning & evening sets" },
  ];

  for (const [i, col] of extraCollections.entries()) {
    const existing = await db.collection.upsert({
      where: { slug: col.slug },
      create: {
        slug: col.slug,
        title: col.title,
        subtitle: col.subtitle ?? null,
        href: `/collections/${col.slug}`,
        showInDirectory: false,
        isFeatured: true,
        sortOrder: 100 + i,
        isActive: true,
      },
      update: {
        href: `/collections/${col.slug}`,
        isActive: true,
      },
    });
    maps.collections.set(col.slug, existing.id);
  }

  for (const [idx, item] of D.collections.items.entries()) {
    const upserted = await db.collection.upsert({
      where: { slug: item.id },
      create: {
        slug: item.id,
        title: item.title,
        href: `/collections/${item.id}`,
        imageUrl: item.image,
        imageAlt: item.alt,
        imageWidth: item.width,
        imageHeight: item.height,
        showInDirectory: true,
        isFeatured: idx < 8,
        sortOrder: idx,
        isActive: true,
      },
      update: {
        title: item.title,
        href: `/collections/${item.id}`,
        imageUrl: item.image,
        imageAlt: item.alt,
        imageWidth: item.width,
        imageHeight: item.height,
        showInDirectory: true,
        sortOrder: idx,
        isActive: true,
      },
    });
    maps.collections.set(item.id, upserted.id);
  }
}

async function seedCategoriesAndOptionGroups(db: Database, maps: IdMaps) {
  const categorySpecs: Array<{
    slug: string;
    name: string;
    hindiName: string;
    layoutType: CategoryLayoutType;
    collectionSlug: string;
    metaLabel?: string;
    priceHint?: string;
    description: string;
    imageUrl: string;
    heroEyebrow?: string;
    heroTitleMain?: string;
    heroTitleEm?: string;
    heroSubtitle?: string;
    heroBannerImageUrl?: string;
    wideLayoutOnDesktop?: boolean;
    threeColumnOnDesktop?: boolean;
    preserveGridFlow?: boolean;
    marqueeAfterIndex?: number | null;
    bannerAfterIndex?: number | null;
    finderAfterIndex?: number | null;
    bannerTitle?: string;
    bannerDescription?: string;
    bannerPriceText?: string;
    bannerCompareAtText?: string;
    bannerUnitPriceText?: string;
    bannerCtaLabel?: string;
    bannerHref?: string;
    bannerImageUrl?: string;
    finderHeading?: string;
    galleryHeading?: string;
    comparisonHeading?: string;
    comparisonLeftPrice?: string;
    comparisonLeftLines?: string[];
    comparisonRightPrice?: string;
    comparisonRightLines?: string[];
    reviewsHeading?: string;
    faqsHeading?: string;
    stickyIdleTitle?: string;
    stickyIdleSubtitle?: string;
    stickyIdleCtaLabel?: string;
    upsellCtaLabel?: string;
    sortOrder: number;
  }> = [
    {
      slug: "incense-sticks",
      name: "Bambooless Incense Sticks",
      hindiName: "अगरबत्ती",
      layoutType: CategoryLayoutType.INCENSE_BOX,
      collectionSlug: "incense-sticks",
      metaLabel: "12 scents · 40 or 100 sticks",
      priceHint: "From ₹349",
      description: "Bambooless, charcoal-free incense rolled with natural resins and herbs.",
      imageUrl: D.landing.ritualCategories[0]?.image ?? "",
      heroEyebrow: "Bambooless · Charcoal-free · IFRA Oils",
      heroTitleMain: "Pure daily pooja,",
      heroTitleEm: "twelve sacred scents.",
      heroSubtitle: "No bamboo core, no charcoal smoke. Hand-rolled with temple herbs and essential oils that burn for 40+ minutes.",
      comparisonHeading: "One stick every morning",
      comparisonLeftPrice: "₹8.72",
      comparisonLeftLines: ["Pack of 40 · ₹349", "40 mornings"],
      comparisonRightPrice: "₹3.66",
      comparisonRightLines: ["Any 3 refill packs · ₹1,099", "300 mornings + free attar"],
      galleryHeading: "Unfiltered moments from daily pooja rooms",
      reviewsHeading: "What buyers say by scent",
      faqsHeading: "Questions about our incense",
      stickyIdleTitle: "Pick any 3 refill packs for ₹1,099",
      stickyIdleSubtitle: "Save ₹698 + Free Chandan Attar Spray & 2 stands",
      stickyIdleCtaLabel: "Build your 3-pack",
      upsellCtaLabel: "Any 3 for ₹1,099",
      sortOrder: 0,
    },
    {
      slug: "organic-havan-cups",
      name: "Handmade Havan Cups",
      hindiName: "हवन कप",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      collectionSlug: "organic-havan-cups",
      metaLabel: "Chandan, Guggal & Loban",
      priceHint: "₹599 – ₹1,299",
      description: D.havan.banner.description,
      imageUrl: D.landing.ritualCategories[1]?.image ?? "",
      heroEyebrow: D.havan.hero.eyebrow,
      heroTitleMain: D.havan.hero.lineMain,
      heroTitleEm: D.havan.hero.lineEm,
      heroSubtitle: "Pure organic resins and cow dung cups with a free ceramic stand.",
      marqueeAfterIndex: D.havan.marqueeAfterIndex,
      bannerAfterIndex: D.havan.bannerAfterIndex,
      bannerTitle: D.havan.banner.title,
      bannerDescription: D.havan.banner.description,
      bannerPriceText: D.havan.banner.price,
      bannerCompareAtText: D.havan.banner.compareAtPrice,
      bannerUnitPriceText: D.havan.banner.unitPrice,
      bannerCtaLabel: D.havan.banner.ctaLabel,
      bannerHref: "/products/havan-cup-combo-pack",
      galleryHeading: D.havan.gallery.heading,
      comparisonHeading: D.havan.comparison.heading,
      comparisonLeftPrice: D.havan.comparison.left.price,
      comparisonLeftLines: [...D.havan.comparison.left.lines],
      comparisonRightPrice: D.havan.comparison.right.price,
      comparisonRightLines: [...D.havan.comparison.right.lines],
      reviewsHeading: D.havan.reviews.heading,
      faqsHeading: D.havan.faqs.heading,
      stickyIdleTitle: D.havan.stickyBar.idleTitle,
      stickyIdleSubtitle: D.havan.stickyBar.idleSubtitle,
      stickyIdleCtaLabel: D.havan.stickyBar.idleCtaLabel,
      upsellCtaLabel: D.havan.upsellCta.label,
      sortOrder: 1,
    },
    {
      slug: "charcoal-free-dhoop-cones",
      name: "Charcoal-Free Dhoop Cones",
      hindiName: "धूप कोन",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      collectionSlug: "charcoal-free-dhoop-cones",
      metaLabel: "6 pure scents · Free stand",
      priceHint: "₹399 – ₹1,299",
      description: D.dhoop.banner.description,
      imageUrl: D.landing.ritualCategories[2]?.image ?? "",
      heroEyebrow: D.dhoop.hero.eyebrow,
      heroTitleMain: D.dhoop.hero.lineMain,
      heroTitleEm: D.dhoop.hero.lineEm,
      heroSubtitle: "Traditional Indian dhoopam made with botanical herbs, cow ghee, and zero charcoal.",
      wideLayoutOnDesktop: D.dhoop.wideLayoutOnDesktop,
      marqueeAfterIndex: D.dhoop.marqueeAfterIndex,
      bannerAfterIndex: D.dhoop.bannerAfterIndex,
      finderAfterIndex: D.dhoop.finderAfterIndex,
      bannerTitle: D.dhoop.banner.title,
      bannerDescription: D.dhoop.banner.description,
      bannerPriceText: D.dhoop.banner.price,
      bannerCompareAtText: D.dhoop.banner.compareAtPrice,
      bannerUnitPriceText: D.dhoop.banner.unitPrice,
      bannerCtaLabel: D.dhoop.banner.ctaLabel,
      bannerHref: "/products/combo-pack-charcoal-free-dhoop-cones",
      finderHeading: D.dhoop.finder.heading,
      galleryHeading: D.dhoop.gallery.heading,
      comparisonHeading: D.dhoop.comparison.heading,
      comparisonLeftPrice: D.dhoop.comparison.left.price,
      comparisonLeftLines: [...D.dhoop.comparison.left.lines],
      comparisonRightPrice: D.dhoop.comparison.right.price,
      comparisonRightLines: [...D.dhoop.comparison.right.lines],
      reviewsHeading: D.dhoop.reviews.heading,
      faqsHeading: D.dhoop.faqs.heading,
      stickyIdleTitle: D.dhoop.stickyBar.idleTitle,
      stickyIdleSubtitle: D.dhoop.stickyBar.idleSubtitle,
      stickyIdleCtaLabel: D.dhoop.stickyBar.idleCtaLabel,
      upsellCtaLabel: D.dhoop.upsellCta.label,
      sortOrder: 2,
    },
    {
      slug: "attar-spray",
      name: "Alcohol-Free Attar Spray",
      hindiName: "इत्र स्प्रे",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      collectionSlug: "attar-spray",
      metaLabel: "6 traditional scents · 100 ml",
      priceHint: "₹499 – ₹2,199",
      description: D.attar.banner.description,
      imageUrl: D.landing.ritualCategories[3]?.image ?? "",
      heroEyebrow: D.attar.hero.eyebrow,
      heroTitleMain: D.attar.hero.lineMain,
      heroTitleEm: D.attar.hero.lineEm,
      heroSubtitle: "Pure alcohol-free attar mist crafted in traditional Kannauj style for garments and pooja spaces.",
      marqueeAfterIndex: D.attar.marqueeAfterIndex,
      bannerAfterIndex: D.attar.bannerAfterIndex,
      bannerTitle: D.attar.banner.title,
      bannerDescription: D.attar.banner.description,
      bannerPriceText: D.attar.banner.price,
      bannerCompareAtText: D.attar.banner.compareAtPrice,
      bannerUnitPriceText: D.attar.banner.unitPrice,
      bannerCtaLabel: D.attar.banner.ctaLabel,
      bannerHref: "/products/all-attar-spray-pack",
      finderHeading: D.attar.finder.heading,
      galleryHeading: D.attar.gallery.heading,
      reviewsHeading: D.attar.reviews.heading,
      faqsHeading: D.attar.faqs.heading,
      stickyIdleTitle: D.attar.stickyBar.idleTitle,
      stickyIdleSubtitle: D.attar.stickyBar.idleSubtitle,
      stickyIdleCtaLabel: D.attar.stickyBar.idleCtaLabel,
      upsellCtaLabel: D.attar.upsellCta.label,
      sortOrder: 3,
    },
    {
      slug: "body-perfume",
      name: "Body Perfume",
      hindiName: "शरीर सुगंध",
      layoutType: CategoryLayoutType.PERFUME_DISCOVERY,
      collectionSlug: "body-perfume",
      metaLabel: "6 fine extraits · 30 ml",
      priceHint: "From ₹999",
      description: "Fine alcohol-free body perfumes crafted with IFRA-compliant botanical extracts and Indian resins.",
      imageUrl: D.landing.ritualCategories[4]?.image ?? "",
      heroEyebrow: "Extrait de Parfum · Alcohol-free · 30 ml",
      heroTitleMain: "Six states of being,",
      heroTitleEm: "bottled to stay on skin.",
      heroSubtitle: "No alcohol bite. Warm Indian woods, saffron, vetiver and florals composed in 30 ml flacons.",
      bannerTitle: "The Complete Perfume Wardrobe",
      bannerDescription: "Save ₹998 on any Trio or ₹1,995 on the Collection of 6 — plus a complimentary Rudraksh Bracelet.",
      bannerPriceText: "₹1,999",
      bannerCompareAtText: "₹2,997",
      bannerCtaLabel: "Explore Bundles",
      faqsHeading: "Body Perfume FAQs",
      sortOrder: 4,
    },
    {
      slug: "combos",
      name: "Pooja Sets & Combos",
      hindiName: "उपहार और कॉम्बो",
      layoutType: CategoryLayoutType.STANDARD_GRID,
      collectionSlug: "combos",
      metaLabel: "Festive & daily value kits",
      priceHint: "From ₹799",
      description: D.combos.banner.description,
      imageUrl: D.landing.ritualCategories[5]?.image ?? "",
      heroEyebrow: D.combos.hero.eyebrow,
      heroTitleMain: D.combos.hero.lineMain,
      heroTitleEm: D.combos.hero.lineEm,
      heroSubtitle: "Curated pujan kits, sampler sets, and festive gift boxes with extra savings.",
      preserveGridFlow: D.combos.preserveGridFlow,
      marqueeAfterIndex: D.combos.marqueeAfterIndex,
      bannerAfterIndex: D.combos.bannerAfterIndex,
      finderAfterIndex: D.combos.finderAfterIndex,
      bannerTitle: D.combos.banner.title,
      bannerDescription: D.combos.banner.description,
      bannerPriceText: D.combos.banner.price,
      bannerCtaLabel: D.combos.banner.ctaLabel,
      bannerHref: "/pages/999-combo-free-chandan-attar-spray",
      finderHeading: D.combos.finder.heading,
      galleryHeading: D.combos.gallery.heading,
      reviewsHeading: D.combos.reviews.heading,
      faqsHeading: D.combos.faqs.heading,
      stickyIdleTitle: D.combos.stickyBar.idleTitle,
      stickyIdleSubtitle: D.combos.stickyBar.idleSubtitle,
      stickyIdleCtaLabel: D.combos.stickyBar.idleCtaLabel,
      sortOrder: 5,
    },
  ];

  for (const cat of categorySpecs) {
    const colId = maps.collections.get(cat.collectionSlug) ?? null;
    const upserted = await db.category.upsert({
      where: { slug: cat.slug },
      create: {
        slug: cat.slug,
        name: cat.name,
        hindiName: cat.hindiName,
        metaLabel: cat.metaLabel ?? null,
        priceHint: cat.priceHint ?? null,
        description: cat.description,
        imageUrl: cat.imageUrl,
        imageAlt: cat.name,
        collectionId: colId,
        layoutType: cat.layoutType,
        heroEyebrow: cat.heroEyebrow ?? null,
        heroTitleMain: cat.heroTitleMain ?? null,
        heroTitleEm: cat.heroTitleEm ?? null,
        heroSubtitle: cat.heroSubtitle ?? null,
        wideLayoutOnDesktop: cat.wideLayoutOnDesktop ?? false,
        threeColumnOnDesktop: cat.threeColumnOnDesktop ?? false,
        preserveGridFlow: cat.preserveGridFlow ?? false,
        marqueeAfterIndex: cat.marqueeAfterIndex ?? null,
        bannerAfterIndex: cat.bannerAfterIndex ?? null,
        finderAfterIndex: cat.finderAfterIndex ?? null,
        bannerTitle: cat.bannerTitle ?? null,
        bannerDescription: cat.bannerDescription ?? null,
        bannerPriceText: cat.bannerPriceText ?? null,
        bannerCompareAtText: cat.bannerCompareAtText ?? null,
        bannerUnitPriceText: cat.bannerUnitPriceText ?? null,
        bannerCtaLabel: cat.bannerCtaLabel ?? null,
        bannerHref: cat.bannerHref ?? null,
        finderHeading: cat.finderHeading ?? null,
        galleryHeading: cat.galleryHeading ?? null,
        comparisonHeading: cat.comparisonHeading ?? null,
        comparisonLeftPrice: cat.comparisonLeftPrice ?? null,
        comparisonLeftLines: cat.comparisonLeftLines ?? [],
        comparisonRightPrice: cat.comparisonRightPrice ?? null,
        comparisonRightLines: cat.comparisonRightLines ?? [],
        reviewsHeading: cat.reviewsHeading ?? null,
        faqsHeading: cat.faqsHeading ?? null,
        stickyIdleTitle: cat.stickyIdleTitle ?? null,
        stickyIdleSubtitle: cat.stickyIdleSubtitle ?? null,
        stickyIdleCtaLabel: cat.stickyIdleCtaLabel ?? null,
        upsellCtaLabel: cat.upsellCtaLabel ?? null,
        showInHeader: true,
        showInRituals: true,
        showInSearch: true,
        isActive: true,
        sortOrder: cat.sortOrder,
      },
      update: {
        name: cat.name,
        hindiName: cat.hindiName,
        metaLabel: cat.metaLabel ?? null,
        priceHint: cat.priceHint ?? null,
        description: cat.description,
        imageUrl: cat.imageUrl,
        collectionId: colId,
        layoutType: cat.layoutType,
        heroEyebrow: cat.heroEyebrow ?? null,
        heroTitleMain: cat.heroTitleMain ?? null,
        heroTitleEm: cat.heroTitleEm ?? null,
        heroSubtitle: cat.heroSubtitle ?? null,
        wideLayoutOnDesktop: cat.wideLayoutOnDesktop ?? false,
        threeColumnOnDesktop: cat.threeColumnOnDesktop ?? false,
        preserveGridFlow: cat.preserveGridFlow ?? false,
        marqueeAfterIndex: cat.marqueeAfterIndex ?? null,
        bannerAfterIndex: cat.bannerAfterIndex ?? null,
        finderAfterIndex: cat.finderAfterIndex ?? null,
        bannerTitle: cat.bannerTitle ?? null,
        bannerDescription: cat.bannerDescription ?? null,
        bannerPriceText: cat.bannerPriceText ?? null,
        bannerCompareAtText: cat.bannerCompareAtText ?? null,
        bannerUnitPriceText: cat.bannerUnitPriceText ?? null,
        bannerCtaLabel: cat.bannerCtaLabel ?? null,
        bannerHref: cat.bannerHref ?? null,
        finderHeading: cat.finderHeading ?? null,
        galleryHeading: cat.galleryHeading ?? null,
        comparisonHeading: cat.comparisonHeading ?? null,
        comparisonLeftPrice: cat.comparisonLeftPrice ?? null,
        comparisonLeftLines: cat.comparisonLeftLines ?? [],
        comparisonRightPrice: cat.comparisonRightPrice ?? null,
        comparisonRightLines: cat.comparisonRightLines ?? [],
        reviewsHeading: cat.reviewsHeading ?? null,
        faqsHeading: cat.faqsHeading ?? null,
        stickyIdleTitle: cat.stickyIdleTitle ?? null,
        stickyIdleSubtitle: cat.stickyIdleSubtitle ?? null,
        stickyIdleCtaLabel: cat.stickyIdleCtaLabel ?? null,
        upsellCtaLabel: cat.upsellCtaLabel ?? null,
        isActive: true,
        sortOrder: cat.sortOrder,
      },
    });
    maps.categories.set(cat.slug, upserted.id);
  }

  async function upsertGroupWithValues(
    groupSlug: string,
    name: string,
    displayKind: OptionDisplayKind,
    equalWidthOnDesktop: boolean,
    sortOrder: number,
    values: Array<{
      slug: string;
      code: string;
      label: string;
      subtitle?: string | null;
      description?: string | null;
      imageUrl?: string | null;
      accentColor?: string | null;
    }>,
    categoryBinding?: {
      categorySlug: string;
      placement: OptionGroupPlacement;
      headingOverride?: string;
      includeAllOption?: boolean;
      allOptionLabel?: string;
      sortOrder: number;
    },
  ) {
    const group = await db.optionGroup.upsert({
      where: { slug: groupSlug },
      create: {
        slug: groupSlug,
        name,
        displayKind,
        equalWidthOnDesktop,
        sortOrder,
      },
      update: {
        name,
        displayKind,
        equalWidthOnDesktop,
        sortOrder,
      },
    });
    maps.optionGroups.set(groupSlug, group.id);

    for (const [idx, val] of values.entries()) {
      const saved = await db.optionValue.upsert({
        where: { groupId_slug: { groupId: group.id, slug: val.slug } },
        create: {
          groupId: group.id,
          slug: val.slug,
          code: val.code,
          label: val.label,
          subtitle: val.subtitle ?? null,
          description: val.description ?? null,
          imageUrl: val.imageUrl ?? null,
          accentColor: val.accentColor ?? null,
          sortOrder: idx,
        },
        update: {
          code: val.code,
          label: val.label,
          subtitle: val.subtitle ?? null,
          description: val.description ?? null,
          imageUrl: val.imageUrl ?? null,
          accentColor: val.accentColor ?? null,
          sortOrder: idx,
        },
      });
      maps.optionValues.set(`${groupSlug}:${val.code}`, saved.id);
      maps.optionValues.set(`${groupSlug}:${val.slug}`, saved.id);
    }

    if (categoryBinding) {
      const catId = maps.categories.get(categoryBinding.categorySlug);
      if (catId) {
        await db.categoryOptionGroup.upsert({
          where: {
            categoryId_optionGroupId_placement: {
              categoryId: catId,
              optionGroupId: group.id,
              placement: categoryBinding.placement,
            },
          },
          create: {
            categoryId: catId,
            optionGroupId: group.id,
            placement: categoryBinding.placement,
            headingOverride: categoryBinding.headingOverride ?? null,
            includeAllOption: categoryBinding.includeAllOption ?? false,
            allOptionLabel: categoryBinding.allOptionLabel ?? null,
            sortOrder: categoryBinding.sortOrder,
          },
          update: {
            headingOverride: categoryBinding.headingOverride ?? null,
            includeAllOption: categoryBinding.includeAllOption ?? false,
            allOptionLabel: categoryBinding.allOptionLabel ?? null,
            sortOrder: categoryBinding.sortOrder,
          },
        });
      }
    }
  }

  // Incense Option Groups
  await upsertGroupWithValues(
    "incense-filter",
    "Filter incense",
    OptionDisplayKind.FILTER_TAB,
    false,
    0,
    D.incense.filters
      .filter((f) => f.key !== "")
      .map((f) => ({
        slug: `filter-${f.key}`,
        code: f.key,
        label: f.label,
      })),
    {
      categorySlug: "incense-sticks",
      placement: OptionGroupPlacement.FILTER_BAR,
      includeAllOption: true,
      allOptionLabel: "All",
      sortOrder: 0,
    },
  );

  await upsertGroupWithValues(
    "incense-aroma",
    "Which scent note do you prefer?",
    OptionDisplayKind.TILE,
    false,
    1,
    D.incense.finderAroma.map((o) => ({
      slug: `aroma-${o.value}`,
      code: o.value,
      label: o.label,
      imageUrl: o.image,
    })),
    {
      categorySlug: "incense-sticks",
      placement: OptionGroupPlacement.FINDER,
      headingOverride: "Which scent note do you prefer?",
      sortOrder: 0,
    },
  );

  await upsertGroupWithValues(
    "incense-purpose",
    "What is it for?",
    OptionDisplayKind.PILL,
    false,
    2,
    D.incense.finderPurpose.map((o) => ({
      slug: `purpose-${o.value}`,
      code: o.value,
      label: o.label,
    })),
    {
      categorySlug: "incense-sticks",
      placement: OptionGroupPlacement.FINDER,
      headingOverride: "What is it for?",
      sortOrder: 1,
    },
  );

  await upsertGroupWithValues(
    "incense-time",
    "When do you light it?",
    OptionDisplayKind.PILL,
    true,
    3,
    D.incense.finderTime.map((o) => ({
      slug: `time-${o.value}`,
      code: o.value,
      label: o.label,
    })),
    {
      categorySlug: "incense-sticks",
      placement: OptionGroupPlacement.FINDER,
      headingOverride: "When do you light it?",
      sortOrder: 2,
    },
  );

  // Generic helper for SGC category filters + finder groups
  async function seedSgcOptionGroups(
    prefix: string,
    categorySlug: string,
    cfg: {
      filters: ReadonlyArray<{ key: string; label: string }>;
      finder?: {
        groups?: ReadonlyArray<{
          key: string;
          heading: string;
          kind: string;
          options: ReadonlyArray<{ value: string; label: string; image?: string }>;
        }>;
      };
    },
  ) {
    const filterOpts = cfg.filters.filter((f) => f.key !== "");
    if (filterOpts.length > 0) {
      await upsertGroupWithValues(
        `${prefix}-filter`,
        `Filter ${prefix}`,
        OptionDisplayKind.FILTER_TAB,
        false,
        10,
        filterOpts.map((f) => ({
          slug: `${prefix}-f-${f.key}`,
          code: f.key,
          label: f.label,
        })),
        {
          categorySlug,
          placement: OptionGroupPlacement.FILTER_BAR,
          includeAllOption: true,
          allOptionLabel: "All",
          sortOrder: 0,
        },
      );
    }
    const groups = cfg.finder?.groups ?? [];
    for (const [idx, fg] of groups.entries()) {
      await upsertGroupWithValues(
        `${prefix}-finder-${fg.key}`,
        fg.heading,
        fg.kind === "tiles" ? OptionDisplayKind.TILE : OptionDisplayKind.PILL,
        fg.kind === "pills",
        20 + idx,
        fg.options.map((o) => ({
          slug: `${prefix}-${fg.key}-${o.value}`,
          code: `${fg.key}:${o.value}`,
          label: o.label,
          imageUrl: o.image ?? null,
        })),
        {
          categorySlug,
          placement: OptionGroupPlacement.FINDER,
          headingOverride: fg.heading,
          sortOrder: idx,
        },
      );
    }
  }

  await seedSgcOptionGroups("havan", "organic-havan-cups", D.havan);
  await seedSgcOptionGroups("dhoop", "charcoal-free-dhoop-cones", D.dhoop);
  await seedSgcOptionGroups("attar", "attar-spray", D.attar);
  await seedSgcOptionGroups("combos", "combos", D.combos);

  // Perfume Option Groups
  await upsertGroupWithValues(
    "perfume-scent",
    "Browse by scent family",
    OptionDisplayKind.CHIP,
    false,
    40,
    D.perfume.scentFilters.map((label) => ({
      slug: slugify(label),
      code: label,
      label,
    })),
    {
      categorySlug: "body-perfume",
      placement: OptionGroupPlacement.FILTER_BAR,
      includeAllOption: true,
      allOptionLabel: "All scents",
      sortOrder: 0,
    },
  );

  await upsertGroupWithValues(
    "perfume-persona",
    "Which presence speaks to you?",
    OptionDisplayKind.PILL,
    false,
    41,
    [
      { slug: "warm-magnetic", code: "Warm & magnetic", label: "Warm & magnetic" },
      { slug: "calm-composed", code: "Calm & composed", label: "Calm & composed" },
      { slug: "clear-centered", code: "Clear & centered", label: "Clear & centered" },
      { slug: "sharp-grounded", code: "Sharp & grounded", label: "Sharp & grounded" },
      { slug: "bold-unapologetic", code: "Bold & unapologetic", label: "Bold & unapologetic" },
      { slug: "poised-radiant", code: "Poised & radiant", label: "Poised & radiant" },
    ],
    {
      categorySlug: "body-perfume",
      placement: OptionGroupPlacement.PERSONA_DISCOVERY,
      includeAllOption: false,
      sortOrder: 1,
    },
  );
}

async function seedAllCatalogProducts(db: Database, maps: IdMaps) {
  const bestSellerSlugSet = new Set(
    D.landing.bestsellers.map((b) => extractSlugFromHref(b.href, "")),
  );
  const crossSellSlugSet = new Set(
    D.catalogExtras.crossSellRail.map((c) => extractSlugFromHref(c.href, "")),
  );

  const incenseProductSlugMap: Record<string, string> = {
    Chandan: "chandan-incense",
    Mogra: "mogra-incense",
    Nagchampa: "nagchampa-incense",
    "Kesar Chandan": "kesar-chandan-incense",
    Gulaab: "gulaab-incense",
    Devi: "devi-incense",
    Bhairav: "bhairav-incense",
    Camphor: "camphor-incense",
    Havan: "havan-incense",
    Oudh: "oudh-incense",
    Kasturi: "kasturi-incense",
    "Tulsi Rani": "tulsi-rani-incense",
  };

  // 1. 12 Incense Sticks
  for (const [idx, item] of D.incense.products.entries()) {
    const prodSlug = incenseProductSlugMap[item.name] ?? `${slugify(item.name)}-incense`;
    const pack40 = item.packs.find((p) => p.quantity === 40) ?? item.packs[0];
    const pack100 = item.packs.find((p) => p.quantity === 100) ?? item.packs[1] ?? pack40;
    if (!pack40 || !pack100) continue;

    const optionKeys: string[] = [
      ...item.filterFlags.map((c) => `incense-filter:${c}`),
      ...item.aromaFacets.map((c) => `incense-aroma:${c}`),
      ...item.purposeFacets.map((c) => `incense-purpose:${c}`),
      ...item.timeFacets.map((c) => `incense-time:${c}`),
    ];

    const colSlugs = ["all-product-collection", "incense-sticks", "daily-ritual-kits"];
    if (bestSellerSlugSet.has(pack100.handle) || bestSellerSlugSet.has(prodSlug)) {
      colSlugs.push("bestseller");
    }
    if (item.name === "Chandan" || item.name === "Kesar Chandan") colSlugs.push("chandan-collection");
    if (item.name === "Devi") colSlugs.push("devi-collection");
    if (item.name === "Bhairav") colSlugs.push("bhairav-collection", "bhairav-sadhna");
    if (item.aromaFacets.includes("w") || item.aromaFacets.includes("h")) colSlugs.push("earthy");
    if (item.aromaFacets.includes("l")) colSlugs.push("floral");
    if (item.name === "Tulsi Rani" || item.aromaFacets.includes("r")) colSlugs.push("fruity");

    await upsertProductWithVariant(db, maps, {
      slug: prodSlug,
      name: item.name,
      fullName: `${item.name} Bambooless Incense Sticks`,
      tagline: item.notesTagline,
      shortDescription: item.description,
      fullDescription: `${item.description}. ${item.notesTagline}. Rolled without bamboo or charcoal for clean 40+ minute daily pooja burning.`,
      categorySlug: "incense-sticks",
      primaryImageUrl: item.image,
      primaryImageAlt: item.imageAlt,
      notesImageUrl: item.notesImage,
      notesTagline: item.notesTagline,
      badgeTag: item.tag ?? null,
      badgeDesktopHidden: Boolean((item as { isDesktopHiddenTag?: boolean }).isDesktopHiddenTag),
      isBestseller: bestSellerSlugSet.has(pack100.handle) || item.filterFlags.includes("b"),
      isFeatured: idx < 4,
      showInCartCrossSell: crossSellSlugSet.has(pack100.handle),
      rating: 4.7,
      reviewCount: parseReviewCount(item.reviewsLabel) || 180,
      reviewsLabel: item.reviewsLabel,
      ratingAriaLabel: `Rated 4.7 stars, ${item.reviewsLabel}`,
      smellNoteLabel: "Fragrance layers",
      smellNoteTitle: item.notesTagline,
      smellStrengthPercent: 80,
      smellStrengthLabel: "Strong",
      feelsLike: item.description,
      notInsideText: "No bamboo stick · No charcoal · No synthetic smoke",
      boxNudgeTitle: "Any 3 refill packs for ₹1,099",
      boxNudgeSubtitle: "Save ₹698 + Free Chandan Attar Spray",
      boxNudgeHref: "/pages/999-combo-free-chandan-attar-spray",
      trustBadgeLabels: ["Bambooless", "IFRA Compliant", "Made in India"],
      searchKeywords: [
        item.name,
        "incense",
        "agarbatti",
        "bambooless",
        "refill",
        pack100.handle,
        pack40.handle,
        ...item.notesLayers.map((l) => l.value),
      ],
      sortOrder: idx,
      variants: [
        {
          slug: pack40.handle,
          externalVariantId: item.variantId40,
          label: `${pack40.quantity} sticks`,
          quantity: pack40.quantity,
          unitName: "sticks",
          unitWord: "a stick",
          price: pack40.price,
          compareAtPrice: pack40.compareAtPrice,
          pricePerUnitLabel: `₹${(pack40.price / pack40.quantity).toFixed(2)} a stick`,
          description: "40 hand-rolled bambooless sticks",
          freeNote: "With holder",
          whySummary: "40 days of morning pooja with zero bamboo smoke.",
          imageUrl: item.image,
          isRefillPack: false,
          isDefault: false,
          sortOrder: 0,
        },
        {
          slug: pack100.handle,
          externalVariantId: item.variantId100,
          label: "100 sticks",
          quantity: pack100.quantity,
          unitName: "sticks",
          unitWord: "a stick",
          price: pack100.price,
          compareAtPrice: pack100.compareAtPrice,
          pricePerUnitLabel: `₹${(pack100.price / pack100.quantity).toFixed(2)} a stick`,
          description: "100 hand-rolled refill sticks",
          freeNote: "Best value · 3 for ₹1,099",
          badge: "Best value",
          whySummary: "100 sticks refill pack — lasts over 3 months of daily pooja.",
          imageUrl: item.image,
          isRefillPack: true,
          refillScentName: item.name,
          isDefault: true,
          sortOrder: 1,
        },
      ],
      notes: item.notesLayers.map((n, nIdx) => ({
        label: n.label,
        value: n.value,
        topPercent: n.topPercent,
        sortOrder: nIdx,
      })),
      specs: [
        {
          kind: ProductSpecKind.HIGHLIGHT_ICON,
          iconKey: "bambooless",
          label: "Bambooless",
          value: "100% pure",
          sortOrder: 0,
        },
        {
          kind: ProductSpecKind.HIGHLIGHT_ICON,
          iconKey: "clock",
          label: "Burns 40+ min",
          value: "Slow clean burn",
          sortOrder: 1,
        },
        {
          kind: ProductSpecKind.HIGHLIGHT_ICON,
          iconKey: "ifra",
          label: "IFRA oils",
          value: "Essential oils",
          sortOrder: 2,
        },
        {
          kind: ProductSpecKind.HIGHLIGHT_ICON,
          iconKey: "sundried",
          label: "Sun-dried",
          value: "By hand",
          sortOrder: 3,
        },
        ...D.incense.scentTraitMetrics.map((m, mIdx) => ({
          kind: ProductSpecKind.TRAIT_METER,
          label: m.label,
          value: m.valueText,
          scoreOutOfFive: m.dots.reduce(
            (sum, d) => sum + (d === "full" ? 1 : d === "half" ? 0.5 : 0),
            0,
          ),
          ariaLabel: m.ariaLabel,
          sortOrder: 10 + mIdx,
        })),
      ],
      ingredients: [...D.incense.stickIngredients],
      craftNotes: D.incense.materialCraftNotes.map((c) => ({
        term: c.term,
        detail: c.detail,
      })),
      usageSteps: [
        { iconKey: "stand", label: "Place in holder", description: "Rest stick upright in ceramic stand" },
        { iconKey: "flame", label: "Light the tip", description: "Wait a few seconds, then blow out flame" },
        { iconKey: "sit", label: "40+ min calm", description: "Pure fragrance without bamboo smoke" },
      ],
      collectionSlugs: colSlugs,
      optionValueKeys: optionKeys,
    });
  }

  // 2. Helper for SGC Collection Products (Havan, Dhoop, Attar, Combos)
  async function seedSgcProductList(
    prefix: string,
    categorySlug: string,
    cfg: {
      products: ReadonlyArray<{
        name: string;
        filterFlags: string;
        finderTokens?: Partial<Record<string, string | undefined>>;
        image: string;
        imageAlt: string;
        secondSlideImage?: string;
        secondSlideAlt?: string;
        secondSlideLabel?: string;
        notesOverlay?: {
          tagline?: string;
          layers: ReadonlyArray<{ label: string; value: string; topPercent?: string }>;
        };
        tag?: string;
        isDesktopHiddenTag?: boolean;
        href: string;
        reviewsLabel: string;
        ratingAriaLabel: string;
        packSummaryLabel?: string;
        packSummaryStrike?: number;
        variants: ReadonlyArray<{
          id: string;
          label: string;
          quantity: number;
          price: number;
          compareAtPrice?: number;
          pricePerUnit: string;
          description: string;
          freeNote?: string;
          tooltipTitle?: string;
          whySummary?: string;
          href: string;
          defaultSelected?: boolean;
        }>;
      }>;
    },
    extraColsFor: (prodSlug: string, name: string) => string[],
    usageSteps: Array<{ iconKey: string; label: string; description?: string }>,
    defaultIngredients: string[],
    startSortOrder: number,
  ) {
    for (const [idx, item] of cfg.products.entries()) {
      const defVar =
        item.variants.find((v) => v.defaultSelected) ?? item.variants[item.variants.length - 1] ?? item.variants[0];
      if (!defVar) continue;
      const prodSlug = extractSlugFromHref(item.href, extractSlugFromHref(defVar.href, `${prefix}-${slugify(item.name)}`));
      const isGuggal = prodSlug === "guggal-havan-cup";

      const optionKeys: string[] = [];
      for (const flag of item.filterFlags.split("")) {
        if (flag.trim()) optionKeys.push(`${prefix}-filter:${flag}`);
      }
      if (item.finderTokens) {
        for (const [gKey, tokenStr] of Object.entries(item.finderTokens)) {
          for (const ch of (tokenStr ?? "").split("")) {
            optionKeys.push(`${prefix}-finder-${gKey}:${gKey}:${ch}`);
          }
        }
      }

      const colSlugs = [
        "all-product-collection",
        categorySlug,
        ...extraColsFor(prodSlug, item.name),
      ];
      if (bestSellerSlugSet.has(prodSlug) || item.variants.some((v) => bestSellerSlugSet.has(extractSlugFromHref(v.href, "")))) {
        colSlugs.push("bestseller");
      }

      const variants = isGuggal
        ? D.guggalPdp.packs.map((pk, vIdx) => ({
            slug: vIdx === 0 ? "guggal-havan-cup" : "guggal-havan-cup-all-3",
            externalVariantId: pk.id,
            label: pk.label,
            quantity: pk.cupsCount,
            unitName: "cups",
            unitWord: pk.unitWord,
            price: pk.price,
            compareAtPrice: pk.compareAtPrice,
            pricePerUnitLabel: `${pk.unitText} ${pk.unitWord}`,
            description: pk.cupsCount === 60 ? "20 Chandan + 20 Guggal + 20 Loban cups" : "20 pure Guggal cups",
            freeNote: pk.cupsCount === 60 ? "3 stands + Free Nagchampa pack" : "Free ceramic stand",
            badge: pk.badge ?? null,
            tooltipTitle: pk.label,
            whySummary: pk.cupsCount === 60 ? "Save ₹498 with all 3 boxes." : "20 handmade cups + ceramic stand.",
            imageUrl: pk.image,
            isDefault: Boolean(pk.defaultSelected),
            sortOrder: vIdx,
          }))
        : item.variants.map((v, vIdx) => {
            const vSlugBase = extractSlugFromHref(v.href, `${prodSlug}-${vIdx}`);
            const vSlug = vSlugBase === prodSlug ? `${prodSlug}-v${vIdx + 1}` : vSlugBase;
            return {
              slug: vSlug,
              externalVariantId: /^\d+$/.test(v.id) ? v.id : null,
              label: v.label,
              quantity: v.quantity,
              unitName: prefix === "havan" ? "cups" : prefix === "dhoop" ? "cones" : prefix === "attar" ? "sprays" : "items",
              price: v.price,
              compareAtPrice: v.compareAtPrice ?? item.packSummaryStrike ?? null,
              pricePerUnitLabel: v.pricePerUnit,
              description: v.description.replace(/\n/g, " "),
              freeNote: v.freeNote ?? null,
              tooltipTitle: v.tooltipTitle ?? v.label,
              whySummary: v.whySummary ?? null,
              imageUrl: item.image,
              isDefault: Boolean(v.defaultSelected) || vIdx === item.variants.length - 1,
              sortOrder: vIdx,
            };
          });

      await upsertProductWithVariant(db, maps, {
        slug: prodSlug,
        name: item.name,
        fullName: isGuggal
          ? D.guggalPdp.fullName
          : `${item.name} · ${categorySlug === "organic-havan-cups" ? "Havan Cup" : categorySlug === "charcoal-free-dhoop-cones" ? "Dhoop Cones" : categorySlug === "attar-spray" ? "Attar Spray" : "Pooja Combo"}`,
        hindiLine: isGuggal ? D.guggalPdp.hindiLine : null,
        tagline: item.notesOverlay?.tagline ?? defVar.description.replace(/\n/g, " "),
        shortDescription: defVar.description.replace(/\n/g, " "),
        fullDescription: isGuggal
          ? D.guggalPdp.whyModal.checks.join(". ")
          : `${defVar.description.replace(/\n/g, " ")}. ${defVar.whySummary ?? ""}`.trim(),
        categorySlug,
        primaryImageUrl: isGuggal ? (D.guggalPdp.gallery[0]?.src ?? item.image) : item.image,
        primaryImageAlt: item.imageAlt,
        secondSlideImageUrl: item.secondSlideImage ?? null,
        secondSlideAlt: item.secondSlideAlt ?? null,
        secondSlideLabel: item.secondSlideLabel ?? null,
        notesTagline: item.notesOverlay?.tagline ?? null,
        badgeTag: item.tag ?? null,
        badgeDesktopHidden: Boolean(item.isDesktopHiddenTag),
        isBestseller: bestSellerSlugSet.has(prodSlug) || item.variants.some((v) => bestSellerSlugSet.has(extractSlugFromHref(v.href, ""))),
        isFeatured: idx < 3,
        showInCartCrossSell: crossSellSlugSet.has(prodSlug) || prodSlug === "guggal-havan-cup" || prodSlug === "chandan-attar-spray",
        rating: isGuggal ? Number(D.guggalPdp.rating) : 4.8,
        reviewCount: isGuggal ? D.guggalPdp.reviewCount : parseReviewCount(item.reviewsLabel) || 120,
        reviewsLabel: item.reviewsLabel,
        ratingAriaLabel: item.ratingAriaLabel,
        smellNoteLabel: isGuggal ? D.guggalPdp.smell.noteLabel : "Fragrance profile",
        smellNoteTitle: isGuggal ? D.guggalPdp.smell.noteTitle : defVar.description.replace(/\n/g, " "),
        smellStrengthPercent: isGuggal ? D.guggalPdp.smell.strengthPercent : 75,
        smellStrengthLabel: isGuggal ? D.guggalPdp.smell.strengthAriaLabel : "Balanced & lasting",
        feelsLike: isGuggal ? D.guggalPdp.smell.feelsLike : "sacred daily devotion",
        notInsideText: isGuggal ? D.guggalPdp.inside.notInside : "Zero charcoal · Zero synthetic fillers",
        packSummaryLabel: item.packSummaryLabel,
        packSummaryStrike: item.packSummaryStrike ?? null,
        ugcSummaryLabel: isGuggal ? D.guggalPdp.ugcSummaryLabel : null,
        trustBadgesImageUrl: isGuggal ? D.guggalPdp.trust.badgesImage : "/assets/pdp/sgc-pdp-badges.webp",
        trustBadgesAlt: "IFRA, MSME and Made in India badges",
        trustBadgeLabels: isGuggal ? [...D.guggalPdp.trust.badgeLabels] : ["IFRA Compliant", "MSME", "Made in India"],
        whatsappUrl: isGuggal ? D.guggalPdp.whatsappUrl : null,
        searchKeywords: [item.name, categorySlug, prodSlug, ...variants.map((v) => v.slug)],
        sortOrder: startSortOrder + idx,
        variants,
        notes: (item.notesOverlay?.layers ?? []).map((l, lIdx) => ({
          label: l.label,
          value: l.value,
          topPercent: l.topPercent ?? null,
          sortOrder: lIdx,
        })),
        media: isGuggal
          ? D.guggalPdp.gallery.map((g, gIdx) => ({
              role: gIdx === 0 ? ProductMediaRole.PRIMARY : ProductMediaRole.GALLERY,
              url: g.src,
              alt: g.alt,
              sortOrder: gIdx,
            }))
          : item.secondSlideImage
            ? [
                { role: ProductMediaRole.GALLERY, url: item.secondSlideImage, alt: item.secondSlideAlt ?? item.name, sortOrder: 0 },
              ]
            : [],
        specs: isGuggal
          ? [
              ...D.guggalPdp.specs4.map((s, sIdx) => ({
                kind: ProductSpecKind.HIGHLIGHT_ICON,
                iconKey: s.icon === "noCoal" ? "no-coal" : s.icon,
                label: s.label,
                value: s.label,
                sortOrder: sIdx,
              })),
              ...D.guggalPdp.productSpecs.map((ps, psIdx) => ({
                kind: ProductSpecKind.DETAIL_ROW,
                label: ps.term,
                value: ps.detail,
                sortOrder: 10 + psIdx,
              })),
            ]
          : [
              {
                kind: ProductSpecKind.HIGHLIGHT_ICON,
                iconKey: prefix === "attar" ? "alcohol" : prefix === "dhoop" ? "nocoal" : "leaf",
                label: prefix === "attar" ? "Alcohol-free" : prefix === "dhoop" ? "Charcoal-free" : "Pure herbs",
                value: "100% natural",
                sortOrder: 0,
              },
              {
                kind: ProductSpecKind.HIGHLIGHT_ICON,
                iconKey: "ifra",
                label: "IFRA compliant",
                value: "Clean formula",
                sortOrder: 1,
              },
              {
                kind: ProductSpecKind.HIGHLIGHT_ICON,
                iconKey: "sundried",
                label: "Handcrafted",
                value: "Made in India",
                sortOrder: 2,
              },
            ],
        ingredients: isGuggal ? [...D.guggalPdp.inside.ingredients] : defaultIngredients,
        craftNotes: isGuggal
          ? D.guggalPdp.inside.craftNotes.map((cn) => ({ term: cn.term, detail: cn.detail }))
          : [
              { term: "Pure raw materials", detail: "Crafted with natural Indian botanicals, resins and essential oils." },
              { term: "Made in small batches", detail: "Packed fresh to preserve full fragrance strength." },
            ],
        usageSteps: isGuggal
          ? D.guggalPdp.howToUse.map((u) => ({ iconKey: u.icon, label: u.label }))
          : usageSteps,
        collectionSlugs: colSlugs,
        optionValueKeys: optionKeys,
      });
    }
  }

  // Havan (4 products)
  await seedSgcProductList(
    "havan",
    "organic-havan-cups",
    D.havan,
    (slug) => {
      const cols = ["daily-ritual-kits", "chandan-collection"];
      if (slug.includes("combo")) cols.push("combos", "bundle-product");
      return cols;
    },
    [
      { iconKey: "plate", label: "Place on ceramic stand" },
      { iconKey: "flame", label: "Light rim 60 sec" },
      { iconKey: "sit", label: "Burns ~20 min" },
    ],
    ["Olibanum", "Benzoin", "Natural wood powders", "Desi cow dung", "Essential oils"],
    20,
  );

  // Dhoop (7 products)
  await seedSgcProductList(
    "dhoop",
    "charcoal-free-dhoop-cones",
    D.dhoop,
    (slug) => {
      const cols = ["dhoop-collection", "dhoop-sticks"];
      if (slug.includes("combo")) cols.push("combos", "bundle-product");
      if (slug.includes("rose") || slug.includes("jasmine")) cols.push("floral");
      if (slug.includes("chandan") || slug.includes("guggal")) cols.push("earthy");
      return cols;
    },
    [
      { iconKey: "stand", label: "Place on brass/stone holder" },
      { iconKey: "flame", label: "Light cone tip" },
      { iconKey: "sit", label: "Zero-charcoal aroma" },
    ],
    ["Desi wood powders", "Natural resins", "Pure essential oils"],
    30,
  );

  // Attar (8 products)
  await seedSgcProductList(
    "attar",
    "attar-spray",
    D.attar,
    (slug) => {
      const cols = ["attar-spray"];
      if (slug.includes("combo") || slug.includes("all-attar")) cols.push("combos", "bundle-product");
      return cols;
    },
    [
      { iconKey: "spark", label: "Hold 15 cm away" },
      { iconKey: "clock", label: "Mist on garments or altar" },
      { iconKey: "alcohol", label: "Alcohol-free lasting scent" },
    ],
    ["Essential oil extracts", "Distilled aromatic hydrosols", "Zero alcohol"],
    40,
  );

  // Combos (14 products)
  await seedSgcProductList(
    "combos",
    "combos",
    D.combos,
    (slug) => {
      const cols = ["combos", "bundle-product", "daily-ritual-kits"];
      if (slug.includes("ganesha")) cols.push("ganesha-sadhna", "gift-boxes");
      if (slug.includes("lakshmi") || slug.includes("grah") || slug.includes("shubh") || slug.includes("ultimate")) {
        cols.push("gift-boxes", "diety-sadhna-choose-your-diety");
      }
      if (slug.includes("bestseller")) cols.push("bestseller-combo", "bestseller");
      if (slug.includes("floral")) cols.push("floral");
      if (slug.includes("earthy") || slug.includes("shiva")) cols.push("earthy");
      if (slug.includes("fruity")) cols.push("fruity");
      return cols;
    },
    [
      { iconKey: "box", label: "Unbox curated ritual kit" },
      { iconKey: "stand", label: "Use included ceramic stand" },
      { iconKey: "flame", label: "Light for daily pooja" },
    ],
    ["Multi-pack handcrafted incense", "Resins & aromatic cones", "Included accessories"],
    50,
  );

  // Ensure Shri Ram Uphaar Gift Box is linked into gift-boxes / combos / directory
  const shriRamCol = await db.product.findFirst({ where: { slug: "shri-ram-uphaar-gift-box" } });
  if (shriRamCol) {
    maps.productsBySlug.set("shri-ram-uphaar-gift-box", shriRamCol.id);
    const linkRows = ["gift-boxes", "combos", "all-product-collection", "diety-sadhna-choose-your-diety"]
      .map((cSlug) => maps.collections.get(cSlug))
      .filter((cId): cId is string => Boolean(cId))
      .map((collectionId) => ({ collectionId, productId: shriRamCol.id, sortOrder: 95 }));
    if (linkRows.length > 0) {
      await db.collectionProduct.createMany({ data: linkRows, skipDuplicates: true });
    }
  }

  // 3. 6 Body Perfumes
  for (const [idx, p] of D.perfume.items.entries()) {
    const prodSlug = extractSlugFromHref(p.url, `${p.id}-body-perfume-30-ml`);
    const optionKeys = [
      ...p.scents.map((s) => `perfume-scent:${s}`),
      `perfume-persona:${p.persona.fullLabel}`,
    ];
    const colSlugs = ["all-product-collection", "body-perfume"];
    if (bestSellerSlugSet.has(prodSlug)) colSlugs.push("bestseller");

    await upsertProductWithVariant(db, maps, {
      slug: prodSlug,
      name: p.name,
      fullName: `${p.name} Body Perfume | 30 ml`,
      hindiName: p.hindi,
      hindiLine: `${p.hindi} · meaning "${p.meaning}"`,
      meaning: p.meaning,
      tagline: p.line,
      shortDescription: p.line,
      fullDescription: `${p.line}. Composed around ${p.notes.top}, ${p.notes.heart}, and ${p.notes.base} in an alcohol-free 30 ml flacon designed for close skin wear.`,
      wearPrompt: p.wear,
      categorySlug: "body-perfume",
      primaryImageUrl: p.cardImage,
      primaryImageAlt: `${p.name} Body Perfume 30 ml`,
      accentColor: p.accent,
      mistColor: p.mist,
      badgeTag: p.nudge?.text ?? null,
      badgeIsTop: Boolean(p.nudge?.isTop),
      isBestseller: bestSellerSlugSet.has(prodSlug) || p.id === "samriddh" || p.id === "kavach",
      isFeatured: true,
      isNew: true,
      rating: p.rating,
      reviewCount: p.reviewCount,
      reviewsLabel: `${p.reviewCount} reviews`,
      ratingAriaLabel: `Rated ${p.rating} from ${p.reviewCount} reviews`,
      smellNoteLabel: "Fragrance pyramid",
      smellNoteTitle: `${p.notes.top} · ${p.notes.heart} · ${p.notes.base}`,
      smellStrengthPercent: 85,
      smellStrengthLabel: "Long-lasting extrait",
      feelsLike: p.wear,
      notInsideText: "Zero alcohol · Skin safe · IFRA compliant",
      packSummaryLabel: "30 ml extrait",
      packSummaryStrike: D.perfume.offer.mrp,
      boxNudgeTitle: "Trio for ₹1,999 + Free Rudraksh Bracelet",
      boxNudgeSubtitle: "Any 3 flacons (MRP ₹2,997) · Save ₹998",
      boxNudgeHref: "/collections/body-perfume",
      trustBadgeLabels: ["Alcohol-Free", "IFRA Compliant", "30 ml"],
      searchKeywords: [
        p.name,
        p.hindi,
        p.meaning,
        "perfume",
        "attar",
        p.notes.top,
        p.notes.heart,
        p.notes.base,
        p.persona.fullLabel,
        ...p.scents,
      ],
      sortOrder: 70 + idx,
      variants: [
        {
          slug: `${p.id}-30ml`,
          externalVariantId: p.variantId,
          label: "30 ml",
          quantity: 1,
          unitName: "30 ml flacon",
          unitWord: "bottle",
          price: D.perfume.offer.price,
          compareAtPrice: D.perfume.offer.mrp,
          prepaidPrice: D.perfume.offer.prepaidPrice,
          pricePerUnitLabel: "Prepaid ₹969 · Extra ₹30 off",
          description: `${p.line} — alcohol-free 30 ml extrait`,
          freeNote: "Buy 3 for ₹1,999 + Free Rudraksh",
          tooltipTitle: "30 ml",
          whySummary: "Alcohol-free fine perfume blended for Indian weather.",
          imageUrl: p.cardImage,
          isPerfume: true,
          isDefault: true,
          sortOrder: 0,
        },
      ],
      notes: [
        { label: "Top", value: p.notes.top, cutoutImageUrl: p.noteCutouts.top, sortOrder: 0 },
        { label: "Heart", value: p.notes.heart, cutoutImageUrl: p.noteCutouts.heart, sortOrder: 1 },
        { label: "Base", value: p.notes.base, cutoutImageUrl: p.noteCutouts.base, sortOrder: 2 },
      ],
      media: [
        { role: ProductMediaRole.CARD, url: p.cardImage, alt: `${p.name} card`, sortOrder: 0 },
        { role: ProductMediaRole.POP, url: p.popImage, alt: `${p.name} cut-out bottle`, sortOrder: 1 },
        { role: ProductMediaRole.NICHE, url: p.nicheImage, alt: `${p.name} editorial portrait`, sortOrder: 2 },
      ],
      specs: [
        {
          kind: ProductSpecKind.HIGHLIGHT_ICON,
          iconKey: "alcohol",
          label: "0% alcohol",
          value: "Skin gentle",
          sortOrder: 0,
        },
        {
          kind: ProductSpecKind.HIGHLIGHT_ICON,
          iconKey: "ifra",
          label: "IFRA compliant",
          value: "Fine aromatics",
          sortOrder: 1,
        },
        {
          kind: ProductSpecKind.HIGHLIGHT_ICON,
          iconKey: "clock",
          label: "All-day wear",
          value: "6–8 hours",
          sortOrder: 2,
        },
        {
          kind: ProductSpecKind.DETAIL_ROW,
          label: "Persona",
          value: p.persona.fullLabel,
          sortOrder: 10,
        },
        {
          kind: ProductSpecKind.DETAIL_ROW,
          label: "Volume",
          value: "30 ml / 1.0 fl oz",
          sortOrder: 11,
        },
      ],
      ingredients: ["Botanical essential oils", "Alcohol-free skin-safe base", "IFRA aromatic extracts"],
      craftNotes: [
        { term: "Three distinct stages", detail: `Opens with ${p.notes.top}, settles into ${p.notes.heart}, lingers on ${p.notes.base}.` },
        { term: "No alcohol burn", detail: "Gentle on pulse points and collars with zero harsh cloud." },
      ],
      usageSteps: [
        { iconKey: "spark", label: "Mist pulse points", description: "Wrists, neck & collarbone" },
        { iconKey: "clock", label: "Let it bloom", description: "Do not rub wrists together" },
        { iconKey: "heart", label: "Carry through the day", description: "Close personal aura" },
      ],
      collectionSlugs: colSlugs,
      optionValueKeys: optionKeys,
    });
  }

  // 4. Category SeeWhy Configs (Havan, Dhoop, Attar, Combos, Incense)
  async function upsertCategorySeeWhy(
    catSlug: string,
    payload: {
      title: string;
      heading: string;
      subline: string;
      checks: string[];
      benefitsHeading?: string;
      benefits?: string[];
      materialsImageUrl?: string;
      materialsImageAlt?: string;
      ingredients?: string[];
      bullets?: string[];
      noMaterialsNote?: string;
      upsellNote?: string;
      upsellCtaLabel?: string;
      upsellTargetProductSlug?: string;
      craftNotes?: Array<{ term: string; detail: string }>;
    },
  ) {
    const categoryId = maps.categories.get(catSlug);
    if (!categoryId) return;
    const upsellProductId = payload.upsellTargetProductSlug
      ? maps.productsBySlug.get(payload.upsellTargetProductSlug) ?? null
      : null;

    const existing = await db.seeWhyConfig.findFirst({ where: { categoryId } });
    const data = {
      title: payload.title,
      heading: payload.heading,
      subline: payload.subline,
      checks: payload.checks,
      benefitsHeading: payload.benefitsHeading ?? null,
      benefits: payload.benefits ?? [],
      materialsImageUrl: payload.materialsImageUrl ?? null,
      materialsImageAlt: payload.materialsImageAlt ?? null,
      ingredients: payload.ingredients ?? [],
      bullets: payload.bullets ?? [],
      noMaterialsNote: payload.noMaterialsNote ?? null,
      upsellNote: payload.upsellNote ?? null,
      upsellCtaLabel: payload.upsellCtaLabel ?? null,
      upsellTargetProductId: upsellProductId,
    };

    const config = existing
      ? await db.seeWhyConfig.update({ where: { id: existing.id }, data })
      : await db.seeWhyConfig.create({ data: { categoryId, ...data } });

    await db.seeWhyCraftNote.deleteMany({ where: { seeWhyConfigId: config.id } });
    if (payload.craftNotes && payload.craftNotes.length > 0) {
      await db.seeWhyCraftNote.createMany({
        data: payload.craftNotes.map((cn, idx) => ({
          seeWhyConfigId: config.id,
          term: cn.term,
          detail: cn.detail,
          sortOrder: idx,
        })),
      });
    }
  }

  await upsertCategorySeeWhy("incense-sticks", {
    title: "Why ₹599 for 100 sticks?",
    heading: "What goes into every STC stick",
    subline: "Zero bamboo core, zero charcoal, sun-dried by hand with IFRA oils.",
    checks: [...D.incense.stickBenefits],
    benefitsHeading: "Inside the refill pack",
    benefits: [...D.incense.stickBenefits],
    ingredients: [...D.incense.stickIngredients],
    bullets: ["100 bambooless sticks", "₹5.99 a morning (₹3.66 in any 3 box)", "40+ minutes clean burn"],
    upsellNote: "Or pick any 3 refill packs for ₹1,099 + free Chandan Attar Spray & 2 stands.",
    upsellCtaLabel: "Build your 3-pack · ₹1,099",
    craftNotes: D.incense.materialCraftNotes.map((c) => ({ term: c.term, detail: c.detail })),
  });

  await upsertCategorySeeWhy("organic-havan-cups", {
    title: D.guggalPdp.whyModal.title,
    heading: D.guggalPdp.whyModal.heading,
    subline: D.guggalPdp.whyModal.subline,
    checks: [...D.guggalPdp.whyModal.checks],
    bullets: [...D.guggalPdp.whyModal.bullets],
    upsellNote: D.guggalPdp.whyModal.upsellNote,
    upsellCtaLabel: D.guggalPdp.whyModal.upsellCtaLabel,
    upsellTargetProductSlug: "havan-cup-combo-pack",
    craftNotes: D.guggalPdp.inside.craftNotes.map((c) => ({ term: c.term, detail: c.detail })),
  });

  await upsertCategorySeeWhy("charcoal-free-dhoop-cones", {
    title: "Why STC dhoop cones cost ₹399",
    heading: "Pure botanical resins, zero coal",
    subline: "Hand-shaped charcoal-free cones that leave gentle fragrant ash.",
    checks: ["No coal dust", "IFRA compliant essential oils", "Free cone stand inside every box"],
    bullets: ["40 cones per box = 40 days", "All 6 pack (240 cones) = ₹5.41 a cone"],
    upsellTargetProductSlug: "combo-pack-charcoal-free-dhoop-cones",
    upsellNote: "Save big when you pick all 6 dhoop scents together for ₹1,299.",
    upsellCtaLabel: "All 6 scents · ₹1,299",
  });

  await upsertCategorySeeWhy("attar-spray", {
    title: "Why ₹499 for alcohol-free attar",
    heading: "Traditional attar distillation in a fine mist bottle",
    subline: "Zero alcohol means safe misting for clothes, pooja rooms and skin.",
    checks: ["100 ml alcohol-free bottle", "IFRA compliant natural extracts", "Long-lasting close aura"],
    bullets: ["Lasts months with daily misting", "All 6 pack brings each bottle to ₹366"],
    upsellTargetProductSlug: "all-attar-spray-pack",
    upsellNote: "Or get free Chandan Attar Spray with our Any-3 Incense Offer (₹1,099).",
    upsellCtaLabel: "All 6 sprays · ₹2,199",
  });

  await upsertCategorySeeWhy("combos", {
    title: "Why our sets cost less together",
    heading: "Curated ritual packs with bonus stands & gifts",
    subline: "Save up to 35% vs individual singles, ready for festive or daily gifting.",
    checks: ["Free stands included", "Curated multi-scent combinations", "Packed in durable gift-ready boxes"],
    bullets: ["Starts at ₹799", "Free shipping on prepaid orders"],
    upsellTargetProductSlug: "ultimate-fragrance-set",
  });

  // Guggal PDP direct SeeWhyConfig
  const guggalId = maps.productsBySlug.get("guggal-havan-cup");
  const havanComboId = maps.productsBySlug.get("havan-cup-combo-pack");
  if (guggalId) {
    const existingGuggalSeeWhy = await db.seeWhyConfig.findFirst({ where: { productId: guggalId } });
    const gData = {
      title: D.guggalPdp.whyModal.title,
      heading: D.guggalPdp.whyModal.heading,
      subline: D.guggalPdp.whyModal.subline,
      checks: [...D.guggalPdp.whyModal.checks],
      bullets: [...D.guggalPdp.whyModal.bullets],
      upsellNote: D.guggalPdp.whyModal.upsellNote,
      upsellCtaLabel: D.guggalPdp.whyModal.upsellCtaLabel,
      upsellTargetProductId: havanComboId ?? null,
    };
    const savedGuggalSeeWhy = existingGuggalSeeWhy
      ? await db.seeWhyConfig.update({ where: { id: existingGuggalSeeWhy.id }, data: gData })
      : await db.seeWhyConfig.create({ data: { productId: guggalId, ...gData } });
    await db.seeWhyCraftNote.deleteMany({ where: { seeWhyConfigId: savedGuggalSeeWhy.id } });
    await db.seeWhyCraftNote.createMany({
      data: D.guggalPdp.inside.craftNotes.map((c, idx) => ({
        seeWhyConfigId: savedGuggalSeeWhy.id,
        term: c.term,
        detail: c.detail,
        sortOrder: idx,
      })),
    });
  }

  // 5. Link Category CTA targets & Product Relations (upsell & goesWellWith)
  async function setCategoryTargets(
    catSlug: string,
    bannerProductSlug: string,
    stickyProductSlug: string,
  ) {
    const catId = maps.categories.get(catSlug);
    const bannerPid = maps.productsBySlug.get(bannerProductSlug);
    const stickyPid = maps.productsBySlug.get(stickyProductSlug);
    if (!catId) return;
    await db.category.update({
      where: { id: catId },
      data: {
        bannerTargetProductId: bannerPid ?? null,
        stickyTargetProductId: stickyPid ?? null,
        upsellTargetProductId: stickyPid ?? null,
      },
    });
  }

  await setCategoryTargets("organic-havan-cups", "havan-cup-combo-pack", "havan-cup-combo-pack");
  await setCategoryTargets(
    "charcoal-free-dhoop-cones",
    "combo-pack-charcoal-free-dhoop-cones",
    "combo-pack-charcoal-free-dhoop-cones",
  );
  await setCategoryTargets("attar-spray", "all-attar-spray-pack", "all-attar-spray-pack");
  await setCategoryTargets("combos", "ultimate-fragrance-set", "ganesha-pujan-combo");

  async function upsertRelation(
    sourceSlug: string,
    targetSlug: string,
    relationType: ProductRelationType,
    extra: {
      customHeading?: string;
      customDescription?: string;
      customPrice?: number;
      customCompareAtPrice?: number;
      customCtaLabel?: string;
      customImageUrl?: string;
      sortOrder: number;
    },
  ) {
    const sourceProductId = maps.productsBySlug.get(sourceSlug);
    const targetProductId = maps.productsBySlug.get(targetSlug);
    if (!sourceProductId || !targetProductId) return;

    await db.productRelation.upsert({
      where: {
        sourceProductId_targetProductId_relationType: {
          sourceProductId,
          targetProductId,
          relationType,
        },
      },
      create: {
        sourceProductId,
        targetProductId,
        relationType,
        customHeading: extra.customHeading ?? null,
        customDescription: extra.customDescription ?? null,
        customPrice: extra.customPrice ?? null,
        customCompareAtPrice: extra.customCompareAtPrice ?? null,
        customCtaLabel: extra.customCtaLabel ?? null,
        customImageUrl: extra.customImageUrl ?? null,
        sortOrder: extra.sortOrder,
      },
      update: {
        customHeading: extra.customHeading ?? null,
        customDescription: extra.customDescription ?? null,
        customPrice: extra.customPrice ?? null,
        customCompareAtPrice: extra.customCompareAtPrice ?? null,
        customCtaLabel: extra.customCtaLabel ?? null,
        customImageUrl: extra.customImageUrl ?? null,
        sortOrder: extra.sortOrder,
      },
    });
  }

  for (const hSlug of ["guggal-havan-cup", "sandalwood-havan-cup", "loban-havan-cup"]) {
    await upsertRelation(hSlug, "havan-cup-combo-pack", ProductRelationType.UPSELL_BUNDLE, {
      customHeading: D.guggalPdp.upsellBundle.heading,
      customDescription: D.guggalPdp.upsellBundle.description,
      customPrice: D.guggalPdp.upsellBundle.price,
      customCompareAtPrice: D.guggalPdp.upsellBundle.compareAtPrice,
      customCtaLabel: D.guggalPdp.upsellBundle.ctaLabel,
      customImageUrl: D.guggalPdp.upsellBundle.image,
      sortOrder: 0,
    });
  }

  const guggalGoesWellSpecs: Array<{
    targetSlug: string;
    customHeading?: string;
    customImageUrl: string;
  }> = [
    {
      targetSlug: "chandan-incense",
      customHeading: "Sandalwood Refill Pack",
      customImageUrl: "/assets/pdp/sandalwood-refill-pack-1961384.png",
    },
    {
      targetSlug: "kesar-chandan-incense",
      customHeading: "Kesar Chandan Refill Pack",
      customImageUrl: "/assets/pdp/kesar-chandan-refill-pack-8536940.png",
    },
    {
      targetSlug: "nagchampa-incense",
      customHeading: "Nagchampa Refill Pack",
      customImageUrl: "/assets/pdp/nagchampa-refill-pack-1281889.png",
    },
    {
      targetSlug: "gulaab-incense",
      customHeading: "Rose Refill Pack",
      customImageUrl: "/assets/pdp/rose-refill-pack-9558282.png",
    },
    {
      targetSlug: "godly-sandalwood-dhoop-chandan",
      customImageUrl: "/assets/pdp/sandalwood-cathana-9608613.png",
    },
    {
      targetSlug: "divine-nagchampa-dhoop",
      customImageUrl: "/assets/pdp/nagchampa-nagacapa-4997655.png",
    },
    {
      targetSlug: "classic-guggal-dhoop-agarbatti",
      customImageUrl: "/assets/pdp/guggal-gagagal-1575952.png",
    },
    {
      targetSlug: "zen-jasmine-dhoop-cones-mogra-dhoop",
      customImageUrl: "/assets/pdp/jasmine-magara-6066010.png",
    },
    {
      targetSlug: "samriddh-body-perfume-30-ml",
      customHeading: "Samriddh Body Perfume | 30 ml",
      customImageUrl: "/assets/pdp/samriddh-body-perfume-30-ml-8752556.jpg",
    },
  ];
  for (const [idx, spec] of guggalGoesWellSpecs.entries()) {
    await upsertRelation("guggal-havan-cup", spec.targetSlug, ProductRelationType.CROSS_SELL, {
      customHeading: spec.customHeading,
      customImageUrl: spec.customImageUrl,
      sortOrder: idx,
    });
  }

  // Complementary links across categories
  for (const incSlug of ["chandan-incense", "mogra-incense", "gulaab-incense", "nagchampa-incense"]) {
    await upsertRelation(incSlug, "guggal-havan-cup", ProductRelationType.COMPLEMENTARY, { sortOrder: 0 });
    await upsertRelation(incSlug, "chandan-attar-spray", ProductRelationType.COMPLEMENTARY, { sortOrder: 1 });
    await upsertRelation(incSlug, "bestseller-combo", ProductRelationType.UPSELL_BUNDLE, {
      customHeading: "Bestseller 3-Pack Combo · ₹799",
      customDescription: "Oudh, Chandan & Nagchampa (40 sticks each) + free Chandan spray",
      customPrice: 799,
      customCompareAtPrice: 1047,
      customCtaLabel: "Explore Combo",
      sortOrder: 0,
    });
  }

  // Ensure every directory collection has curated products
  const extraCollectionLinks: Array<[string, string[]]> = [
    ["collection", ["chandan-incense", "mogra-incense", "guggal-havan-cup", "havan-cup-combo-pack", "samriddh-body-perfume-30-ml", "bestseller-combo"]],
    ["buy-2-get-10-off", ["chandan-incense", "mogra-incense", "gulaab-incense", "nagchampa-incense", "guggal-havan-cup", "chandan-attar-spray"]],
    ["buy-3-get-15-off", ["bestseller-combo", "havan-cup-combo-pack", "combo-pack-charcoal-free-dhoop-cones", "all-attar-spray-pack"]],
    ["ganesha-sadhna", ["ganesha-pujan-combo", "chandan-incense", "guggal-havan-cup"]],
    ["chant-books", ["ganesha-pujan-combo", "maa-lakshmi-pujan-combo", "shri-ram-uphaar-gift-box"]],
  ];
  const extraLinksBatch: Array<{ collectionId: string; productId: string; sortOrder: number }> = [];
  for (const [colSlug, prodSlugs] of extraCollectionLinks) {
    const colId = maps.collections.get(colSlug);
    if (!colId) continue;
    for (const [idx, prodSlug] of prodSlugs.entries()) {
      const prodId = maps.productsBySlug.get(prodSlug);
      if (!prodId) continue;
      extraLinksBatch.push({ collectionId: colId, productId: prodId, sortOrder: idx });
    }
  }
  if (extraLinksBatch.length > 0) {
    await db.collectionProduct.createMany({ data: extraLinksBatch, skipDuplicates: true });
  }
}

async function seedHomeAndExtraPages(db: Database, maps: IdMaps) {
  // Trust facts & marquees
  await db.storeTrustFact.deleteMany({
    where: {
      placement: {
        in: [
          TrustFactPlacement.CRAFT_PILLAR,
          TrustFactPlacement.PERFUME_FACT,
          TrustFactPlacement.PERFUME_TRUST_CHIP,
          TrustFactPlacement.SEE_WHY_POLICY,
        ],
      },
    },
  });

  const craftIcons = ["bambooless", "charcoal", "ifra", "sundried", "leaf", "box"];
  await db.storeTrustFact.createMany({
    data: [
      ...D.landing.craftPillars.map((c, idx) => ({
        placement: TrustFactPlacement.CRAFT_PILLAR,
        iconKey: craftIcons[idx] ?? "spark",
        title: c.title,
        subtitle: c.description,
        sortOrder: idx,
        isActive: true,
      })),
      ...D.incense.trustPolicies.map((p, idx) => ({
        placement: TrustFactPlacement.SEE_WHY_POLICY,
        iconKey: idx === 1 ? "truck" : idx === 2 ? "swap" : idx === 3 ? "shield" : "lock",
        title: p.term,
        subtitle: p.detail,
        sortOrder: idx,
        isActive: true,
      })),
      { placement: TrustFactPlacement.PERFUME_FACT, iconKey: "alcohol", title: "Zero alcohol", subtitle: "Water-based fine fragrance", sortOrder: 0, isActive: true },
      { placement: TrustFactPlacement.PERFUME_FACT, iconKey: "ifra", title: "IFRA compliant", subtitle: "Skin-safe concentration", sortOrder: 1, isActive: true },
      { placement: TrustFactPlacement.PERFUME_FACT, iconKey: "clock", title: "30 ml flacon", subtitle: "Pocket & altar friendly", sortOrder: 2, isActive: true },
      { placement: TrustFactPlacement.PERFUME_TRUST_CHIP, iconKey: "truck", title: "Prepaid extra ₹30 off", subtitle: "₹969 on online payment", sortOrder: 0, isActive: true },
      { placement: TrustFactPlacement.PERFUME_TRUST_CHIP, iconKey: "gift", title: "Free Rudraksh Bracelet", subtitle: "On Trio & Collection of 6", sortOrder: 1, isActive: true },
      { placement: TrustFactPlacement.PERFUME_TRUST_CHIP, iconKey: "swap", title: "48h breakage replacement", subtitle: "Quick WhatsApp support", sortOrder: 2, isActive: true },
    ],
  });

  await db.marqueeItem.deleteMany({});
  const collectionMarqueeData = [
    ...D.landing.ribbonScents.map((text, idx) => ({
      placement: MarqueePlacement.LANDING_RIBBON,
      text,
      href: "/collections/incense-sticks",
      sortOrder: idx,
      isActive: true,
    })),
    ...D.incense.marqueeItems.map((text, idx) => ({
      placement: MarqueePlacement.COLLECTION_MARQUEE,
      categoryId: maps.categories.get("incense-sticks") ?? null,
      text,
      sortOrder: idx,
      isActive: true,
    })),
    ...D.havan.marqueeItems.map((text, idx) => ({
      placement: MarqueePlacement.COLLECTION_MARQUEE,
      categoryId: maps.categories.get("organic-havan-cups") ?? null,
      text,
      sortOrder: idx,
      isActive: true,
    })),
    ...D.dhoop.marqueeItems.map((text, idx) => ({
      placement: MarqueePlacement.COLLECTION_MARQUEE,
      categoryId: maps.categories.get("charcoal-free-dhoop-cones") ?? null,
      text,
      sortOrder: idx,
      isActive: true,
    })),
    ...D.attar.marqueeItems.map((text, idx) => ({
      placement: MarqueePlacement.COLLECTION_MARQUEE,
      categoryId: maps.categories.get("attar-spray") ?? null,
      text,
      sortOrder: idx,
      isActive: true,
    })),
    ...D.combos.marqueeItems.map((text, idx) => ({
      placement: MarqueePlacement.COLLECTION_MARQUEE,
      categoryId: maps.categories.get("combos") ?? null,
      text,
      sortOrder: idx,
      isActive: true,
    })),
    ...["Bambooless incense", "Zero charcoal", "IFRA compliant", "Made in India", "5 lakh+ homes"].map((text, idx) => ({
      placement: MarqueePlacement.COLLECTIONS_FOOTER,
      text,
      sortOrder: idx,
      isActive: true,
    })),
  ];
  await db.marqueeItem.createMany({ data: collectionMarqueeData });

  // Home Page Config & all 11 sections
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
      isActive: true,
    },
  });

  async function upsertSection(
    pageId: string,
    sectionKey: string,
    sectionType: PageSectionType,
    sortOrder: number,
    fields: Record<string, unknown> = {},
  ) {
    return db.pageSection.upsert({
      where: { pageId_sectionKey: { pageId, sectionKey } },
      create: { pageId, sectionKey, sectionType, sortOrder, isActive: true, ...fields },
      update: { sectionType, sortOrder, isActive: true, ...fields },
    });
  }

  // 1. scent_ribbon
  await upsertSection(homePage.id, "scent_ribbon", PageSectionType.SCENT_RIBBON, 1, {
    eyebrow: "Twelve sacred scents",
    title: "Choose by aroma",
  });

  // 2. ritual_categories
  const ritualSec = await upsertSection(homePage.id, "ritual_categories", PageSectionType.CATEGORY_GRID, 2, {
    eyebrow: "Every form of prayer",
    title: "Six ways to begin",
  });
  await db.sectionItem.deleteMany({ where: { sectionId: ritualSec.id } });
  for (const [idx, cat] of D.landing.ritualCategories.entries()) {
    const slug = extractSlugFromHref(cat.href, "");
    await db.sectionItem.create({
      data: {
        sectionId: ritualSec.id,
        itemType: SectionItemType.CATEGORY,
        categoryId: maps.categories.get(slug) ?? null,
        titleOverride: cat.title,
        subtitleOverride: cat.meta,
        badgeOverride: null,
        hrefOverride: cat.href,
        imageOverrideUrl: cat.image,
        imageAlt: cat.alt,
        sortOrder: idx,
        isActive: true,
      },
    });
  }

  // 3. house_offer
  const houseOfferSec = await upsertSection(homePage.id, "house_offer", PageSectionType.OFFER_SPLIT, 3, {
    pillText: "The house favourite",
    title: "Pick any three scents.",
    titleHighlight: "The attar is on us.",
    description: "Choose three refill packs from twelve scents. A Chandan attar spray and two ceramic stands come free in the box.",
    footnote: "Free attar spray + 2 stands included",
    desktopImageUrl: "/assets/landing/sd-home-offer.png",
    desktopImageAlt: "Chandan, Mogra and Gulaab refill packs with a Chandan attar spray",
  });
  await db.sectionStat.deleteMany({ where: { sectionId: houseOfferSec.id } });
  await db.sectionStat.createMany({
    data: D.landing.offerStats.map((st, idx) => ({
      sectionId: houseOfferSec.id,
      value: st.value,
      label: st.label,
      sortOrder: idx,
    })),
  });
  await db.actionButton.deleteMany({ where: { sectionId: houseOfferSec.id } });
  await db.actionButton.create({
    data: {
      sectionId: houseOfferSec.id,
      label: "Build your 3-pack",
      href: "/pages/999-combo-free-chandan-attar-spray",
      variant: ButtonVariant.PRIMARY,
      actionType: ButtonActionType.NAVIGATE,
      sortOrder: 0,
    },
  });

  // 4. bestsellers (8 items linked to exact variants/products!)
  const bestsellersSec = await upsertSection(homePage.id, "bestsellers", PageSectionType.PRODUCT_GRID, 4, {
    eyebrow: "Most loved",
    title: "Chosen again and again",
  });
  await db.actionButton.deleteMany({ where: { sectionId: bestsellersSec.id } });
  await db.actionButton.create({
    data: {
      sectionId: bestsellersSec.id,
      label: "View all bestsellers",
      href: "/collections/bestseller",
      variant: ButtonVariant.LINK,
      actionType: ButtonActionType.NAVIGATE,
      sortOrder: 0,
    },
  });
  await db.sectionItem.deleteMany({ where: { sectionId: bestsellersSec.id } });
  for (const [idx, b] of D.landing.bestsellers.entries()) {
    const slug = extractSlugFromHref(b.href, "");
    const variantId = maps.variantsBySlug.get(slug) ?? null;
    const product = await db.product.findFirst({
      where: { OR: [{ slug }, { variants: { some: { slug } } }] },
      select: { id: true },
    });
    if (product) {
      await db.sectionItem.create({
        data: {
          sectionId: bestsellersSec.id,
          itemType: variantId ? SectionItemType.VARIANT : SectionItemType.PRODUCT,
          productId: product.id,
          variantId,
          titleOverride: b.title,
          subtitleOverride: b.meta,
          badgeOverride: b.tag ?? null,
          ctaLabel: b.unitLabel,
          hrefOverride: b.href,
          imageOverrideUrl: b.image,
          imageAlt: b.title,
          sortOrder: idx,
          isActive: true,
        },
      });
    }
  }

  // 5. places (4 ScentPlaces linked to real products)
  const placesSec = await upsertSection(homePage.id, "places", PageSectionType.SCENT_PLACES, 5, {
    eyebrow: "From our craft",
    title: "Where every scent takes you",
  });
  await db.sectionItem.deleteMany({ where: { sectionId: placesSec.id } });
  for (const [idx, pl] of D.landing.scentPlaces.entries()) {
    const vSlug = extractSlugFromHref(pl.href, "");
    const variant = await db.productVariant.findFirst({
      where: { slug: vSlug },
      select: { id: true, productId: true },
    });
    await db.sectionItem.create({
      data: {
        sectionId: placesSec.id,
        itemType: SectionItemType.PLACE_CARD,
        productId: variant?.productId ?? null,
        variantId: variant?.id ?? null,
        titleOverride: pl.name,
        descriptionOverride: pl.description,
        ctaLabel: pl.ctaLabel,
        hrefOverride: pl.href,
        imageOverrideUrl: pl.image,
        imageAlt: pl.alt,
        sortOrder: idx,
        isActive: true,
      },
    });
  }

  // 6. havan_feature
  const havanSec = await upsertSection(homePage.id, "havan_feature", PageSectionType.FEATURE_SPLIT, 6, {
    eyebrow: "Sacred morning ritual",
    title: "Guggal Havan Cups,",
    titleHighlight: "sun-dried by hand",
    description: "One handmade cup packed with samagri & resins — no charcoal, no mess.",
    desktopImageUrl: "/assets/landing/sd-home-havan.png",
    desktopImageAlt: "A havan cup smouldering in its ceramic holder on a brass thali with marigolds and a diya",
    bulletPoints: [...D.landing.havanPoints],
  });
  await db.actionButton.deleteMany({ where: { sectionId: havanSec.id } });
  await db.actionButton.createMany({
    data: [
      {
        sectionId: havanSec.id,
        label: "Shop Guggal Cup · ₹599",
        href: "/products/guggal-havan-cup",
        variant: ButtonVariant.PRIMARY,
        actionType: ButtonActionType.NAVIGATE,
        targetProductId: maps.productsBySlug.get("guggal-havan-cup") ?? null,
        sortOrder: 0,
      },
      {
        sectionId: havanSec.id,
        label: "All Havan Cups",
        href: "/collections/organic-havan-cups",
        variant: ButtonVariant.OUTLINE,
        actionType: ButtonActionType.NAVIGATE,
        sortOrder: 1,
      },
    ],
  });

  // 7. perfume_showcase
  const perfumeSec = await upsertSection(homePage.id, "perfume_showcase", PageSectionType.PERFUME_SHOWCASE, 7, {
    eyebrow: "New · Fine body perfume",
    title: "Six alcohol-free signatures",
    subtitle: "30 ml extraits rooted in Indian botanicals.",
    desktopImageUrl: "/assets/landing/sd-home-kavach.png",
    desktopImageAlt: "Kavach body perfume on black stone with copper light and drifting smoke",
  });
  await db.actionButton.deleteMany({ where: { sectionId: perfumeSec.id } });
  await db.actionButton.create({
    data: {
      sectionId: perfumeSec.id,
      label: "Explore all 6 perfumes",
      href: "/collections/body-perfume",
      variant: ButtonVariant.PRIMARY,
      actionType: ButtonActionType.NAVIGATE,
      sortOrder: 0,
    },
  });
  await db.sectionItem.deleteMany({ where: { sectionId: perfumeSec.id } });
  for (const [idx, ps] of D.landing.perfumeStrip.entries()) {
    const slug = extractSlugFromHref(ps.href, "");
    await db.sectionItem.create({
      data: {
        sectionId: perfumeSec.id,
        itemType: SectionItemType.PRODUCT,
        productId: maps.productsBySlug.get(slug) ?? null,
        titleOverride: ps.name,
        subtitleOverride: ps.meaning,
        hrefOverride: ps.href,
        imageOverrideUrl: ps.image,
        imageAlt: ps.name,
        sortOrder: idx,
        isActive: true,
      },
    });
  }

  // 8. craft
  await upsertSection(homePage.id, "craft", PageSectionType.CRAFT_PILLARS, 8, {
    eyebrow: "How we make it",
    title: "Only pure botanicals,",
    titleHighlight: "nothing synthetic",
    badgeNumber: "100%",
    badgeLabel: "Bambooless & charcoal-free",
    desktopImageUrl: "/assets/landing/sd-home-craft.png",
    desktopImageAlt: "Handcrafted incense and natural resins",
  });

  // 9. voices
  await upsertSection(homePage.id, "voices", PageSectionType.TESTIMONIALS, 9, {
    eyebrow: "In our buyers’ words",
    title: "Over 5 lakh homes across India",
    featuredQuote: D.landing.testimonials[0]?.quote ?? "",
    featuredQuoteAuthor: D.landing.testimonials[0]?.author ?? "",
    backgroundImageUrl: "/assets/landing/sd-home-mandir.png",
  });

  // 10. gifting
  const giftingSec = await upsertSection(homePage.id, "gifting", PageSectionType.GIFTING_SHOWCASE, 10, {
    eyebrow: "Festivals, housewarmings & weddings",
    title: "Blessings packaged",
    titleHighlight: "to gift",
    description: "Curated pooja hampers and combo sets ready to wrap.",
    desktopImageUrl: "/assets/landing/shri-ram-uphaar.jpg",
    desktopImageAlt: "Shri Ram Uphaar luxury pooja gift box",
    bulkCtaTitle: "Planning bulk or corporate gifting?",
    bulkCtaDescription: "Custom inserts & quantity pricing for 25+ boxes on WhatsApp.",
  });
  await db.actionButton.deleteMany({ where: { sectionId: giftingSec.id } });
  await db.actionButton.createMany({
    data: [
      {
        sectionId: giftingSec.id,
        label: "Shop Shri Ram Uphaar",
        href: "/products/shri-ram-uphaar-gift-box",
        variant: ButtonVariant.PRIMARY,
        actionType: ButtonActionType.NAVIGATE,
        targetProductId: maps.productsBySlug.get("shri-ram-uphaar-gift-box") ?? null,
        sortOrder: 0,
      },
      {
        sectionId: giftingSec.id,
        label: "Bulk gifting on WhatsApp",
        href: D.landing.bulkGiftingWhatsappUrl,
        variant: ButtonVariant.OUTLINE,
        actionType: ButtonActionType.WHATSAPP,
        openInNewTab: true,
        sortOrder: 1,
      },
    ],
  });
  await db.sectionItem.deleteMany({ where: { sectionId: giftingSec.id } });
  for (const [idx, g] of D.landing.giftListItems.entries()) {
    const slug = extractSlugFromHref(g.href, "");
    await db.sectionItem.create({
      data: {
        sectionId: giftingSec.id,
        itemType: SectionItemType.GIFT_ITEM,
        productId: maps.productsBySlug.get(slug) ?? null,
        titleOverride: g.title,
        subtitleOverride: g.subtitle,
        badgeOverride: g.price,
        hrefOverride: g.href,
        imageOverrideUrl: g.image,
        imageAlt: g.title,
        sortOrder: idx,
        isActive: true,
      },
    });
  }

  // Collections Directory Page Config (28 collections across 3 pages of 12/page)
  await db.pageConfig.upsert({
    where: { pageKey: "collections" },
    create: {
      pageKey: "collections",
      title: "Collections",
      seoTitle: "Collections – STC™",
      seoDescription: "Explore all STC collections — incense, havan cups, dhoop cones, attar sprays, perfumes & gift boxes.",
      heading: "Collections",
      subtitle: "Bambooless incense, dhoop, havan cups & fine fragrances",
      itemsPerPage: 12,
      isActive: true,
    },
    update: {
      seoTitle: "Collections – STC™",
      seoDescription: "Explore all STC collections — incense, havan cups, dhoop cones, attar sprays, perfumes & gift boxes.",
      itemsPerPage: 12,
      isActive: true,
    },
  });

  // Seed Gallery Photo Sections on Category Pages so REORDER_PHOTOS & SGC UGC Photos live in Postgres!
  async function seedCategoryGalleryPage(
    pageKey: string,
    heading: string,
    photos: Array<{ image: string; alt: string; author: string; quote: string }>,
  ) {
    const pg = await db.pageConfig.upsert({
      where: { pageKey },
      create: {
        pageKey,
        title: heading,
        seoTitle: heading,
        seoDescription: heading,
        isActive: true,
      },
      update: { isActive: true },
    });
    const sec = await db.pageSection.upsert({
      where: { pageId_sectionKey: { pageId: pg.id, sectionKey: "gallery" } },
      create: {
        pageId: pg.id,
        sectionKey: "gallery",
        sectionType: PageSectionType.CUSTOM,
        title: heading,
        sortOrder: 0,
        isActive: true,
      },
      update: { title: heading, isActive: true },
    });
    await db.sectionItem.deleteMany({ where: { sectionId: sec.id } });
    await db.sectionItem.createMany({
      data: photos.map((p, idx) => ({
        sectionId: sec.id,
        itemType: SectionItemType.FEATURED_HIGHLIGHT,
        titleOverride: p.author,
        descriptionOverride: p.quote,
        imageOverrideUrl: p.image,
        imageAlt: p.alt,
        sortOrder: idx,
        isActive: true,
      })),
    });
  }

  await seedCategoryGalleryPage(
    "incense-sticks",
    "Unfiltered moments from daily pooja rooms",
    D.incense.reorderPhotos.map((r) => ({
      image: r.image,
      alt: r.alt,
      author: r.author,
      quote: r.quote ?? "",
    })),
  );
  await seedCategoryGalleryPage(
    "organic-havan-cups",
    D.havan.gallery.heading,
    D.havan.gallery.items.map((r) => ({
      image: r.image,
      alt: r.alt,
      author: r.author,
      quote: r.quote,
    })),
  );
  await seedCategoryGalleryPage(
    "charcoal-free-dhoop-cones",
    D.dhoop.gallery.heading,
    D.dhoop.gallery.items.map((r) => ({
      image: r.image,
      alt: r.alt,
      author: r.author,
      quote: r.quote,
    })),
  );
  await seedCategoryGalleryPage(
    "attar-spray",
    D.attar.gallery.heading,
    D.attar.gallery.items.map((r) => ({
      image: r.image,
      alt: r.alt,
      author: r.author,
      quote: r.quote,
    })),
  );
  await seedCategoryGalleryPage(
    "combos",
    D.combos.gallery.heading,
    D.combos.gallery.items.map((r) => ({
      image: r.image,
      alt: r.alt,
      author: r.author,
      quote: r.quote,
    })),
  );

  // Cart Drawer Empty-State Copy (DB-managed so frontend holds zero hardcoded strings)
  const cartPage = await db.pageConfig.upsert({
    where: { pageKey: "cart" },
    create: {
      pageKey: "cart",
      title: "Your Bag",
      seoTitle: "Your Bag – STC™",
      seoDescription: "Your STC sacred essentials bag.",
      heading: "Your Bag",
      isActive: true,
    },
    update: {
      seoTitle: "Your Bag – STC™",
      seoDescription: "Your STC sacred essentials bag.",
      isActive: true,
    },
  });
  const cartEmptySec = await db.pageSection.upsert({
    where: { pageId_sectionKey: { pageId: cartPage.id, sectionKey: "cart_empty" } },
    create: {
      pageId: cartPage.id,
      sectionKey: "cart_empty",
      sectionType: PageSectionType.CART_EMPTY,
      title: "Your bag is empty.",
      subtitle: "Pick a sacred scent to begin your daily ritual.",
      sortOrder: 0,
      isActive: true,
    },
    update: {
      sectionType: PageSectionType.CART_EMPTY,
      title: "Your bag is empty.",
      subtitle: "Pick a sacred scent to begin your daily ritual.",
      isActive: true,
    },
  });
  await db.actionButton.deleteMany({ where: { sectionId: cartEmptySec.id } });
  await db.actionButton.create({
    data: {
      sectionId: cartEmptySec.id,
      label: "Shop Incense Sticks",
      href: "/collections/incense-sticks",
      variant: ButtonVariant.PRIMARY,
      actionType: ButtonActionType.NAVIGATE,
      sortOrder: 0,
    },
  });
}

async function seedOffersComplete(db: Database, maps: IdMaps) {
  // 1. Complete 999-combo-free-chandan-attar-spray (Any 3 packs for ₹1,099)
  const offer = await db.offer.upsert({
    where: { slug: "999-combo-free-chandan-attar-spray" },
    create: {
      slug: "999-combo-free-chandan-attar-spray",
      name: "Any 3 Incense Packs for ₹1,099",
      offerType: OfferType.BUILD_A_BOX,
      eyebrow: "Our house offer · 300 sticks + 3 gifts",
      tagText: "Most Popular Offer",
      headlineEmpty: "Pick 3 refill packs for ₹1,099",
      headlineInProgress: "Pick {remaining} more scent for your box",
      headlineComplete: "Your 3-pack box + free gifts are ready!",
      emblemTag: "You save ₹698",
      subtitle: "Each pack contains 100 bambooless sticks. Get Chandan Attar Spray + 2 holders free.",
      description: "Build your custom 3-pack incense box.",
      hangingTagTitle: "₹3.66 a stick",
      hangingTagSubtitle: "Lowest price per stick",
      desktopGiftHighlight: "Includes Free Chandan Attar Spray (₹499) + 2 stands",
      heroImageUrl: D.offer999.config.heroImage,
      heroImageAlt: D.offer999.config.heroImageAlt,
      backLinkLabel: "All incense sticks",
      backLinkHref: "/collections/incense-sticks",
      requiredSlots: D.offer999.config.requiredSlots,
      allowDuplicatePicks: true,
      offerPrice: D.offer999.config.price,
      compareAtPrice: D.offer999.config.compareAtPrice,
      prepaidPrice: 1099,
      unitPriceText: D.offer999.config.unitPriceText,
      unitSummaryText: "300 sticks",
      valueSummaryHeading: "What is inside this ₹1,099 box",
      valueSummaryFootnote: "Ships in 24h · Prepaid free delivery",
      ctaLabel: "Add 3-pack box to bag · ₹1,099",
      seoTitle: "Any 3 Refill Packs for ₹1,099 + Free Attar Spray – STC",
      seoDescription: "Pick any 3 bambooless 100-stick refill packs for ₹1,099 and get Chandan Attar Spray & 2 stands free.",
      isActive: true,
      sortOrder: 0,
    },
    update: {
      seoTitle: "Any 3 Refill Packs for ₹1,099 + Free Attar Spray – STC",
      offerPrice: D.offer999.config.price,
      compareAtPrice: D.offer999.config.compareAtPrice,
      heroImageUrl: D.offer999.config.heroImage,
      heroImageAlt: D.offer999.config.heroImageAlt,
      unitPriceText: D.offer999.config.unitPriceText,
      requiredSlots: D.offer999.config.requiredSlots,
      allowDuplicatePicks: true,
      isActive: true,
    },
  });

  await db.offerFreeGift.deleteMany({ where: { offerId: offer.id } });
  await db.offerFreeGift.createMany({
    data: [
      {
        offerId: offer.id,
        productId: maps.productsBySlug.get("chandan-attar-spray") ?? null,
        title: "Chandan Attar Spray (100 ml)",
        subtitle: "Worth ₹499 — free inside every box",
        badgeText: "FREE GIFT",
        quantity: 1,
        imageUrl: D.offer999.config.freeAttarImage,
        imageAlt: "Free Chandan Attar Spray 100 ml",
        sortOrder: 0,
      },
      {
        offerId: offer.id,
        title: "2 Ceramic/Teak Stands",
        subtitle: "Handmade holders for daily sticks",
        badgeText: "INCLUDED",
        quantity: 2,
        imageUrl: D.offer999.config.freeStandsImage,
        imageAlt: "2 Free Incense Stands",
        sortOrder: 1,
      },
    ],
  });

  await db.offerValueRow.deleteMany({ where: { offerId: offer.id } });
  await db.offerValueRow.createMany({
    data: D.offer999.valueBreakdown.map((vr, idx) => ({
      offerId: offer.id,
      label: vr.label,
      value: vr.value,
      isEmphasis: Boolean((vr as { emphasis?: boolean }).emphasis),
      sortOrder: idx,
    })),
  });

  await db.offerProduct.deleteMany({ where: { offerId: offer.id } });
  for (const [idx, item] of D.offer999.products.entries()) {
    const vSlug = extractSlugFromHref(item.href, "");
    const variant = await db.productVariant.findFirst({
      where: { slug: vSlug },
      select: { id: true, productId: true },
    });
    if (variant) {
      await db.offerProduct.upsert({
        where: { offerId_productId: { offerId: offer.id, productId: variant.productId } },
        create: {
          offerId: offer.id,
          productId: variant.productId,
          variantId: variant.id,
          badgeOverride: item.tag ?? null,
          sortOrder: idx,
        },
        update: {
          variantId: variant.id,
          badgeOverride: item.tag ?? null,
          sortOrder: idx,
        },
      });
    }
  }

  for (const [idx, groupSlug] of ["incense-filter", "incense-aroma", "incense-purpose", "incense-time"].entries()) {
    const groupId = maps.optionGroups.get(groupSlug);
    if (!groupId) continue;
    await db.offerOptionGroup.upsert({
      where: {
        offerId_optionGroupId_placement: {
          offerId: offer.id,
          optionGroupId: groupId,
          placement: idx === 0 ? OptionGroupPlacement.FILTER_BAR : OptionGroupPlacement.FINDER,
        },
      },
      create: {
        offerId: offer.id,
        optionGroupId: groupId,
        placement: idx === 0 ? OptionGroupPlacement.FILTER_BAR : OptionGroupPlacement.FINDER,
        includeAllOption: idx === 0,
        allOptionLabel: idx === 0 ? "All" : null,
        sortOrder: idx,
      },
      update: { sortOrder: idx },
    });
  }

  // 2. Perfume Offers for Body Perfume Page
  const trioOffer = await db.offer.upsert({
    where: { slug: "perfume-signature-trio" },
    create: {
      slug: "perfume-signature-trio",
      name: "The Trio · Any 3 Body Perfumes",
      offerType: OfferType.TIERED_BUNDLE,
      eyebrow: "Most popular · 3 × 30 ml",
      tagText: "Save ₹998",
      subtitle: "Pick any 3 alcohol-free perfumes + free Rudraksh bracelet.",
      requiredSlots: 3,
      allowDuplicatePicks: false,
      offerPrice: D.perfume.offer.trioPrice,
      compareAtPrice: D.perfume.offer.trioMrp,
      prepaidPrice: D.perfume.offer.trioPrice,
      unitPriceText: `₹${Math.round(D.perfume.offer.trioPrice / 3)} per bottle`,
      ctaLabel: "Build your Trio · ₹1,999",
      isActive: true,
      sortOrder: 1,
    },
    update: {
      offerPrice: D.perfume.offer.trioPrice,
      compareAtPrice: D.perfume.offer.trioMrp,
      isActive: true,
    },
  });

  await db.offerFreeGift.deleteMany({ where: { offerId: trioOffer.id } });
  await db.offerFreeGift.create({
    data: {
      offerId: trioOffer.id,
      title: "Blessed Rudraksh Bracelet",
      subtitle: "Complimentary on every Trio or 6-Bottle Collection",
      badgeText: "FREE GIFT",
      quantity: 1,
      imageUrl: "/assets/perfume/pv5-rudraksh.webp",
      imageAlt: "Complimentary Rudraksh Bracelet",
      sortOrder: 0,
    },
  });

  const collectionOffer = await db.offer.upsert({
    where: { slug: "perfume-complete-collection" },
    create: {
      slug: "perfume-complete-collection",
      name: "The Complete 6-Perfume Collection",
      offerType: OfferType.FIXED_COMBO,
      eyebrow: "All 6 personas · 6 × 30 ml",
      tagText: "Save ₹1,995",
      subtitle: "All six fragrances + complimentary Rudraksh bracelet.",
      requiredSlots: 6,
      allowDuplicatePicks: false,
      offerPrice: D.perfume.offer.sixPrice,
      compareAtPrice: D.perfume.offer.sixMrp,
      prepaidPrice: D.perfume.offer.sixPrice,
      unitPriceText: `₹${Math.round(D.perfume.offer.sixPrice / 6)} per bottle`,
      ctaLabel: "Get all 6 · ₹3,999",
      isActive: true,
      sortOrder: 2,
    },
    update: {
      offerPrice: D.perfume.offer.sixPrice,
      compareAtPrice: D.perfume.offer.sixMrp,
      isActive: true,
    },
  });

  await db.offerFreeGift.deleteMany({ where: { offerId: collectionOffer.id } });
  await db.offerFreeGift.create({
    data: {
      offerId: collectionOffer.id,
      title: "Blessed Rudraksh Bracelet",
      subtitle: "Complimentary with your Collection of 6",
      badgeText: "FREE GIFT",
      quantity: 1,
      imageUrl: "/assets/perfume/pv5-rudraksh.webp",
      imageAlt: "Complimentary Rudraksh Bracelet",
      sortOrder: 0,
    },
  });

  return offer;
}

async function seedNavigationAndFooters(db: Database, maps: IdMaps) {
  async function resolveLinkEntities(href: string) {
    const clean = href.split("?")[0]?.split("#")[0] ?? "";
    if (clean.startsWith("/products/")) {
      const slug = extractSlugFromHref(clean, "");
      const prod = await db.product.findFirst({
        where: { OR: [{ slug }, { variants: { some: { slug } } }] },
        select: { id: true },
      });
      return { productId: prod?.id ?? null, categoryId: null, collectionId: null };
    }
    if (clean.startsWith("/collections/")) {
      const slug = extractSlugFromHref(clean, "");
      return {
        productId: null,
        categoryId: maps.categories.get(slug) ?? null,
        collectionId: maps.collections.get(slug) ?? null,
      };
    }
    return { productId: null, categoryId: null, collectionId: null };
  }

  // 1. Header Mega Menus
  const headerKeys = ["incense", "havan", "dhoop", "attar", "perfume", "gifts", "offers"] as const;
  for (const [idx, navItem] of D.nav.desktopLinks.entries()) {
    const key = headerKeys[idx] ?? slugify(navItem.label);
    const panel = (D.nav.megaMenuPanels as Record<string, unknown>)[key] as
      | {
          key: string;
          eyebrow: string;
          bigLinks: Array<{ label: string; href: string }>;
          allLink: { label: string; href: string };
          columns: Array<{ heading?: string; links: Array<{ label: string; href: string }> }>;
          featured: Array<{
            title: string;
            tag?: string;
            meta: string;
            price: string;
            href: string;
            image: string;
            aspectRatio?: string;
          }>;
        }
      | undefined;

    const group = await db.navMenuGroup.upsert({
      where: { location_key: { location: NavLocation.HEADER, key } },
      create: {
        location: NavLocation.HEADER,
        key,
        label: navItem.label,
        href: navItem.href,
        eyebrow: panel?.eyebrow ?? null,
        allLinkLabel: panel?.allLink.label ?? null,
        allLinkHref: panel?.allLink.href ?? null,
        sortOrder: idx,
        isActive: true,
      },
      update: {
        label: navItem.label,
        href: navItem.href,
        eyebrow: panel?.eyebrow ?? null,
        allLinkLabel: panel?.allLink.label ?? null,
        allLinkHref: panel?.allLink.href ?? null,
        sortOrder: idx,
        isActive: true,
      },
    });

    await db.navLinkColumn.deleteMany({ where: { menuGroupId: group.id } });
    await db.navFeaturedProduct.deleteMany({ where: { menuGroupId: group.id } });

    if (panel) {
      if (panel.bigLinks.length > 0) {
        const bigCol = await db.navLinkColumn.create({
          data: { menuGroupId: group.id, kind: NavColumnKind.BIG_LINK, sortOrder: 0 },
        });
        for (const [lIdx, lnk] of panel.bigLinks.entries()) {
          const refs = await resolveLinkEntities(lnk.href);
          await db.navLinkItem.create({
            data: {
              columnId: bigCol.id,
              label: lnk.label,
              href: lnk.href,
              ...refs,
              sortOrder: lIdx,
              isActive: true,
            },
          });
        }
      }

      for (const [cIdx, col] of panel.columns.entries()) {
        const createdCol = await db.navLinkColumn.create({
          data: {
            menuGroupId: group.id,
            kind: NavColumnKind.LINK_COLUMN,
            heading: col.heading ?? null,
            sortOrder: 1 + cIdx,
          },
        });
        for (const [lIdx, lnk] of col.links.entries()) {
          const refs = await resolveLinkEntities(lnk.href);
          await db.navLinkItem.create({
            data: {
              columnId: createdCol.id,
              label: lnk.label,
              href: lnk.href,
              ...refs,
              sortOrder: lIdx,
              isActive: true,
            },
          });
        }
      }

      for (const [fIdx, fp] of panel.featured.entries()) {
        const slug = extractSlugFromHref(fp.href, "");
        const matchedVar = await db.productVariant.findFirst({
          where: { slug },
          select: { id: true, productId: true },
        });
        const matchedProd = matchedVar
          ? { id: matchedVar.productId }
          : await db.product.findFirst({
              where: { slug },
              select: { id: true },
            });
        const productId = matchedProd?.id ?? maps.productsBySlug.get("chandan-incense");
        if (!productId) continue;

        await db.navFeaturedProduct.create({
          data: {
            menuGroupId: group.id,
            productId,
            variantId: matchedVar?.id ?? null,
            surface: "mega-menu",
            customTitle: fp.title,
            customTag: fp.tag ?? null,
            customMeta: fp.meta,
            customPriceLabel: fp.price,
            customImageUrl: fp.image,
            aspectRatio: fp.aspectRatio ?? "1/1",
            sortOrder: fIdx,
          },
        });
      }
    }
  }

  // 2. Mobile Drawer Navigation
  const mobKeys = ["incense", "havan", "dhoop", "spray", "perfume", "gifts"] as const;
  for (const [idx, tile] of D.nav.mobileCategoryTiles.entries()) {
    const key = mobKeys[idx] ?? slugify(tile.title);
    const sub = (D.nav.mobileSubmenus as Record<string, unknown>)[key] as
      | {
          key: string;
          title: string;
          hindi: string;
          seeAllLabel: string;
          seeAllHref: string;
          highlights: string[];
          nudge?: { title: string; subtitle: string; href: string; image: string };
          products: Array<{
            tag?: string;
            title: string;
            rating?: string;
            reviews?: string;
            price: string;
            href: string;
            image: string;
          }>;
        }
      | undefined;

    const group = await db.navMenuGroup.upsert({
      where: { location_key: { location: NavLocation.MOBILE_DRAWER, key } },
      create: {
        location: NavLocation.MOBILE_DRAWER,
        key,
        label: tile.title,
        hindiLabel: sub?.hindi ?? tile.hindi,
        href: sub?.seeAllHref ?? `/collections/${key}`,
        allLinkLabel: sub?.seeAllLabel ?? null,
        allLinkHref: sub?.seeAllHref ?? `/collections/${key}`,
        priceHint: tile.priceHint,
        imageUrl: tile.image,
        lqipGradient: tile.lqipGradient,
        highlights: sub?.highlights ?? [],
        nudgeTitle: sub?.nudge?.title ?? null,
        nudgeSubtitle: sub?.nudge?.subtitle ?? null,
        nudgeHref: sub?.nudge?.href ?? null,
        nudgeImageUrl: sub?.nudge?.image ?? null,
        sortOrder: idx,
        isActive: true,
      },
      update: {
        label: tile.title,
        hindiLabel: sub?.hindi ?? tile.hindi,
        href: sub?.seeAllHref ?? `/collections/${key}`,
        allLinkLabel: sub?.seeAllLabel ?? null,
        allLinkHref: sub?.seeAllHref ?? `/collections/${key}`,
        priceHint: tile.priceHint,
        imageUrl: tile.image,
        lqipGradient: tile.lqipGradient,
        highlights: sub?.highlights ?? [],
        nudgeTitle: sub?.nudge?.title ?? null,
        nudgeSubtitle: sub?.nudge?.subtitle ?? null,
        nudgeHref: sub?.nudge?.href ?? null,
        nudgeImageUrl: sub?.nudge?.image ?? null,
        sortOrder: idx,
        isActive: true,
      },
    });

    await db.navLinkColumn.deleteMany({ where: { menuGroupId: group.id } });
    await db.navFeaturedProduct.deleteMany({ where: { menuGroupId: group.id } });

    if (idx === 0) {
      const scentCol = await db.navLinkColumn.create({
        data: { menuGroupId: group.id, kind: NavColumnKind.MOBILE_SCENT_STRIP, heading: "Shop by scent", sortOrder: 0 },
      });
      for (const [sIdx, s] of D.nav.mobileScentStrip.entries()) {
        const refs = await resolveLinkEntities(s.href);
        await db.navLinkItem.create({
          data: {
            columnId: scentCol.id,
            label: s.name,
            href: s.href,
            imageUrl: s.image,
            ...refs,
            sortOrder: sIdx,
            isActive: true,
          },
        });
      }

      const chipCol = await db.navLinkColumn.create({
        data: { menuGroupId: group.id, kind: NavColumnKind.MOBILE_POOJA_CHIPS, heading: "By occasion", sortOrder: 1 },
      });
      for (const [cIdx, ch] of D.nav.mobilePoojaChips.entries()) {
        const refs = await resolveLinkEntities(ch.href);
        await db.navLinkItem.create({
          data: {
            columnId: chipCol.id,
            label: ch.label,
            href: ch.href,
            ...refs,
            sortOrder: cIdx,
            isActive: true,
          },
        });
      }
    }

    if (sub) {
      for (const [pIdx, fp] of sub.products.entries()) {
        const slug = extractSlugFromHref(fp.href, "");
        const matchedVar = await db.productVariant.findFirst({ where: { slug }, select: { id: true, productId: true } });
        const matchedProd = matchedVar
          ? { id: matchedVar.productId }
          : await db.product.findFirst({ where: { slug }, select: { id: true } });
        const productId = matchedProd?.id ?? maps.productsBySlug.get("chandan-incense");
        if (!productId) continue;
        await db.navFeaturedProduct.create({
          data: {
            menuGroupId: group.id,
            productId,
            variantId: matchedVar?.id ?? null,
            surface: "mobile-submenu",
            customTitle: fp.title,
            customTag: fp.tag ?? null,
            customMeta: [fp.rating, fp.reviews].filter(Boolean).join(" · ") || null,
            customPriceLabel: fp.price,
            customImageUrl: fp.image,
            sortOrder: pIdx,
          },
        });
      }
    }
  }

  // Mobile most reviewed rail under mobile menu group "most-reviewed"
  const mostRevGroup = await db.navMenuGroup.upsert({
    where: { location_key: { location: NavLocation.MOBILE_DRAWER, key: "most-reviewed" } },
    create: {
      location: NavLocation.MOBILE_DRAWER,
      key: "most-reviewed",
      label: "Most reviewed",
      sortOrder: 99,
      isActive: true,
    },
    update: { sortOrder: 99, isActive: true },
  });
  await db.navFeaturedProduct.deleteMany({ where: { menuGroupId: mostRevGroup.id } });
  for (const [idx, mr] of D.nav.mobileMostReviewed.entries()) {
    const slug = extractSlugFromHref(mr.href, "");
    const matchedVar = await db.productVariant.findFirst({ where: { slug }, select: { id: true, productId: true } });
    const matchedProd = matchedVar
      ? { id: matchedVar.productId }
      : await db.product.findFirst({ where: { slug }, select: { id: true } });
    const productId = matchedProd?.id;
    if (!productId) continue;
    await db.navFeaturedProduct.create({
      data: {
        menuGroupId: mostRevGroup.id,
        productId,
        variantId: matchedVar?.id ?? null,
        surface: "mobile-most-reviewed",
        customTitle: mr.title,
        customMeta: [mr.rating, mr.reviews].filter(Boolean).join(" · "),
        customPriceLabel: mr.price,
        customImageUrl: mr.image,
        sortOrder: idx,
      },
    });
  }

  // 3. Storefront Footer & Collections Footer Columns
  for (const [idx, fg] of D.nav.footerLinkGroups.entries()) {
    const group = await db.navMenuGroup.upsert({
      where: { location_key: { location: NavLocation.FOOTER_STOREFRONT, key: fg.id } },
      create: {
        location: NavLocation.FOOTER_STOREFRONT,
        key: fg.id,
        label: fg.title,
        sortOrder: idx,
        isActive: true,
      },
      update: { label: fg.title, sortOrder: idx, isActive: true },
    });
    await db.navLinkColumn.deleteMany({ where: { menuGroupId: group.id } });
    const col = await db.navLinkColumn.create({
      data: { menuGroupId: group.id, kind: NavColumnKind.LINK_COLUMN, heading: fg.title, sortOrder: 0 },
    });
    for (const [lIdx, lnk] of fg.links.entries()) {
      const refs = await resolveLinkEntities(lnk.href);
      await db.navLinkItem.create({
        data: {
          columnId: col.id,
          label: lnk.label,
          href: lnk.href,
          external: Boolean((lnk as { external?: boolean }).external),
          desktopHidden: Boolean((lnk as { desktopHidden?: boolean }).desktopHidden),
          ...refs,
          sortOrder: lIdx,
          isActive: true,
        },
      });
    }
  }

  for (const [idx, fg] of D.collections.footerColumns.entries()) {
    const group = await db.navMenuGroup.upsert({
      where: { location_key: { location: NavLocation.FOOTER_COLLECTIONS, key: fg.id } },
      create: {
        location: NavLocation.FOOTER_COLLECTIONS,
        key: fg.id,
        label: fg.title,
        sortOrder: idx,
        isActive: true,
      },
      update: { label: fg.title, sortOrder: idx, isActive: true },
    });
    await db.navLinkColumn.deleteMany({ where: { menuGroupId: group.id } });
    const col = await db.navLinkColumn.create({
      data: { menuGroupId: group.id, kind: NavColumnKind.LINK_COLUMN, heading: fg.title, sortOrder: 0 },
    });
    for (const [lIdx, lnk] of fg.links.entries()) {
      const refs = await resolveLinkEntities(lnk.href);
      await db.navLinkItem.create({
        data: {
          columnId: col.id,
          label: lnk.label,
          href: lnk.href,
          external: lnk.href.startsWith("http"),
          ...refs,
          sortOrder: lIdx,
          isActive: true,
        },
      });
    }
  }

  // Update SiteSettings search terms from catalogExtras
  await db.siteSettings.updateMany({
    data: {
      popularSearchTerms: [...D.catalogExtras.popularSearchTerms],
      primaryOfferUrl: "/pages/999-combo-free-chandan-attar-spray",
      megaMenuOfferHref: "/pages/999-combo-free-chandan-attar-spray",
    },
  });
}

async function seedAllReviewsAndFaqs(
  db: Database,
  maps: IdMaps,
  offerId: string,
) {
  await db.review.deleteMany({});
  await db.faq.deleteMany({});

  const reviewRows: Array<{
    productId?: string | null;
    categoryId?: string | null;
    offerId?: string | null;
    authorName: string;
    authorInitial?: string | null;
    authorRole: string;
    rating: number;
    quote: string;
    photoUrl?: string | null;
    photoAlt?: string | null;
    productLabel?: string | null;
    reviewDateLabel?: string | null;
    placements: ReviewPlacement[];
    isVerified: boolean;
    isFeatured: boolean;
    isApproved: boolean;
    sortOrder: number;
  }> = [];

  // 1. Landing Testimonials
  for (const [idx, t] of D.landing.testimonials.entries()) {
    reviewRows.push({
      authorName: t.author,
      authorInitial: t.initial,
      authorRole: t.role,
      rating: 5,
      quote: t.quote,
      placements: [ReviewPlacement.LANDING_VOICES],
      isVerified: true,
      isFeatured: true,
      isApproved: true,
      sortOrder: idx,
    });
  }

  // 2. Incense 229 Buyer Reviews by Scent
  const incenseCatId = maps.categories.get("incense-sticks") ?? null;
  let incRevOrder = 100;
  for (const [scentName, items] of Object.entries(D.incense.buyerReviewsByScent)) {
    const productId = maps.productsByName.get(`incense-sticks:${scentName}`) ?? null;
    for (const r of items) {
      reviewRows.push({
        productId,
        categoryId: incenseCatId,
        authorName: r.author,
        authorInitial: r.author.slice(0, 1).toUpperCase(),
        authorRole: "Verified buyer",
        rating: 5,
        quote: r.quote,
        photoUrl: (r as { photoImage?: string }).photoImage ?? null,
        photoAlt: (r as { photoImage?: string }).photoImage ? `${r.author} review photo` : null,
        productLabel: r.scent,
        placements: productId
          ? [ReviewPlacement.PRODUCT_REVIEWS, ReviewPlacement.CATEGORY_REVIEWS]
          : [ReviewPlacement.CATEGORY_REVIEWS],
        isVerified: true,
        isFeatured: Boolean((r as { photoImage?: string }).photoImage),
        isApproved: true,
        sortOrder: incRevOrder++,
      });
    }
  }

  // 3. Incense WHY_PRICE and WHY_FAMILY quotes
  for (const [idx, q] of D.incense.whyPriceQuotes.entries()) {
    reviewRows.push({
      categoryId: incenseCatId,
      authorName: q.author,
      authorInitial: q.author.slice(0, 1).toUpperCase(),
      authorRole: "Verified buyer",
      rating: 5,
      quote: q.quote,
      photoUrl: q.image,
      photoAlt: q.alt,
      productLabel: "Why Price",
      placements: [ReviewPlacement.WHY_PRICE],
      isVerified: true,
      isFeatured: false,
      isApproved: true,
      sortOrder: 500 + idx,
    });
  }
  for (const [idx, q] of D.incense.whyFamilyQuotes.entries()) {
    reviewRows.push({
      categoryId: incenseCatId,
      authorName: q.author,
      authorInitial: q.author.slice(0, 1).toUpperCase(),
      authorRole: "Verified buyer",
      rating: 5,
      quote: q.quote,
      photoUrl: q.image,
      photoAlt: q.alt,
      productLabel: "Family",
      placements: [ReviewPlacement.WHY_FAMILY],
      isVerified: true,
      isFeatured: false,
      isApproved: true,
      sortOrder: 600 + idx,
    });
  }

  // 4. SGC Category Reviews (Havan, Dhoop, Attar, Combos)
  function addCategoryReviews(
    catSlug: string,
    items: ReadonlyArray<{ author: string; quote: string; photo?: string; productName: string }>,
    baseSort: number,
  ) {
    const categoryId = maps.categories.get(catSlug) ?? null;
    for (const [idx, r] of items.entries()) {
      const productId = maps.productsByName.get(`${catSlug}:${r.productName}`) ?? null;
      reviewRows.push({
        productId,
        categoryId,
        authorName: r.author,
        authorInitial: r.author.slice(0, 1).toUpperCase(),
        authorRole: "Verified buyer",
        rating: 5,
        quote: r.quote,
        photoUrl: r.photo ?? null,
        photoAlt: r.photo ? `${r.author} with ${r.productName}` : null,
        productLabel: r.productName,
        placements: [ReviewPlacement.CATEGORY_REVIEWS, ReviewPlacement.PRODUCT_REVIEWS],
        isVerified: true,
        isFeatured: Boolean(r.photo),
        isApproved: true,
        sortOrder: baseSort + idx,
      });
    }
  }

  addCategoryReviews("organic-havan-cups", D.havan.reviews.items, 700);
  addCategoryReviews("charcoal-free-dhoop-cones", D.dhoop.reviews.items, 800);
  addCategoryReviews("attar-spray", D.attar.reviews.items, 900);
  addCategoryReviews("combos", D.combos.reviews.items, 1000);

  // 5. Guggal Havan Cup PDP Highlights, UGC & Schema Reviews
  const guggalId = maps.productsBySlug.get("guggal-havan-cup") ?? null;
  if (guggalId) {
    for (const [idx, highlight] of D.guggalPdp.buyerHighlights.entries()) {
      reviewRows.push({
        productId: guggalId,
        authorName: highlight.author,
        authorInitial: highlight.author.slice(0, 1).toUpperCase(),
        authorRole: "Verified buyer",
        rating: highlight.rating,
        quote: highlight.quote,
        photoUrl: null,
        photoAlt: null,
        reviewDateLabel: highlight.date,
        placements: [ReviewPlacement.BUYER_HIGHLIGHT],
        isVerified: true,
        isFeatured: true,
        isApproved: true,
        sortOrder: 1100 + idx,
      });
    }
    for (const [idx, ugc] of D.guggalPdp.ugcItems.entries()) {
      reviewRows.push({
        productId: guggalId,
        authorName: ugc.author,
        authorRole: "Verified buyer",
        rating: 5,
        quote: ugc.quote,
        photoUrl: ugc.image,
        photoAlt: `${ugc.author} reviewing ${ugc.productName}`,
        productLabel: ugc.productName,
        placements: [ReviewPlacement.UGC_GALLERY],
        isVerified: true,
        isFeatured: true,
        isApproved: true,
        sortOrder: 1200 + idx,
      });
    }
    for (const [idx, sr] of D.guggalPdp.schemaReviews.entries()) {
      reviewRows.push({
        productId: guggalId,
        authorName: sr.author,
        authorRole: "Verified buyer",
        rating: 5,
        quote: sr.body,
        reviewDateLabel: sr.date,
        placements: [ReviewPlacement.PRODUCT_REVIEWS],
        isVerified: true,
        isFeatured: false,
        isApproved: true,
        sortOrder: 1300 + idx,
      });
    }
  }

  for (let i = 0; i < reviewRows.length; i += 60) {
    await db.review.createMany({ data: reviewRows.slice(i, i + 60) });
  }

  // FAQs across Incense, Havan, Dhoop, Attar, Combos, Perfume, Offer, Guggal PDP
  const faqRows: Array<{
    scope: FaqScope;
    productId?: string | null;
    categoryId?: string | null;
    offerId?: string | null;
    question: string;
    hindiQuestion?: string | null;
    answer: string;
    defaultOpen: boolean;
    sortOrder: number;
    isActive: boolean;
  }> = [
    ...D.incense.faqs.map((f, idx) => ({
      scope: FaqScope.CATEGORY,
      categoryId: maps.categories.get("incense-sticks") ?? null,
      question: f.question,
      hindiQuestion: (f as { hindi?: string }).hindi ?? null,
      answer: f.answer,
      defaultOpen: Boolean((f as { defaultOpen?: boolean }).defaultOpen) || idx === 0,
      sortOrder: idx,
      isActive: true,
    })),
    ...D.havan.faqs.items.map((f, idx) => ({
      scope: FaqScope.CATEGORY,
      categoryId: maps.categories.get("organic-havan-cups") ?? null,
      question: f.question,
      answer: f.answer,
      defaultOpen: Boolean((f as { defaultOpen?: boolean }).defaultOpen),
      sortOrder: idx,
      isActive: true,
    })),
    ...D.dhoop.faqs.items.map((f, idx) => ({
      scope: FaqScope.CATEGORY,
      categoryId: maps.categories.get("charcoal-free-dhoop-cones") ?? null,
      question: f.question,
      answer: f.answer,
      defaultOpen: Boolean((f as { defaultOpen?: boolean }).defaultOpen),
      sortOrder: idx,
      isActive: true,
    })),
    ...D.attar.faqs.items.map((f, idx) => ({
      scope: FaqScope.CATEGORY,
      categoryId: maps.categories.get("attar-spray") ?? null,
      question: f.question,
      answer: f.answer,
      defaultOpen: Boolean((f as { defaultOpen?: boolean }).defaultOpen),
      sortOrder: idx,
      isActive: true,
    })),
    ...D.combos.faqs.items.map((f, idx) => ({
      scope: FaqScope.CATEGORY,
      categoryId: maps.categories.get("combos") ?? null,
      question: f.question,
      answer: f.answer,
      defaultOpen: Boolean((f as { defaultOpen?: boolean }).defaultOpen),
      sortOrder: idx,
      isActive: true,
    })),
    ...D.perfume.faqs.map((f, idx) => ({
      scope: FaqScope.CATEGORY,
      categoryId: maps.categories.get("body-perfume") ?? null,
      question: f.question,
      answer: f.answer,
      defaultOpen: idx === 0,
      sortOrder: idx,
      isActive: true,
    })),
    ...D.offer999.faqs.map((f, idx) => ({
      scope: FaqScope.OFFER,
      offerId,
      question: f.question,
      answer: f.answer,
      defaultOpen: idx === 0,
      sortOrder: idx,
      isActive: true,
    })),
    ...(guggalId
      ? D.guggalPdp.faqs.map((f, idx) => ({
          scope: FaqScope.PRODUCT,
          productId: guggalId,
          question: f.question,
          answer: f.answer,
          defaultOpen: idx === 0,
          sortOrder: idx,
          isActive: true,
        }))
      : []),
    {
      scope: FaqScope.GLOBAL,
      question: "Do orders come with free delivery?",
      answer: "Yes — online prepaid orders ship free across India in 3–4 business days. Cash on delivery is available for ₹50 extra.",
      defaultOpen: false,
      sortOrder: 0,
      isActive: true,
    },
    {
      scope: FaqScope.GLOBAL,
      question: "What if something arrives damaged or missing?",
      answer: "Send us a photo or short unboxing video on WhatsApp (+91 92058 09634) within 48 hours and we will replace it immediately.",
      defaultOpen: false,
      sortOrder: 1,
      isActive: true,
    },
  ];

  await db.faq.createMany({ data: faqRows });
}

export async function seedStorefrontComplete(db: Database): Promise<void> {
  const maps: IdMaps = {
    collections: new Map(),
    categories: new Map(),
    optionGroups: new Map(),
    optionValues: new Map(),
    productsBySlug: new Map(),
    productsByName: new Map(),
    variantsBySlug: new Map(),
  };

  console.log("[seed-storefront] 1/7 directory collections...");
  await seedDirectoryCollections(db, maps);
  console.log("[seed-storefront] 2/7 categories & option groups...");
  await seedCategoriesAndOptionGroups(db, maps);
  console.log("[seed-storefront] 3/7 catalog products (51 products + relations)...");
  await seedAllCatalogProducts(db, maps);
  console.log("[seed-storefront] 4/7 home page & category galleries...");
  await seedHomeAndExtraPages(db, maps);
  console.log("[seed-storefront] 5/7 offers...");
  const offer = await seedOffersComplete(db, maps);
  console.log("[seed-storefront] 6/7 nav menus & footers...");
  await seedNavigationAndFooters(db, maps);
  console.log("[seed-storefront] 7/7 reviews & FAQs...");
  await seedAllReviewsAndFaqs(db, maps, offer.id);
  console.log("[seed-storefront] Complete!");
}

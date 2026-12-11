import type {
  StorefrontCategoryCatalog,
  StorefrontOfferDetail,
  StorefrontOfferSummary,
  StorefrontOptionGroup,
  StorefrontProductSummary,
  StorefrontReview,
  StorefrontSeeWhyConfig,
  StorefrontTrustFact,
} from "@repo/shared";
import type {
  CatalogComparisonConfig,
  CatalogFinderGroup,
  CatalogFinderProductItem,
  CatalogReviewEntry,
} from "@/features/catalog";
import { resolveDisplayMediaUrl } from "@/lib/media";
import type {
  BuyerReviewEntry,
  IncenseBoxDialogConfig,
  IncenseComparisonConfig,
  IncenseFaqItem,
  IncenseFilterOption,
  IncenseFinderConfig,
  IncenseMappedCatalog,
  IncenseNoteLayer,
  IncensePackVariant,
  IncenseProduct,
  IncenseSeeWhyData,
  ReorderPhotoItem,
  ScentTraitMetric,
  WhyModalQuoteCard,
} from "./types";

const DEFAULT_NOTE_TOPS = ["22%", "52%", "80%"];

function resolveOptionCodes(
  product: StorefrontProductSummary,
  groupSlug: string,
): string[] {
  return product.options
    .filter((o) => o.optionGroupSlug === groupSlug)
    .map((o) => o.optionValueCode ?? o.optionValueSlug)
    .filter(Boolean);
}

/** Converts a DB product summary into the Incense UI card/dialog view model. */
export function mapStorefrontProductToIncense(
  product: StorefrontProductSummary,
): IncenseProduct {
  const sortedVariants = [...product.variants].sort(
    (a, b) => a.quantity - b.quantity || a.sortOrder - b.sortOrder,
  );

  const packs: IncensePackVariant[] = sortedVariants.map((v) => {
    const qty = Math.max(1, v.quantity);
    const compare = v.compareAtPrice ?? v.price;
    return {
      id: v.id,
      slug: v.slug,
      quantity: qty,
      price: v.price,
      compareAtPrice: compare,
      href: v.href || `/products/${product.slug}`,
      handle: v.slug,
      label: v.label || `${qty} sticks`,
      ariaLabel: `${qty} sticks of ${product.name}, ₹${v.price}`,
    };
  });

  if (packs.length === 0) {
    packs.push({
      quantity: 100,
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? product.price,
      href: product.href || `/products/${product.slug}`,
      handle: product.slug,
      label: "100 sticks",
      ariaLabel: `100 sticks of ${product.name}, ₹${product.price}`,
    });
  }

  const refillVariant =
    sortedVariants.find((v) => v.isRefillPack || v.quantity === 100) ??
    sortedVariants[sortedVariants.length - 1] ??
    sortedVariants[0];
  const trialVariant =
    sortedVariants.find((v) => !v.isRefillPack && v.quantity === 40) ??
    sortedVariants[0];

  const notesLayers: IncenseNoteLayer[] = product.notes.map((note, idx) => ({
    label: note.label,
    value: note.value,
    topPercent: note.topPercent ?? DEFAULT_NOTE_TOPS[idx] ?? "50%",
  }));

  const image = resolveDisplayMediaUrl(product.primaryImageUrl, "products", product.id);
  const notesImage = resolveDisplayMediaUrl(
    product.notesImageUrl ?? product.primaryImageUrl,
    "products",
    product.id,
  );

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    href: refillVariant?.href || product.href || `/products/${product.slug}`,
    variantId100: refillVariant?.id ?? product.id,
    variantId40: trialVariant?.id ?? product.id,
    image,
    imageAlt: product.primaryImageAlt ?? product.fullName,
    notesImage,
    tag: product.badgeTag ?? "",
    isDesktopHiddenTag: product.badgeDesktopHidden,
    description: product.shortDescription,
    rating: product.rating,
    reviewsLabel:
      product.reviewsLabel ??
      `${product.reviewCount.toLocaleString("en-IN")} reviews`,
    filterFlags: resolveOptionCodes(product, "incense-filter"),
    purposeFacets: resolveOptionCodes(product, "incense-purpose"),
    timeFacets: resolveOptionCodes(product, "incense-time"),
    aromaFacets: resolveOptionCodes(product, "incense-aroma"),
    notesTagline: product.notesTagline ?? product.smellNoteTitle ?? "",
    notesLayers,
    packs,
  };
}

/** Extracts top filter pill options from DB OptionGroups. */
export function mapOptionGroupsToIncenseFilters(
  groups: readonly StorefrontOptionGroup[],
): IncenseFilterOption[] {
  const filterGroup =
    groups.find(
      (g) => g.slug === "incense-filter" || g.placement === "FILTER_BAR",
    ) ?? null;
  if (!filterGroup) return [];

  const result: IncenseFilterOption[] = [];
  if (filterGroup.includeAllOption) {
    result.push({
      key: "",
      label: filterGroup.allOptionLabel || "All",
    });
  }
  for (const val of filterGroup.values) {
    result.push({
      key: val.code ?? val.slug,
      label: val.label,
    });
  }
  return result;
}

/** Builds Scent Finder groups dynamically from DB OptionGroups. */
export function mapOptionGroupsToFinder(
  groups: readonly StorefrontOptionGroup[],
  heading?: string | null,
): IncenseFinderConfig {
  const aromaGroup = groups.find((g) => g.slug === "incense-aroma");
  const purposeGroup = groups.find((g) => g.slug === "incense-purpose");
  const timeGroup = groups.find((g) => g.slug === "incense-time");

  return {
    heading: heading || "Need help choosing?",
    aromaHeading: aromaGroup?.headingOverride || aromaGroup?.name || "Which smell do you love?",
    aromaOptions: (aromaGroup?.values ?? []).map((v) => ({
      value: v.code ?? v.slug,
      label: v.label,
      image: resolveDisplayMediaUrl(v.imageUrl ?? "", "options", v.id),
    })),
    purposeHeading:
      purposeGroup?.headingOverride || purposeGroup?.name || "What is it for?",
    purposeOptions: (purposeGroup?.values ?? []).map((v) => ({
      value: v.code ?? v.slug,
      label: v.label,
    })),
    timeHeading: timeGroup?.headingOverride || timeGroup?.name || "When?",
    timeOptions: (timeGroup?.values ?? []).map((v) => ({
      value: v.code ?? v.slug,
      label: v.label,
    })),
  };
}

/** Converts product TRAIT_METER specs into dotted trait bars for SeeWhyDialog. */
export function buildProductTraitMetrics(
  product: StorefrontProductSummary | undefined,
): ScentTraitMetric[] {
  if (!product) return [];
  return product.specs
    .filter((s) => s.kind === "TRAIT_METER")
    .map((s) => {
      const score = s.scoreOutOfFive ?? 4;
      const dots: Array<"full" | "half" | "empty"> = [];
      for (let i = 1; i <= 5; i += 1) {
        if (score >= i) dots.push("full");
        else if (score >= i - 0.5) dots.push("half");
        else dots.push("empty");
      }
      return {
        label: s.label,
        valueText: s.value,
        ariaLabel: s.ariaLabel ?? `${s.label}: ${s.value}`,
        dots,
      };
    });
}

function toQuoteCard(r: StorefrontReview): WhyModalQuoteCard {
  return {
    image: resolveDisplayMediaUrl(r.photoUrl ?? "", "reviews", r.id),
    alt: r.photoAlt ?? `${r.authorName} review`,
    quote: r.quote,
    author: r.authorName,
  };
}

/** Groups category & offer buyer reviews by product scent name. */
export function buildReviewsState(
  reviews: readonly StorefrontReview[],
  productNames: readonly string[],
): {
  reviewsByScent: Record<string, BuyerReviewEntry[]>;
  reviewTabs: string[];
  priceQuotes: WhyModalQuoteCard[];
  familyQuotes: WhyModalQuoteCard[];
} {
  const byScent: Record<string, BuyerReviewEntry[]> = {};
  for (const name of productNames) {
    byScent[name] = [];
  }

  const priceQuotes: WhyModalQuoteCard[] = [];
  const familyQuotes: WhyModalQuoteCard[] = [];

  for (const r of reviews) {
    if (r.placements.includes("WHY_PRICE") && r.photoUrl) {
      priceQuotes.push(toQuoteCard(r));
    }
    if (r.placements.includes("WHY_FAMILY") && r.photoUrl) {
      familyQuotes.push(toQuoteCard(r));
    }

    const isBuyerQuote =
      r.placements.length === 0 ||
      r.placements.includes("CATEGORY_REVIEWS") ||
      r.placements.includes("PRODUCT_REVIEWS") ||
      r.placements.includes("BUYER_HIGHLIGHT");

    if (!isBuyerQuote) continue;

    const scentKey = r.productTitle || r.productLabel || productNames[0] || "";
    if (!scentKey) continue;
    if (!byScent[scentKey]) byScent[scentKey] = [];
    byScent[scentKey].push({
      id: r.id,
      author: r.authorName,
      quote: r.quote,
      scent: scentKey,
      rating: r.rating,
      photoImage: r.photoUrl
        ? resolveDisplayMediaUrl(r.photoUrl, "reviews", r.id)
        : undefined,
      dateLabel: r.reviewDateLabel,
      isVerified: r.isVerified,
      roleLabel: r.authorRole,
    });
  }

  const activeTabs = ["All", ...productNames.filter((n) => (byScent[n]?.length ?? 0) > 0)];

  return {
    reviewsByScent: byScent,
    reviewTabs: activeTabs.length > 1 ? activeTabs : ["All", ...productNames],
    priceQuotes,
    familyQuotes,
  };
}

export function buildReorderPhotos(
  catalog: StorefrontCategoryCatalog | undefined,
  reviews: readonly StorefrontReview[],
): { heading: string; items: ReorderPhotoItem[] } {
  const gallerySection = catalog?.sections.find(
    (s) => s.sectionType === "GALLERY" || s.sectionKey === "gallery",
  );
  const sectionItems: ReorderPhotoItem[] = (gallerySection?.items ?? [])
    .filter((item) => Boolean(item.imageOverrideUrl))
    .map((item) => ({
      image: resolveDisplayMediaUrl(item.imageOverrideUrl ?? "", "sections", item.id),
      alt: item.imageAlt ?? item.titleOverride ?? "Verified buyer ritual",
      quote: item.descriptionOverride ?? item.subtitleOverride ?? undefined,
      author: item.titleOverride ?? "STC Buyer",
    }));

  if (sectionItems.length > 0) {
    return {
      heading:
        gallerySection?.title ||
        catalog?.galleryHeading ||
        "55,000+ ordered again",
      items: sectionItems,
    };
  }

  const ugcReviews = reviews
    .filter((r) => r.placements.includes("UGC_GALLERY") && Boolean(r.photoUrl))
    .map((r) => ({
      image: resolveDisplayMediaUrl(r.photoUrl ?? "", "reviews", r.id),
      alt: r.photoAlt ?? `${r.authorName}, customer photo`,
      quote: r.quote,
      author: r.authorName,
    }));

  return {
    heading: catalog?.galleryHeading || "55,000+ ordered again",
    items: ugcReviews,
  };
}

export function buildSeeWhyData(options: {
  seeWhyConfig?: StorefrontSeeWhyConfig | null;
  optionGroups: readonly StorefrontOptionGroup[];
  trustFacts?: readonly StorefrontTrustFact[];
  reviews?: readonly StorefrontReview[];
  offer?: StorefrontOfferSummary | null;
}): IncenseSeeWhyData {
  const sw = options.seeWhyConfig;
  const purposeGroup = options.optionGroups.find((g) => g.slug === "incense-purpose");
  const purposeLabels: Record<string, string> = {};
  for (const val of purposeGroup?.values ?? []) {
    const code = val.code ?? val.slug;
    if (code) purposeLabels[code] = val.label;
  }

  const policyFacts = (options.trustFacts ?? []).filter(
    (tf) => tf.placement === "SEE_WHY_POLICY",
  );

  const reviews = options.reviews ?? [];
  const priceQuotes = reviews
    .filter((r) => r.placements.includes("WHY_PRICE") && r.photoUrl)
    .map(toQuoteCard);
  const familyQuotes = reviews
    .filter((r) => r.placements.includes("WHY_FAMILY") && r.photoUrl)
    .map(toQuoteCard);

  const offer = options.offer;
  const requiredSlots = offer?.requiredSlots ?? 3;
  const offerPrice = offer?.offerPrice ?? 1099;
  const compareAtPrice = offer?.compareAtPrice ?? 1797;
  const perStick = offer?.unitPriceText?.replace(/[^0-9.]/g, "") || (offerPrice / (requiredSlots * 100)).toFixed(2);

  return {
    benefitsHeading: sw?.benefitsHeading ?? "You pay for what goes into each stick:",
    benefits: sw?.benefits.length ? sw.benefits : (sw?.checks ?? []),
    ingredients: sw?.ingredients ?? [],
    craftNotes: (sw?.craftNotes ?? []).map((cn) => ({
      term: cn.term,
      detail: cn.detail,
    })),
    noMaterialsNote: sw?.noMaterialsNote ?? "No bamboo inside. No charcoal.",
    materialsImageUrl: sw?.materialsImageUrl
      ? resolveDisplayMediaUrl(sw.materialsImageUrl, "seewhy", sw.id)
      : "",
    materialsImageAlt: sw?.materialsImageAlt ?? "",
    purposeLabels,
    priceQuotes,
    familyQuotes,
    trustPolicies: policyFacts.map((p) => ({
      term: p.title,
      detail: p.subtitle ?? p.description ?? "",
    })),
    upsellNote:
      sw?.upsellNote ??
      `Any ${requiredSlots} packs of 100 for ₹${offerPrice.toLocaleString("en-IN")}. That is ₹${perStick} a stick.`,
    upsellCtaLabel:
      sw?.upsellCtaLabel ??
      `Any ${requiredSlots} packs for ₹${offerPrice.toLocaleString("en-IN")}: ₹${perStick} a stick`,
    boxOfferPrice: offerPrice,
    boxCompareAtPrice: compareAtPrice,
    boxRequiredSlots: requiredSlots,
    perStickBoxPrice: perStick,
  };
}

export function buildBoxDialogConfig(
  offer: StorefrontOfferSummary | null | undefined,
): IncenseBoxDialogConfig {
  const giftAttar = offer?.freeGifts[0];
  const giftStands = offer?.freeGifts[1];
  const slots = offer?.requiredSlots ?? 3;
  const price = offer?.offerPrice ?? 1099;
  const perStick =
    offer?.unitPriceText ||
    `₹${(price / (slots * 100)).toFixed(2)} a stick`;

  return {
    requiredSlots: slots,
    offerPrice: price,
    compareAtPrice: offer?.compareAtPrice ?? 1797,
    unitPriceText: perStick,
    freeAttarImage: giftAttar?.imageUrl
      ? resolveDisplayMediaUrl(giftAttar.imageUrl, "offers", giftAttar.id)
      : "",
    freeAttarAlt: giftAttar?.imageAlt ?? giftAttar?.title ?? "",
    freeAttarLabel: giftAttar?.title ?? "",
    freeStandsImage: giftStands?.imageUrl
      ? resolveDisplayMediaUrl(giftStands.imageUrl, "offers", giftStands.id)
      : "",
    freeStandsAlt: giftStands?.imageAlt ?? giftStands?.title ?? "",
    freeStandsLabel: giftStands?.title ?? "",
    boxImage: offer?.heroImageUrl
      ? resolveDisplayMediaUrl(offer.heroImageUrl, "offers", offer.id)
      : "",
    heroHref: offer
      ? `/pages/${offer.slug}`
      : "/pages/999-combo-free-chandan-attar-spray",
  };
}

/** Maps a StorefrontCategoryCatalog (+ optional offer detail) to the Incense catalog view model. */
export function mapStorefrontCategoryToIncenseCatalog(
  catalog: StorefrontCategoryCatalog,
  offerDetail?: StorefrontOfferDetail | null,
): IncenseMappedCatalog {
  const products = catalog.products.map(mapStorefrontProductToIncense);
  const filters = mapOptionGroupsToIncenseFilters(catalog.optionGroups);
  const finder = mapOptionGroupsToFinder(catalog.optionGroups, catalog.finderHeading);
  const productNames = products.map((p) => p.name);
  const { reviewsByScent, reviewTabs } = buildReviewsState(
    catalog.reviews,
    productNames,
  );
  const reorder = buildReorderPhotos(catalog, catalog.reviews);

  const primaryOffer =
    offerDetail?.offer ??
    catalog.offers.find((o) => o.offerType === "BUILD_A_BOX") ??
    catalog.offers[0] ??
    null;

  const boxDialog = buildBoxDialogConfig(primaryOffer);
  const seeWhyData = buildSeeWhyData({
    seeWhyConfig: catalog.seeWhyConfig,
    optionGroups: catalog.optionGroups,
    trustFacts: catalog.trustFacts,
    reviews: catalog.reviews,
    offer: primaryOffer,
  });

  const faqs: IncenseFaqItem[] = catalog.faqs.map((f) => ({
    question: f.question,
    answer: f.answer,
    defaultOpen: f.defaultOpen,
  }));

  return {
    hero: {
      eyebrow: catalog.heroEyebrow || catalog.name,
      titleMain: catalog.heroTitleMain || "Even my neighbour",
      titleEm: catalog.heroTitleEm || "loves the smell",
    },
    filters,
    products,
    marqueeItems: catalog.marquees.map((m) => m.text),
    finder,
    banner: {
      headline: primaryOffer?.headlineEmpty || catalog.bannerTitle || "Pick any 3 scents.",
      emphasis: "The attar is free",
      description:
        primaryOffer?.desktopGiftHighlight ||
        catalog.bannerDescription ||
        "100 ml Chandan attar spray",
      priceText: `₹${boxDialog.offerPrice.toLocaleString("en-IN")}`,
      unitSummary: `${primaryOffer?.unitSummaryText ?? "300 sticks"} and 2 free stands`,
      ctaLabel: primaryOffer?.ctaLabel || catalog.bannerCtaLabel || "Choose my 3",
      imageUrl: catalog.bannerImageUrl
        ? resolveDisplayMediaUrl(catalog.bannerImageUrl, "categories", catalog.id)
        : "",
      imageAlt: catalog.bannerImageAlt || "",
    },
    reorderHeading: reorder.heading,
    reorderPhotos: reorder.items,
    comparison: {
      heading: catalog.comparisonHeading || "One stick for daily pooja",
      leftPrice: catalog.comparisonLeftPrice || "₹5.99",
      leftLines:
        catalog.comparisonLeftLines.length > 0
          ? catalog.comparisonLeftLines
          : ["100 sticks", "100 days"],
      rightPrice: catalog.comparisonRightPrice || `₹${seeWhyData.perStickBoxPrice}`,
      rightLines:
        catalog.comparisonRightLines.length > 0
          ? catalog.comparisonRightLines
          : [`Box of 300`, "300 days"],
    },
    reviewsByScent,
    reviewTabs,
    reviewsHeading: catalog.reviewsHeading || "What buyers say",
    faqs,
    faqsHeading: catalog.faqsHeading || "Good to know first",
    seeWhyData,
    boxDialog,
    stickyIdleTitle:
      catalog.stickyIdleTitle ||
      `Any ${boxDialog.requiredSlots} packs ₹${boxDialog.offerPrice.toLocaleString("en-IN")}`,
    stickyIdleSubtitle:
      catalog.stickyIdleSubtitle || "+ a free attar spray + 2 free stands",
    stickyIdleCtaLabel: catalog.stickyIdleCtaLabel || "Choose my 3",
  };
}

export function mapIncenseFinderToCatalog(
  finder: IncenseFinderConfig,
  products: readonly IncenseProduct[],
): {
  heading: string;
  groups: CatalogFinderGroup[];
  products: CatalogFinderProductItem[];
} {
  return {
    heading: finder.heading,
    groups: [
      {
        key: "aroma",
        heading: finder.aromaHeading,
        kind: "tiles",
        visualSize: "contain",
        options: finder.aromaOptions,
      },
      {
        key: "purpose",
        heading: finder.purposeHeading,
        kind: "pills",
        options: finder.purposeOptions,
      },
      {
        key: "time",
        heading: finder.timeHeading,
        kind: "pills",
        equalWidthOnDesktop: true,
        options: finder.timeOptions,
      },
    ],
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      href: p.href,
      image: p.image,
      summary: p.description,
      finderTokens: {
        aroma: p.aromaFacets.join(","),
        purpose: p.purposeFacets.join(","),
        time: p.timeFacets.join(","),
      },
    })),
  };
}

export function mapIncenseComparisonToCatalog(
  c: IncenseComparisonConfig,
): CatalogComparisonConfig {
  return {
    heading: c.heading,
    left: { price: c.leftPrice, lines: c.leftLines },
    right: { price: c.rightPrice, lines: c.rightLines },
  };
}

export function mapIncenseReviewsToCatalog(
  reviewsByScent: Readonly<Record<string, readonly BuyerReviewEntry[]>>,
  reviewTabs: readonly string[],
): CatalogReviewEntry[] {
  const scentOrder = reviewTabs.filter((tab) => tab !== "All");
  const maxLen = scentOrder.reduce(
    (max, scent) => Math.max(max, reviewsByScent[scent]?.length ?? 0),
    0,
  );
  const entries: CatalogReviewEntry[] = [];
  for (let i = 0; i < maxLen; i += 1) {
    for (const scent of scentOrder) {
      const r = reviewsByScent[scent]?.[i];
      if (!r) continue;
      entries.push({
        id: r.id ?? `${scent}-${r.author}-${i}`,
        author: r.author,
        quote: r.quote,
        rating: r.rating,
        productLabel: r.scent,
        dateLabel: r.dateLabel,
        isVerified: r.isVerified,
        roleLabel: r.roleLabel,
        photoImage: r.photoImage,
      });
    }
  }
  return entries;
}

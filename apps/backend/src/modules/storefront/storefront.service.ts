import type { Database } from "@repo/db";
import type {
  CreateStorefrontReviewInput,
  StorefrontAnnouncement,
  StorefrontCategoryFilter,
  StorefrontFaq,
  StorefrontFooterLink,
  StorefrontHeroSlide,
  StorefrontHomeAboveResponse,
  StorefrontHomeSectionConfig,
  StorefrontHomeSectionsResponse,
  StorefrontMarqueeItem,
  StorefrontOffer,
  StorefrontProductCard,
  StorefrontProductDetailResponse,
  StorefrontProductDetailSecondaryResponse,
  StorefrontProductFull,
  StorefrontProductsCatalogResponse,
  StorefrontProductsSecondaryResponse,
  StorefrontReview,
  StorefrontScentPlace,
  StorefrontSearchResponse,
  StorefrontShellResponse,
  StorefrontSiteSettings,
  StorefrontSocialLink,
  StorefrontTrustFact,
} from "@repo/shared";
import { NotFoundError } from "../../errors/app-error.ts";

function toIso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

function mapSettings(row: {
  brandName: string;
  legalEntityName: string;
  copyrightText: string;
  registeredAddress: string;
  llpin: string | null;
  gstin: string | null;
  headerLogoUrl: string | null;
  footerLogoUrl: string | null;
  sanskritMotto: string | null;
  mottoTranslation: string | null;
  mantraText: string | null;
  antiCounterfeitHeading: string | null;
  antiCounterfeitBody: string | null;
  supportPhone: string | null;
  supportEmail: string | null;
  supportHours: string | null;
  whatsappUrl: string | null;
  whatsappTrackUrl: string | null;
  wholesaleInquiryUrl: string | null;
  shipsInLabel: string;
  deliveryWindowLabel: string;
  minDispatchDays: number;
  maxDispatchDays: number;
  codFee: number;
  freeShippingThreshold: number;
  prepaidShippingLabel: string;
  codShippingLabel: string;
  exchangeWindowHours: number;
  happyCustomersLabel: string | null;
  repeatCustomersLabel: string | null;
  popularSearchTerms: string[];
  searchPlaceholder: string | null;
  footerAboutHeading: string | null;
  footerAboutBody: string | null;
  footerContactEyebrow: string | null;
}): StorefrontSiteSettings {
  return {
    brandName: row.brandName,
    legalEntityName: row.legalEntityName,
    copyrightText: row.copyrightText,
    registeredAddress: row.registeredAddress,
    llpin: row.llpin,
    gstin: row.gstin,
    headerLogoUrl: row.headerLogoUrl,
    footerLogoUrl: row.footerLogoUrl,
    sanskritMotto: row.sanskritMotto,
    mottoTranslation: row.mottoTranslation,
    mantraText: row.mantraText,
    antiCounterfeitHeading: row.antiCounterfeitHeading,
    antiCounterfeitBody: row.antiCounterfeitBody,
    supportPhone: row.supportPhone,
    supportEmail: row.supportEmail,
    supportHours: row.supportHours,
    whatsappUrl: row.whatsappUrl,
    whatsappTrackUrl: row.whatsappTrackUrl,
    wholesaleInquiryUrl: row.wholesaleInquiryUrl,
    shipsInLabel: row.shipsInLabel,
    deliveryWindowLabel: row.deliveryWindowLabel,
    minDispatchDays: row.minDispatchDays,
    maxDispatchDays: row.maxDispatchDays,
    codFee: row.codFee,
    freeShippingThreshold: row.freeShippingThreshold,
    prepaidShippingLabel: row.prepaidShippingLabel,
    codShippingLabel: row.codShippingLabel,
    exchangeWindowHours: row.exchangeWindowHours,
    happyCustomersLabel: row.happyCustomersLabel,
    repeatCustomersLabel: row.repeatCustomersLabel,
    popularSearchTerms: row.popularSearchTerms,
    searchPlaceholder: row.searchPlaceholder,
    footerAboutHeading: row.footerAboutHeading,
    footerAboutBody: row.footerAboutBody,
    footerContactEyebrow: row.footerContactEyebrow,
  };
}

const PRODUCT_CARD_INCLUDE = {
  primaryCategory: {
    select: { id: true, slug: true, name: true, hindiName: true, isActive: true },
  },
  categories: {
    include: {
      category: {
        select: { id: true, slug: true, name: true, hindiName: true, isActive: true },
      },
    },
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
  variants: {
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
  media: {
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
  notes: {
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
  specs: {
    where: { kind: "HIGHLIGHT_CHIP" as const },
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
};

type CategoryMiniRow = {
  id: string;
  slug: string;
  name: string;
  hindiName: string | null;
  isActive: boolean;
};

type ProductCardRow = Awaited<
  ReturnType<Database["product"]["findMany"]>
>[number] & {
  primaryCategory: CategoryMiniRow;
  categories: Array<{
    category: CategoryMiniRow;
  }>;
  variants: Array<{
    id: string;
    sku: string;
    title: string;
    stickCount: number | null;
    weightGrams: number | null;
    price: number;
    compareAtPrice: number | null;
    stockCount: number;
    isDefault: boolean;
  }>;
  media: Array<{ role: "PRIMARY" | "CARD" | "GALLERY"; url: string }>;
  notes: Array<{ id: string; stage: string; title: string; description: string | null }>;
  specs: Array<{ label: string }>;
};

function mapProductCard(row: ProductCardRow): StorefrontProductCard {
  const primary = row.media.find((m) => m.role === "PRIMARY")?.url ?? row.media[0]?.url ?? "";
  const card = row.media.find((m) => m.role === "CARD")?.url ?? null;
  const seen = new Set<string>();
  const galleryImages: string[] = [];
  for (const m of row.media) {
    if (m.role !== "GALLERY") continue;
    if (seen.has(m.url)) continue;
    seen.add(m.url);
    galleryImages.push(m.url);
  }

  const primaryCatRef = row.primaryCategory.isActive
    ? {
        id: row.primaryCategory.id,
        slug: row.primaryCategory.slug,
        name: row.primaryCategory.name,
        hindiName: row.primaryCategory.hindiName,
      }
    : null;

  const activeCategories: Array<{
    id: string;
    slug: string;
    name: string;
    hindiName: string | null;
  }> = [];
  const seenCatIds = new Set<string>();

  if (primaryCatRef) {
    activeCategories.push(primaryCatRef);
    seenCatIds.add(primaryCatRef.id);
  }

  for (const link of row.categories) {
    const cat = link.category;
    if (!cat.isActive || seenCatIds.has(cat.id)) continue;
    seenCatIds.add(cat.id);
    activeCategories.push({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      hindiName: cat.hindiName,
    });
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortTitle: row.shortTitle,
    hindiName: row.hindiName,
    subtitle: row.subtitle,
    quote: row.quote,
    scentGroup: row.scentGroup,
    badge: row.badge,
    burnTime: row.burnTime,
    stickLength: row.stickLength,
    netWeight: row.netWeight,
    cardBgColor: row.cardBgColor,
    isBestseller: row.isBestseller,
    showOnHome: row.showOnHome,
    ratingAvg: row.ratingAvg,
    ratingCount: row.ratingCount,
    primaryImage: primary,
    cardImage: card,
    galleryImages,
    primaryCategory: primaryCatRef,
    categorySlugs: activeCategories.map((c) => c.slug),
    categories: activeCategories,
    notes: row.notes.map((n) => ({
      id: n.id,
      stage: n.stage,
      title: n.title,
      description: n.description,
    })),
    highlightChips: row.specs.map((s) => s.label),
    variants: row.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      title: v.title,
      stickCount: v.stickCount,
      weightGrams: v.weightGrams,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      stockCount: v.stockCount,
      isDefault: v.isDefault,
    })),
  };
}

function mapReviewRow(row: {
  id: string;
  productId: string | null;
  authorName: string;
  authorCity: string | null;
  rating: number;
  title: string | null;
  body: string;
  variantLabel: string | null;
  mediaUrls: string[];
  isVerifiedPurchase: boolean;
  showOnHome: boolean;
  showInGallery: boolean;
  createdAt: Date;
  product?: { name: string; slug: string } | null;
}): StorefrontReview {
  return {
    id: row.id,
    productId: row.productId,
    productName: row.product?.name ?? null,
    productSlug: row.product?.slug ?? null,
    authorName: row.authorName,
    authorCity: row.authorCity,
    rating: row.rating,
    title: row.title,
    body: row.body,
    variantLabel: row.variantLabel,
    mediaUrls: row.mediaUrls,
    isVerifiedPurchase: row.isVerifiedPurchase,
    showOnHome: row.showOnHome,
    showInGallery: row.showInGallery,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapSectionRecord(
  rows: Array<{
    key: string;
    eyebrow: string | null;
    heading: string;
    hindiHeading: string | null;
    subtitle: string | null;
    ctaLabel: string | null;
    ctaHref: string | null;
    isVisible: boolean;
  }>,
): Record<string, StorefrontHomeSectionConfig> {
  const out: Record<string, StorefrontHomeSectionConfig> = {};
  for (const row of rows) {
    out[row.key] = {
      key: row.key,
      eyebrow: row.eyebrow,
      heading: row.heading,
      hindiHeading: row.hindiHeading,
      subtitle: row.subtitle,
      ctaLabel: row.ctaLabel,
      ctaHref: row.ctaHref,
      isVisible: row.isVisible,
    };
  }
  return out;
}

async function listActiveCategoriesWithCount(db: Database): Promise<StorefrontCategoryFilter[]> {
  const [categories, activeProducts, links] = await Promise.all([
    db.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.product.findMany({
      where: { status: "ACTIVE", primaryCategory: { isActive: true } },
      select: { id: true, primaryCategoryId: true },
      orderBy: [{ id: "asc" }],
    }),
    db.productCategory.findMany({
      where: {
        category: { isActive: true },
        product: { status: "ACTIVE" },
      },
      select: { categoryId: true, productId: true },
      orderBy: [{ id: "asc" }],
    }),
  ]);

  const countByCat = new Map<string, Set<string>>();
  const addProd = (categoryId: string, productId: string) => {
    let set = countByCat.get(categoryId);
    if (!set) {
      set = new Set<string>();
      countByCat.set(categoryId, set);
    }
    set.add(productId);
  };

  for (const prod of activeProducts) {
    addProd(prod.primaryCategoryId, prod.id);
  }
  for (const link of links) {
    addProd(link.categoryId, link.productId);
  }

  return categories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    hindiName: cat.hindiName,
    description: cat.description,
    imageUrl: cat.imageUrl,
    showInHeader: cat.showInHeader,
    showOnHome: cat.showOnHome,
    productCount: countByCat.get(cat.id)?.size ?? 0,
  }));
}

export async function getStorefrontShell(db: Database): Promise<StorefrontShellResponse> {
  const [
    settingsRow,
    announcementRows,
    categories,
    offerRows,
    footerLinkRows,
    socialLinkRows,
    footerFactRows,
    sectionRows,
    suggestionRows,
  ] = await Promise.all([
    db.siteSettings.findUnique({ where: { id: "default" } }),
    db.announcement.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    listActiveCategoriesWithCount(db),
    db.offer.findMany({
      where: { isActive: true },
      orderBy: [{ priority: "asc" }, { id: "asc" }],
    }),
    db.footerLink.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.socialLink.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.trustFact.findMany({
      where: { placement: "FOOTER", isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.homeSectionConfig.findMany({
      where: { key: "cart_empty" },
      orderBy: [{ key: "asc" }],
    }),
    db.product.findMany({
      where: { status: "ACTIVE" },
      include: PRODUCT_CARD_INCLUDE,
      orderBy: [{ isBestseller: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
      take: 4,
    }),
  ]);

  if (!settingsRow) {
    throw new NotFoundError("Store settings are temporarily unavailable.");
  }

  const announcements: StorefrontAnnouncement[] = announcementRows.map((a) => ({
    id: a.id,
    badgeText: a.badgeText,
    text: a.text,
    href: a.href,
  }));

  const offers: StorefrontOffer[] = offerRows.map((o) => ({
    id: o.id,
    title: o.title,
    subtitle: o.subtitle,
    badgeText: o.badgeText,
    conditionType: o.conditionType,
    minProductCount: o.minProductCount,
    minCartAmount: o.minCartAmount,
    discountType: o.discountType,
    discountValue: o.discountValue,
    maxDiscountAmount: o.maxDiscountAmount,
    priority: o.priority,
    startsAt: toIso(o.startsAt),
    endsAt: toIso(o.endsAt),
  }));

  const footerLinks: StorefrontFooterLink[] = footerLinkRows.map((l) => ({
    id: l.id,
    columnTitle: l.columnTitle,
    label: l.label,
    href: l.href,
    isExternal: l.isExternal,
  }));

  const socialLinks: StorefrontSocialLink[] = socialLinkRows.map((s) => ({
    id: s.id,
    platform: s.platform,
    label: s.label,
    href: s.href,
  }));

  const footerTrustFacts: StorefrontTrustFact[] = footerFactRows.map((f) => ({
    id: f.id,
    placement: f.placement,
    iconName: f.iconName,
    badgeText: f.badgeText,
    title: f.title,
    subtitle: f.subtitle,
  }));

  return {
    settings: mapSettings(settingsRow),
    announcements,
    headerCategories: categories.filter((c) => c.showInHeader),
    offers,
    footerLinks,
    socialLinks,
    footerTrustFacts,
    sectionConfigs: mapSectionRecord(sectionRows),
    cartSuggestions: suggestionRows.map((row) => mapProductCard(row as unknown as ProductCardRow)),
  };
}

export async function getStorefrontHomeAbove(db: Database): Promise<StorefrontHomeAboveResponse> {
  const [slideRows, ribbonRows, categories, sectionRows] = await Promise.all([
    db.heroSlide.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.marqueeItem.findMany({
      where: { placement: "LANDING_RIBBON", isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    listActiveCategoriesWithCount(db),
    db.homeSectionConfig.findMany({
      where: { key: { in: ["categories"] } },
      orderBy: [{ key: "asc" }],
    }),
  ]);

  const heroSlides: StorefrontHeroSlide[] = slideRows.map((s) => ({
    id: s.id,
    eyebrow: s.eyebrow,
    title: s.title,
    hindiSubtitle: s.hindiSubtitle,
    subtitle: s.subtitle,
    imageUrl: s.imageUrl,
    ctaLabel: s.ctaLabel,
    ctaHref: s.ctaHref,
    secondaryCtaLabel: s.secondaryCtaLabel,
    secondaryCtaHref: s.secondaryCtaHref,
    badgeText: s.badgeText,
  }));

  const scentRibbon: StorefrontMarqueeItem[] = ribbonRows.map((r) => ({
    id: r.id,
    text: r.text,
    hindiText: r.hindiText,
  }));

  return {
    heroSlides,
    scentRibbon,
    homeCategories: categories.filter((c) => c.showOnHome),
    sectionConfigs: mapSectionRecord(sectionRows),
  };
}

export async function getStorefrontHomeSections(
  db: Database,
  requestedKeys: readonly string[],
): Promise<StorefrontHomeSectionsResponse> {
  const keySet = new Set(requestedKeys);
  const wantBestsellers = keySet.has("bestsellers");
  const wantPlaces = keySet.has("places");
  const wantCraft = keySet.has("craft");
  const wantVoices = keySet.has("voices");

  const sectionKeys = ["bestsellers", "places", "craft", "voices"].filter((k) => keySet.has(k));

  const [bestsellerRows, placeRows, craftFactRows, voiceRows, sectionRows] = await Promise.all([
    wantBestsellers
      ? db.product.findMany({
          where: { status: "ACTIVE", showOnHome: true },
          include: PRODUCT_CARD_INCLUDE,
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          take: 8,
        })
      : Promise.resolve(null),
    wantPlaces
      ? db.scentPlace.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        })
      : Promise.resolve(null),
    wantCraft
      ? db.trustFact.findMany({
          where: { placement: "CRAFT_PILLAR", isActive: true },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        })
      : Promise.resolve(null),
    wantVoices
      ? db.review.findMany({
          where: { isApproved: true, showOnHome: true },
          include: { product: { select: { name: true, slug: true } } },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          take: 8,
        })
      : Promise.resolve(null),
    sectionKeys.length > 0
      ? db.homeSectionConfig.findMany({
          where: { key: { in: sectionKeys } },
          orderBy: [{ key: "asc" }],
        })
      : Promise.resolve(null),
  ]);

  const result: StorefrontHomeSectionsResponse = {};
  if (bestsellerRows) {
    result.bestsellers = bestsellerRows.map((r) => mapProductCard(r as unknown as ProductCardRow));
  }
  if (placeRows) {
    result.scentPlaces = placeRows.map((p): StorefrontScentPlace => ({
      id: p.id,
      title: p.title,
      hindiTitle: p.hindiTitle,
      scentLabel: p.scentLabel,
      description: p.description,
      imageUrl: p.imageUrl,
      linkHref: p.linkHref,
    }));
  }
  if (craftFactRows) {
    result.craftPillars = craftFactRows.map((f) => ({
      id: f.id,
      placement: f.placement,
      iconName: f.iconName,
      badgeText: f.badgeText,
      title: f.title,
      subtitle: f.subtitle,
    }));
    result.craftImage = "/assets/landing/sd-home-craft.png";
  }
  if (voiceRows) {
    result.voices = voiceRows.map(mapReviewRow);
  }
  if (sectionRows) {
    result.sectionConfigs = mapSectionRecord(sectionRows);
  }

  return result;
}

export async function getStorefrontProductsCatalog(
  db: Database,
): Promise<StorefrontProductsCatalogResponse> {
  const [sectionRow, categories, productRows, marqueeRows] = await Promise.all([
    db.homeSectionConfig.findUnique({ where: { key: "products_catalog" } }),
    listActiveCategoriesWithCount(db),
    db.product.findMany({
      where: { status: "ACTIVE" },
      include: PRODUCT_CARD_INCLUDE,
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.marqueeItem.findMany({
      where: { placement: "PRODUCTS_MARQUEE", isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  return {
    sectionConfig: sectionRow
      ? {
          key: sectionRow.key,
          eyebrow: sectionRow.eyebrow,
          heading: sectionRow.heading,
          hindiHeading: sectionRow.hindiHeading,
          subtitle: sectionRow.subtitle,
          ctaLabel: sectionRow.ctaLabel,
          ctaHref: sectionRow.ctaHref,
          isVisible: sectionRow.isVisible,
        }
      : null,
    categories,
    products: productRows.map((r) => mapProductCard(r as unknown as ProductCardRow)),
    marqueeItems: marqueeRows.map((m) => ({
      id: m.id,
      text: m.text,
      hindiText: m.hindiText,
    })),
  };
}

export async function getStorefrontProductsSecondary(
  db: Database,
): Promise<StorefrontProductsSecondaryResponse> {
  const [reviewRows, galleryRows, faqRows, policyRows] = await Promise.all([
    db.review.findMany({
      where: { isApproved: true },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "asc" }],
      take: 24,
    }),
    db.review.findMany({
      where: { isApproved: true, showInGallery: true },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      take: 16,
    }),
    db.faq.findMany({
      where: { isActive: true, scope: { in: ["GLOBAL", "PRODUCTS"] } },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.trustFact.findMany({
      where: { placement: "SEE_WHY_POLICY", isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  return {
    reviews: reviewRows.map(mapReviewRow),
    galleryReviews: galleryRows.map(mapReviewRow),
    faqs: faqRows.map((f): StorefrontFaq => ({
      id: f.id,
      scope: f.scope,
      productId: f.productId,
      question: f.question,
      answer: f.answer,
    })),
    seeWhyPolicies: policyRows.map((p) => ({
      id: p.id,
      placement: p.placement,
      iconName: p.iconName,
      badgeText: p.badgeText,
      title: p.title,
      subtitle: p.subtitle,
    })),
  };
}

export async function getStorefrontProductDetail(
  db: Database,
  slug: string,
): Promise<StorefrontProductDetailResponse> {
  const [row, pdpChipRows, policyRows] = await Promise.all([
    db.product.findFirst({
      where: { slug, status: "ACTIVE" },
      include: {
        ...PRODUCT_CARD_INCLUDE,
        specs: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        ingredients: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        craftNotes: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        usageSteps: { orderBy: [{ stepNumber: "asc" }, { id: "asc" }] },
      },
    }),
    db.trustFact.findMany({
      where: { placement: "PDP_CHIP", isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.trustFact.findMany({
      where: { placement: "SEE_WHY_POLICY", isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  if (!row) {
    throw new NotFoundError("Product not found");
  }

  const card = mapProductCard({
    ...(row as unknown as ProductCardRow),
    specs: row.specs.filter((s) => s.kind === "HIGHLIGHT_CHIP"),
  });

  const product: StorefrontProductFull = {
    ...card,
    description: row.description,
    specs: row.specs.map((s) => ({
      id: s.id,
      kind: s.kind,
      label: s.label,
      value: s.value,
      score: s.score,
      iconName: s.iconName,
    })),
    ingredients: row.ingredients.map((i) => ({
      id: i.id,
      name: i.name,
      role: i.role,
      origin: i.origin,
      description: i.description,
    })),
    craftNotes: row.craftNotes.map((c) => ({
      id: c.id,
      title: c.title,
      body: c.body,
      iconName: c.iconName,
    })),
    usageSteps: row.usageSteps.map((u) => ({
      id: u.id,
      stepNumber: u.stepNumber,
      title: u.title,
      instruction: u.instruction,
    })),
  };

  return {
    product,
    pdpTrustChips: pdpChipRows.map((f) => ({
      id: f.id,
      placement: f.placement,
      iconName: f.iconName,
      badgeText: f.badgeText,
      title: f.title,
      subtitle: f.subtitle,
    })),
    seeWhyPolicies: policyRows.map((p) => ({
      id: p.id,
      placement: p.placement,
      iconName: p.iconName,
      badgeText: p.badgeText,
      title: p.title,
      subtitle: p.subtitle,
    })),
  };
}

export async function getStorefrontProductDetailSecondary(
  db: Database,
  slug: string,
): Promise<StorefrontProductDetailSecondaryResponse> {
  const product = await db.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: {
      id: true,
      primaryCategoryId: true,
      categories: { select: { categoryId: true } },
    },
  });

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  const categoryIds = Array.from(
    new Set([product.primaryCategoryId, ...product.categories.map((c) => c.categoryId)]),
  );

  const [reviewRows, galleryRows, faqRows, relatedRows] = await Promise.all([
    db.review.findMany({
      where: {
        isApproved: true,
        OR: [{ productId: product.id }, { productId: null }],
      },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "asc" }],
      take: 24,
    }),
    db.review.findMany({
      where: { isApproved: true, showInGallery: true },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      take: 16,
    }),
    db.faq.findMany({
      where: {
        isActive: true,
        OR: [{ productId: product.id }, { scope: { in: ["GLOBAL", "PRODUCTS"] } }],
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.product.findMany({
      where: {
        status: "ACTIVE",
        id: { not: product.id },
        OR: [
          { primaryCategoryId: product.primaryCategoryId },
          ...(categoryIds.length > 0
            ? [{ categories: { some: { categoryId: { in: categoryIds } } } }]
            : []),
        ],
      },
      include: PRODUCT_CARD_INCLUDE,
      orderBy: [{ isBestseller: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
      take: 4,
    }),
  ]);

  return {
    reviews: reviewRows.map(mapReviewRow),
    galleryReviews: galleryRows.map(mapReviewRow),
    faqs: faqRows.map((f) => ({
      id: f.id,
      scope: f.scope,
      productId: f.productId,
      question: f.question,
      answer: f.answer,
    })),
    relatedProducts: relatedRows.map((r) => mapProductCard(r as unknown as ProductCardRow)),
  };
}

export async function searchStorefront(
  db: Database,
  rawQuery: string,
): Promise<StorefrontSearchResponse> {
  const query = rawQuery.trim();
  const [settingsRow, allCategories, productRows] = await Promise.all([
    db.siteSettings.findUnique({ where: { id: "default" }, select: { popularSearchTerms: true } }),
    listActiveCategoriesWithCount(db),
    query
      ? db.product.findMany({
          where: {
            status: "ACTIVE",
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { shortTitle: { contains: query, mode: "insensitive" } },
              { hindiName: { contains: query, mode: "insensitive" } },
              { subtitle: { contains: query, mode: "insensitive" } },
              { scentGroup: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
            ],
          },
          include: PRODUCT_CARD_INCLUDE,
          orderBy: [{ isBestseller: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
          take: 24,
        })
      : db.product.findMany({
          where: { status: "ACTIVE" },
          include: PRODUCT_CARD_INCLUDE,
          orderBy: [{ isBestseller: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
          take: 8,
        }),
  ]);

  const lower = query.toLowerCase();
  const matchingCategories = query
    ? allCategories.filter(
        (cat) =>
          cat.name.toLowerCase().includes(lower) ||
          cat.slug.toLowerCase().includes(lower) ||
          (cat.hindiName ?? "").toLowerCase().includes(lower),
      )
    : allCategories;

  return {
    query,
    products: productRows.map((r) => mapProductCard(r as unknown as ProductCardRow)),
    categories: matchingCategories,
    popularTerms: settingsRow?.popularSearchTerms ?? [],
  };
}

export async function createStorefrontReview(
  db: Database,
  input: CreateStorefrontReviewInput,
): Promise<StorefrontReview> {
  let product: { id: string; name: string; slug: string } | null = null;
  if (input.productId) {
    product = await db.product.findUnique({
      where: { id: input.productId },
      select: { id: true, name: true, slug: true },
    });
    if (!product) {
      throw new NotFoundError("Product not found");
    }
  }

  const created = await db.review.create({
    data: {
      productId: product?.id ?? null,
      authorName: input.authorName,
      authorCity: input.authorCity ?? null,
      rating: input.rating,
      title: input.title ?? null,
      body: input.body,
      variantLabel: input.variantLabel ?? null,
      mediaUrls: input.mediaUrls,
      isVerifiedPurchase: false,
      isApproved: true,
      showOnHome: false,
      showInGallery: input.mediaUrls.length > 0,
      sortOrder: 500,
    },
  });

  if (product) {
    const approvedReviews = await db.review.findMany({
      where: { productId: product.id, isApproved: true },
      select: { rating: true },
      orderBy: [{ id: "asc" }],
    });
    if (approvedReviews.length > 0) {
      const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
      const avg = Math.round((sum / approvedReviews.length) * 10) / 10;
      await db.product.update({
        where: { id: product.id },
        data: { ratingAvg: avg, ratingCount: approvedReviews.length },
      });
    }
  }

  return mapReviewRow({
    ...created,
    product,
  });
}

import type { Database, Prisma, ReviewPlacement } from "@repo/db";
import {
  formatDate,
  type CreateStorefrontReviewInput,
  type CreateStorefrontReviewResponse,
  type StorefrontActionButton,
  type StorefrontCategoryCatalog,
  type StorefrontCategorySecondary,
  type StorefrontCategorySummary,
  type StorefrontCollectionCard,
  type StorefrontCollectionsDirectory,
  type StorefrontFaq,
  type StorefrontHome,
  type StorefrontHomeSectionsResponse,
  type StorefrontMarqueeItem,
  type StorefrontNavMenuGroup,
  type StorefrontOfferDetail,
  type StorefrontOfferSummary,
  type StorefrontOptionGroup,
  type StorefrontPageSection,
  type StorefrontProductDetail,
  type StorefrontProductSecondary,
  type StorefrontProductSummary,
  type StorefrontRefillScent,
  type StorefrontReview,
  type StorefrontSearch,
  type StorefrontSeeWhyConfig,
  type StorefrontShell,
  type StorefrontSiteSettings,
  type StorefrontTrustFact,
  type StorefrontUpsellBundle,
  type StorefrontVariant,
} from "@repo/shared";
import { BadRequestError, NotFoundError } from "../../errors/app-error.ts";

const INTERNAL_STOREFRONT_PATHS = [
  "/products/",
  "/collections/",
  "/pages/999-combo-free-chandan-attar-spray",
  "/search",
];

/**
 * Normalizes legacy absolute storefront URLs into in-app SPA routes
 * while leaving external URLs (WhatsApp, social links, forms) intact.
 */
export function normalizeStorefrontHref(
  raw: string | null | undefined,
  fallback = "#",
): string {
  const value = raw?.trim();
  if (!value) return fallback;
  if (value.startsWith("/") || value.startsWith("#")) return value;

  if (value.includes("sadhna.co") || value.includes("stc.store")) {
    try {
      const parsed = new URL(
        value.startsWith("http") ? value : `https://${value}`,
      );
      const pathWithQuery = `${parsed.pathname}${parsed.search}${parsed.hash}`;
      if (
        parsed.pathname === "/" ||
        parsed.pathname === "/collections" ||
        INTERNAL_STOREFRONT_PATHS.some((prefix) => parsed.pathname.startsWith(prefix))
      ) {
        return pathWithQuery;
      }
    } catch {
      return value;
    }
  }

  return value;
}

export function buildProductHref(
  productSlug: string,
  variantSlug?: string | null,
  isDefault?: boolean,
): string {
  const base = `/products/${productSlug}`;
  if (!variantSlug || isDefault) return base;
  return `${base}?variant=${encodeURIComponent(variantSlug)}`;
}

const PRODUCT_SUMMARY_INCLUDE = {
  category: {
    select: {
      id: true,
      slug: true,
      name: true,
      hindiName: true,
      layoutType: true,
    },
  },
  collections: {
    include: {
      collection: {
        select: {
          slug: true,
          isActive: true,
        },
      },
    },
  },
  variants: {
    where: { isActive: true },
    orderBy: { sortOrder: "asc" as const },
  },
  media: {
    orderBy: { sortOrder: "asc" as const },
  },
  notes: {
    orderBy: { sortOrder: "asc" as const },
  },
  specs: {
    orderBy: { sortOrder: "asc" as const },
  },
  options: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      optionValue: {
        include: {
          group: true,
        },
      },
    },
  },
} satisfies Prisma.ProductInclude;

type ProductSummaryPayload = Prisma.ProductGetPayload<{
  include: typeof PRODUCT_SUMMARY_INCLUDE;
}>;

type VariantRow = Prisma.ProductVariantGetPayload<Record<string, never>>;

function mapVariant(
  variant: VariantRow,
  productSlug: string,
): StorefrontVariant {
  return {
    id: variant.id,
    slug: variant.slug,
    sku: variant.sku,
    label: variant.label,
    quantity: variant.quantity,
    unitName: variant.unitName,
    unitWord: variant.unitWord,
    price: variant.price,
    compareAtPrice: variant.compareAtPrice,
    prepaidPrice: variant.prepaidPrice,
    pricePerUnitLabel: variant.pricePerUnitLabel,
    description: variant.description,
    freeNote: variant.freeNote,
    badge: variant.badge,
    tooltipTitle: variant.tooltipTitle,
    whySummary: variant.whySummary,
    imageUrl: variant.imageUrl,
    href: buildProductHref(productSlug, variant.slug, variant.isDefault),
    isRefillPack: variant.isRefillPack,
    refillScentName: variant.refillScentName,
    isPerfume: variant.isPerfume,
    isDefault: variant.isDefault,
    stockCount: variant.stockCount,
    isActive: variant.isActive,
    sortOrder: variant.sortOrder,
  };
}

function pickPrimaryVariant(variants: StorefrontVariant[]): StorefrontVariant | null {
  return variants.find((v) => v.isDefault) ?? variants[0] ?? null;
}

function mapProductSummary(
  product: ProductSummaryPayload,
): StorefrontProductSummary {
  const variants = product.variants.map((v) => mapVariant(v, product.slug));
  const defaultVariant = pickPrimaryVariant(variants);
  const collectionSlugs = product.collections
    .filter((cp) => cp.collection.isActive)
    .map((cp) => cp.collection.slug);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    fullName: product.fullName,
    hindiName: product.hindiName,
    hindiLine: product.hindiLine,
    meaning: product.meaning,
    tagline: product.tagline,
    shortDescription: product.shortDescription,
    wearPrompt: product.wearPrompt,
    primaryImageUrl: product.primaryImageUrl,
    primaryImageAlt: product.primaryImageAlt,
    secondSlideImageUrl: product.secondSlideImageUrl,
    secondSlideAlt: product.secondSlideAlt,
    secondSlideLabel: product.secondSlideLabel,
    notesImageUrl: product.notesImageUrl,
    notesTagline: product.notesTagline,
    accentColor: product.accentColor,
    mistColor: product.mistColor,
    badgeTag: product.badgeTag,
    badgeIsTop: product.badgeIsTop,
    badgeDesktopHidden: product.badgeDesktopHidden,
    isWideCard: product.isWideCard,
    isFeatured: product.isFeatured,
    isBestseller: product.isBestseller,
    isNew: product.isNew,
    showInCartCrossSell: product.showInCartCrossSell,
    rating: product.rating,
    reviewCount: product.reviewCount,
    reviewsLabel: product.reviewsLabel,
    ratingAriaLabel: product.ratingAriaLabel,
    smellNoteLabel: product.smellNoteLabel,
    smellNoteTitle: product.smellNoteTitle,
    smellStrengthPercent: product.smellStrengthPercent,
    smellStrengthLabel: product.smellStrengthLabel,
    feelsLike: product.feelsLike,
    notInsideText: product.notInsideText,
    packSummaryLabel: product.packSummaryLabel,
    packSummaryStrike: product.packSummaryStrike,
    boxNudgeTitle: product.boxNudgeTitle,
    boxNudgeSubtitle: product.boxNudgeSubtitle,
    boxNudgeHref: product.boxNudgeHref
      ? normalizeStorefrontHref(product.boxNudgeHref)
      : null,
    ugcSummaryLabel: product.ugcSummaryLabel,
    trustBadgesImageUrl: product.trustBadgesImageUrl,
    trustBadgesAlt: product.trustBadgesAlt,
    trustBadgeLabels: product.trustBadgeLabels,
    price: defaultVariant?.price ?? 0,
    compareAtPrice: defaultVariant?.compareAtPrice ?? null,
    prepaidPrice: defaultVariant?.prepaidPrice ?? null,
    isPerfume: variants.some((v) => v.isPerfume),
    hasRefillOption: variants.some((v) => v.isRefillPack),
    href: buildProductHref(product.slug),
    sortOrder: product.sortOrder,
    category: product.category
      ? {
          id: product.category.id,
          slug: product.category.slug,
          name: product.category.name,
          hindiName: product.category.hindiName,
          layoutType: product.category.layoutType,
        }
      : null,
    collectionSlugs,
    variants,
    media: product.media.map((m) => ({
      id: m.id,
      role: m.role,
      url: m.url,
      thumbUrl: m.thumbUrl,
      alt: m.alt,
      width: m.width,
      height: m.height,
      sortOrder: m.sortOrder,
    })),
    notes: product.notes.map((n) => ({
      id: n.id,
      label: n.label,
      timeLabel: n.timeLabel,
      value: n.value,
      cutoutImageUrl: n.cutoutImageUrl,
      topPercent: n.topPercent,
      sortOrder: n.sortOrder,
    })),
    options: product.options.map((o) => ({
      optionGroupId: o.optionValue.group.id,
      optionGroupSlug: o.optionValue.group.slug,
      optionGroupName: o.optionValue.group.name,
      optionValueId: o.optionValue.id,
      optionValueSlug: o.optionValue.slug,
      optionValueCode: o.optionValue.code,
      optionValueLabel: o.optionValue.label,
      optionValueSubtitle: o.optionValue.subtitle,
      optionValueAccentColor: o.optionValue.accentColor,
      sortOrder: o.sortOrder,
    })),
    specs: product.specs.map((s) => ({
      id: s.id,
      kind: s.kind,
      iconKey: s.iconKey,
      label: s.label,
      value: s.value,
      scoreOutOfFive: s.scoreOutOfFive,
      ariaLabel: s.ariaLabel,
      sortOrder: s.sortOrder,
    })),
  };
}

type ReviewRow = Prisma.ReviewGetPayload<{
  include: {
    product: { select: { slug: true; name: true } };
    category: { select: { slug: true } };
    offer: { select: { slug: true } };
  };
}>;

function mapReview(review: ReviewRow): StorefrontReview {
  return {
    id: review.id,
    productId: review.productId,
    productSlug: review.product?.slug ?? null,
    productTitle: review.product?.name ?? review.productLabel ?? null,
    categorySlug: review.category?.slug ?? null,
    offerSlug: review.offer?.slug ?? null,
    authorName: review.authorName,
    authorInitial: review.authorInitial,
    authorRole: review.authorRole,
    rating: review.rating,
    quote: review.quote,
    photoUrl: review.photoUrl,
    photoAlt: review.photoAlt,
    productLabel: review.productLabel,
    reviewDateLabel: review.reviewDateLabel,
    placements: review.placements,
    isVerified: review.isVerified,
    isFeatured: review.isFeatured,
    sortOrder: review.sortOrder,
  };
}

type FaqRow = Prisma.FaqGetPayload<{
  include: {
    product: { select: { slug: true } };
    category: { select: { slug: true } };
    offer: { select: { slug: true } };
  };
}>;

function mapFaq(faq: FaqRow): StorefrontFaq {
  return {
    id: faq.id,
    scope: faq.scope,
    productSlug: faq.product?.slug ?? null,
    categorySlug: faq.category?.slug ?? null,
    offerSlug: faq.offer?.slug ?? null,
    question: faq.question,
    hindiQuestion: faq.hindiQuestion,
    answer: faq.answer,
    defaultOpen: faq.defaultOpen,
    sortOrder: faq.sortOrder,
  };
}

type TrustFactRow = Prisma.StoreTrustFactGetPayload<Record<string, never>>;

function mapTrustFact(fact: TrustFactRow): StorefrontTrustFact {
  return {
    id: fact.id,
    placement: fact.placement,
    iconKey: fact.iconKey,
    title: fact.title,
    subtitle: fact.subtitle,
    description: fact.description,
    sortOrder: fact.sortOrder,
  };
}

type MarqueeRow = Prisma.MarqueeItemGetPayload<{
  include: { category: { select: { slug: true } } };
}>;

function mapMarqueeItem(item: MarqueeRow): StorefrontMarqueeItem {
  return {
    id: item.id,
    placement: item.placement,
    categorySlug: item.category?.slug ?? null,
    text: item.text,
    href: item.href ? normalizeStorefrontHref(item.href) : null,
    sortOrder: item.sortOrder,
  };
}

type SeeWhyRow = Prisma.SeeWhyConfigGetPayload<{
  include: {
    craftNotes: true;
    upsellTargetProduct: { select: { slug: true } };
    upsellTargetVariant: { select: { slug: true; isDefault: true } };
  };
}>;

function mapSeeWhy(config: SeeWhyRow): StorefrontSeeWhyConfig {
  const upsellProductSlug = config.upsellTargetProduct?.slug ?? null;
  const upsellVariantSlug = config.upsellTargetVariant?.slug ?? null;
  return {
    id: config.id,
    title: config.title,
    heading: config.heading,
    subline: config.subline,
    checks: config.checks,
    benefitsHeading: config.benefitsHeading,
    benefits: config.benefits,
    materialsImageUrl: config.materialsImageUrl,
    materialsImageAlt: config.materialsImageAlt,
    ingredients: config.ingredients,
    bullets: config.bullets,
    noMaterialsNote: config.noMaterialsNote,
    upsellNote: config.upsellNote,
    upsellCtaLabel: config.upsellCtaLabel,
    upsellTargetProductId: config.upsellTargetProductId,
    upsellTargetProductSlug: upsellProductSlug,
    upsellTargetVariantId: config.upsellTargetVariantId,
    upsellTargetVariantSlug: upsellVariantSlug,
    upsellHref: upsellProductSlug
      ? buildProductHref(
          upsellProductSlug,
          upsellVariantSlug,
          config.upsellTargetVariant?.isDefault,
        )
      : null,
    craftNotes: config.craftNotes
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((n) => ({
        id: n.id,
        term: n.term,
        detail: n.detail,
        sortOrder: n.sortOrder,
      })),
  };
}

function mapOptionGroupBindings(
  bindings: Array<{
    placement: string;
    headingOverride: string | null;
    includeAllOption: boolean;
    allOptionLabel: string | null;
    sortOrder: number;
    optionGroup: Prisma.OptionGroupGetPayload<{
      include: { values: true };
    }>;
  }>,
): StorefrontOptionGroup[] {
  return bindings
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((binding) => ({
      id: binding.optionGroup.id,
      slug: binding.optionGroup.slug,
      name: binding.optionGroup.name,
      displayKind: binding.optionGroup.displayKind,
      equalWidthOnDesktop: binding.optionGroup.equalWidthOnDesktop,
      placement: binding.placement,
      headingOverride: binding.headingOverride,
      includeAllOption: binding.includeAllOption,
      allOptionLabel: binding.allOptionLabel,
      sortOrder: binding.sortOrder,
      values: binding.optionGroup.values
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((v) => ({
          id: v.id,
          slug: v.slug,
          code: v.code,
          label: v.label,
          subtitle: v.subtitle,
          description: v.description,
          imageUrl: v.imageUrl,
          accentColor: v.accentColor,
          sortOrder: v.sortOrder,
        })),
    }));
}

function mapActionButton(
  button: Prisma.ActionButtonGetPayload<{
    include: {
      targetProduct: { select: { slug: true } };
      targetVariant: { select: { slug: true; isDefault: true } };
    };
  }>,
): StorefrontActionButton {
  const targetProductSlug = button.targetProduct?.slug ?? null;
  const targetVariantSlug = button.targetVariant?.slug ?? null;
  return {
    id: button.id,
    label: button.label,
    href: targetProductSlug
      ? buildProductHref(
          targetProductSlug,
          targetVariantSlug,
          button.targetVariant?.isDefault,
        )
      : normalizeStorefrontHref(button.href),
    variant: button.variant,
    actionType: button.actionType,
    iconKey: button.iconKey,
    openInNewTab: button.openInNewTab,
    targetProductSlug,
    targetVariantSlug,
    sortOrder: button.sortOrder,
  };
}

function mapCategorySummary(
  category: Prisma.CategoryGetPayload<{
    include: { _count: { select: { products: true } } };
  }>,
): StorefrontCategorySummary {
  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    hindiName: category.hindiName,
    metaLabel: category.metaLabel,
    priceHint: category.priceHint,
    description: category.description,
    badgeText: category.badgeText,
    imageUrl: category.imageUrl ?? "",
    imageAlt: category.imageAlt,
    lqipGradient: category.lqipGradient,
    href: `/collections/${category.slug}`,
    layoutType: category.layoutType,
    productCount: category._count.products,
  };
}

function mapCollectionCard(
  collection: Prisma.CollectionGetPayload<{
    include: { _count: { select: { products: true } } };
  }>,
): StorefrontCollectionCard {
  return {
    id: collection.id,
    slug: collection.slug,
    title: collection.title,
    subtitle: collection.subtitle,
    description: collection.description,
    imageUrl: collection.imageUrl ?? "",
    imageAlt: collection.imageAlt,
    imageWidth: collection.imageWidth,
    imageHeight: collection.imageHeight,
    href: `/collections/${collection.slug}`,
    isFeatured: collection.isFeatured,
    productCount: collection._count.products,
    sortOrder: collection.sortOrder,
  };
}

function mapSiteSettings(
  settings: Prisma.SiteSettingsGetPayload<Record<string, never>> | null,
): StorefrontSiteSettings {
  if (!settings) {
    throw new NotFoundError(
      "Storefront settings have not been configured in database.",
    );
  }
  return {
    brandName: settings.brandName,
    legalEntityName: settings.legalEntityName,
    copyrightText: settings.copyrightText,
    registeredAddress: settings.registeredAddress,
    llpin: settings.llpin,
    gstin: settings.gstin,
    headerLogoUrl: settings.headerLogoUrl,
    footerLogoUrl: settings.footerLogoUrl,
    sanskritMotto: settings.sanskritMotto,
    mottoTranslation: settings.mottoTranslation,
    mantraText: settings.mantraText,
    antiCounterfeitHeading: settings.antiCounterfeitHeading,
    antiCounterfeitBody: settings.antiCounterfeitBody,
    supportPhone: settings.supportPhone,
    supportEmail: settings.supportEmail,
    supportHours: settings.supportHours,
    whatsappUrl: settings.whatsappUrl,
    whatsappTrackUrl: settings.whatsappTrackUrl,
    bulkGiftingWhatsappUrl: settings.bulkGiftingWhatsappUrl,
    newsletterSignupUrl: settings.newsletterSignupUrl
      ? normalizeStorefrontHref(settings.newsletterSignupUrl)
      : null,
    wholesaleInquiryUrl: settings.wholesaleInquiryUrl,
    accountUrl: settings.accountUrl
      ? normalizeStorefrontHref(settings.accountUrl)
      : null,
    primaryOfferUrl: settings.primaryOfferUrl
      ? normalizeStorefrontHref(settings.primaryOfferUrl)
      : null,
    megaMenuOfferLabel: settings.megaMenuOfferLabel,
    megaMenuOfferHref: settings.megaMenuOfferHref
      ? normalizeStorefrontHref(settings.megaMenuOfferHref)
      : null,
    shipsInLabel: settings.shipsInLabel,
    deliveryWindowLabel: settings.deliveryWindowLabel,
    minDispatchDays: settings.minDispatchDays,
    maxDispatchDays: settings.maxDispatchDays,
    codFee: settings.codFee,
    prepaidShippingLabel: settings.prepaidShippingLabel,
    codShippingLabel: settings.codShippingLabel,
    exchangeWindowHours: settings.exchangeWindowHours,
    happyCustomersLabel: settings.happyCustomersLabel,
    repeatCustomersLabel: settings.repeatCustomersLabel,
    popularSearchTerms: settings.popularSearchTerms,
    searchPlaceholder: settings.searchPlaceholder,
    footerContactEyebrow: settings.footerContactEyebrow,
    footerContactHeading: settings.footerContactHeading,
    footerBandHeading: settings.footerBandHeading,
    collectionsFooterHeading: settings.collectionsFooterHeading,
  };
}

async function getRefillScents(db: Database): Promise<StorefrontRefillScent[]> {
  const refillSourceProducts = await db.product.findMany({
    where: {
      status: "ACTIVE",
      category: {
        slug: { in: ["incense-sticks", "organic-havan-cups"] },
      },
    },
    orderBy: [{ sortOrder: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      accentColor: true,
      variants: {
        where: { isActive: true, refillScentName: { not: null } },
        select: { refillScentName: true },
      },
    },
  });

  const seen = new Set<string>();
  const scents: StorefrontRefillScent[] = [];
  for (const product of refillSourceProducts) {
    const label = product.name.trim();
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      scents.push({
        id: product.id,
        slug: product.slug,
        name: label,
        accentColor: product.accentColor,
      });
    }
  }
  return scents;
}

const SECTION_SLIDES_INCLUDE = {
  where: { isActive: true },
  orderBy: { sortOrder: "asc" as const },
  include: {
    linkedProduct: { select: { slug: true } },
    buttons: {
      orderBy: { sortOrder: "asc" as const },
      include: {
        targetProduct: { select: { slug: true } },
        targetVariant: { select: { slug: true, isDefault: true } },
      },
    },
  },
} satisfies Prisma.PageSection$slidesArgs;

const SECTION_BASE_INCLUDE = {
  buttons: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      targetProduct: { select: { slug: true } },
      targetVariant: { select: { slug: true, isDefault: true } },
    },
  },
  stats: {
    orderBy: { sortOrder: "asc" as const },
  },
  items: {
    where: { isActive: true },
    orderBy: { sortOrder: "asc" as const },
    include: {
      product: {
        include: PRODUCT_SUMMARY_INCLUDE,
      },
      variant: true,
      category: {
        include: {
          _count: { select: { products: true } },
        },
      },
      collection: {
        include: {
          _count: { select: { products: true } },
        },
      },
    },
  },
} satisfies Prisma.PageSectionInclude;

const SECTION_INCLUDE = {
  slides: SECTION_SLIDES_INCLUDE,
  ...SECTION_BASE_INCLUDE,
} satisfies Prisma.PageSectionInclude;

type SectionPayload = Prisma.PageSectionGetPayload<{
  include: typeof SECTION_BASE_INCLUDE;
}> & {
  slides?: Prisma.PageSectionGetPayload<{
    include: { slides: typeof SECTION_SLIDES_INCLUDE };
  }>["slides"];
};

function mapPageSection(section: SectionPayload): StorefrontPageSection {
  return {
    id: section.id,
    sectionKey: section.sectionKey,
    sectionType: section.sectionType,
    eyebrow: section.eyebrow,
    pillText: section.pillText,
    title: section.title,
    titleHighlight: section.titleHighlight,
    subtitle: section.subtitle,
    description: section.description,
    footnote: section.footnote,
    badgeNumber: section.badgeNumber,
    badgeLabel: section.badgeLabel,
    featuredQuote: section.featuredQuote,
    featuredQuoteAuthor: section.featuredQuoteAuthor,
    desktopImageUrl: section.desktopImageUrl,
    desktopImageAlt: section.desktopImageAlt,
    desktopImageWidth: section.desktopImageWidth,
    desktopImageHeight: section.desktopImageHeight,
    mobileImageUrl: section.mobileImageUrl,
    mobileImageAlt: section.mobileImageAlt,
    backgroundImageUrl: section.backgroundImageUrl,
    bulletPoints: section.bulletPoints,
    bulkCtaTitle: section.bulkCtaTitle,
    bulkCtaDescription: section.bulkCtaDescription,
    maxItems: section.maxItems,
    sortOrder: section.sortOrder,
    slides: (section.slides ?? []).map((slide) => ({
      id: slide.id,
      eyebrow: slide.eyebrow,
      pillText: slide.pillText,
      title: slide.title,
      titleHighlight: slide.titleHighlight,
      subtitle: slide.subtitle,
      description: slide.description,
      desktopImageUrl: slide.desktopImageUrl,
      desktopImageAlt: slide.desktopImageAlt,
      desktopImageWidth: slide.desktopImageWidth,
      desktopImageHeight: slide.desktopImageHeight,
      mobileImageUrl: slide.mobileImageUrl,
      mobileImageAlt: slide.mobileImageAlt,
      mobileImageWidth: slide.mobileImageWidth,
      mobileImageHeight: slide.mobileImageHeight,
      targetHref: slide.linkedProduct
        ? buildProductHref(slide.linkedProduct.slug)
        : slide.targetHref
          ? normalizeStorefrontHref(slide.targetHref)
          : null,
      linkedProductSlug: slide.linkedProduct?.slug ?? null,
      sortOrder: slide.sortOrder,
      buttons: slide.buttons.map(mapActionButton),
    })),
    buttons: section.buttons.map(mapActionButton),
    stats: section.stats.map((st) => ({
      id: st.id,
      value: st.value,
      label: st.label,
      iconKey: st.iconKey,
      sortOrder: st.sortOrder,
    })),
    items: section.items.map((item) => {
      const mappedProduct =
        item.product && item.product.status === "ACTIVE"
          ? mapProductSummary(item.product)
          : null;
      const mappedVariant =
        item.variant && item.product && item.product.status === "ACTIVE"
          ? mapVariant(item.variant, item.product.slug)
          : null;

      let resolvedHref = item.hrefOverride
        ? normalizeStorefrontHref(item.hrefOverride)
        : null;
      if (!resolvedHref && mappedVariant) resolvedHref = mappedVariant.href;
      else if (!resolvedHref && mappedProduct) resolvedHref = mappedProduct.href;
      else if (!resolvedHref && item.category)
        resolvedHref = `/collections/${item.category.slug}`;
      else if (!resolvedHref && item.collection)
        resolvedHref = `/collections/${item.collection.slug}`;

      return {
        id: item.id,
        itemType: item.itemType,
        slotRole: item.slotRole,
        titleOverride: item.titleOverride,
        subtitleOverride: item.subtitleOverride,
        descriptionOverride: item.descriptionOverride,
        badgeOverride: item.badgeOverride,
        ctaLabel: item.ctaLabel,
        hrefOverride: resolvedHref,
        imageOverrideUrl: item.imageOverrideUrl,
        imageAlt: item.imageAlt,
        sortOrder: item.sortOrder,
        product: mappedProduct,
        variant: mappedVariant,
        category: item.category ? mapCategorySummary(item.category) : null,
        collection: item.collection
          ? mapCollectionCard(item.collection)
          : null,
      };
    }),
  };
}

export async function getStorefrontShell(
  db: Database,
): Promise<StorefrontShell> {
  const [
    settings,
    announcements,
    navGroups,
    trustFacts,
    socialLinks,
    marqueeItems,
    cartCrossSellProducts,
    refillScents,
    cartPage,
  ] = await Promise.all([
    db.siteSettings.findFirst(),
    db.announcement.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.navMenuGroup.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        category: { select: { slug: true } },
        collection: { select: { slug: true } },
        columns: {
          orderBy: { sortOrder: "asc" },
          include: {
            links: {
              where: { isActive: true },
              orderBy: { sortOrder: "asc" },
              include: {
                product: { select: { slug: true } },
                category: { select: { slug: true } },
                collection: { select: { slug: true } },
              },
            },
          },
        },
        featuredProducts: {
          orderBy: { sortOrder: "asc" },
          include: {
            product: {
              include: {
                variants: {
                  where: { isActive: true },
                  orderBy: { sortOrder: "asc" },
                },
              },
            },
            variant: true,
          },
        },
      },
    }),
    db.storeTrustFact.findMany({
      where: {
        isActive: true,
        placement: { in: ["FOOTER", "MOBILE_QUALITY", "CART_BADGE"] },
      },
      orderBy: { sortOrder: "asc" },
    }),
    db.socialLink.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.marqueeItem.findMany({
      where: { isActive: true, placement: "COLLECTIONS_FOOTER" },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: { category: { select: { slug: true } } },
    }),
    db.product.findMany({
      where: { status: "ACTIVE", showInCartCrossSell: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: PRODUCT_SUMMARY_INCLUDE,
    }),
    getRefillScents(db),
    db.pageConfig.findFirst({
      where: { pageKey: "cart", isActive: true },
      include: {
        sections: {
          where: { isActive: true, sectionType: "CART_EMPTY" },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          include: SECTION_BASE_INCLUDE,
        },
      },
    }),
  ]);

  const mappedNavGroups: StorefrontNavMenuGroup[] = navGroups.map((group) => ({
    id: group.id,
    location: group.location,
    key: group.key,
    label: group.label,
    hindiLabel: group.hindiLabel,
    href: group.href ? normalizeStorefrontHref(group.href) : null,
    eyebrow: group.eyebrow,
    allLinkLabel: group.allLinkLabel,
    allLinkHref: group.allLinkHref
      ? normalizeStorefrontHref(group.allLinkHref)
      : null,
    priceHint: group.priceHint,
    badgeText: group.badgeText,
    imageUrl: group.imageUrl,
    lqipGradient: group.lqipGradient,
    highlights: group.highlights,
    nudgeTitle: group.nudgeTitle,
    nudgeSubtitle: group.nudgeSubtitle,
    nudgeHref: group.nudgeHref
      ? normalizeStorefrontHref(group.nudgeHref)
      : null,
    nudgeImageUrl: group.nudgeImageUrl,
    categorySlug: group.category?.slug ?? null,
    collectionSlug: group.collection?.slug ?? null,
    sortOrder: group.sortOrder,
    columns: group.columns.map((col) => ({
      id: col.id,
      kind: col.kind,
      heading: col.heading,
      sortOrder: col.sortOrder,
      links: col.links.map((link) => ({
        id: link.id,
        label: link.label,
        href: link.product
          ? buildProductHref(link.product.slug)
          : link.category
            ? `/collections/${link.category.slug}`
            : link.collection
              ? `/collections/${link.collection.slug}`
              : normalizeStorefrontHref(link.href),
        imageUrl: link.imageUrl,
        external: link.external,
        desktopHidden: link.desktopHidden,
        productSlug: link.product?.slug ?? null,
        categorySlug: link.category?.slug ?? null,
        collectionSlug: link.collection?.slug ?? null,
        sortOrder: link.sortOrder,
      })),
    })),
    featuredProducts: group.featuredProducts
      .filter((fp) => fp.product.status === "ACTIVE")
      .map((fp) => {
        const defaultVar =
          fp.variant ??
          fp.product.variants.find((v) => v.isDefault) ??
          fp.product.variants[0] ??
          null;
        return {
          id: fp.id,
          surface: fp.surface,
          title: fp.customTitle ?? fp.product.name,
          tag: fp.customTag ?? fp.product.badgeTag,
          meta: fp.customMeta ?? fp.product.shortDescription,
          priceLabel:
            fp.customPriceLabel ??
            (defaultVar ? `₹${defaultVar.price}` : null),
          price: defaultVar?.price ?? null,
          compareAtPrice: defaultVar?.compareAtPrice ?? null,
          imageUrl:
            fp.customImageUrl ??
            defaultVar?.imageUrl ??
            fp.product.primaryImageUrl,
          aspectRatio: fp.aspectRatio,
          href: buildProductHref(
            fp.product.slug,
            fp.variant?.slug ?? null,
            fp.variant ? fp.variant.isDefault : true,
          ),
          productSlug: fp.product.slug,
          variantSlug: fp.variant?.slug ?? null,
          sortOrder: fp.sortOrder,
        };
      }),
  }));

  return {
    settings: mapSiteSettings(settings),
    announcements: announcements.map((a) => ({
      id: a.id,
      text: a.text,
      linkLabel: a.linkLabel,
      linkHref: a.linkHref ? normalizeStorefrontHref(a.linkHref) : null,
      sortOrder: a.sortOrder,
    })),
    navGroups: mappedNavGroups,
    trustFacts: trustFacts.map(mapTrustFact),
    socialLinks: socialLinks.map((s) => ({
      id: s.id,
      platform: s.platform,
      label: s.label,
      href: s.href,
      sortOrder: s.sortOrder,
    })),
    marqueeItems: marqueeItems.map(mapMarqueeItem),
    cartCrossSells: cartCrossSellProducts.map(mapProductSummary),
    refillScents,
    cartEmptySection: cartPage?.sections[0]
      ? mapPageSection(cartPage.sections[0])
      : null,
  };
}

export async function getStorefrontSearch(
  db: Database,
  rawQuery: string,
): Promise<StorefrontSearch> {
  const query = rawQuery.trim();
  const [products, collections, categories] = await Promise.all([
    db.product.findMany({
      where: { status: "ACTIVE" },
      orderBy: [{ isBestseller: "desc" }, { sortOrder: "asc" }],
      include: PRODUCT_SUMMARY_INCLUDE,
    }),
    db.collection.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    }),
    db.category.findMany({
      where: { isActive: true, showInSearch: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    }),
  ]);

  if (!query) {
    const featuredProducts = products
      .filter((p) => p.isBestseller || p.isFeatured)
      .slice(0, 8);
    const initialProducts =
      featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8);
    return {
      query: "",
      total: products.length,
      products: initialProducts.map(mapProductSummary),
      collections: collections.slice(0, 6).map(mapCollectionCard),
      categories: categories.map(mapCategorySummary),
    };
  }

  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0);

  const scoredProducts = products
    .map((p) => {
      const haystack = [
        p.name,
        p.fullName,
        p.hindiName,
        p.tagline,
        p.shortDescription,
        p.smellNoteTitle,
        p.feelsLike,
        p.category?.name,
        ...p.searchKeywords,
        ...p.variants.map((v) => v.label),
        ...p.options.map((o) => o.optionValue.label),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matches = tokens.every((tok) => haystack.includes(tok));
      if (!matches) return null;

      let score = 0;
      const lowerName = p.name.toLowerCase();
      const lowerFull = p.fullName.toLowerCase();
      const lowerQ = query.toLowerCase();
      if (lowerName === lowerQ || lowerFull === lowerQ) score += 100;
      else if (lowerName.startsWith(lowerQ) || lowerFull.startsWith(lowerQ))
        score += 50;
      else if (lowerName.includes(lowerQ) || lowerFull.includes(lowerQ))
        score += 25;
      if (p.isBestseller) score += 5;

      return { product: p, score };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort((a, b) => b.score - a.score || a.product.sortOrder - b.product.sortOrder);

  const matchingCollections = collections.filter((c) => {
    const hay = `${c.title} ${c.subtitle ?? ""} ${c.description ?? ""}`.toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  });

  const matchingCategories = categories.filter((c) => {
    const hay = `${c.name} ${c.hindiName ?? ""} ${c.description ?? ""}`.toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  });

  return {
    query,
    total: scoredProducts.length,
    products: scoredProducts.map((entry) => mapProductSummary(entry.product)),
    collections: matchingCollections.map(mapCollectionCard),
    categories: matchingCategories.map(mapCategorySummary),
  };
}

const ABOVE_THE_FOLD_HOME_KEYS = ["hero", "scent_ribbon", "ritual_categories"] as const;

export async function getStorefrontHome(
  db: Database,
  options: { band?: "above" | "all" } = {},
): Promise<StorefrontHome> {
  const band = options.band ?? "all";
  const [pageMeta, sections, marqueeItems, trustFacts, reviews, bestsellers, categories] =
    await Promise.all([
      db.pageConfig.findFirst({
        where: { pageKey: "home", isActive: true },
        include: {
          sections: {
            where: { isActive: true },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            select: { sectionKey: true },
          },
        },
      }),
      db.pageSection.findMany({
        where: {
          page: { pageKey: "home", isActive: true },
          isActive: true,
          ...(band === "above"
            ? { sectionKey: { in: [...ABOVE_THE_FOLD_HOME_KEYS] } }
            : {}),
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: SECTION_INCLUDE,
      }),
      db.marqueeItem.findMany({
        where: { isActive: true, placement: "LANDING_RIBBON" },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: { category: { select: { slug: true } } },
      }),
      band === "above"
        ? Promise.resolve([])
        : db.storeTrustFact.findMany({
            where: { isActive: true, placement: "CRAFT_PILLAR" },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          }),
      band === "above"
        ? Promise.resolve([])
        : db.review.findMany({
            where: {
              isApproved: true,
              placements: { has: "LANDING_VOICES" },
            },
            orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { id: "asc" }],
            include: {
              product: { select: { slug: true, name: true } },
              category: { select: { slug: true } },
              offer: { select: { slug: true } },
            },
          }),
      band === "above"
        ? Promise.resolve([])
        : db.product.findMany({
            where: { status: "ACTIVE", isBestseller: true },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            include: PRODUCT_SUMMARY_INCLUDE,
          }),
      db.category.findMany({
        where: { isActive: true, showInRituals: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: { _count: { select: { products: true } } },
      }),
    ]);

  if (!pageMeta) {
    throw new NotFoundError("Home page configuration was not found in database.");
  }

  const availableSectionKeys = pageMeta.sections.map((s) => s.sectionKey);

  return {
    page: {
      id: pageMeta.id,
      pageKey: pageMeta.pageKey,
      title: pageMeta.title,
      seoTitle: pageMeta.seoTitle,
      seoDescription: pageMeta.seoDescription,
      heading: pageMeta.heading,
      subtitle: pageMeta.subtitle,
    },
    sections: sections.map(mapPageSection),
    marqueeItems: marqueeItems.map(mapMarqueeItem),
    trustFacts: trustFacts.map(mapTrustFact),
    reviews: reviews.map(mapReview),
    bestsellers: bestsellers.map(mapProductSummary),
    categories: categories.map(mapCategorySummary),
    availableSectionKeys,
  };
}

export async function getStorefrontHomeSections(
  db: Database,
  keys: readonly string[],
): Promise<StorefrontHomeSectionsResponse> {
  const sortedKeys = Array.from(new Set(keys)).sort();
  const keySet = new Set(sortedKeys);
  const [page, sections, marqueeItems, trustFacts, reviews, bestsellers, categories] =
    await Promise.all([
      db.pageConfig.findFirst({
        where: { pageKey: "home", isActive: true },
        select: { id: true },
      }),
      db.pageSection.findMany({
        where: {
          page: { pageKey: "home", isActive: true },
          isActive: true,
          sectionKey: { in: sortedKeys },
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: keySet.has("hero") ? SECTION_INCLUDE : SECTION_BASE_INCLUDE,
      }),
      keySet.has("scent_ribbon")
        ? db.marqueeItem.findMany({
            where: { isActive: true, placement: "LANDING_RIBBON" },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            include: { category: { select: { slug: true } } },
          })
        : Promise.resolve([]),
      keySet.has("craft")
        ? db.storeTrustFact.findMany({
            where: { isActive: true, placement: "CRAFT_PILLAR" },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          })
        : Promise.resolve([]),
      keySet.has("voices")
        ? db.review.findMany({
            where: {
              isApproved: true,
              placements: { has: "LANDING_VOICES" },
            },
            orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { id: "asc" }],
            include: {
              product: { select: { slug: true, name: true } },
              category: { select: { slug: true } },
              offer: { select: { slug: true } },
            },
          })
        : Promise.resolve([]),
      keySet.has("bestsellers")
        ? db.product.findMany({
            where: { status: "ACTIVE", isBestseller: true },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            include: PRODUCT_SUMMARY_INCLUDE,
          })
        : Promise.resolve([]),
      keySet.has("ritual_categories")
        ? db.category.findMany({
            where: { isActive: true, showInRituals: true },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            include: { _count: { select: { products: true } } },
          })
        : Promise.resolve([]),
    ]);

  if (!page) {
    throw new NotFoundError("Home page configuration was not found in database.");
  }

  return {
    sections: sections.map(mapPageSection),
    marqueeItems: marqueeItems.map(mapMarqueeItem),
    trustFacts: trustFacts.map(mapTrustFact),
    reviews: reviews.map(mapReview),
    bestsellers: bestsellers.map(mapProductSummary),
    categories: categories.map(mapCategorySummary),
  };
}

export async function getStorefrontCollections(
  db: Database,
  pageNum: number,
  limitNum: number,
): Promise<StorefrontCollectionsDirectory> {
  const pageConfig = await db.pageConfig.findFirst({
    where: { pageKey: "collections", isActive: true },
  });

  const limit = limitNum > 0 ? limitNum : (pageConfig?.itemsPerPage ?? 24);
  const page = Math.max(1, pageNum);

  const [total, items] = await Promise.all([
    db.collection.count({
      where: { isActive: true, showInDirectory: true },
    }),
    db.collection.findMany({
      where: { isActive: true, showInDirectory: true },
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: { select: { products: true } },
      },
    }),
  ]);

  return {
    page: pageConfig
      ? {
          id: pageConfig.id,
          pageKey: pageConfig.pageKey,
          title: pageConfig.title,
          seoTitle: pageConfig.seoTitle,
          seoDescription: pageConfig.seoDescription,
          heading: pageConfig.heading,
          subtitle: pageConfig.subtitle,
          itemsPerPage: pageConfig.itemsPerPage,
        }
      : null,
    items: items.map(mapCollectionCard),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

type OfferSummaryPayload = Prisma.OfferGetPayload<{
  include: {
    freeGifts: {
      include: { product: { select: { slug: true } } };
    };
    valueRows: true;
  };
}>;

function mapOfferSummary(offer: OfferSummaryPayload): StorefrontOfferSummary {
  return {
    id: offer.id,
    slug: offer.slug,
    name: offer.name,
    offerType: offer.offerType,
    eyebrow: offer.eyebrow,
    tagText: offer.tagText,
    headlineEmpty: offer.headlineEmpty,
    headlineInProgress: offer.headlineInProgress,
    headlineComplete: offer.headlineComplete,
    emblemTag: offer.emblemTag,
    subtitle: offer.subtitle,
    description: offer.description,
    hangingTagTitle: offer.hangingTagTitle,
    hangingTagSubtitle: offer.hangingTagSubtitle,
    desktopGiftHighlight: offer.desktopGiftHighlight,
    heroImageUrl: offer.heroImageUrl,
    heroImageAlt: offer.heroImageAlt,
    backLinkLabel: offer.backLinkLabel,
    backLinkHref: offer.backLinkHref
      ? normalizeStorefrontHref(offer.backLinkHref)
      : null,
    requiredSlots: offer.requiredSlots,
    allowDuplicatePicks: offer.allowDuplicatePicks,
    offerPrice: offer.offerPrice,
    compareAtPrice: offer.compareAtPrice,
    prepaidPrice: offer.prepaidPrice,
    unitPriceText: offer.unitPriceText,
    unitSummaryText: offer.unitSummaryText,
    valueSummaryHeading: offer.valueSummaryHeading,
    valueSummaryFootnote: offer.valueSummaryFootnote,
    ctaLabel: offer.ctaLabel,
    seoTitle: offer.seoTitle,
    seoDescription: offer.seoDescription,
    isActive: offer.isActive,
    freeGifts: offer.freeGifts.map((fg) => ({
      id: fg.id,
      productSlug: fg.product?.slug ?? null,
      title: fg.title,
      subtitle: fg.subtitle,
      badgeText: fg.badgeText,
      quantity: fg.quantity,
      imageUrl: fg.imageUrl,
      imageAlt: fg.imageAlt,
      sortOrder: fg.sortOrder,
    })),
    valueRows: offer.valueRows.map((vr) => ({
      id: vr.id,
      label: vr.label,
      value: vr.value,
      isEmphasis: vr.isEmphasis,
      sortOrder: vr.sortOrder,
    })),
  };
}

export async function getStorefrontCategoryCatalog(
  db: Database,
  slug: string,
  options: { part?: "core" | "all" } = {},
): Promise<StorefrontCategoryCatalog> {
  const isCoreOnly = options.part === "core";
  const category = await db.category.findFirst({
    where: { slug, isActive: true },
    include: {
      bannerTargetProduct: { select: { slug: true } },
      bannerTargetVariant: { select: { slug: true, isDefault: true } },
      stickyTargetProduct: { select: { slug: true } },
      stickyTargetVariant: { select: { slug: true, isDefault: true } },
      upsellTargetProduct: { select: { slug: true } },
      upsellTargetVariant: { select: { slug: true, isDefault: true } },
      optionGroups: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: {
          optionGroup: {
            include: {
              values: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
            },
          },
        },
      },
      marqueeItems: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: { category: { select: { slug: true } } },
      },
    },
  });

  if (category) {
    const productFilter: Prisma.ProductWhereInput = category.collectionId
      ? {
          status: "ACTIVE",
          OR: [
            { categoryId: category.id },
            { collections: { some: { collectionId: category.collectionId } } },
          ],
        }
      : {
          status: "ACTIVE",
          categoryId: category.id,
        };

    const [products, secondary, globalMarquees] = await Promise.all([
      db.product.findMany({
        where: productFilter,
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: PRODUCT_SUMMARY_INCLUDE,
      }),
      isCoreOnly
        ? Promise.resolve<StorefrontCategorySecondary>({
            sections: [],
            trustFacts: [],
            reviews: [],
            faqs: [],
            seeWhyConfig: null,
            offers: [],
          })
        : fetchCategorySecondaryData(db, {
            categoryId: category.id,
            slug,
          }),
      category.marqueeItems.length === 0
        ? db.marqueeItem.findMany({
            where: {
              isActive: true,
              placement: "COLLECTION_MARQUEE",
              categoryId: null,
            },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            include: { category: { select: { slug: true } } },
          })
        : Promise.resolve([]),
    ]);

    const marquees =
      category.marqueeItems.length > 0 ? category.marqueeItems : globalMarquees;

    const bannerTargetSlug = category.bannerTargetProduct?.slug ?? null;
    const bannerVariantSlug = category.bannerTargetVariant?.slug ?? null;

    return {
      kind: "category",
      id: category.id,
      slug: category.slug,
      name: category.name,
      hindiName: category.hindiName,
      metaLabel: category.metaLabel,
      priceHint: category.priceHint,
      description: category.description,
      badgeText: category.badgeText,
      imageUrl: category.imageUrl,
      imageAlt: category.imageAlt,
      seoTitle: category.seoTitle,
      seoDescription: category.seoDescription,
      layoutType: category.layoutType,
      heroEyebrow: category.heroEyebrow,
      heroTitleMain: category.heroTitleMain,
      heroTitleEm: category.heroTitleEm,
      heroSubtitle: category.heroSubtitle,
      heroBannerImageUrl: category.heroBannerImageUrl,
      heroBannerImageAlt: category.heroBannerImageAlt,
      wideLayoutOnDesktop: category.wideLayoutOnDesktop,
      threeColumnOnDesktop: category.threeColumnOnDesktop,
      preserveGridFlow: category.preserveGridFlow,
      marqueeAfterIndex: category.marqueeAfterIndex,
      bannerAfterIndex: category.bannerAfterIndex,
      finderAfterIndex: category.finderAfterIndex,
      bannerTitle: category.bannerTitle,
      bannerDescription: category.bannerDescription,
      bannerPriceText: category.bannerPriceText,
      bannerCompareAtText: category.bannerCompareAtText,
      bannerUnitPriceText: category.bannerUnitPriceText,
      bannerCtaLabel: category.bannerCtaLabel,
      bannerHref: bannerTargetSlug
        ? buildProductHref(
            bannerTargetSlug,
            bannerVariantSlug,
            category.bannerTargetVariant?.isDefault,
          )
        : category.bannerHref
          ? normalizeStorefrontHref(category.bannerHref)
          : null,
      bannerImageUrl: category.bannerImageUrl,
      bannerImageAlt: category.bannerImageAlt,
      bannerTargetProductSlug: bannerTargetSlug,
      bannerTargetVariantSlug: bannerVariantSlug,
      finderHeading: category.finderHeading,
      galleryHeading: category.galleryHeading,
      comparisonHeading: category.comparisonHeading,
      comparisonLeftPrice: category.comparisonLeftPrice,
      comparisonLeftLines: category.comparisonLeftLines,
      comparisonRightPrice: category.comparisonRightPrice,
      comparisonRightLines: category.comparisonRightLines,
      reviewsHeading: category.reviewsHeading,
      faqsHeading: category.faqsHeading,
      stickyIdleTitle: category.stickyIdleTitle,
      stickyIdleSubtitle: category.stickyIdleSubtitle,
      stickyIdleCtaLabel: category.stickyIdleCtaLabel,
      stickyTargetProductSlug: category.stickyTargetProduct?.slug ?? null,
      stickyTargetVariantSlug: category.stickyTargetVariant?.slug ?? null,
      upsellCtaLabel: category.upsellCtaLabel,
      upsellTargetProductSlug: category.upsellTargetProduct?.slug ?? null,
      upsellTargetVariantSlug: category.upsellTargetVariant?.slug ?? null,
      seeWhyConfig: secondary.seeWhyConfig,
      sections: secondary.sections,
      optionGroups: mapOptionGroupBindings(category.optionGroups),
      products: products.map(mapProductSummary),
      marquees: marquees.map(mapMarqueeItem),
      trustFacts: secondary.trustFacts,
      reviews: secondary.reviews,
      faqs: secondary.faqs,
      offers: secondary.offers,
    };
  }

  // Fallback to Collection lookup (e.g. /collections/bestseller, /collections/gift-boxes)
  const collection = await db.collection.findFirst({
    where: { slug, isActive: true },
  });

  if (!collection) {
    throw new NotFoundError(`Collection "${slug}" not found`);
  }

  const [collectionProducts, faqs, marquees, trustFacts] = await Promise.all([
    db.collectionProduct.findMany({
      where: {
        collectionId: collection.id,
        product: { status: "ACTIVE" },
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        product: {
          include: PRODUCT_SUMMARY_INCLUDE,
        },
      },
    }),
    isCoreOnly
      ? Promise.resolve([])
      : db.faq.findMany({
          where: { isActive: true, scope: "GLOBAL" },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          include: {
            product: { select: { slug: true } },
            category: { select: { slug: true } },
            offer: { select: { slug: true } },
          },
        }),
    db.marqueeItem.findMany({
      where: {
        isActive: true,
        placement: "COLLECTION_MARQUEE",
        categoryId: null,
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: { category: { select: { slug: true } } },
    }),
    isCoreOnly
      ? Promise.resolve([])
      : db.storeTrustFact.findMany({
          where: {
            isActive: true,
            placement: { in: ["SEE_WHY_POLICY", "CART_BADGE"] },
          },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        }),
  ]);

  return {
    kind: "collection",
    id: collection.id,
    slug: collection.slug,
    name: collection.title,
    hindiName: null,
    metaLabel: collection.subtitle,
    priceHint: null,
    description: collection.description,
    badgeText: null,
    imageUrl: collection.imageUrl,
    imageAlt: collection.imageAlt,
    seoTitle: collection.seoTitle,
    seoDescription: collection.seoDescription,
    layoutType: "STANDARD_GRID",
    heroEyebrow: null,
    heroTitleMain: collection.title,
    heroTitleEm: null,
    heroSubtitle: collection.subtitle ?? collection.description,
    heroBannerImageUrl: collection.imageUrl,
    heroBannerImageAlt: collection.imageAlt,
    wideLayoutOnDesktop: false,
    threeColumnOnDesktop: false,
    preserveGridFlow: true,
    marqueeAfterIndex: null,
    bannerAfterIndex: null,
    finderAfterIndex: null,
    bannerTitle: null,
    bannerDescription: null,
    bannerPriceText: null,
    bannerCompareAtText: null,
    bannerUnitPriceText: null,
    bannerCtaLabel: null,
    bannerHref: null,
    bannerImageUrl: null,
    bannerImageAlt: null,
    bannerTargetProductSlug: null,
    bannerTargetVariantSlug: null,
    finderHeading: null,
    galleryHeading: null,
    comparisonHeading: null,
    comparisonLeftPrice: null,
    comparisonLeftLines: [],
    comparisonRightPrice: null,
    comparisonRightLines: [],
    reviewsHeading: null,
    faqsHeading: null,
    stickyIdleTitle: null,
    stickyIdleSubtitle: null,
    stickyIdleCtaLabel: null,
    stickyTargetProductSlug: null,
    stickyTargetVariantSlug: null,
    upsellCtaLabel: null,
    upsellTargetProductSlug: null,
    upsellTargetVariantSlug: null,
    seeWhyConfig: null,
    sections: [],
    optionGroups: [],
    products: collectionProducts.map((cp) => mapProductSummary(cp.product)),
    marquees: marquees.map(mapMarqueeItem),
    trustFacts: trustFacts.map(mapTrustFact),
    reviews: [],
    faqs: faqs.map(mapFaq),
    offers: [],
  };
}

async function fetchCategorySecondaryData(
  db: Database,
  params: {
    categoryId: string;
    slug: string;
  },
): Promise<StorefrontCategorySecondary> {
  const [
    seeWhyRow,
    directReviews,
    directFaqs,
    pageConfig,
    trustFacts,
    categoryReviewsFromProducts,
    categoryOffers,
  ] = await Promise.all([
    db.seeWhyConfig.findUnique({
      where: { categoryId: params.categoryId },
      include: {
        craftNotes: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        upsellTargetProduct: { select: { slug: true } },
        upsellTargetVariant: { select: { slug: true, isDefault: true } },
      },
    }),
    db.review.findMany({
      where: { isApproved: true, categoryId: params.categoryId },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { id: "asc" }],
      include: {
        product: { select: { slug: true, name: true } },
        category: { select: { slug: true } },
        offer: { select: { slug: true } },
      },
    }),
    db.faq.findMany({
      where: { isActive: true, categoryId: params.categoryId },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        product: { select: { slug: true } },
        category: { select: { slug: true } },
        offer: { select: { slug: true } },
      },
    }),
    db.pageConfig.findFirst({
      where: {
        isActive: true,
        pageKey: { in: [params.slug, `category:${params.slug}`] },
      },
      include: {
        sections: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          include: SECTION_INCLUDE,
        },
      },
    }),
    db.storeTrustFact.findMany({
      where: {
        isActive: true,
        placement: {
          in: ["PERFUME_FACT", "PERFUME_TRUST_CHIP", "SEE_WHY_POLICY", "CART_BADGE"],
        },
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.review.findMany({
      where: {
        isApproved: true,
        categoryId: null,
        product: { categoryId: params.categoryId },
      },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { id: "asc" }],
      include: {
        product: { select: { slug: true, name: true } },
        category: { select: { slug: true } },
        offer: { select: { slug: true } },
      },
    }),
    db.offer.findMany({
      where: {
        isActive: true,
        OR: [
          { products: { some: { product: { categoryId: params.categoryId } } } },
          { slug: params.slug === "body-perfume" ? { contains: "perfume" } : "__none__" },
        ],
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        freeGifts: {
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          include: { product: { select: { slug: true } } },
        },
        valueRows: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      },
    }),
  ]);

  const seenReviewIds = new Set(directReviews.map((r) => r.id));
  const combinedReviews = [
    ...directReviews,
    ...categoryReviewsFromProducts.filter((r) => !seenReviewIds.has(r.id)),
  ];

  return {
    seeWhyConfig: seeWhyRow ? mapSeeWhy(seeWhyRow) : null,
    sections: (pageConfig?.sections ?? []).map(mapPageSection),
    trustFacts: trustFacts.map(mapTrustFact),
    reviews: combinedReviews.map(mapReview),
    faqs: directFaqs.map(mapFaq),
    offers: categoryOffers.map(mapOfferSummary),
  };
}

export async function getStorefrontCategorySecondary(
  db: Database,
  slug: string,
): Promise<StorefrontCategorySecondary> {
  const category = await db.category.findFirst({
    where: { slug, isActive: true },
    select: { id: true },
  });

  if (!category) {
    const collection = await db.collection.findFirst({
      where: { slug, isActive: true },
      select: { id: true },
    });
    if (!collection) {
      throw new NotFoundError(`Collection "${slug}" not found`);
    }
    const [faqs, trustFacts] = await Promise.all([
      db.faq.findMany({
        where: { isActive: true, scope: "GLOBAL" },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: {
          product: { select: { slug: true } },
          category: { select: { slug: true } },
          offer: { select: { slug: true } },
        },
      }),
      db.storeTrustFact.findMany({
        where: {
          isActive: true,
          placement: { in: ["SEE_WHY_POLICY", "CART_BADGE"] },
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
    ]);
    return {
      sections: [],
      trustFacts: trustFacts.map(mapTrustFact),
      reviews: [],
      faqs: faqs.map(mapFaq),
      seeWhyConfig: null,
      offers: [],
    };
  }

  return fetchCategorySecondaryData(db, {
    categoryId: category.id,
    slug,
  });
}

export async function getStorefrontOfferDetail(
  db: Database,
  slug: string,
): Promise<StorefrontOfferDetail> {
  const offer = await db.offer.findFirst({
    where: { slug, isActive: true },
    include: {
      freeGifts: {
        orderBy: { sortOrder: "asc" },
        include: { product: { select: { slug: true } } },
      },
      valueRows: {
        orderBy: { sortOrder: "asc" },
      },
      optionGroups: {
        orderBy: { sortOrder: "asc" },
        include: {
          optionGroup: {
            include: {
              values: { orderBy: { sortOrder: "asc" } },
            },
          },
        },
      },
      products: {
        orderBy: { sortOrder: "asc" },
        include: {
          product: {
            include: PRODUCT_SUMMARY_INCLUDE,
          },
          variant: true,
        },
      },
      faqs: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          product: { select: { slug: true } },
          category: { select: { slug: true } },
          offer: { select: { slug: true } },
        },
      },
      reviews: {
        where: { isApproved: true },
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        include: {
          product: { select: { slug: true, name: true } },
          category: { select: { slug: true } },
          offer: { select: { slug: true } },
        },
      },
    },
  });

  if (!offer) {
    throw new NotFoundError(`Offer "${slug}" not found`);
  }

  return {
    offer: mapOfferSummary(offer),
    optionGroups: mapOptionGroupBindings(offer.optionGroups),
    eligibleProducts: offer.products
      .filter((op) => op.product.status === "ACTIVE")
      .map((op) => {
        const base = mapProductSummary(op.product);
        return {
          ...base,
          badgeOverride: op.badgeOverride,
          offerVariantSlug: op.variant?.slug ?? null,
          offerVariantId: op.variant?.id ?? null,
          offerProductPrice: op.variant?.price ?? base.price,
          offerProductCompareAtPrice:
            op.variant?.compareAtPrice ?? base.compareAtPrice,
        };
      }),
    faqs: offer.faqs.map(mapFaq),
    reviews: offer.reviews.map(mapReview),
  };
}

async function fetchProductSecondaryData(
  db: Database,
  params: {
    productId: string;
    categoryId: string;
    preloadedNonUpsellRelations?: Array<
      Prisma.ProductRelationGetPayload<{
        include: {
          targetProduct: { include: typeof PRODUCT_SUMMARY_INCLUDE };
          targetVariant: true;
        };
      }>
    >;
    preloadedTrustFacts?: TrustFactRow[];
  },
): Promise<StorefrontProductSecondary> {
  const [
    ingredients,
    craftNotes,
    usageSteps,
    queriedRelations,
    productReviews,
    productFaqs,
    queriedTrustFacts,
  ] = await Promise.all([
    db.productIngredient.findMany({
      where: { productId: params.productId },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.productCraftNote.findMany({
      where: { productId: params.productId },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.productUsageStep.findMany({
      where: { productId: params.productId },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    params.preloadedNonUpsellRelations
      ? Promise.resolve(params.preloadedNonUpsellRelations)
      : db.productRelation.findMany({
          where: {
            sourceProductId: params.productId,
            relationType: { not: "UPSELL_BUNDLE" },
          },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          include: {
            targetProduct: { include: PRODUCT_SUMMARY_INCLUDE },
            targetVariant: true,
          },
        }),
    db.review.findMany({
      where: { isApproved: true, productId: params.productId },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { id: "asc" }],
      include: {
        product: { select: { slug: true, name: true } },
        category: { select: { slug: true } },
        offer: { select: { slug: true } },
      },
    }),
    db.faq.findMany({
      where: {
        isActive: true,
        OR: [
          { productId: params.productId },
          { categoryId: params.categoryId },
          { scope: "GLOBAL" },
        ],
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        product: { select: { slug: true } },
        category: { select: { slug: true } },
        offer: { select: { slug: true } },
      },
    }),
    params.preloadedTrustFacts
      ? Promise.resolve(params.preloadedTrustFacts)
      : db.storeTrustFact.findMany({
          where: {
            isActive: true,
            placement: { in: ["PDP_CHIP", "SEE_WHY_POLICY", "CART_BADGE"] },
          },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        }),
  ]);

  const finalReviews =
    productReviews.length > 0
      ? productReviews
      : await db.review.findMany({
          where: { isApproved: true, categoryId: params.categoryId },
          orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { id: "asc" }],
          take: 8,
          include: {
            product: { select: { slug: true, name: true } },
            category: { select: { slug: true } },
            offer: { select: { slug: true } },
          },
        });

  const activeRelations = queriedRelations.filter(
    (rel) => rel.targetProduct.status === "ACTIVE",
  );

  let fallbackGoesWellWith: ProductSummaryPayload[] = [];
  if (activeRelations.length === 0) {
    fallbackGoesWellWith = await db.product.findMany({
      where: { status: "ACTIVE", id: { not: params.productId } },
      orderBy: [{ isBestseller: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
      take: 4,
      include: PRODUCT_SUMMARY_INCLUDE,
    });
  }

  const goesWellWith =
    activeRelations.length > 0
      ? activeRelations.map((rel) => {
          const targetSummary = mapProductSummary(rel.targetProduct);
          return {
            ...targetSummary,
            primaryImageUrl: rel.customImageUrl ?? targetSummary.primaryImageUrl,
            relationHeading: rel.customHeading,
            relationDescription: rel.customDescription,
            relationCtaLabel: rel.customCtaLabel,
          };
        })
      : fallbackGoesWellWith.map((p) => ({
          ...mapProductSummary(p),
          relationHeading: null,
          relationDescription: null,
          relationCtaLabel: null,
        }));

  const orderedFaqs = productFaqs.slice().sort((a, b) => {
    const rank = (f: FaqRow) =>
      f.productId === params.productId
        ? 0
        : f.categoryId === params.categoryId
          ? 1
          : 2;
    return rank(a) - rank(b) || a.sortOrder - b.sortOrder;
  });

  return {
    ingredients: ingredients.map((ing) => ({
      id: ing.id,
      name: ing.name,
      sortOrder: ing.sortOrder,
    })),
    craftNotes: craftNotes.map((cn) => ({
      id: cn.id,
      term: cn.term,
      detail: cn.detail,
      sortOrder: cn.sortOrder,
    })),
    usageSteps: usageSteps.map((step) => ({
      id: step.id,
      iconKey: step.iconKey,
      label: step.label,
      description: step.description,
      sortOrder: step.sortOrder,
    })),
    goesWellWith,
    reviews: finalReviews.map(mapReview),
    faqs: orderedFaqs.map(mapFaq),
    trustFacts: queriedTrustFacts.map(mapTrustFact),
  };
}

export async function getStorefrontProductDetail(
  db: Database,
  slug: string,
  variantParam?: string,
  options: { part?: "core" | "all" } = {},
): Promise<StorefrontProductDetail> {
  const isCoreOnly = options.part === "core";
  let matchedVariantId: string | null = null;
  let product = await db.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: PRODUCT_SUMMARY_INCLUDE,
  });

  if (!product) {
    const matchedVariant = await db.productVariant.findFirst({
      where: {
        slug,
        isActive: true,
        product: { status: "ACTIVE" },
      },
      select: {
        id: true,
        productId: true,
      },
    });

    if (matchedVariant) {
      matchedVariantId = matchedVariant.id;
      product = await db.product.findFirst({
        where: { id: matchedVariant.productId, status: "ACTIVE" },
        include: PRODUCT_SUMMARY_INCLUDE,
      });
    }
  }

  if (!product) {
    throw new NotFoundError(`Product "${slug}" not found`);
  }

  const summary = mapProductSummary(product);

  let selectedVariantId = matchedVariantId;
  if (variantParam) {
    const requested = summary.variants.find(
      (v) => v.slug === variantParam || v.id === variantParam,
    );
    if (requested) selectedVariantId = requested.id;
  }
  if (!selectedVariantId) {
    selectedVariantId = pickPrimaryVariant(summary.variants)?.id ?? null;
  }

  const [
    productSeeWhy,
    categorySeeWhy,
    relations,
    settings,
    trustFacts,
    refillScents,
  ] = await Promise.all([
    db.seeWhyConfig.findFirst({
      where: { productId: product.id },
      include: {
        craftNotes: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        upsellTargetProduct: { select: { slug: true } },
        upsellTargetVariant: { select: { slug: true, isDefault: true } },
      },
    }),
    db.seeWhyConfig.findFirst({
      where: { categoryId: product.categoryId },
      include: {
        craftNotes: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        upsellTargetProduct: { select: { slug: true } },
        upsellTargetVariant: { select: { slug: true, isDefault: true } },
      },
    }),
    db.productRelation.findMany({
      where: {
        sourceProductId: product.id,
        ...(isCoreOnly ? { relationType: "UPSELL_BUNDLE" } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        targetProduct: {
          include: PRODUCT_SUMMARY_INCLUDE,
        },
        targetVariant: true,
      },
    }),
    db.siteSettings.findFirst(),
    db.storeTrustFact.findMany({
      where: {
        isActive: true,
        placement: { in: ["PDP_CHIP", "SEE_WHY_POLICY", "CART_BADGE"] },
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    summary.hasRefillOption ? getRefillScents(db) : Promise.resolve([]),
  ]);

  const activeRelations = relations.filter(
    (rel) => rel.targetProduct.status === "ACTIVE",
  );
  const upsellRel = activeRelations.find(
    (rel) => rel.relationType === "UPSELL_BUNDLE",
  );

  let upsellBundle: StorefrontUpsellBundle | null = null;
  if (upsellRel) {
    const targetVar =
      upsellRel.targetVariant ??
      upsellRel.targetProduct.variants.find((v) => v.isDefault) ??
      upsellRel.targetProduct.variants[0] ??
      null;
    upsellBundle = {
      id: upsellRel.id,
      badge: "Save with Combo",
      title: upsellRel.customHeading ?? upsellRel.targetProduct.name,
      subtitle:
        upsellRel.customDescription ?? upsellRel.targetProduct.shortDescription,
      ctaLabel: upsellRel.customCtaLabel ?? "View Bundle",
      price: upsellRel.customPrice ?? targetVar?.price ?? 0,
      compareAtPrice:
        upsellRel.customCompareAtPrice ?? targetVar?.compareAtPrice ?? null,
      imageUrl:
        upsellRel.customImageUrl ??
        targetVar?.imageUrl ??
        upsellRel.targetProduct.primaryImageUrl,
      targetProductId: upsellRel.targetProductId,
      targetProductSlug: upsellRel.targetProduct.slug,
      targetVariantId: targetVar?.id ?? null,
      targetVariantSlug: upsellRel.targetVariant?.slug ?? null,
      href: buildProductHref(
        upsellRel.targetProduct.slug,
        upsellRel.targetVariant?.slug ?? null,
        upsellRel.targetVariant ? upsellRel.targetVariant.isDefault : true,
      ),
    };
  }

  const secondary: StorefrontProductSecondary = isCoreOnly
    ? {
        ingredients: [],
        craftNotes: [],
        usageSteps: [],
        goesWellWith: [],
        reviews: [],
        faqs: [],
        trustFacts: trustFacts.map(mapTrustFact),
      }
    : await fetchProductSecondaryData(db, {
        productId: product.id,
        categoryId: product.categoryId,
        preloadedNonUpsellRelations: activeRelations.filter(
          (rel) => rel.relationType !== "UPSELL_BUNDLE",
        ),
        preloadedTrustFacts: trustFacts,
      });

  const seeWhyConfig = productSeeWhy ?? categorySeeWhy;
  const mappedSettings = mapSiteSettings(settings);

  return {
    selectedVariantId,
    product: {
      ...summary,
      fullDescription: product.fullDescription,
      whatsappUrl: product.whatsappUrl ?? mappedSettings.whatsappUrl,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
      ingredients: secondary.ingredients,
      craftNotes: secondary.craftNotes,
      usageSteps: secondary.usageSteps,
      seeWhy: seeWhyConfig ? mapSeeWhy(seeWhyConfig) : null,
      upsellBundle,
      goesWellWith: secondary.goesWellWith,
      reviews: secondary.reviews,
      faqs: secondary.faqs,
      trustFacts: secondary.trustFacts,
      shipsInLabel: mappedSettings.shipsInLabel,
      deliveryWindowLabel: mappedSettings.deliveryWindowLabel,
      exchangeWindowHours: mappedSettings.exchangeWindowHours,
      codFee: mappedSettings.codFee,
      prepaidShippingLabel: mappedSettings.prepaidShippingLabel,
      codShippingLabel: mappedSettings.codShippingLabel,
      refillScents,
    },
  };
}

export async function getStorefrontProductSecondary(
  db: Database,
  slug: string,
): Promise<StorefrontProductSecondary> {
  let product = await db.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: { id: true, categoryId: true },
  });

  if (!product) {
    const matchedVariant = await db.productVariant.findFirst({
      where: {
        slug,
        isActive: true,
        product: { status: "ACTIVE" },
      },
      select: { productId: true },
    });
    if (matchedVariant) {
      product = await db.product.findFirst({
        where: { id: matchedVariant.productId, status: "ACTIVE" },
        select: { id: true, categoryId: true },
      });
    }
  }

  if (!product) {
    throw new NotFoundError(`Product "${slug}" not found`);
  }

  return fetchProductSecondaryData(db, {
    productId: product.id,
    categoryId: product.categoryId,
  });
}

const REVIEW_MEDIA_URL_REGEX =
  /^\/api\/media\/reviews\/[\w-]+\/[\w][\w.-]*\.(?:jpg|jpeg|png|webp|avif)$/i;

export async function createStorefrontReview(
  db: Database,
  input: CreateStorefrontReviewInput,
): Promise<CreateStorefrontReviewResponse> {
  let targetProduct: {
    id: string;
    name: string;
    categoryId: string;
    rating: number;
    reviewCount: number;
  } | null = null;
  let targetCategory: { id: string; name: string } | null = null;
  let targetOffer: { id: string; name: string } | null = null;

  if (input.productId || input.productSlug) {
    targetProduct = await db.product.findFirst({
      where: {
        status: "ACTIVE",
        ...(input.productId
          ? { id: input.productId }
          : { slug: input.productSlug }),
      },
      select: {
        id: true,
        name: true,
        categoryId: true,
        rating: true,
        reviewCount: true,
      },
    });
    if (!targetProduct) {
      throw new NotFoundError("The reviewed product was not found.");
    }
  }

  if (input.categorySlug) {
    targetCategory = await db.category.findFirst({
      where: { slug: input.categorySlug, isActive: true },
      select: { id: true, name: true },
    });
    if (!targetCategory && !targetProduct) {
      throw new NotFoundError("The reviewed category was not found.");
    }
  }

  if (input.offerSlug) {
    targetOffer = await db.offer.findFirst({
      where: { slug: input.offerSlug, isActive: true },
      select: { id: true, name: true },
    });
    if (!targetOffer && !targetProduct && !targetCategory) {
      throw new NotFoundError("The reviewed offer was not found.");
    }
  }

  const rawPhoto = input.photoUrl?.trim() ?? "";
  if (rawPhoto && !REVIEW_MEDIA_URL_REGEX.test(rawPhoto)) {
    throw new BadRequestError("Invalid review attachment URL.");
  }

  const cleanAuthor = input.authorName.trim();
  const cleanQuote = input.quote.trim();
  const placements: ReviewPlacement[] = targetProduct
    ? ["PRODUCT_REVIEWS", "CATEGORY_REVIEWS"]
    : ["CATEGORY_REVIEWS"];

  const reviewDateLabel = formatDate(new Date());

  const created = await db.review.create({
    data: {
      productId: targetProduct?.id ?? null,
      categoryId: targetCategory?.id ?? targetProduct?.categoryId ?? null,
      offerId: targetOffer?.id ?? null,
      authorName: cleanAuthor,
      authorInitial: cleanAuthor.slice(0, 1).toUpperCase() || "S",
      authorRole: "Verified customer",
      rating: input.rating,
      quote: cleanQuote,
      photoUrl: rawPhoto || null,
      photoAlt: rawPhoto
        ? input.photoAlt?.trim() || `${cleanAuthor} review attachment`
        : null,
      productLabel: targetProduct?.name ?? targetCategory?.name ?? targetOffer?.name ?? null,
      reviewDateLabel,
      placements,
      isVerified: false,
      isFeatured: false,
      isApproved: true,
      sortOrder: -1,
    },
  });

  let nextRating: number | null = null;
  let nextCount: number | null = null;
  if (targetProduct) {
    nextCount = targetProduct.reviewCount + 1;
    nextRating = Number(
      (
        (targetProduct.rating * targetProduct.reviewCount + input.rating) /
        nextCount
      ).toFixed(2),
    );
    await db.product.update({
      where: { id: targetProduct.id },
      data: {
        rating: nextRating,
        reviewCount: nextCount,
        reviewsLabel: `${nextCount.toLocaleString("en-IN")} reviews`,
        ratingAriaLabel: `Rated ${nextRating} from ${nextCount} reviews`,
      },
    });
  }

  const createdWithRelations = await db.review.findUniqueOrThrow({
    where: { id: created.id },
    include: {
      product: { select: { slug: true, name: true } },
      category: { select: { slug: true } },
      offer: { select: { slug: true } },
    },
  });

  return {
    review: mapReview(createdWithRelations),
    rating: nextRating,
    reviewCount: nextCount,
  };
}

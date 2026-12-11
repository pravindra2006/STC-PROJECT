import type {
  StorefrontCategoryCatalog,
  StorefrontProductSummary,
} from "@repo/shared";
import { resolveDisplayMediaUrl } from "@/lib/media";
import type {
  PerfumeItem,
  PerfumeMappedCatalog,
  PerfumeOfferConfig,
  PerfumeScentCategory,
} from "./types";

function parsePersona(
  product: StorefrontProductSummary,
): { title: string; subtitle: string; fullLabel: string } {
  const personaOpt = product.options.find(
    (o) => o.optionGroupSlug === "perfume-persona",
  );
  const personaSpec = product.specs.find(
    (s) => s.kind === "DETAIL_ROW" && s.label.toLowerCase() === "persona",
  );
  const fullLabel =
    personaOpt?.optionValueLabel ||
    personaSpec?.value ||
    product.wearPrompt ||
    product.tagline ||
    product.name;

  const parts = fullLabel.split(/\s*[—–-]\s*/);
  if (parts.length >= 2) {
    return {
      title: parts[0]?.trim() || fullLabel,
      subtitle: parts.slice(1).join(" — ").trim(),
      fullLabel,
    };
  }
  return {
    title: fullLabel,
    subtitle: product.wearPrompt || product.shortDescription,
    fullLabel,
  };
}

/** Converts a DB product summary into a Perfume catalog item. */
export function mapStorefrontProductToPerfume(
  product: StorefrontProductSummary,
): PerfumeItem {
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];

  const cardMedia = product.media.find((m) => m.role === "CARD");
  const popMedia = product.media.find((m) => m.role === "POP");
  const nicheMedia = product.media.find((m) => m.role === "NICHE");

  const cardImage = resolveDisplayMediaUrl(
    cardMedia?.url || product.primaryImageUrl,
    "products",
    product.id,
  );
  const popImage = resolveDisplayMediaUrl(
    popMedia?.url || cardImage,
    "products",
    product.id,
  );
  const nicheImage = resolveDisplayMediaUrl(
    nicheMedia?.url || cardImage,
    "products",
    product.id,
  );

  const findNote = (label: string) =>
    product.notes.find((n) => n.label.toLowerCase() === label.toLowerCase());
  const topNote = findNote("Top") ?? product.notes[0];
  const heartNote = findNote("Heart") ?? product.notes[1];
  const baseNote = findNote("Base") ?? product.notes[2];

  const scents = product.options
    .filter((o) => o.optionGroupSlug === "perfume-scent")
    .map((o) => o.optionValueLabel);

  const price = defaultVariant?.price ?? product.price;
  const mrp = defaultVariant?.compareAtPrice ?? product.compareAtPrice ?? price;
  const prepaidPrice = defaultVariant?.prepaidPrice ?? product.prepaidPrice ?? price;

  return {
    id: product.id,
    slug: product.slug,
    variantId: defaultVariant?.id ?? product.id,
    name: product.name,
    hindi: product.hindiName || "",
    meaning: product.meaning || "",
    line: product.tagline || product.shortDescription,
    wear: product.wearPrompt || product.shortDescription,
    nudge: product.badgeTag
      ? {
          text: product.badgeTag,
          isTop: product.badgeIsTop,
        }
      : undefined,
    persona: parsePersona(product),
    scents,
    rating: product.rating,
    reviewCount: product.reviewCount,
    price,
    mrp,
    prepaidPrice,
    notes: {
      top: topNote?.value || "",
      heart: heartNote?.value || "",
      base: baseNote?.value || "",
    },
    noteCutouts: {
      top: resolveDisplayMediaUrl(topNote?.cutoutImageUrl ?? "", "products", product.id),
      heart: resolveDisplayMediaUrl(heartNote?.cutoutImageUrl ?? "", "products", product.id),
      base: resolveDisplayMediaUrl(baseNote?.cutoutImageUrl ?? "", "products", product.id),
    },
    accent: product.accentColor || "#C96A14",
    mist: product.mistColor || "rgba(201, 106, 20, 0.14)",
    popImage,
    cardImage,
    nicheImage,
    url: defaultVariant?.href || product.href || `/products/${product.slug}`,
  };
}

/** Maps a StorefrontCategoryCatalog ("body-perfume") into the Perfume experience view model. */
export function mapStorefrontCategoryToPerfumeCatalog(
  catalog: StorefrontCategoryCatalog,
): PerfumeMappedCatalog {
  const perfumes = catalog.products.map(mapStorefrontProductToPerfume);

  const scentGroup = catalog.optionGroups.find((g) => g.slug === "perfume-scent");
  const scentFilters: PerfumeScentCategory[] =
    scentGroup && scentGroup.values.length > 0
      ? scentGroup.values.map((v) => v.label)
      : Array.from(new Set(perfumes.flatMap((p) => p.scents)));

  const first = perfumes[0];
  const singlePrice = first?.price ?? 999;
  const singleMrp = first?.mrp ?? 1499;
  const prepaidPrice = first?.prepaidPrice ?? Math.max(0, singlePrice - 30);

  const trioOffer = catalog.offers.find(
    (o) => o.offerType === "TIERED_BUNDLE" || o.slug.includes("trio"),
  );
  const sixOffer = catalog.offers.find(
    (o) => o.offerType === "FIXED_COMBO" || o.slug.includes("collection"),
  );

  const trioPrice = trioOffer?.offerPrice ?? 1999;
  const trioMrp = trioOffer?.compareAtPrice ?? 3 * singlePrice;
  const sixPrice = sixOffer?.offerPrice ?? 3999;
  const sixMrp = sixOffer?.compareAtPrice ?? 6 * singlePrice;

  const freeGift = trioOffer?.freeGifts[0] ?? sixOffer?.freeGifts[0];

  const offer: PerfumeOfferConfig = {
    price: singlePrice,
    mrp: singleMrp,
    saveSingle: Math.max(0, singleMrp - singlePrice),
    prepaidPrice,
    trioPrice,
    trioMrp,
    trioSave: Math.max(0, trioMrp - trioPrice),
    trioTag: trioOffer?.tagText || "Buy 2, get 1 free",
    trioSubtitle:
      trioOffer?.subtitle ||
      "Buy two and the third is free. The discount is applied automatically.",
    sixPrice,
    sixMrp,
    sixSave: Math.max(0, sixMrp - sixPrice),
    sixTag: sixOffer?.tagText || "One of each",
    sixSubtitle:
      sixOffer?.subtitle || "One of each perfume. Six bottles of 30 ml.",
    freeGiftTitle: freeGift?.title || "Panch Mukhi Rudraksh bracelet",
    freeGiftBadge: freeGift?.badgeText || "Free with every order",
    freeGiftSubtitle:
      freeGift?.subtitle || "One per order. We add it to your cart for you.",
    freeGiftImage: freeGift?.imageUrl
      ? resolveDisplayMediaUrl(freeGift.imageUrl, "offers", freeGift.id)
      : "/assets/perfume/pv5-rudraksh-sq.webp",
  };

  return {
    hero: {
      eyebrow: catalog.heroEyebrow || "Sadhna.co Body Perfumes",
      title: catalog.heroTitleMain || "Find the fragrance that feels like you.",
      subtitle:
        catalog.heroSubtitle ||
        `${perfumes.length} fragrances · 30 ml · ₹${singlePrice.toLocaleString("en-IN")} each`,
      bannerUrl: catalog.heroBannerImageUrl
        ? resolveDisplayMediaUrl(catalog.heroBannerImageUrl, "categories", catalog.id)
        : "/assets/perfume/pv5-banner.webp",
      bannerAlt: catalog.heroBannerImageAlt || "Sadhna.co alcohol-free body perfumes",
    },
    perfumes,
    scentFilters,
    offer,
    faqs: catalog.faqs.map((f) => ({
      question: f.question,
      answer: f.answer,
    })),
    faqsHeading: catalog.faqsHeading || "Questions",
  };
}

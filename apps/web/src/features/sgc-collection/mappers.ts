import type { StorefrontCategoryCatalog } from "@repo/shared";
import { resolveDisplayMediaUrl } from "@/lib/media";
import type {
  SgcCollectionConfig,
  SgcFinderGroup,
  SgcFinderOption,
  SgcProduct,
} from "./types";

export function mapCategoryToSgcConfig(
  catalog: StorefrontCategoryCatalog,
): SgcCollectionConfig {
  const filterGroup = catalog.optionGroups.find(
    (og) => og.placement === "FILTER_BAR",
  );
  const filters = filterGroup
    ? [
        ...(filterGroup.includeAllOption
          ? [{ key: "", label: filterGroup.allOptionLabel ?? "All" }]
          : []),
        ...filterGroup.values.map((v) => ({
          key: v.code ?? v.slug,
          label: v.label,
        })),
      ]
    : [{ key: "", label: "All" }];

  const finderGroups = catalog.optionGroups.filter(
    (og) => og.placement === "FINDER",
  );

  const finderDimensions: SgcFinderGroup[] = finderGroups.map((og) => {
    const dimKey = og.slug.split("-finder-")[1] ?? og.slug;
    const options: SgcFinderOption[] = og.values.map((v) => ({
      value: (v.code?.includes(":") ? v.code.split(":")[1] : v.code) ?? v.slug,
      label: v.label,
      ...(v.imageUrl
        ? { image: resolveDisplayMediaUrl(v.imageUrl, "options", v.id) }
        : {}),
    }));
    return {
      key: dimKey,
      heading: og.headingOverride ?? og.name,
      kind: og.displayKind === "TILE" ? "tiles" : "pills",
      options,
    };
  });

  const bannerTargetProd = catalog.products.find(
    (p) => p.slug === catalog.bannerTargetProductSlug,
  );
  const stickyTargetProd = catalog.products.find(
    (p) => p.slug === catalog.stickyTargetProductSlug,
  );
  const upsellTargetProd = catalog.products.find(
    (p) => p.slug === catalog.upsellTargetProductSlug,
  );

  const products: SgcProduct[] = catalog.products.map((p) => {
    const filterOpts = p.options.filter(
      (o) => filterGroup && o.optionGroupId === filterGroup.id,
    );
    const filterFlags = filterOpts
      .map((o) => o.optionValueCode ?? o.optionValueSlug)
      .join("");

    const finderTokens: Record<string, string> = {};
    for (const fg of finderGroups) {
      const dimKey = fg.slug.split("-finder-")[1] ?? fg.slug;
      const matching = p.options.filter((o) => o.optionGroupId === fg.id);
      if (matching.length > 0) {
        finderTokens[dimKey] = matching
          .map((m) =>
            m.optionValueCode?.includes(":")
              ? (m.optionValueCode.split(":")[1] ?? m.optionValueSlug)
              : (m.optionValueCode ?? m.optionValueSlug),
          )
          .join("");
      }
    }

    const variants =
      p.variants.length > 0
        ? p.variants.map((v) => ({
            id: v.id,
            label: v.label,
            quantity: v.quantity,
            price: v.price,
            ...(v.compareAtPrice ? { compareAtPrice: v.compareAtPrice } : {}),
            pricePerUnit: v.pricePerUnitLabel ?? "",
            description: v.description ?? p.shortDescription,
            ...(v.freeNote ? { freeNote: v.freeNote } : {}),
            tooltipTitle: v.tooltipTitle ?? v.label,
            whySummary: v.whySummary ?? "",
            href: v.href,
            ...(v.isDefault ? { defaultSelected: true } : {}),
          }))
        : [
            {
              id: p.id,
              label: p.packSummaryLabel ?? "Standard",
              quantity: 1,
              price: p.price,
              ...(p.compareAtPrice ? { compareAtPrice: p.compareAtPrice } : {}),
              pricePerUnit: "",
              description: p.shortDescription,
              tooltipTitle: "Standard",
              whySummary: "",
              href: p.href,
              defaultSelected: true,
            },
          ];

    return {
      name: p.name,
      filterFlags,
      ...(Object.keys(finderTokens).length > 0 ? { finderTokens } : {}),
      image: resolveDisplayMediaUrl(p.primaryImageUrl, "products", p.id),
      imageAlt: p.primaryImageAlt ?? p.fullName,
      ...(p.secondSlideImageUrl
        ? {
            secondSlideImage: resolveDisplayMediaUrl(
              p.secondSlideImageUrl,
              "products",
              p.id,
            ),
            secondSlideAlt: p.secondSlideAlt ?? p.fullName,
          }
        : {}),
      ...(p.secondSlideLabel ? { secondSlideLabel: p.secondSlideLabel } : {}),
      ...(p.notes.length > 0
        ? {
            notesOverlay: {
              ...(p.notesTagline ? { tagline: p.notesTagline } : {}),
              layers: p.notes.map((n) => ({
                label: n.label,
                value: n.value,
                ...(n.topPercent ? { topPercent: n.topPercent } : {}),
              })),
            },
          }
        : {}),
      tag: p.badgeTag ?? "",
      ...(p.badgeDesktopHidden ? { isDesktopHiddenTag: true } : {}),
      href: p.href,
      reviewsLabel:
        p.reviewsLabel ??
        (p.reviewCount > 0 ? `${p.reviewCount}+ reviews` : "Top rated"),
      ratingAriaLabel:
        p.ratingAriaLabel ??
        `Rated ${p.rating.toFixed(1)} from ${p.reviewCount} reviews`,
      packSummaryLabel: p.packSummaryLabel ?? variants[0]?.label ?? "",
      ...(p.packSummaryStrike
        ? { packSummaryStrike: p.packSummaryStrike }
        : {}),
      variants,
    };
  });

  const gallerySection = catalog.sections.find(
    (s) => s.sectionKey === "gallery",
  );
  const galleryItems = (gallerySection?.items ?? []).map((item) => ({
    image: resolveDisplayMediaUrl(
      item.imageOverrideUrl ?? "",
      "pages",
      catalog.slug,
    ),
    alt: item.imageAlt ?? item.titleOverride ?? "Buyer photo",
    stars: "★★★★★",
    quote: item.descriptionOverride ?? "",
    author: item.titleOverride ?? "Buyer",
  }));

  const reviewItems = catalog.reviews.map((r) => ({
    id: r.id,
    author: r.authorName,
    quote: r.quote,
    rating: r.rating,
    ...(r.photoUrl
      ? { photo: resolveDisplayMediaUrl(r.photoUrl, "reviews", r.id) }
      : {}),
    productName: r.productLabel ?? r.productTitle ?? catalog.name,
    dateLabel: r.reviewDateLabel,
    isVerified: r.isVerified,
    roleLabel: r.authorRole,
  }));

  const uniqueReviewCategories = Array.from(
    new Set(reviewItems.map((r) => r.productName).filter(Boolean)),
  );

  return {
    slug: catalog.slug,
    hero: {
      eyebrow: catalog.heroEyebrow ?? catalog.name,
      lineMain: catalog.heroTitleMain ?? catalog.name,
      lineEm: catalog.heroTitleEm ?? "",
    },
    filters,
    marqueeItems: catalog.marquees.map((m) => m.text),
    marqueeAfterIndex: catalog.marqueeAfterIndex ?? 1,
    banner: {
      title: catalog.bannerTitle ?? "",
      description: catalog.bannerDescription ?? "",
      compareAtPrice: catalog.bannerCompareAtText ?? undefined,
      price: catalog.bannerPriceText ?? "",
      unitPrice: catalog.bannerUnitPriceText ?? undefined,
      ctaLabel: catalog.bannerCtaLabel ?? "Explore",
      targetProductName: bannerTargetProd?.name ?? "",
      ...(catalog.bannerHref ? { href: catalog.bannerHref } : {}),
    },
    bannerAfterIndex: catalog.bannerAfterIndex ?? 2,
    ...(catalog.finderAfterIndex !== null
      ? { finderAfterIndex: catalog.finderAfterIndex }
      : {}),
    products,
    finder: {
      heading: catalog.finderHeading ?? "Need help choosing?",
      groups: finderDimensions,
    },
    gallery: {
      heading: catalog.galleryHeading ?? "From buyers like you",
      items: galleryItems,
    },
    ...(catalog.comparisonHeading &&
    catalog.comparisonLeftPrice &&
    catalog.comparisonRightPrice
      ? {
          comparison: {
            heading: catalog.comparisonHeading,
            left: {
              price: catalog.comparisonLeftPrice,
              lines: catalog.comparisonLeftLines,
            },
            right: {
              price: catalog.comparisonRightPrice,
              lines: catalog.comparisonRightLines,
            },
          },
        }
      : {}),
    reviews: {
      heading: catalog.reviewsHeading ?? `What ${catalog.name} buyers say`,
      categories: ["All", ...uniqueReviewCategories],
      items: reviewItems,
    },
    faqs: {
      heading: catalog.faqsHeading ?? "Questions",
      items: catalog.faqs.map((f) => ({
        question: f.question,
        answer: f.answer,
        ...(f.defaultOpen ? { defaultOpen: true } : {}),
      })),
    },
    stickyBar: {
      idleTitle: catalog.stickyIdleTitle ?? "",
      idleSubtitle: catalog.stickyIdleSubtitle ?? "",
      idleCtaLabel: catalog.stickyIdleCtaLabel ?? "",
      idleTargetProductName: stickyTargetProd?.name ?? "",
    },
    ...(catalog.upsellCtaLabel && upsellTargetProd
      ? {
          upsellCta: {
            label: catalog.upsellCtaLabel,
            targetProductName: upsellTargetProd.name,
          },
        }
      : {}),
    wideLayoutOnDesktop: catalog.wideLayoutOnDesktop,
    threeColumnOnDesktop: catalog.threeColumnOnDesktop,
    preserveGridFlow: catalog.preserveGridFlow,
  };
}

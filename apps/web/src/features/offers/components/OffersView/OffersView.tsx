import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  StateBanner,
  StoreErrorState,
  StoreOfferSkeleton,
} from "@/components/ui/StateFeedback";
import {
  CatalogFaqSection,
  CatalogFilterBar,
  CatalogFinderSection,
  CatalogGallerySection,
  CatalogReviewsSection,
} from "@/features/catalog";
import {
  buildBoxDialogConfig,
  buildProductTraitMetrics,
  buildReorderPhotos,
  buildReviewsState,
  buildSeeWhyData,
  IncenseProductCard,
  mapIncenseFinderToCatalog,
  mapIncenseReviewsToCatalog,
  mapOptionGroupsToFinder,
  mapOptionGroupsToIncenseFilters,
  mapStorefrontProductToIncense,
  type IncenseFilterKey,
  type IncensePackVariant,
  type IncenseProduct,
  type ScentName,
} from "@/features/incense";
import { useStorefrontCategory, useStorefrontOffer } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { OffersHero } from "../OffersHero";
import { OffersTray } from "../OffersTray";
import styles from "./OffersView.module.css";

const LazySeeWhyDialog = lazy(() =>
  import("@/features/incense/seeWhy").then((m) => ({ default: m.SeeWhyDialog })),
);

function parseInitialBoxPicks(
  products: readonly IncenseProduct[],
  requiredSlots: number,
): IncenseProduct[] {
  if (typeof window === "undefined" || products.length === 0) return [];
  const match = window.location.hash.match(/^#add=(.+)/);
  if (!match?.[1]) return [];
  try {
    const names = decodeURIComponent(match[1])
      .split(",")
      .map((s) => s.trim());
    const found: IncenseProduct[] = [];
    for (const name of names) {
      const p = products.find((item) => item.name === name);
      if (p && found.length < requiredSlots) {
        found.push(p);
      }
    }
    return found;
  } catch {
    return [];
  }
}

export function OffersView() {
  const addToCart = useUiStore((s) => s.addToCart);

  const {
    data: offerDetail,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useStorefrontOffer("999-combo-free-chandan-attar-spray");
  const { data: incenseCatalog } = useStorefrontCategory("incense-sticks");

  const offerProducts = useMemo<IncenseProduct[]>(() => {
    const source = offerDetail?.eligibleProducts ?? incenseCatalog?.products ?? [];
    return source.map((p) => {
      const mapped = mapStorefrontProductToIncense(p);
      if ("badgeOverride" in p && typeof p.badgeOverride === "string" && p.badgeOverride) {
        return { ...mapped, tag: p.badgeOverride };
      }
      return mapped;
    });
  }, [incenseCatalog?.products, offerDetail?.eligibleProducts]);

  const optionGroups = useMemo(
    () =>
      offerDetail?.optionGroups.length
        ? offerDetail.optionGroups
        : (incenseCatalog?.optionGroups ?? []),
    [incenseCatalog, offerDetail],
  );

  const filters = useMemo(
    () => mapOptionGroupsToIncenseFilters(optionGroups),
    [optionGroups],
  );

  const finder = useMemo(
    () =>
      mapOptionGroupsToFinder(
        incenseCatalog?.optionGroups ?? optionGroups,
        incenseCatalog?.finderHeading,
      ),
    [incenseCatalog?.finderHeading, incenseCatalog?.optionGroups, optionGroups],
  );

  const offer = offerDetail?.offer;
  const requiredSlots = Math.max(1, offer?.requiredSlots ?? 3);
  const boxDialogConfig = useMemo(() => buildBoxDialogConfig(offer), [offer]);

  const [manualPicks, setManualPicks] = useState<IncenseProduct[] | null>(null);
  const picks = useMemo(
    () =>
      manualPicks ??
      (offerProducts.length > 0
        ? parseInitialBoxPicks(offerProducts, requiredSlots)
        : []),
    [manualPicks, offerProducts, requiredSlots],
  );
  const [trayMessage, setTrayMessage] = useState("");
  const [activeFilter, setActiveFilter] = useState<IncenseFilterKey>("");
  const [activeReviewScent, setActiveReviewScent] = useState<"All" | ScentName>("All");
  const [highlightedScent, setHighlightedScent] = useState<ScentName | null>(null);
  const [nudgeFirstUnpicked, setNudgeFirstUnpicked] = useState(false);
  const [seeWhyTarget, setSeeWhyTarget] = useState<{
    product: IncenseProduct;
    pack: IncensePackVariant;
  } | null>(null);

  const reviewsSectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Partial<Record<ScentName, HTMLElement | null>>>({});
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (window.location.hash.startsWith("#add=")) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const combinedReviews = useMemo(() => {
    const list = offerDetail?.reviews.length
      ? offerDetail.reviews
      : (incenseCatalog?.reviews ?? []);
    return list;
  }, [incenseCatalog, offerDetail]);

  const reviewsState = useMemo(
    () =>
      buildReviewsState(
        combinedReviews,
        offerProducts.map((p) => p.name),
      ),
    [combinedReviews, offerProducts],
  );

  const reorder = useMemo(
    () => buildReorderPhotos(incenseCatalog, combinedReviews),
    [combinedReviews, incenseCatalog],
  );

  const seeWhyData = useMemo(
    () =>
      buildSeeWhyData({
        seeWhyConfig: incenseCatalog?.seeWhyConfig,
        optionGroups: incenseCatalog?.optionGroups ?? optionGroups,
        trustFacts: incenseCatalog?.trustFacts,
        reviews: combinedReviews,
        offer,
      }),
    [combinedReviews, incenseCatalog, offer, optionGroups],
  );

  const faqs = useMemo(() => {
    const src = offerDetail?.faqs.length
      ? offerDetail.faqs
      : (incenseCatalog?.faqs ?? []);
    return src.map((f) => ({
      question: f.question,
      answer: f.answer,
      defaultOpen: f.defaultOpen,
    }));
  }, [incenseCatalog, offerDetail]);

  const handleAddToBox = useCallback(
    (product: IncenseProduct) => {
      if (picks.length >= requiredSlots) {
        setTrayMessage("Your box is full. Tap × in the box to swap.");
        return;
      }
      setTrayMessage("");
      setNudgeFirstUnpicked(false);
      setManualPicks([...picks, product]);
    },
    [picks, requiredSlots],
  );

  const handleRemoveAt = useCallback(
    (index: number) => {
      setTrayMessage("");
      setManualPicks(picks.filter((_, idx) => idx !== index));
    },
    [picks],
  );

  const focusNextUnpicked = useCallback(
    (msg: string) => {
      setTrayMessage(msg);
      setActiveFilter("");
      const firstUnpicked =
        offerProducts.find((p) => !picks.some((picked) => picked.name === p.name)) ??
        offerProducts[0];
      if (!firstUnpicked) return;
      setNudgeFirstUnpicked(true);
      window.requestAnimationFrame(() => {
        cardRefs.current[firstUnpicked.name]?.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      });
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setNudgeFirstUnpicked(false);
      }, 2200);
    },
    [offerProducts, picks],
  );

  const handlePrimaryTrayAction = useCallback(() => {
    const remaining = requiredSlots - picks.length;
    if (remaining > 0) {
      focusNextUnpicked(
        `Tap Add to box on ${remaining}${remaining < requiredSlots ? " more." : " scents."}`,
      );
      return;
    }
    if (!offer) return;
    addToCart({
      id: `box-${picks.map((p) => p.name.toLowerCase().replace(/\s+/g, "-")).join("+")}`,
      title: offer.name,
      subtitle: `${picks.map((p) => p.name).join(" + ")} · ${offer.unitSummaryText ?? "300 sticks"} + free gifts`,
      price: offer.offerPrice,
      compareAtPrice: offer.compareAtPrice ?? offer.offerPrice,
      image: offer.heroImageUrl
        ? resolveDisplayMediaUrl(offer.heroImageUrl, "offers", offer.id)
        : boxDialogConfig.boxImage,
      rating: "4.8 (3,400+)",
      href: `/pages/${offer.slug}`,
    });
  }, [addToCart, boxDialogConfig.boxImage, focusNextUnpicked, offer, picks, requiredSlots]);

  const handleJumpToProduct = useCallback((scent: ScentName) => {
    setActiveFilter("");
    setHighlightedScent(scent);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      cardRefs.current[scent]?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    });
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedScent(null);
    }, 2200);
  }, []);

  const handleOpenReviews = useCallback((scent: ScentName) => {
    setActiveReviewScent(scent);
    reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const rawSeeWhyProduct = useMemo(() => {
    if (!seeWhyTarget) return undefined;
    return (
      offerDetail?.eligibleProducts.find((p) => p.id === seeWhyTarget.product.id) ??
      incenseCatalog?.products.find((p) => p.id === seeWhyTarget.product.id)
    );
  }, [incenseCatalog?.products, offerDetail?.eligibleProducts, seeWhyTarget]);

  if (isLoading) {
    return (
      <div className={styles.pageShell}>
        <StoreOfferSkeleton />
      </div>
    );
  }

  if (isError || !offer) {
    return (
      <div className={styles.pageShell}>
        <StoreErrorState
          title="Unable to load offer bundle"
          description={
            error instanceof Error
              ? error.message
              : "We couldn't load this offer bundle right now. Please try again."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </div>
    );
  }

  const heroConfig = {
    requiredSlots,
    price: offer.offerPrice,
    heroImage: offer.heroImageUrl
      ? resolveDisplayMediaUrl(offer.heroImageUrl, "offers", offer.id)
      : "/assets/menu/sgc-home-any3.webp",
    heroImageAlt: offer.heroImageAlt || offer.name,
    backLinkLabel: offer.backLinkLabel || "All incense",
    backLinkHref: offer.backLinkHref || "/collections/incense-sticks",
    unitSummaryText: offer.unitSummaryText || "300 sticks",
    desktopGiftHighlight:
      offer.desktopGiftHighlight || "100 ml Chandan attar spray and 2 ceramic stands",
  };

  const firstUnpickedName = nudgeFirstUnpicked
    ? (offerProducts.find((p) => !picks.some((x) => x.name === p.name))?.name ?? null)
    : null;
  const visibleOfferCount =
    activeFilter === ""
      ? offerProducts.length
      : offerProducts.filter((p) => p.filterFlags.includes(activeFilter)).length;

  return (
    <div className={styles.pageShell}>
      <OffersHero picks={picks} config={heroConfig} />

      <div className={styles.filterWrap}>
        <CatalogFilterBar
          filters={filters}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />
      </div>

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          {visibleOfferCount === 0 ? (
            <div style={{ marginBottom: 18 }}>
              <StateBanner
                variant="info"
                prominence="exaggerated"
                title="No scents match this filter"
                description="Reset the filter to view all eligible scents for your custom box."
                actionLabel="Show all scents"
                onAction={() => setActiveFilter("")}
              />
            </div>
          ) : null}
          <div className={clsx(styles.grid, activeFilter !== "" && styles.gridFiltered)}>
            {offerProducts.map((product, index) => {
              const filteredOut =
                activeFilter !== "" && !product.filterFlags.includes(activeFilter);
              const pickedCount = picks.filter((p) => p.name === product.name).length;
              return (
                <IncenseProductCard
                  key={product.id}
                  product={product}
                  eager={index < 4}
                  priority={index === 0}
                  hidden={filteredOut}
                  highlighted={highlightedScent === product.name}
                  className={clsx(
                    activeFilter !== "" && !filteredOut && styles.orderFilteredCard,
                    firstUnpickedName === product.name && styles.highlightUnpicked,
                  )}
                  boxSelection={{
                    count: pickedCount,
                    onAddToBox: handleAddToBox,
                  }}
                  articleRef={(el) => {
                    cardRefs.current[product.name] = el;
                  }}
                  onOpenReviews={handleOpenReviews}
                  onOpenSeeWhy={(prod, pack) => setSeeWhyTarget({ product: prod, pack })}
                  onAddToCart={(prod) => handleAddToBox(prod)}
                />
              );
            })}
          </div>

          <CatalogFinderSection
            variant="contained"
            {...mapIncenseFinderToCatalog(finder, offerProducts)}
            onJumpToProduct={handleJumpToProduct}
          />
        </div>

        <OffersTray
          picks={picks}
          message={trayMessage}
          onRemoveAt={handleRemoveAt}
          onEmptySlotClick={() => focusNextUnpicked("Tap Add to box to fill this space.")}
          onPrimaryAction={handlePrimaryTrayAction}
          config={{
            requiredSlots,
            offerPrice: offer.offerPrice,
            freeAttarImage: boxDialogConfig.freeAttarImage,
            freeAttarAlt: boxDialogConfig.freeAttarAlt,
            freeStandsImage: boxDialogConfig.freeStandsImage,
            freeStandsAlt: boxDialogConfig.freeStandsAlt,
            ctaLabel: offer.ctaLabel ?? undefined,
            headlineEmpty: offer.headlineEmpty,
            headlineComplete: offer.headlineComplete,
          }}
        />
      </div>

      <CatalogGallerySection heading={reorder.heading} items={reorder.items} />

      {offer.valueRows.length > 0 ? (
        <div className={styles.valueSection}>
          <section className={styles.valueBox} aria-labelledby="offers-vb-heading">
            <h2 id="offers-vb-heading">
              {offer.valueSummaryHeading || "What you get"}
            </h2>
            {offer.valueRows.map((row) => (
              <p key={row.id} className={row.isEmphasis ? styles.valueTotal : undefined}>
                <span>{row.label}</span>
                <span>{row.value}</span>
              </p>
            ))}
            {offer.valueSummaryFootnote ? (
              <small>{offer.valueSummaryFootnote}</small>
            ) : null}
          </section>
        </div>
      ) : null}

      <CatalogReviewsSection
        sectionRef={reviewsSectionRef}
        heading="What buyers say"
        categorySlug="incense-sticks"
        subjectLabel="Any 3 Incense Box"
        tabs={reviewsState.reviewTabs}
        reviews={mapIncenseReviewsToCatalog(reviewsState.reviewsByScent, reviewsState.reviewTabs)}
        activeTab={activeReviewScent}
        onSelectTab={setActiveReviewScent}
      />

      <CatalogFaqSection heading="Good to know first" items={faqs} />

      {seeWhyTarget ? (
        <Suspense fallback={null}>
          <LazySeeWhyDialog
            product={seeWhyTarget.product}
            pack={seeWhyTarget.pack}
            data={seeWhyData}
            traitMetrics={buildProductTraitMetrics(rawSeeWhyProduct)}
            buyerReviews={reviewsState.reviewsByScent[seeWhyTarget.product.name] ?? []}
            primaryCtaDisabled={picks.length >= requiredSlots}
            primaryCtaLabel={
              picks.length >= requiredSlots
                ? "Your box is full"
                : `Add ${seeWhyTarget.product.name} to box`
            }
            onClose={() => setSeeWhyTarget(null)}
            onAddToCart={(prod) => handleAddToBox(prod)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

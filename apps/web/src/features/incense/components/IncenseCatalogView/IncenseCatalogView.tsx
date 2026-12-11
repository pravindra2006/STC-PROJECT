import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { useLocation, useNavigate } from "react-router";
import { formatInr } from "@repo/shared";
import { CatalogFilterBar } from "@/features/catalog/components/CatalogFilterBar/CatalogFilterBar";
import { CatalogFinderSection } from "@/features/catalog/components/CatalogFinderSection/CatalogFinderSection";
import { CatalogHero } from "@/features/catalog/components/CatalogHero/CatalogHero";
import { CatalogMarquee } from "@/features/catalog/components/CatalogMarquee/CatalogMarquee";
import { CatalogStickyBar } from "@/features/catalog/components/CatalogStickyBar/CatalogStickyBar";
import {
  loadCatalogComparisonSection,
  loadCatalogFaqSection,
  loadCatalogGallerySection,
  loadCatalogReviewsSection,
  preloadCatalogSecondaryChunks,
} from "@/features/catalog/secondaryChunks";
import {
  CatalogSecondarySkeleton,
  StateBanner,
  StoreCatalogSkeleton,
  StoreErrorState,
} from "@/components/ui/StateFeedback";
import {
  useStorefrontCategoryCore,
  useStorefrontCategorySecondary,
  useStorefrontOffer,
} from "@/features/storefront";
import { useUiStore } from "@/stores/ui.store";
import {
  buildProductTraitMetrics,
  mapIncenseComparisonToCatalog,
  mapIncenseFinderToCatalog,
  mapIncenseReviewsToCatalog,
  mapStorefrontCategoryToIncenseCatalog,
} from "../../mappers";
import type {
  IncenseFilterKey,
  IncensePackVariant,
  IncenseProduct,
  ScentName,
} from "../../types";
import { AnyThreeBanner } from "../AnyThreeBanner";
import { IncenseProductCard } from "../IncenseProductCard";
import styles from "./IncenseCatalogView.module.css";

const LazySeeWhyDialog = lazy(() =>
  import("../SeeWhyDialog").then((m) => ({ default: m.SeeWhyDialog })),
);

const LazyBoxBuilderDialog = lazy(() =>
  import("../BoxBuilderDialog").then((m) => ({ default: m.BoxBuilderDialog })),
);

const LazyCatalogGallerySection = lazy(() =>
  loadCatalogGallerySection().then((m) => ({
    default: m.CatalogGallerySection,
  })),
);
const LazyCatalogComparisonSection = lazy(() =>
  loadCatalogComparisonSection().then((m) => ({
    default: m.CatalogComparisonSection,
  })),
);
const LazyCatalogReviewsSection = lazy(() =>
  loadCatalogReviewsSection().then((m) => ({
    default: m.CatalogReviewsSection,
  })),
);
const LazyCatalogFaqSection = lazy(() =>
  loadCatalogFaqSection().then((m) => ({ default: m.CatalogFaqSection })),
);

function parseHashAction(
  hash: string,
  validNames: ReadonlySet<string>,
  maxSlots: number,
): { openBox: boolean; scents: ScentName[] } | null {
  if (!hash) return null;
  if (hash === "#box") {
    return { openBox: true, scents: [] };
  }
  const match = /^#add=(.+)/.exec(hash);
  if (!match?.[1]) return null;
  try {
    const raw = decodeURIComponent(match[1]);
    const valid = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => validNames.has(s));
    return { openBox: true, scents: Array.from(new Set(valid)).slice(0, maxSlots) };
  } catch {
    return null;
  }
}

export function IncenseCatalogView() {
  const { hash, pathname, search } = useLocation();
  const navigate = useNavigate();
  const addToCart = useUiStore((s) => s.addToCart);
  const openCart = useUiStore((s) => s.openCart);
  const cartItems = useUiStore((s) => s.cartItems);

  const {
    data: coreCatalog,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useStorefrontCategoryCore("incense-sticks");
  const { data: offerDetail } = useStorefrontOffer("999-combo-free-chandan-attar-spray");

  const [seeWhyTarget, setSeeWhyTarget] = useState<{
    product: IncenseProduct;
    pack: IncensePackVariant;
  } | null>(null);

  const { ref: secondarySentinelRef, inView: nearSecondary } = useInView({
    rootMargin: "1800px 0px",
    triggerOnce: true,
    fallbackInView: true,
  });

  const { data: secondaryCatalog, isError: isSecondaryError } =
    useStorefrontCategorySecondary(
      "incense-sticks",
      Boolean(coreCatalog) && (nearSecondary || Boolean(seeWhyTarget) || hash === "#reviews"),
    );

  useEffect(() => {
    if (Boolean(coreCatalog) && (nearSecondary || Boolean(seeWhyTarget) || hash === "#reviews")) {
      preloadCatalogSecondaryChunks();
    }
  }, [coreCatalog, nearSecondary, seeWhyTarget, hash]);

  const categoryCatalog = useMemo(() => {
    if (!coreCatalog) return undefined;
    if (!secondaryCatalog) return coreCatalog;
    return {
      ...coreCatalog,
      sections: secondaryCatalog.sections,
      trustFacts: secondaryCatalog.trustFacts,
      reviews: secondaryCatalog.reviews,
      faqs: secondaryCatalog.faqs,
      seeWhyConfig: secondaryCatalog.seeWhyConfig,
      offers: secondaryCatalog.offers,
    };
  }, [coreCatalog, secondaryCatalog]);

  const mapped = useMemo(
    () =>
      categoryCatalog
        ? mapStorefrontCategoryToIncenseCatalog(categoryCatalog, offerDetail)
        : null,
    [categoryCatalog, offerDetail],
  );

  const validProductNames = useMemo(
    () => new Set((mapped?.products ?? []).map((p) => p.name)),
    [mapped],
  );

  const [activeFilter, setActiveFilter] = useState<IncenseFilterKey>("");
  const [activeReviewScent, setActiveReviewScent] = useState<"All" | ScentName>("All");
  const [highlightedScent, setHighlightedScent] = useState<ScentName | null>(null);
  const [boxState, setBoxState] = useState<{
    open: boolean;
    picked: ScentName[];
    msg: string;
  } | null>(null);

  const maxSlots = mapped?.boxDialog.requiredSlots ?? 3;
  const initialHashAction = useMemo(
    () => (mapped && hash ? parseHashAction(hash, validProductNames, maxSlots) : null),
    [mapped, hash, validProductNames, maxSlots],
  );
  const isBoxOpen = boxState?.open ?? Boolean(initialHashAction?.openBox);
  const boxPicked = useMemo(
    () => boxState?.picked ?? initialHashAction?.scents ?? [],
    [boxState?.picked, initialHashAction?.scents],
  );
  const boxInitialMsg = boxState?.msg ?? "";

  const { ref: firstAtcInViewRef, inView: firstAtcVisible, entry: firstAtcEntry } =
    useInView({
      threshold: 0,
      initialInView: true,
      fallbackInView: true,
    });
  const scrolledPastFirstCta =
    !firstAtcVisible &&
    Boolean(firstAtcEntry && firstAtcEntry.boundingClientRect.bottom <= 0);
  const assignFirstAtcRef = useCallback(
    (el: HTMLButtonElement | null) => {
      firstAtcInViewRef(el);
    },
    [firstAtcInViewRef],
  );
  const reviewsSectionRef = useRef<HTMLElement>(null);
  const articleRefs = useRef<Partial<Record<ScentName, HTMLElement | null>>>({});
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleAddSingleToCart = useCallback(
    (product: IncenseProduct, pack: IncensePackVariant) => {
      const variantId =
        pack.quantity >= 100
          ? product.variantId100
          : product.variantId40 || pack.id || product.id;
      addToCart({
        id: variantId,
        title: `${product.name} (${pack.quantity} sticks)`,
        subtitle: `${pack.quantity} bambooless sticks · ${product.description}`,
        price: pack.price,
        compareAtPrice: pack.compareAtPrice,
        image: product.image,
        rating: product.rating ? product.rating.toFixed(1) : "4.7",
        href: pack.href,
        refillScent: pack.quantity >= 100 ? product.name : undefined,
      });
    },
    [addToCart],
  );

  const handleAddBoxToCart = useCallback(
    (scents: readonly ScentName[]) => {
      if (!mapped) return;
      addToCart({
        id: `any${mapped.boxDialog.requiredSlots}-box-${scents.join("-")}`,
        title: `Any ${mapped.boxDialog.requiredSlots} Incense Box`,
        subtitle: `${scents.join(", ")} · Free attar + 2 stands`,
        price: mapped.boxDialog.offerPrice,
        compareAtPrice: mapped.boxDialog.compareAtPrice,
        image: mapped.boxDialog.boxImage,
        rating: "4.8",
        href: mapped.boxDialog.heroHref,
      });
    },
    [addToCart, mapped],
  );

  const handleOpenReviews = useCallback((scent: ScentName) => {
    setActiveReviewScent(scent);
    reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleJumpToProduct = useCallback((scent: ScentName) => {
    setActiveFilter("");
    setHighlightedScent(scent);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      articleRefs.current[scent]?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    });
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedScent(null);
    }, 2200);
  }, []);

  const handleOpenSeeWhy = useCallback(
    (product: IncenseProduct, pack: IncensePackVariant) => {
      setSeeWhyTarget({ product, pack });
    },
    [],
  );

  const handleCloseSeeWhy = useCallback(() => {
    setSeeWhyTarget(null);
  }, []);

  const handleOpenBoxWithScent = useCallback(
    (scent: ScentName | null) => {
      if (!scent) {
        setBoxState({ open: true, picked: boxPicked, msg: "" });
        return;
      }
      if (boxPicked.includes(scent)) {
        setBoxState({ open: true, picked: boxPicked, msg: "" });
        return;
      }
      if (boxPicked.length >= maxSlots) {
        setBoxState({
          open: true,
          picked: boxPicked,
          msg: "Your box is full. Tap a pack in the box to swap it.",
        });
        return;
      }
      setBoxState({ open: true, picked: [...boxPicked, scent], msg: "" });
    },
    [boxPicked, maxSlots],
  );

  const handleCloseBox = useCallback(() => {
    setBoxState({ open: false, picked: boxPicked, msg: "" });
    if (hash) {
      void navigate(pathname + search, { replace: true });
    }
  }, [boxPicked, hash, navigate, pathname, search]);

  const rawSeeWhySummaryProduct = useMemo(() => {
    if (!seeWhyTarget || !categoryCatalog) return undefined;
    return categoryCatalog.products.find(
      (p) => p.id === seeWhyTarget.product.id || p.slug === seeWhyTarget.product.slug,
    );
  }, [categoryCatalog, seeWhyTarget]);

  if (isLoading) {
    return (
      <div className={styles.pageShell}>
        <StoreCatalogSkeleton cardCount={8} />
      </div>
    );
  }

  if (isError || !mapped) {
    return (
      <div className={styles.pageShell}>
        <StoreErrorState
          title="Unable to load bambooless incense"
          description={
            error instanceof Error
              ? error.message
              : "We couldn't load the incense catalog right now. Please try again."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </div>
    );
  }

  const visibleFilteredCount =
    activeFilter === ""
      ? mapped.products.length
      : mapped.products.filter((p) => p.filterFlags.includes(activeFilter)).length;

  const renderCard = (product: IncenseProduct, index: number) => {
    const filteredOut =
      activeFilter !== "" && !product.filterFlags.includes(activeFilter);
    return (
      <IncenseProductCard
        key={product.id}
        product={product}
        eager={index < 4}
        priority={index === 0}
        hidden={filteredOut}
        highlighted={highlightedScent === product.name}
        className={clsx(
          index >= 4 && styles.orderTail,
          activeFilter !== "" && !filteredOut && styles.orderFilteredCard,
        )}
        articleRef={(el) => {
          articleRefs.current[product.name] = el;
        }}
        firstAtcRef={index === 0 ? assignFirstAtcRef : undefined}
        onOpenReviews={handleOpenReviews}
        onOpenSeeWhy={handleOpenSeeWhy}
        onOpenBoxBuilder={(s) => handleOpenBoxWithScent(s)}
        onAddToCart={handleAddSingleToCart}
      />
    );
  };

  const hasRefillInCart = cartItems.some((item) => Boolean(item.refillScent));
  const finderProps = mapIncenseFinderToCatalog(mapped.finder, mapped.products);
  const comparisonProps = mapIncenseComparisonToCatalog(mapped.comparison);
  const reviewEntries = mapIncenseReviewsToCatalog(
    mapped.reviewsByScent,
    mapped.reviewTabs,
  );

  return (
    <div className={styles.pageShell}>
      <CatalogHero
        eyebrow={mapped.hero.eyebrow}
        titleMain={mapped.hero.titleMain}
        titleEm={mapped.hero.titleEm}
      />

      <CatalogFilterBar
        filters={mapped.filters}
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
      />

      {visibleFilteredCount === 0 ? (
        <div style={{ maxWidth: 680, margin: "16px auto" }}>
          <StateBanner
            variant="info"
            prominence="exaggerated"
            title="No scents match this filter"
            description="Reset the active filter to view all bambooless incense scents."
            actionLabel="Show all scents"
            onAction={() => setActiveFilter("")}
          />
        </div>
      ) : null}

      <div className={clsx(styles.grid, activeFilter !== "" && styles.gridFiltered)}>
        {mapped.products.slice(0, 2).map((p, idx) => renderCard(p, idx))}

        <CatalogMarquee items={mapped.marqueeItems} />

        {mapped.products.slice(2, 4).map((p, idx) => renderCard(p, idx + 2))}

        <AnyThreeBanner
          className={styles.orderBanner}
          banner={mapped.banner}
          onChooseBox={() => handleOpenBoxWithScent(null)}
        />

        {mapped.products.slice(4, 8).map((p, idx) => renderCard(p, idx + 4))}

        <CatalogFinderSection
          className={styles.orderFinder}
          heading={finderProps.heading}
          groups={finderProps.groups}
          products={finderProps.products}
          onJumpToProduct={handleJumpToProduct}
        />

        {mapped.products.slice(8).map((p, idx) => renderCard(p, idx + 8))}
      </div>

      <div ref={secondarySentinelRef}>
        {!secondaryCatalog && !isSecondaryError ? (
          <CatalogSecondarySkeleton />
        ) : (
          <Suspense fallback={<CatalogSecondarySkeleton />}>
            <LazyCatalogGallerySection
              heading={mapped.reorderHeading}
              items={mapped.reorderPhotos}
            />
            <LazyCatalogComparisonSection comparison={comparisonProps} />
            <LazyCatalogReviewsSection
              heading={mapped.reviewsHeading}
              categorySlug="incense-sticks"
              subjectLabel={mapped.hero.eyebrow}
              tabs={mapped.reviewTabs}
              reviews={reviewEntries}
              activeTab={activeReviewScent}
              onSelectTab={setActiveReviewScent}
              sectionRef={reviewsSectionRef}
            />
            <LazyCatalogFaqSection
              heading={mapped.faqsHeading}
              items={mapped.faqs}
            />
          </Suspense>
        )}
      </div>

      <CatalogStickyBar
        visible={scrolledPastFirstCta}
        idleTitle={mapped.stickyIdleTitle}
        idleSubtitle={mapped.stickyIdleSubtitle}
        idleCtaLabel={mapped.stickyIdleCtaLabel}
        cartSecondaryLabel={
          hasRefillInCart
            ? `Any ${mapped.boxDialog.requiredSlots} packs: ${formatInr(mapped.boxDialog.offerPrice)} box`
            : null
        }
        onIdleAction={() => handleOpenBoxWithScent(null)}
      />

      <Suspense fallback={null}>
        {seeWhyTarget ? (
          <LazySeeWhyDialog
            key={`${seeWhyTarget.product.name}-${seeWhyTarget.pack.quantity}`}
            product={seeWhyTarget.product}
            pack={seeWhyTarget.pack}
            data={mapped.seeWhyData}
            traitMetrics={buildProductTraitMetrics(rawSeeWhySummaryProduct)}
            buyerReviews={mapped.reviewsByScent[seeWhyTarget.product.name] ?? []}
            onClose={handleCloseSeeWhy}
            onAddToCart={handleAddSingleToCart}
            onStartBox={(s) => handleOpenBoxWithScent(s)}
          />
        ) : null}

        {isBoxOpen ? (
          <LazyBoxBuilderDialog
            key={`box-${boxInitialMsg}`}
            isOpen={isBoxOpen}
            products={mapped.products}
            boxConfig={mapped.boxDialog}
            picked={boxPicked}
            initialMessage={boxInitialMsg}
            onPickedChange={(next) =>
              setBoxState((prev) => ({
                open: prev?.open ?? true,
                picked: next,
                msg: prev?.msg ?? "",
              }))
            }
            onClose={handleCloseBox}
            onAddBoxToCart={handleAddBoxToCart}
            onOpenCart={openCart}
          />
        ) : null}
      </Suspense>
    </div>
  );
}

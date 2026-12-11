import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  StateBanner,
  StoreCatalogSkeleton,
  StoreErrorState,
} from "@/components/ui/StateFeedback";
import { useStorefrontCategory, useStorefrontOffer } from "@/features/storefront";
import { useUiStore } from "@/stores/ui.store";
import {
  buildProductTraitMetrics,
  mapStorefrontCategoryToIncenseCatalog,
} from "../../mappers";
import type {
  IncenseFilterKey,
  IncensePackVariant,
  IncenseProduct,
  ScentName,
} from "../../types";
import { AnyThreeBanner } from "../AnyThreeBanner";
import { BuyerReviewsSection } from "../BuyerReviewsSection";
import { DailyPoojaComparison } from "../DailyPoojaComparison";
import { IncenseFaqSection } from "../IncenseFaqSection";
import { IncenseFilterBar } from "../IncenseFilterBar";
import { IncenseHero } from "../IncenseHero";
import { IncenseMarquee } from "../IncenseMarquee";
import { IncenseProductCard } from "../IncenseProductCard";
import { ReorderGallerySection } from "../ReorderGallerySection";
import { ScentFinderSection } from "../ScentFinderSection";
import { StickyOfferBar } from "../StickyOfferBar";
import styles from "./IncenseCatalogView.module.css";

const LazySeeWhyDialog = lazy(() =>
  import("../SeeWhyDialog").then((m) => ({ default: m.SeeWhyDialog })),
);

const LazyBoxBuilderDialog = lazy(() =>
  import("../BoxBuilderDialog").then((m) => ({ default: m.BoxBuilderDialog })),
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

  const {
    data: categoryCatalog,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useStorefrontCategory("incense-sticks");
  const { data: offerDetail } = useStorefrontOffer("999-combo-free-chandan-attar-spray");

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

  const [lastHandledHash, setLastHandledHash] = useState("");
  const [activeFilter, setActiveFilter] = useState<IncenseFilterKey>("");
  const [activeReviewScent, setActiveReviewScent] = useState<"All" | ScentName>("All");
  const [highlightedScent, setHighlightedScent] = useState<ScentName | null>(null);
  const [seeWhyTarget, setSeeWhyTarget] = useState<{
    product: IncenseProduct;
    pack: IncensePackVariant;
  } | null>(null);
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [boxPicked, setBoxPicked] = useState<ScentName[]>([]);
  const [boxInitialMsg, setBoxInitialMsg] = useState("");
  const [scrolledPastFirstCta, setScrolledPastFirstCta] = useState(false);

  const maxSlots = mapped?.boxDialog.requiredSlots ?? 3;
  if (mapped && hash && hash !== lastHandledHash) {
    const parsed = parseHashAction(hash, validProductNames, maxSlots);
    setLastHandledHash(hash);
    if (parsed) {
      setBoxInitialMsg("");
      if (parsed.scents.length > 0) {
        setBoxPicked(parsed.scents);
      }
      setIsBoxOpen(true);
    }
  }

  const firstAtcRef = useRef<HTMLButtonElement>(null);
  const reviewsSectionRef = useRef<HTMLElement>(null);
  const articleRefs = useRef<Partial<Record<ScentName, HTMLElement | null>>>({});
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = firstAtcRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const passedAbove = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
        setScrolledPastFirstCta(passedAbove);
      },
      { threshold: 0 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [mapped?.products.length]);

  useEffect(() => {
    if (!mapped || !parseHashAction(hash, validProductNames, maxSlots)) return;
    void navigate({ pathname, search }, { replace: true });
  }, [hash, mapped, maxSlots, navigate, pathname, search, validProductNames]);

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
      setBoxInitialMsg("");
      if (scent) {
        setBoxPicked((prev) => {
          if (prev.includes(scent)) return prev;
          if (prev.length >= maxSlots) {
            setBoxInitialMsg("Your box is full. Tap a pack in the box to swap it.");
            return prev;
          }
          return [...prev, scent];
        });
      }
      setIsBoxOpen(true);
    },
    [maxSlots],
  );

  const handleCloseBox = useCallback(() => {
    setIsBoxOpen(false);
    setBoxInitialMsg("");
  }, []);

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
        firstAtcRef={index === 0 ? firstAtcRef : undefined}
        onOpenReviews={handleOpenReviews}
        onOpenSeeWhy={handleOpenSeeWhy}
        onOpenBoxBuilder={(s) => handleOpenBoxWithScent(s)}
        onAddToCart={handleAddSingleToCart}
      />
    );
  };

  return (
    <div className={styles.pageShell}>
      <IncenseHero
        eyebrow={mapped.hero.eyebrow}
        titleMain={mapped.hero.titleMain}
        titleEm={mapped.hero.titleEm}
      />

      <IncenseFilterBar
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

        <IncenseMarquee items={mapped.marqueeItems} />

        {mapped.products.slice(2, 4).map((p, idx) => renderCard(p, idx + 2))}

        <AnyThreeBanner
          className={styles.orderBanner}
          banner={mapped.banner}
          onChooseBox={() => handleOpenBoxWithScent(null)}
        />

        {mapped.products.slice(4, 8).map((p, idx) => renderCard(p, idx + 4))}

        <ScentFinderSection
          className={styles.orderFinder}
          finder={mapped.finder}
          products={mapped.products}
          onJumpToProduct={handleJumpToProduct}
        />

        {mapped.products.slice(8).map((p, idx) => renderCard(p, idx + 8))}
      </div>

      <ReorderGallerySection
        heading={mapped.reorderHeading}
        photos={mapped.reorderPhotos}
      />
      <DailyPoojaComparison comparison={mapped.comparison} />
      <BuyerReviewsSection
        heading={mapped.reviewsHeading}
        categorySlug="incense-sticks"
        subjectLabel={mapped.hero.eyebrow}
        reviewsByScent={mapped.reviewsByScent}
        reviewTabs={mapped.reviewTabs}
        activeScent={activeReviewScent}
        onSelectScent={setActiveReviewScent}
        sectionRef={reviewsSectionRef}
      />
      <IncenseFaqSection heading={mapped.faqsHeading} faqs={mapped.faqs} />

      <StickyOfferBar
        visible={scrolledPastFirstCta}
        offerPrice={mapped.boxDialog.offerPrice}
        requiredSlots={mapped.boxDialog.requiredSlots}
        idleTitle={mapped.stickyIdleTitle}
        idleSubtitle={mapped.stickyIdleSubtitle}
        idleCtaLabel={mapped.stickyIdleCtaLabel}
        onChooseBox={() => handleOpenBoxWithScent(null)}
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
            onPickedChange={setBoxPicked}
            onClose={handleCloseBox}
            onAddBoxToCart={handleAddBoxToCart}
            onOpenCart={openCart}
          />
        ) : null}
      </Suspense>
    </div>
  );
}

import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type Ref } from "react";
import { useInView } from "react-intersection-observer";
import { CatalogFilterBar } from "@/features/catalog/components/CatalogFilterBar/CatalogFilterBar";
import {
  CatalogFinderSection,
  type CatalogFinderGroup,
  type CatalogFinderProductItem,
} from "@/features/catalog/components/CatalogFinderSection/CatalogFinderSection";
import { CatalogHero } from "@/features/catalog/components/CatalogHero/CatalogHero";
import { CatalogMarquee } from "@/features/catalog/components/CatalogMarquee/CatalogMarquee";
import { CatalogOfferBanner } from "@/features/catalog/components/CatalogOfferBanner/CatalogOfferBanner";
import type { CatalogReviewEntry } from "@/features/catalog/components/CatalogReviewsSection/CatalogReviewsSection";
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
} from "@/components/ui/StateFeedback";
import { useUiStore } from "@/stores/ui.store";
import type { SgcCollectionConfig, SgcProduct, SgcVariant } from "../../types";
import { SgcProductCard } from "../SgcProductCard";
import styles from "./SgcCollectionView.module.css";

const LazySeeWhyModal = lazy(() =>
  import("@/features/catalog/components/CatalogSeeWhyModal/CatalogSeeWhyModal").then((m) => ({
    default: m.CatalogSeeWhyModal<SgcProduct, SgcVariant>,
  })),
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

interface SgcCollectionViewProps {
  config: SgcCollectionConfig;
  secondarySentinelRef?: Ref<HTMLDivElement>;
  isSecondaryLoading?: boolean;
  prefetchSecondary?: boolean;
}

export function SgcCollectionView({
  config,
  secondarySentinelRef,
  isSecondaryLoading = false,
  prefetchSecondary = false,
}: SgcCollectionViewProps) {
  useEffect(() => {
    if (prefetchSecondary) preloadCatalogSecondaryChunks();
  }, [prefetchSecondary]);
  const addToCart = useUiStore((s) => s.addToCart);

  const [activeFilter, setActiveFilter] = useState("");
  const [activeReviewCategory, setActiveReviewCategory] = useState("All");
  const [highlightedProduct, setHighlightedProduct] = useState<string | null>(null);
  const [seeWhyTarget, setSeeWhyTarget] = useState<{
    product: SgcProduct;
    variant: SgcVariant;
  } | null>(null);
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
  const articleRefs = useRef<Partial<Record<string, HTMLElement | null>>>({});
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleAddVariantToCart = useCallback(
    (product: SgcProduct, variant: SgcVariant) => {
      addToCart({
        id: variant.id,
        title: `${product.name} (${variant.label})`,
        subtitle: variant.description.replace(/\n/g, " · "),
        price: variant.price,
        compareAtPrice: variant.compareAtPrice,
        image: product.image,
        rating: "4.8",
        href: variant.href,
      });
    },
    [addToCart],
  );

  const handleAddTargetProduct = useCallback(
    (productName: string, targetQty?: number) => {
      const target = config.products.find((p) => p.name === productName);
      if (!target) return;
      const variant =
        (targetQty !== undefined
          ? target.variants.find((v) => v.quantity === targetQty)
          : undefined) ??
        target.variants.find((v) => v.defaultSelected) ??
        target.variants[0];
      if (variant) {
        handleAddVariantToCart(target, variant);
      }
    },
    [config.products, handleAddVariantToCart],
  );

  const handleOpenReviews = useCallback(
    (productName: string) => {
      const nextCat = config.reviews.categories.includes(productName)
        ? productName
        : "All";
      setActiveReviewCategory(nextCat);
      reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    },
    [config.reviews.categories],
  );

  const handleJumpToProduct = useCallback((productName: string) => {
    setActiveFilter("");
    setHighlightedProduct(productName);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      articleRefs.current[productName]?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    });
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedProduct(null);
    }, 2200);
  }, []);

  const handleOpenSeeWhy = useCallback((product: SgcProduct, variant: SgcVariant) => {
    setSeeWhyTarget({ product, variant });
  }, []);

  const handleCloseSeeWhy = useCallback(() => {
    setSeeWhyTarget(null);
  }, []);

  const hasFinderCustomSpot = config.finderAfterIndex !== undefined;
  const finderGroups: CatalogFinderGroup[] = config.finder.groups.map((g) => ({
    ...g,
    visualSize: "cover",
  }));
  const finderProducts: CatalogFinderProductItem[] = config.products.map((p) => ({
    id: p.name,
    name: p.name,
    href: p.href,
    image: p.image,
    summary: (p.variants[p.variants.length - 1]?.description ?? "").replace(/\n/g, " "),
    finderTokens: p.finderTokens ?? {},
  }));
  const reviewEntries: CatalogReviewEntry[] = config.reviews.items.map((r) => ({
    id: r.id,
    author: r.author,
    quote: r.quote,
    rating: r.rating,
    productLabel: r.productName,
    dateLabel: r.dateLabel,
    isVerified: r.isVerified,
    roleLabel: r.roleLabel,
    photoImage: r.photo,
  }));
  const reviewTabs = ["All", ...config.reviews.categories];

  const visibleProductCount =
    activeFilter === ""
      ? config.products.length
      : config.products.filter((p) => p.filterFlags.includes(activeFilter)).length;

  const gridItems = config.products.flatMap((product, index) => {
    const filteredOut =
      activeFilter !== "" && !product.filterFlags.includes(activeFilter);
    const elements: React.ReactNode[] = [];

    elements.push(
      <SgcProductCard
        key={product.name}
        product={product}
        eager={index < 4}
        priority={index === 0}
        hidden={filteredOut}
        highlighted={highlightedProduct === product.name}
        wideDesktop={config.wideLayoutOnDesktop}
        className={clsx(
          !config.preserveGridFlow && index > config.bannerAfterIndex && styles.orderTail,
          activeFilter !== "" && !filteredOut && styles.orderFilteredCard,
        )}
        articleRef={(el) => {
          articleRefs.current[product.name] = el;
        }}
        firstAtcRef={index === 0 ? assignFirstAtcRef : undefined}
        onOpenReviews={handleOpenReviews}
        onOpenSeeWhy={handleOpenSeeWhy}
        onAddToCart={handleAddVariantToCart}
      />,
    );

    if (index === config.marqueeAfterIndex && config.marqueeItems.length > 0) {
      elements.push(<CatalogMarquee key="marquee" items={config.marqueeItems} />);
    }

    if (index === config.bannerAfterIndex && config.banner.title) {
      elements.push(
        <CatalogOfferBanner
          key="banner"
          banner={config.banner}
          className={!config.preserveGridFlow ? styles.orderBanner : undefined}
          onAction={() =>
            handleAddTargetProduct(
              config.banner.targetProductName,
              config.banner.targetVariantQuantity,
            )
          }
        />,
      );
    }

    if (
      hasFinderCustomSpot &&
      index === config.finderAfterIndex &&
      finderGroups.length > 0
    ) {
      elements.push(
        <CatalogFinderSection
          key="finder"
          heading={config.finder.heading}
          groups={finderGroups}
          products={finderProducts}
          className={!config.preserveGridFlow ? styles.orderFinder : undefined}
          onJumpToProduct={handleJumpToProduct}
        />,
      );
    }

    return elements;
  });

  return (
    <div className={styles.pageShell}>
      <CatalogHero
        eyebrow={config.hero.eyebrow}
        titleMain={config.hero.lineMain}
        titleEm={config.hero.lineEm}
      />

      {config.filters.length > 1 ? (
        <CatalogFilterBar
          filters={config.filters}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />
      ) : null}

      {visibleProductCount === 0 ? (
        <div style={{ maxWidth: 680, margin: "16px auto" }}>
          <StateBanner
            variant="info"
            prominence="exaggerated"
            title="No items match this filter"
            description="Reset the filter to view every item in this collection."
            actionLabel="Show all"
            onAction={() => setActiveFilter("")}
          />
        </div>
      ) : null}

      <div
        className={clsx(
          styles.grid,
          activeFilter !== "" && styles.gridFiltered,
          config.threeColumnOnDesktop && styles.gridThreeCol,
        )}
      >
        {gridItems}

        {!hasFinderCustomSpot && finderGroups.length > 0 ? (
          <CatalogFinderSection
            heading={config.finder.heading}
            groups={finderGroups}
            products={finderProducts}
            className={styles.orderFinder}
            onJumpToProduct={handleJumpToProduct}
          />
        ) : null}
      </div>

      <div ref={secondarySentinelRef}>
        {isSecondaryLoading ? (
          <CatalogSecondarySkeleton />
        ) : (
          <Suspense fallback={<CatalogSecondarySkeleton />}>
            {config.gallery.items.length > 0 ? (
              <LazyCatalogGallerySection
                heading={config.gallery.heading}
                items={config.gallery.items}
              />
            ) : null}

            {config.comparison ? (
              <LazyCatalogComparisonSection comparison={config.comparison} />
            ) : null}

            {reviewEntries.length > 0 || config.slug ? (
              <LazyCatalogReviewsSection
                heading={config.reviews.heading}
                categorySlug={config.slug}
                subjectLabel={config.hero.eyebrow}
                tabs={reviewTabs}
                reviews={reviewEntries}
                activeTab={activeReviewCategory}
                onSelectTab={setActiveReviewCategory}
                sectionRef={reviewsSectionRef}
              />
            ) : null}

            {config.faqs.items.length > 0 ? (
              <LazyCatalogFaqSection
                heading={config.faqs.heading}
                items={config.faqs.items}
              />
            ) : null}
          </Suspense>
        )}
      </div>

      {config.stickyBar.idleTitle ? (
        <CatalogStickyBar
          visible={scrolledPastFirstCta}
          idleTitle={config.stickyBar.idleTitle}
          idleSubtitle={config.stickyBar.idleSubtitle}
          idleCtaLabel={config.stickyBar.idleCtaLabel}
          onIdleAction={() =>
            handleAddTargetProduct(
              config.stickyBar.idleTargetProductName,
              config.stickyBar.idleTargetQuantity,
            )
          }
        />
      ) : null}

      <Suspense fallback={null}>
        {seeWhyTarget ? (
          <LazySeeWhyModal
            key={`${seeWhyTarget.product.name}-${seeWhyTarget.variant.id}`}
            product={seeWhyTarget.product}
            variant={seeWhyTarget.variant}
            upsellLabel={config.upsellCta?.label}
            hideUpsellForNames={
              config.upsellCta ? [config.upsellCta.targetProductName] : undefined
            }
            onClose={handleCloseSeeWhy}
            onAddToCart={handleAddVariantToCart}
            onUpsellAction={
              config.upsellCta
                ? () => {
                    if (config.upsellCta) {
                      handleAddTargetProduct(
                        config.upsellCta.targetProductName,
                        config.upsellCta.targetQuantity,
                      );
                    }
                  }
                : undefined
            }
          />
        ) : null}
      </Suspense>
    </div>
  );
}

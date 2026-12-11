import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import { useUiStore } from "@/stores/ui.store";
import type { SgcCollectionConfig, SgcProduct, SgcVariant } from "../../types";
import { SgcComparisonSection } from "../SgcComparisonSection";
import { SgcFaqSection } from "../SgcFaqSection";
import { SgcFilterBar } from "../SgcFilterBar";
import { SgcFinderSection } from "../SgcFinderSection";
import { SgcGallerySection } from "../SgcGallerySection";
import { SgcHero } from "../SgcHero";
import { SgcMarquee } from "../SgcMarquee";
import { SgcOfferBanner } from "../SgcOfferBanner";
import { SgcProductCard } from "../SgcProductCard";
import { SgcReviewsSection } from "../SgcReviewsSection";
import { SgcStickyBar } from "../SgcStickyBar";
import styles from "./SgcCollectionView.module.css";

const LazySeeWhyModal = lazy(() =>
  import("../SgcSeeWhyModal").then((m) => ({ default: m.SgcSeeWhyModal })),
);

interface SgcCollectionViewProps {
  config: SgcCollectionConfig;
}

export function SgcCollectionView({ config }: SgcCollectionViewProps) {
  const addToCart = useUiStore((s) => s.addToCart);

  const [activeFilter, setActiveFilter] = useState("");
  const [activeReviewCategory, setActiveReviewCategory] = useState("All");
  const [highlightedProduct, setHighlightedProduct] = useState<string | null>(null);
  const [seeWhyTarget, setSeeWhyTarget] = useState<{
    product: SgcProduct;
    variant: SgcVariant;
  } | null>(null);
  const [scrolledPastFirstCta, setScrolledPastFirstCta] = useState(false);

  const firstAtcRef = useRef<HTMLButtonElement>(null);
  const reviewsSectionRef = useRef<HTMLElement>(null);
  const articleRefs = useRef<Partial<Record<string, HTMLElement | null>>>({});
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
  }, []);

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
        firstAtcRef={index === 0 ? firstAtcRef : undefined}
        onOpenReviews={handleOpenReviews}
        onOpenSeeWhy={handleOpenSeeWhy}
        onAddToCart={handleAddVariantToCart}
      />,
    );

    if (index === config.marqueeAfterIndex && config.marqueeItems.length > 0) {
      elements.push(<SgcMarquee key="marquee" items={config.marqueeItems} />);
    }

    if (index === config.bannerAfterIndex && config.banner.title) {
      elements.push(
        <SgcOfferBanner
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
      config.finder.groups.length > 0
    ) {
      elements.push(
        <SgcFinderSection
          key="finder"
          finder={config.finder}
          products={config.products}
          className={!config.preserveGridFlow ? styles.orderFinder : undefined}
          onJumpToProduct={handleJumpToProduct}
        />,
      );
    }

    return elements;
  });

  return (
    <div className={styles.pageShell}>
      <SgcHero hero={config.hero} />

      {config.filters.length > 1 ? (
        <SgcFilterBar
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

        {!hasFinderCustomSpot && config.finder.groups.length > 0 ? (
          <SgcFinderSection
            finder={config.finder}
            products={config.products}
            className={styles.orderFinder}
            onJumpToProduct={handleJumpToProduct}
          />
        ) : null}
      </div>

      {config.gallery.items.length > 0 ? (
        <SgcGallerySection heading={config.gallery.heading} items={config.gallery.items} />
      ) : null}

      {config.comparison ? <SgcComparisonSection comparison={config.comparison} /> : null}

      {config.reviews.items.length > 0 || config.slug ? (
        <SgcReviewsSection
          heading={config.reviews.heading}
          categorySlug={config.slug}
          categories={config.reviews.categories}
          items={config.reviews.items}
          activeCategory={activeReviewCategory}
          onSelectCategory={setActiveReviewCategory}
          sectionRef={reviewsSectionRef}
        />
      ) : null}

      {config.faqs.items.length > 0 ? (
        <SgcFaqSection heading={config.faqs.heading} items={config.faqs.items} />
      ) : null}

      {config.stickyBar.idleTitle ? (
        <SgcStickyBar
          visible={scrolledPastFirstCta}
          config={config.stickyBar}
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

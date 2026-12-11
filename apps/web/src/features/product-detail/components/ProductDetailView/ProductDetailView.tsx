import { lazy, Suspense, useEffect, useMemo, useState, type Ref } from "react";
import {
  formatInr,
  type StorefrontProductDetail,
  type StorefrontProductSummary,
  type StorefrontVariant,
} from "@repo/shared";
import {
  PdpBuyersSkeleton,
  PdpCraftDetailsSkeleton,
} from "@/components/ui/StateFeedback";
import { useScrolledPast } from "@/hooks/useScrolledPast";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { PdpBuyBox } from "../PdpBuyBox/PdpBuyBox";
import { PdpGallery, type PdpGallerySlide } from "../PdpGallery/PdpGallery";
import { PdpSeeWhyModal } from "../PdpSeeWhyModal/PdpSeeWhyModal";
import styles from "./ProductDetailView.module.css";

const loadPdpBuyersSection = () => import("../PdpBuyersSection/PdpBuyersSection");
const loadPdpCraftDetails = () => import("../PdpCraftDetails/PdpCraftDetails");

const LazyPdpBuyersSection = lazy(() =>
  loadPdpBuyersSection().then((m) => ({
    default: m.PdpBuyersSection,
  })),
);

const LazyPdpCraftDetails = lazy(() =>
  loadPdpCraftDetails().then((m) => ({
    default: m.PdpCraftDetails,
  })),
);

type ProductDetailViewProps = {
  data: StorefrontProductDetail;
  secondarySentinelRef?: Ref<HTMLDivElement>;
  isSecondaryLoading?: boolean;
  prefetchSecondary?: boolean;
};

export function ProductDetailView({
  data,
  secondarySentinelRef,
  isSecondaryLoading = false,
  prefetchSecondary = false,
}: ProductDetailViewProps) {
  useEffect(() => {
    if (prefetchSecondary) {
      void Promise.all([loadPdpBuyersSection(), loadPdpCraftDetails()]);
    }
  }, [prefetchSecondary]);
  const { product, selectedVariantId: initialVariantId } = data;
  const addToCart = useUiStore((s) => s.addToCart);
  const openCart = useUiStore((s) => s.openCart);

  const defaultVarId = initialVariantId ?? product.variants[0]?.id ?? "";
  const defaultVariant = product.variants.find((item) => item.id === defaultVarId);

  const [selectedVariantId, setSelectedVariantId] = useState<string>(defaultVarId);
  const [selectedRefillScent, setSelectedRefillScent] = useState<string>(
    defaultVariant?.refillScentName ?? product.name,
  );
  const [seeWhyOpen, setSeeWhyOpen] = useState(false);
  const showStickyBar = useScrolledPast(420);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number | undefined>(
    undefined,
  );

  const selectedVariant: StorefrontVariant | null = useMemo(
    () =>
      product.variants.find((v) => v.id === selectedVariantId) ??
      product.variants[0] ??
      null,
    [product.variants, selectedVariantId],
  );

  // Build ordered unique gallery slides from primaryImage + media + secondSlide + variant images
  const gallerySlides: PdpGallerySlide[] = useMemo(() => {
    const seen = new Set<string>();
    const list: PdpGallerySlide[] = [];

    const push = (rawUrl: string | null | undefined, alt: string) => {
      if (!rawUrl) return;
      const resolved = resolveDisplayMediaUrl(rawUrl, "products", product.id);
      if (!resolved || seen.has(resolved)) return;
      seen.add(resolved);
      list.push({ src: resolved, alt });
    };

    push(
      product.primaryImageUrl,
      product.primaryImageAlt ?? product.fullName,
    );
    for (const m of product.media) {
      push(m.url, m.alt ?? product.fullName);
    }
    push(
      product.secondSlideImageUrl,
      product.secondSlideAlt ?? product.fullName,
    );
    for (const v of product.variants) {
      push(v.imageUrl, `${product.fullName} — ${v.label}`);
    }
    return list;
  }, [product]);

  const handleSelectVariant = (variantId: string) => {
    setSelectedVariantId(variantId);
    const matched = product.variants.find((v) => v.id === variantId);
    if (matched?.refillScentName) {
      setSelectedRefillScent(matched.refillScentName);
    }
    if (matched?.imageUrl) {
      const targetUrl = resolveDisplayMediaUrl(
        matched.imageUrl,
        "products",
        product.id,
      );
      const slideIdx = gallerySlides.findIndex((s) => s.src === targetUrl);
      if (slideIdx !== -1) setActiveSlideIndex(slideIdx);
    }
  };

  const handleAddSelected = () => {
    const price = selectedVariant?.price ?? product.price;
    const compareAtPrice =
      selectedVariant?.compareAtPrice ?? product.compareAtPrice ?? undefined;
    const itemImage = resolveDisplayMediaUrl(
      selectedVariant?.imageUrl ?? product.primaryImageUrl,
      "products",
      product.id,
    );

    addToCart({
      id: selectedVariant?.id ?? product.id,
      title: product.name,
      subtitle: selectedVariant?.label ?? product.packSummaryLabel ?? "",
      price,
      compareAtPrice,
      image: itemImage,
      rating: product.rating > 0 ? product.rating.toFixed(1) : undefined,
      href: selectedVariant?.href ?? product.href,
      refillScent: selectedVariant?.isRefillPack
        ? selectedRefillScent
        : undefined,
      isPerfume: selectedVariant?.isPerfume ?? product.isPerfume,
    });
    openCart();
  };

  const handleAddUpsell = () => {
    if (!product.upsellBundle) return;
    const bundle = product.upsellBundle;
    addToCart({
      id: bundle.targetVariantId ?? bundle.targetProductId,
      title: bundle.title,
      subtitle: bundle.subtitle ?? "",
      price: bundle.price,
      compareAtPrice: bundle.compareAtPrice ?? undefined,
      image: resolveDisplayMediaUrl(
        bundle.imageUrl,
        "products",
        bundle.targetProductId,
      ),
      href: bundle.href,
    });
    openCart();
  };

  const handleAddCompanion = (companion: StorefrontProductSummary) => {
    const defVar =
      companion.variants.find((v) => v.isDefault) ?? companion.variants[0];
    addToCart({
      id: defVar?.id ?? companion.id,
      title: companion.name,
      subtitle: defVar?.label ?? companion.shortDescription,
      price: defVar?.price ?? companion.price,
      compareAtPrice:
        defVar?.compareAtPrice ?? companion.compareAtPrice ?? undefined,
      image: resolveDisplayMediaUrl(
        defVar?.imageUrl ?? companion.primaryImageUrl,
        "products",
        companion.id,
      ),
      rating: companion.rating > 0 ? companion.rating.toFixed(1) : undefined,
      href: defVar?.href ?? companion.href,
      isPerfume: companion.isPerfume,
    });
  };

  const activePrice = selectedVariant?.price ?? product.price;
  const activeCompareAt =
    selectedVariant?.compareAtPrice ?? product.compareAtPrice;

  return (
    <div className={styles.pdRoot}>
      <main className={styles.pdMain}>
        <section className={styles.top}>
          <PdpGallery
            images={gallerySlides}
            activeSlideIndex={activeSlideIndex}
          />

          <PdpBuyBox
            product={product}
            selectedVariant={selectedVariant}
            selectedRefillScent={selectedRefillScent}
            onSelectVariant={handleSelectVariant}
            onSelectRefillScent={setSelectedRefillScent}
            onAddSelected={handleAddSelected}
            onAddUpsell={handleAddUpsell}
            onOpenSeeWhy={() => setSeeWhyOpen(true)}
          />
        </section>

        <div ref={secondarySentinelRef} className={styles.buyersWrap}>
          <div className={styles.buyersGrid}>
            {isSecondaryLoading ? (
              <PdpBuyersSkeleton />
            ) : (
              <Suspense fallback={<PdpBuyersSkeleton />}>
                <LazyPdpBuyersSection
                  productId={product.id}
                  productSlug={product.slug}
                  categorySlug={product.category?.slug}
                  productName={product.name}
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                  reviews={product.reviews}
                />
              </Suspense>
            )}
          </div>
        </div>

        {isSecondaryLoading ? (
          <PdpCraftDetailsSkeleton />
        ) : (
          <Suspense fallback={<PdpCraftDetailsSkeleton />}>
            <LazyPdpCraftDetails
              product={product}
              onAddCompanion={handleAddCompanion}
            />
          </Suspense>
        )}

        <div className={styles.endSpacer} />
      </main>

      <div
        className={`${styles.stickyBar} ${showStickyBar ? styles.stickyOn : ""}`}
        role="region"
        aria-label="Quick add bar"
      >
        <div className={styles.stickyInfo}>
          <b>
            {product.name}
            {selectedVariant ? ` · ${selectedVariant.label}` : ""}
          </b>
          {activeCompareAt && activeCompareAt > activePrice && (
            <s>{formatInr(activeCompareAt)}</s>
          )}
          <span>{formatInr(activePrice)}</span>
        </div>
        <button type="button" onClick={handleAddSelected}>
          Add to cart · {formatInr(activePrice)}
        </button>
      </div>

      <PdpSeeWhyModal
        open={seeWhyOpen}
        onClose={() => setSeeWhyOpen(false)}
        config={product.seeWhy}
        onUpsellAction={product.upsellBundle ? handleAddUpsell : undefined}
      />
    </div>
  );
}

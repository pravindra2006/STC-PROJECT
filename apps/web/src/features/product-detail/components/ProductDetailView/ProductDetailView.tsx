import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useUiStore } from "@/stores/ui.store";
import type { PdpCrossSellItem, PdpPackOption, ProductDetailConfig } from "../../types";
import { PdpBuyBox } from "../PdpBuyBox";
import { PdpBuyersSection } from "../PdpBuyersSection";
import { PdpCraftDetails } from "../PdpCraftDetails";
import { PdpGallery } from "../PdpGallery";
import styles from "./ProductDetailView.module.css";

const LazyPdpSeeWhyModal = lazy(() =>
  import("../PdpSeeWhyModal").then((m) => ({ default: m.PdpSeeWhyModal })),
);

interface ProductDetailViewProps {
  product: ProductDetailConfig;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const addToCart = useUiStore((s) => s.addToCart);

  const defaultPack =
    product.packs.find((p) => p.defaultSelected) ?? product.packs[0];
  const [selectedPackId, setSelectedPackId] = useState(defaultPack?.id ?? "");
  const [whyOpen, setWhyOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);

  const buyBtnRef = useRef<HTMLButtonElement>(null);
  const reviewsRef = useRef<HTMLElement>(null);

  const selectedPack =
    product.packs.find((p) => p.id === selectedPackId) ?? product.packs[0];

  useEffect(() => {
    const el = buyBtnRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setStickyVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleAddPack = useCallback(
    (pack: PdpPackOption) => {
      addToCart({
        id: pack.id,
        title: `${product.fullName} (${pack.label})`,
        subtitle: `${pack.cupsCount} cups · Free ceramic stand`,
        price: pack.price,
        compareAtPrice: pack.compareAtPrice,
        image: pack.image,
        rating: `${product.rating} (${product.reviewCount})`,
        href: `/products/${product.slug}`,
      });
    },
    [addToCart, product],
  );

  const handleAddUpsellBundle = useCallback(() => {
    addToCart({
      id: product.upsellBundle.id,
      title: "3-in-1 Havan Cup Combo (60 cups)",
      subtitle: "Chandan + Guggal + Loban · Free Nagchampa pack",
      price: product.upsellBundle.price,
      compareAtPrice: product.upsellBundle.compareAtPrice,
      image: product.upsellBundle.image,
      rating: `${product.rating} (${product.reviewCount})`,
      href: `/products/${product.slug}`,
    });
  }, [addToCart, product]);

  const handleAddCrossSell = useCallback(
    (item: PdpCrossSellItem) => {
      addToCart({
        id: item.id,
        title: item.name,
        subtitle: item.subtitle ?? "Sadhna.co",
        price: item.price,
        image: item.image,
        href: item.href,
      });
    },
    [addToCart],
  );

  if (!selectedPack) return null;

  return (
    <div className={styles.pdRoot}>
      <div className={styles.pdMain}>
        <div className={styles.top}>
          <PdpGallery images={product.gallery} />
          <PdpBuyBox
            product={product}
            selectedPack={selectedPack}
            buyBtnRef={buyBtnRef}
            onSelectPack={setSelectedPackId}
            onAddPackToCart={handleAddPack}
            onAddUpsellBundle={handleAddUpsellBundle}
            onOpenSeeWhy={() => setWhyOpen(true)}
            onJumpToReviews={() =>
              reviewsRef.current?.scrollIntoView({ behavior: "smooth" })
            }
          />
        </div>

        <div className={styles.buyersWrap}>
          <div className={styles.buyersGrid}>
            <PdpBuyersSection
              reviewsRef={reviewsRef}
              rating={product.rating}
              reviewCount={product.reviewCount}
              highlightImages={product.buyerHighlightImages}
              ugcItems={product.ugcItems}
              ugcSummaryLabel={product.ugcSummaryLabel}
              reviews={product.schemaReviews}
            />
          </div>
        </div>

        <PdpCraftDetails product={product} onAddCrossSell={handleAddCrossSell} />

        <div className={styles.endSpacer} />
      </div>

      <div className={clsx(styles.stickyBar, stickyVisible && styles.stickyOn)}>
        <div className={styles.stickyInfo}>
          <b>
            {product.name} · {selectedPack.cupsCount} cups
          </b>
          <s>₹{selectedPack.compareAtPrice.toLocaleString("en-IN")}</s>
          <span>₹{selectedPack.price.toLocaleString("en-IN")}</span>
        </div>
        <button type="button" onClick={() => handleAddPack(selectedPack)}>
          Add to cart
        </button>
      </div>

      {whyOpen ? (
        <Suspense fallback={null}>
          <LazyPdpSeeWhyModal
            why={product.whyModal}
            onClose={() => setWhyOpen(false)}
            onUpsell={handleAddUpsellBundle}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

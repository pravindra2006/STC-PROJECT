import { lazy, Suspense, useState } from "react";
import {
  formatInr,
  type StorefrontProductDetailResponse,
  type StorefrontTrustFact,
} from "@repo/shared";
import clsx from "clsx";
import {
  PdpBuyersSkeleton,
  PdpCraftDetailsSkeleton,
} from "@/components/ui/StateFeedback";
import { ViewportLazy } from "@/components/ViewportLazy";
import {
  useStorefrontProductDetailSecondary,
  useStorefrontShell,
} from "@/features/storefront";
import { useScrolledPast } from "@/hooks/useScrolledPast";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { PdpBuyBox } from "../PdpBuyBox/PdpBuyBox";
import { PdpGallery } from "../PdpGallery/PdpGallery";
import styles from "./ProductDetailView.module.css";

const LazyPdpBuyersSection = lazy(() =>
  import("../PdpBuyersSection/PdpBuyersSection").then((m) => ({
    default: m.PdpBuyersSection,
  })),
);
const LazyPdpCraftDetails = lazy(() =>
  import("../PdpCraftDetails/PdpCraftDetails").then((m) => ({
    default: m.PdpCraftDetails,
  })),
);
const LazyPdpSeeWhyModal = lazy(() =>
  import("../PdpSeeWhyModal/PdpSeeWhyModal").then((m) => ({
    default: m.PdpSeeWhyModal,
  })),
);

function DeferredProductSecondary({
  slug,
  product,
  policies,
}: {
  slug: string;
  product: StorefrontProductDetailResponse["product"];
  policies: StorefrontTrustFact[];
}) {
  const shellQuery = useStorefrontShell();
  const secondaryQuery = useStorefrontProductDetailSecondary(slug, true);

  if (secondaryQuery.isLoading || !secondaryQuery.data) {
    return (
      <>
        <div className={styles.buyersWrap}>
          <div className={styles.buyersGrid}>
            <PdpBuyersSkeleton />
          </div>
        </div>
        <PdpCraftDetailsSkeleton />
      </>
    );
  }

  return (
    <Suspense
      fallback={
        <>
          <PdpBuyersSkeleton />
          <PdpCraftDetailsSkeleton />
        </>
      }
    >
      <div className={styles.buyersWrap}>
        <div className={styles.buyersGrid}>
          <LazyPdpBuyersSection
            productId={product.id}
            productName={product.name}
            rating={product.ratingAvg}
            reviewCount={product.ratingCount}
            reviews={secondaryQuery.data.reviews}
            galleryReviews={secondaryQuery.data.galleryReviews}
          />
        </div>
      </div>

      <LazyPdpCraftDetails
        product={product}
        faqs={secondaryQuery.data.faqs}
        relatedProducts={secondaryQuery.data.relatedProducts}
        policies={policies}
        settings={shellQuery.data?.settings}
      />
    </Suspense>
  );
}

export function ProductDetailView({
  data,
}: {
  data: StorefrontProductDetailResponse;
}) {
  const { product, pdpTrustChips, seeWhyPolicies } = data;
  const shellQuery = useStorefrontShell();
  const addToCart = useUiStore((s) => s.addToCart);
  const showSticky = useScrolledPast(420);

  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];

  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<{
    productId: string;
    variantId: string;
  } | null>(null);
  const [seeWhyOpen, setSeeWhyOpen] = useState(false);

  const selectedVariantId =
    selectedVariantByProduct && selectedVariantByProduct.productId === product.id
      ? selectedVariantByProduct.variantId
      : (defaultVariant?.id ?? "");

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;

  if (!activeVariant) return null;

  const images = [
    ...(product.primaryImage
      ? [{ src: resolveDisplayMediaUrl(product.primaryImage), alt: product.name }]
      : []),
    ...(product.cardImage
      ? [
          {
            src: resolveDisplayMediaUrl(product.cardImage),
            alt: `${product.name} fragrance notes`,
          },
        ]
      : []),
    ...product.galleryImages.map((url, idx) => ({
      src: resolveDisplayMediaUrl(url),
      alt: `${product.name} photograph ${idx + 1}`,
    })),
  ];

  const handleAddSelected = () => {
    addToCart({
      id: activeVariant.id,
      productId: product.id,
      slug: product.slug,
      title: product.name,
      variantTitle: activeVariant.title,
      price: activeVariant.price,
      image: product.primaryImage,
    });
  };

  return (
    <div className={styles.pdRoot}>
      <div className={styles.pdMain}>
        <section className={styles.top}>
          <PdpGallery images={images} />

          <PdpBuyBox
            product={product}
            selectedVariant={activeVariant}
            pdpTrustChips={pdpTrustChips}
            settings={shellQuery.data?.settings}
            offers={shellQuery.data?.offers ?? []}
            onSelectVariant={(variantId) =>
              setSelectedVariantByProduct({ productId: product.id, variantId })
            }
            onAddSelected={handleAddSelected}
            onScrollToReviews={() => {
              document
                .getElementById("reviews")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            onOpenSeeWhy={() => setSeeWhyOpen(true)}
          />
        </section>

        <ViewportLazy
          fallback={
            <>
              <div className={styles.buyersWrap}>
                <PdpBuyersSkeleton />
              </div>
              <PdpCraftDetailsSkeleton />
            </>
          }
          rootMargin="1100px 0px"
        >
          <DeferredProductSecondary
            slug={product.slug}
            product={product}
            policies={seeWhyPolicies}
          />
        </ViewportLazy>

        <div className={styles.endSpacer} />
      </div>

      <div className={clsx(styles.stickyBar, showSticky && styles.stickyOn)}>
        <div className={styles.stickyInfo}>
          <b>
            {product.shortTitle ?? product.name} · {activeVariant.title}
          </b>
          {activeVariant.compareAtPrice &&
          activeVariant.compareAtPrice > activeVariant.price ? (
            <s>{formatInr(activeVariant.compareAtPrice)}</s>
          ) : null}
          <span>{formatInr(activeVariant.price)}</span>
        </div>
        <button
          type="button"
          disabled={activeVariant.stockCount <= 0}
          onClick={handleAddSelected}
        >
          Add to Bag
        </button>
      </div>

      {seeWhyOpen ? (
        <Suspense fallback={null}>
          <LazyPdpSeeWhyModal
            open
            productName={product.name}
            variantTitle={activeVariant.title}
            price={activeVariant.price}
            policies={seeWhyPolicies}
            onClose={() => setSeeWhyOpen(false)}
            onAddSelected={handleAddSelected}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

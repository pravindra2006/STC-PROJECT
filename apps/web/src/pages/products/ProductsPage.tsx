import { lazy, Suspense, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { formatOfferRewardLabel } from "@repo/shared";
import { Seo } from "@/components/seo";
import {
  CatalogSecondarySkeleton,
  StateBanner,
  StoreCatalogSkeleton,
  StoreEmptyState,
  StoreErrorState,
} from "@/components/ui/StateFeedback";
import { ViewportLazy } from "@/components/ViewportLazy";
import {
  CatalogFilterBar,
  CatalogHero,
  CatalogMarquee,
} from "@/features/catalog";
import { ProductCard } from "@/features/products/ProductCard";
import styles from "@/features/products/Products.module.css";
import {
  useStorefrontProductsCatalog,
  useStorefrontProductsSecondary,
  useStorefrontShell,
} from "@/features/storefront";
import { toUserMessage } from "@/lib/api/errors";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";

const LazyCatalogGallerySection = lazy(() =>
  import("@/features/catalog/components/CatalogGallerySection/CatalogGallerySection").then(
    (m) => ({ default: m.CatalogGallerySection }),
  ),
);
const LazyCatalogReviewsSection = lazy(() =>
  import("@/features/catalog/components/CatalogReviewsSection/CatalogReviewsSection").then(
    (m) => ({ default: m.CatalogReviewsSection }),
  ),
);
const LazyCatalogFaqSection = lazy(() =>
  import("@/features/catalog/components/CatalogFaqSection/CatalogFaqSection").then(
    (m) => ({ default: m.CatalogFaqSection }),
  ),
);

function DeferredProductsSecondary() {
  const query = useStorefrontProductsSecondary(true);
  const [activeReviewTab, setActiveReviewTab] = useState("All");

  if (query.isLoading || !query.data) {
    return <CatalogSecondarySkeleton />;
  }

  const { galleryReviews, reviews, faqs } = query.data;
  const galleryItems = galleryReviews
    .filter((r) => r.mediaUrls.length > 0)
    .map((r) => ({
      image: resolveDisplayMediaUrl(r.mediaUrls[0] ?? ""),
      alt: `${r.authorName} photo`,
      quote: r.title ?? r.body,
      author: r.authorName,
    }));

  const tabs = [
    "All",
    ...Array.from(
      new Set(reviews.map((r) => r.productName).filter((x): x is string => Boolean(x))),
    ),
  ];

  const reviewEntries = reviews.map((r) => ({
    id: r.id,
    author: r.authorName,
    quote: r.title ? `${r.title} — ${r.body}` : r.body,
    rating: r.rating,
    productLabel: r.productName ?? undefined,
    isVerified: r.isVerifiedPurchase,
    roleLabel: r.authorCity ?? undefined,
    photoImage: r.mediaUrls[0] ? resolveDisplayMediaUrl(r.mediaUrls[0]) : undefined,
  }));

  return (
    <Suspense fallback={<CatalogSecondarySkeleton />}>
      {galleryItems.length > 0 ? (
        <LazyCatalogGallerySection
          heading="Real flames, real homes"
          items={galleryItems}
        />
      ) : null}

      <LazyCatalogReviewsSection
        heading="What STC homes say"
        subjectLabel="STC Incense Sticks"
        tabs={tabs}
        reviews={reviewEntries}
        activeTab={activeReviewTab}
        onSelectTab={setActiveReviewTab}
      />

      {faqs.length > 0 ? (
        <div id="faq">
          <LazyCatalogFaqSection
            heading="Common questions"
            items={faqs.map((f, idx) => ({
              question: f.question,
              answer: f.answer,
              defaultOpen: idx === 0,
            }))}
          />
        </div>
      ) : null}
    </Suspense>
  );
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategorySlug = searchParams.get("category")?.trim() || "all";

  const shellQuery = useStorefrontShell();
  const catalogQuery = useStorefrontProductsCatalog();
  const cartItems = useUiStore((s) => s.cartItems);
  const openCart = useUiStore((s) => s.openCart);

  const categories = useMemo(
    () => catalogQuery.data?.categories ?? [],
    [catalogQuery.data?.categories],
  );
  const allProducts = useMemo(
    () => catalogQuery.data?.products ?? [],
    [catalogQuery.data?.products],
  );
  const marqueeItems = catalogQuery.data?.marqueeItems ?? [];
  const sectionConfig = catalogQuery.data?.sectionConfig ?? null;
  const offers = shellQuery.data?.offers ?? [];

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === activeCategorySlug) ?? null,
    [categories, activeCategorySlug],
  );
  const isUnknownCategoryParam =
    catalogQuery.isSuccess && activeCategorySlug !== "all" && !activeCategory;

  const filteredProducts = useMemo(() => {
    if (!activeCategory) return allProducts;
    return allProducts.filter((p) => p.categorySlugs.includes(activeCategory.slug));
  }, [allProducts, activeCategory]);

  const filterOptions = useMemo(
    () => [
      { key: "all", label: `All Scents (${allProducts.length})` },
      ...categories.map((cat) => ({
        key: cat.slug,
        label: `${cat.name} (${cat.productCount})`,
      })),
    ],
    [allProducts.length, categories],
  );

  const handleSelectCategory = (slug: string) => {
    if (!slug || slug === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  if (catalogQuery.isLoading) {
    return <StoreCatalogSkeleton cardCount={8} showFilterBar />;
  }

  if (catalogQuery.isError || !catalogQuery.data) {
    return (
      <StoreErrorState
        title="Could not load incense products"
        description={toUserMessage(catalogQuery.error)}
        onRetry={() => void catalogQuery.refetch()}
      />
    );
  }

  const pageTitle = activeCategory
    ? `${activeCategory.name} Incense Sticks — STC`
    : "All Incense Sticks & Multi-Packs — STC";

  return (
    <div className={styles.page}>
      <Seo
        title={pageTitle}
        description={
          activeCategory?.description ??
          sectionConfig?.subtitle ??
          "Filter pure bamboo-less STC incense sticks and multi-packs by category."
        }
        canonicalPath="/products"
      />

      <CatalogHero
        eyebrow={sectionConfig?.eyebrow ?? "Pure Bamboo-Less Incense"}
        titleMain={activeCategory ? activeCategory.name : "All Incense Sticks"}
        titleEm={activeCategory?.hindiName ?? sectionConfig?.hindiHeading ?? "संपूर्ण संग्रह"}
      />

      <CatalogMarquee items={marqueeItems.map((m) => m.text)} />

      <div className={styles.filterWrap}>
        <CatalogFilterBar
          filters={filterOptions}
          activeFilter={activeCategory ? activeCategory.slug : "all"}
          onSelectFilter={handleSelectCategory}
        />

        {isUnknownCategoryParam ? (
          <div style={{ marginTop: "0.75rem" }}>
            <StateBanner
              variant="info"
              title={`Category "${activeCategorySlug}" is currently unavailable`}
              description="Showing all available bamboo-less incense sticks instead."
              actionLabel="Show All Scents"
              onAction={() => handleSelectCategory("all")}
            />
          </div>
        ) : null}

        <div className={styles.catHeader}>
          <p className={styles.catDesc}>
            {activeCategory?.description ??
              sectionConfig?.subtitle ??
              "Select a category filter above to narrow down scents."}
          </p>
          <p className={styles.countNote}>
            Showing {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </div>

        {offers.length > 0 ? (
          <div className={styles.offerHint}>
            <span>
              <strong>Automatic Cart Offers:</strong>{" "}
              {offers
                .slice(0, 2)
                .map((o) => `${o.title} (${formatOfferRewardLabel(o)})`)
                .join(" · ")}{" "}
              — triggers inside your bag.
            </span>
            {cartItems.length > 0 ? (
              <button
                type="button"
                className={styles.offerHintAction}
                onClick={openCart}
              >
                View Bag ({cartItems.reduce((s, i) => s + i.qty, 0)})
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {filteredProducts.length === 0 ? (
        <div className={styles.filterWrap}>
          <StoreEmptyState
            title="No incense sticks match this category yet"
            description="Try switching back to All Scents to browse all pure incense sticks."
            onAction={() => handleSelectCategory("all")}
            actionLabel="Show All Scents"
          />
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <ViewportLazy fallback={<CatalogSecondarySkeleton />} rootMargin="1100px 0px">
        <DeferredProductsSecondary />
      </ViewportLazy>
    </div>
  );
}

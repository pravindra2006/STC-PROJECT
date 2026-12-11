import { APP_LOCALE, STOREFRONT_REVIEW_LIMITS } from "@repo/shared";
import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { Seo } from "@/components/seo/Seo";
import {
  StateBanner,
  StoreEmptyState,
  StoreErrorState,
  StoreSearchSkeleton,
} from "@/components/ui/StateFeedback";
import { StoreLink, useStorefrontSearch } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import styles from "./SearchPage.module.css";

function formatInr(amount: number) {
  return `₹${amount.toLocaleString(APP_LOCALE, { maximumFractionDigits: 0 })}`;
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const committedQuery = (searchParams.get("q") ?? "").trim();
  const [prevCommittedQuery, setPrevCommittedQuery] = useState(committedQuery);
  const [draft, setDraft] = useState(committedQuery);
  const [submitError, setSubmitError] = useState("");

  if (committedQuery !== prevCommittedQuery) {
    setPrevCommittedQuery(committedQuery);
    setDraft(committedQuery);
    setSubmitError("");
  }

  const trimmedDraft = draft.trim();
  const maxQueryLen = STOREFRONT_REVIEW_LIMITS.MAX_SEARCH_QUERY_LENGTH;
  const isOverLimit = draft.length > maxQueryLen;
  const isNearLimit = !isOverLimit && draft.length >= maxQueryLen - 12;
  const isTooShort = trimmedDraft.length === 1;

  const addToCart = useUiStore((s) => s.addToCart);
  const { data, isLoading, isError, error, refetch, isFetching } =
    useStorefrontSearch(committedQuery);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isOverLimit) {
      setSubmitError(
        `Search queries must be ${maxQueryLen} characters or fewer (${draft.length}/${maxQueryLen}).`,
      );
      return;
    }
    setSubmitError("");
    if (trimmedDraft) {
      setSearchParams({ q: trimmedDraft });
    } else {
      setSearchParams({});
    }
  };

  const products = data?.products ?? [];
  const collections = data?.collections ?? [];
  const categories = data?.categories ?? [];

  return (
    <>
      <Seo
        title={
          committedQuery
            ? `Search results for "${committedQuery}" — Sadhna.co™`
            : "Search Sacred Essentials — Sadhna.co™"
        }
        description="Search handcrafted bambooless incense sticks, havan cups, charcoal-free dhoop cones, attar sprays, and alcohol-free body perfumes."
      />

      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Storefront Search</p>
            <h1 className={styles.title}>
              {committedQuery ? `Results for “${committedQuery}”` : "Explore all rituals"}
            </h1>

            <form
              className={`${styles.searchForm} ${
                isOverLimit || submitError ? styles.searchFormInvalid : ""
              }`}
              onSubmit={handleSubmit}
              noValidate
            >
              <input
                type="search"
                className={styles.searchInput}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (submitError && e.target.value.length <= maxQueryLen) {
                    setSubmitError("");
                  }
                }}
                placeholder="Search chandan, guggal, havan, perfume, combos..."
                aria-label="Search Sadhna.co products"
                aria-invalid={isOverLimit || Boolean(submitError)}
              />
              {draft ? (
                <button
                  type="button"
                  className={styles.clearBtn}
                  aria-label="Clear search query"
                  onClick={() => {
                    setDraft("");
                    setSubmitError("");
                    setSearchParams({});
                  }}
                >
                  ×
                </button>
              ) : null}
              <button
                type="submit"
                className={styles.searchBtn}
                disabled={isOverLimit}
              >
                Search
              </button>
            </form>

            <div className={styles.validationArea}>
              {isOverLimit || submitError ? (
                <StateBanner
                  variant="invalid"
                  prominence="exaggerated"
                  title="Search query too long"
                  description={
                    submitError ||
                    `Please trim by ${draft.length - maxQueryLen} characters (limit: ${maxQueryLen}).`
                  }
                />
              ) : isNearLimit ? (
                <StateBanner
                  variant="warning"
                  prominence="normal"
                  title={`${maxQueryLen - draft.length} characters remaining in search limit (${draft.length}/${maxQueryLen})`}
                />
              ) : isTooShort ? (
                <StateBanner
                  variant="info"
                  prominence="normal"
                  title="Tip: enter 2 or more characters for cleaner search matches."
                />
              ) : null}
            </div>
          </header>

          {isLoading ? (
            <StoreSearchSkeleton />
          ) : isError ? (
            <StoreErrorState
              title="Search couldn't complete"
              description={
                error instanceof Error
                  ? error.message
                  : "Something went wrong while searching the catalog."
              }
              onRetry={() => void refetch()}
              isRetrying={isFetching}
              secondaryHref="/collections"
              secondaryLabel="Browse collections"
            />
          ) : (
            <>
              <p className={styles.meta}>
                {committedQuery
                  ? `${products.length} product${products.length === 1 ? "" : "s"} matching “${committedQuery}”`
                  : `Showing ${products.length} featured sacred essentials`}
              </p>

              {categories.length > 0 || collections.length > 0 ? (
                <section className={styles.chipGroup} aria-label="Matching collections">
                  <h2 className={styles.sectionHeading}>Collections & Categories</h2>
                  <div className={styles.chips}>
                    {categories.map((cat) => (
                      <StoreLink
                        key={`cat-${cat.id}`}
                        href={cat.href}
                        className={styles.chip}
                      >
                        {cat.name}
                      </StoreLink>
                    ))}
                    {collections.map((col) => (
                      <StoreLink
                        key={`col-${col.id}`}
                        href={col.href}
                        className={styles.chip}
                      >
                        {col.title}
                      </StoreLink>
                    ))}
                  </div>
                </section>
              ) : null}

              {products.length > 0 ? (
                <section aria-label="Products">
                  <h2 className={styles.sectionHeading}>Products</h2>
                  <div className={styles.grid}>
                    {products.map((product) => {
                      const defaultVariant =
                        product.variants.find((v) => v.isDefault) ?? product.variants[0];
                      const image = resolveDisplayMediaUrl(
                        product.primaryImageUrl,
                        "products",
                        product.id,
                      );
                      const href = defaultVariant?.href || product.href;

                      return (
                        <article key={product.id} className={styles.card}>
                          <StoreLink href={href} className={styles.cardMedia}>
                            <img
                              src={image}
                              alt={product.primaryImageAlt ?? product.fullName}
                              loading="lazy"
                              decoding="async"
                            />
                            {product.badgeTag ? (
                              <span className={styles.badge}>{product.badgeTag}</span>
                            ) : null}
                          </StoreLink>

                          <div className={styles.cardBody}>
                            <h3 className={styles.cardTitle}>
                              <StoreLink href={href}>{product.name}</StoreLink>
                            </h3>
                            <p className={styles.cardDesc}>{product.shortDescription}</p>

                            <p className={styles.priceRow}>
                              <strong>{formatInr(product.price)}</strong>
                              {product.compareAtPrice &&
                              product.compareAtPrice > product.price ? (
                                <s>{formatInr(product.compareAtPrice)}</s>
                              ) : null}
                            </p>

                            <div className={styles.cardActions}>
                              <button
                                type="button"
                                className={styles.addBtn}
                                onClick={() =>
                                  addToCart({
                                    id: defaultVariant?.id ?? product.id,
                                    title: product.name,
                                    subtitle:
                                      defaultVariant?.label || product.shortDescription,
                                    price: defaultVariant?.price ?? product.price,
                                    compareAtPrice:
                                      defaultVariant?.compareAtPrice ??
                                      product.compareAtPrice ??
                                      undefined,
                                    image,
                                    rating: product.rating.toFixed(1),
                                    href,
                                    isPerfume:
                                      defaultVariant?.isPerfume ?? product.isPerfume,
                                    refillScent: defaultVariant?.isRefillPack
                                      ? defaultVariant.refillScentName ?? product.name
                                      : undefined,
                                  })
                                }
                              >
                                + Add to cart
                              </button>
                              <StoreLink href={href} className={styles.detailsLink}>
                                Details ›
                              </StoreLink>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ) : (
                <StoreEmptyState
                  title={`No products matched “${committedQuery}”`}
                  description="Try a scent name like Chandan, Guggal, Mogra, Havan, or reset your search."
                  actionLabel="Browse Bestsellers"
                  actionHref="/collections/bestseller"
                />
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { formatInr } from "@repo/shared";
import { Seo } from "@/components/seo";
import {
  StoreEmptyState,
  StoreErrorState,
  StoreSearchSkeleton,
} from "@/components/ui/StateFeedback";
import { StoreLink, useStorefrontSearch, useStorefrontShell } from "@/features/storefront";
import { toUserMessage } from "@/lib/api/errors";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import styles from "./SearchPage.module.css";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [draft, setDraft] = useState(urlQuery);

  const shellQuery = useStorefrontShell();
  const searchQuery = useStorefrontSearch(urlQuery, true);
  const addToCart = useUiStore((s) => s.addToCart);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (cleaned) setSearchParams({ q: cleaned });
    else setSearchParams({});
  };

  const settings = shellQuery.data?.settings;
  const products = searchQuery.data?.products ?? [];
  const categories = searchQuery.data?.categories ?? [];
  const popularTerms =
    searchQuery.data?.popularTerms ?? settings?.popularSearchTerms ?? [];

  return (
    <section className={styles.page}>
      <Seo
        title={
          urlQuery
            ? `Search "${urlQuery}" — ${settings?.brandName ?? "STC"}`
            : `Search Incense Sticks — ${settings?.brandName ?? "STC"}`
        }
        description="Search STC pure bamboo-less incense sticks by scent, ritual, or pack size."
        canonicalPath="/search"
      />

      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>STC Pure Bamboo-Less Incense</p>
          <h1 className={styles.title}>Search Incense Sticks</h1>
          <form className={styles.searchForm} onSubmit={handleSubmit}>
            <input
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                settings?.searchPlaceholder ?? "Search Chandan, Mogra, Nagchampa…"
              }
              aria-label="Search incense sticks"
              className={styles.searchInput}
            />
            {draft ? (
              <button
                type="button"
                className={styles.clearBtn}
                aria-label="Clear search"
                onClick={() => {
                  setDraft("");
                  setSearchParams({});
                }}
              >
                ×
              </button>
            ) : null}
            <button type="submit" className={styles.searchBtn}>
              Search
            </button>
          </form>
        </header>

        {popularTerms.length > 0 ? (
          <div className={styles.chipGroup}>
            <h2 className={styles.sectionHeading}>Popular Searches</h2>
            <div className={styles.chips}>
              {popularTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  className={styles.chip}
                  onClick={() => {
                    setDraft(term);
                    setSearchParams({ q: term });
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {searchQuery.isLoading ? (
          <StoreSearchSkeleton />
        ) : searchQuery.isError ? (
          <StoreErrorState
            title="Could not load search results"
            description={toUserMessage(searchQuery.error)}
            onRetry={() => void searchQuery.refetch()}
          />
        ) : products.length === 0 && categories.length === 0 ? (
          <StoreEmptyState
            title={`No results for "${urlQuery}"`}
            description="Try searching a scent like Chandan, Mogra, Oudh, or Nagchampa."
            actionHref="/products"
            actionLabel="View All Incense Sticks"
          />
        ) : (
          <>
            {categories.length > 0 ? (
              <div className={styles.chipGroup}>
                <h2 className={styles.sectionHeading}>Filter Categories</h2>
                <div className={styles.chips}>
                  {categories.map((cat) => (
                    <StoreLink
                      key={cat.id}
                      href={`/products?category=${encodeURIComponent(cat.slug)}`}
                      className={styles.chip}
                    >
                      {cat.name} ({cat.productCount})
                    </StoreLink>
                  ))}
                </div>
              </div>
            ) : null}

            {products.length > 0 ? (
              <div>
                <h2 className={styles.sectionHeading}>
                  {urlQuery
                    ? `Incense Sticks matching "${urlQuery}" (${products.length})`
                    : "Popular Incense Sticks"}
                </h2>
                <div className={styles.grid}>
                  {products.map((prod) => {
                    const defaultVar =
                      prod.variants.find((v) => v.isDefault) ?? prod.variants[0];
                    if (!defaultVar) return null;
                    return (
                      <article key={prod.id} className={styles.card}>
                        <StoreLink href={`/products/${prod.slug}`} className={styles.cardMedia}>
                          <img
                            src={resolveDisplayMediaUrl(prod.primaryImage)}
                            alt={prod.name}
                            loading="lazy"
                          />
                          {prod.badge ? (
                            <span className={styles.badge}>{prod.badge}</span>
                          ) : null}
                        </StoreLink>
                        <div className={styles.cardBody}>
                          <h3 className={styles.cardTitle}>
                            <StoreLink href={`/products/${prod.slug}`}>
                              {prod.name}
                            </StoreLink>
                          </h3>
                          {prod.subtitle ? (
                            <p className={styles.cardDesc}>{prod.subtitle}</p>
                          ) : null}
                          <div className={styles.priceRow}>
                            <strong>{formatInr(defaultVar.price)}</strong>
                            {defaultVar.compareAtPrice &&
                            defaultVar.compareAtPrice > defaultVar.price ? (
                              <s>{formatInr(defaultVar.compareAtPrice)}</s>
                            ) : null}
                          </div>
                          <div className={styles.cardActions}>
                            <button
                              type="button"
                              className={styles.addBtn}
                              onClick={() =>
                                addToCart({
                                  id: defaultVar.id,
                                  productId: prod.id,
                                  slug: prod.slug,
                                  title: prod.name,
                                  variantTitle: defaultVar.title,
                                  price: defaultVar.price,
                                  image: prod.primaryImage,
                                })
                              }
                            >
                              + Add
                            </button>
                            <StoreLink
                              href={`/products/${prod.slug}`}
                              className={styles.detailsLink}
                            >
                              Details →
                            </StoreLink>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

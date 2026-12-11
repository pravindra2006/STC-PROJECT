import { Fragment, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { APP_LOCALE, STOREFRONT_REVIEW_LIMITS } from "@repo/shared";
import {
  SearchDialogRowsSkeleton,
  StateBanner,
} from "@/components/ui/StateFeedback";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontSearch, useStorefrontShell } from "../../api";
import { ArrowRightIcon, BackArrowIcon, CloseIcon, SearchIcon } from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./SearchDialog.module.css";

function formatInr(amount: number) {
  return `₹${amount.toLocaleString(APP_LOCALE, { maximumFractionDigits: 2 })}`;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={idx}>{part}</mark>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function SearchDialog() {
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const closeSearch = useUiStore((s) => s.closeSearch);

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [isSearchOpen, closeSearch]);

  const navigate = useNavigate();
  const trimmed = query.trim();
  const maxQueryLen = STOREFRONT_REVIEW_LIMITS.MAX_SEARCH_QUERY_LENGTH;
  const isOverLimit = query.length > maxQueryLen;

  const { data: shell } = useStorefrontShell();
  const {
    data: searchData,
    isFetching,
    isError,
    refetch,
  } = useStorefrontSearch(trimmed, isSearchOpen && !isOverLimit);

  const popularTerms = shell?.settings.popularSearchTerms ?? [];
  const placeholder =
    shell?.settings.searchPlaceholder ?? "Search Chandan, havan cups, gifts…";

  const matchingCollections = trimmed
    ? [
        ...(searchData?.categories.map((c) => ({
          title: c.name,
          href: c.href,
        })) ?? []),
        ...(searchData?.collections.map((c) => ({
          title: c.title,
          href: c.href,
        })) ?? []),
      ]
    : [];

  const matchingProducts = trimmed
    ? (searchData?.products ?? []).slice(0, 8).map((p) => ({
        id: p.id,
        title: p.fullName || p.name,
        subtitle: p.shortDescription,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        image: resolveDisplayMediaUrl(p.primaryImageUrl, "products", p.id),
        href: p.href,
      }))
    : [];

  if (!isSearchOpen) return null;

  const noResults =
    Boolean(trimmed) &&
    !isFetching &&
    matchingCollections.length === 0 &&
    matchingProducts.length === 0;

  return (
    <div className={styles.dialog} role="dialog" aria-modal="true" aria-label="Search">
      <div className={styles.top}>
        <button
          type="button"
          className={styles.backBtn}
          aria-label="Close search"
          onClick={closeSearch}
        >
          <BackArrowIcon />
        </button>
        <form
          className={styles.form}
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!trimmed || isOverLimit) return;
            closeSearch();
            navigate(`/search?q=${encodeURIComponent(trimmed)}`);
          }}
        >
          <SearchIcon className={styles.lens} />
          <input
            ref={inputRef}
            className={styles.input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={placeholder}
            aria-label="Search"
          />
          {query ? (
            <button
              type="button"
              className={styles.clearBtn}
              aria-label="Clear"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              <CloseIcon />
            </button>
          ) : null}
        </form>
      </div>

      <div className={styles.body}>
        <div className={styles.wrap} aria-live="polite">
          {isOverLimit ? (
            <StateBanner
              variant="invalid"
              prominence="exaggerated"
              title="Search text is too long"
              description={`Limit is ${maxQueryLen} characters (currently ${query.length}).`}
              actionLabel="Trim query"
              onAction={() => setQuery((q) => q.slice(0, maxQueryLen))}
            />
          ) : !trimmed ? (
            <>
              <h2 className={styles.heading}>Popular searches</h2>
              <div className={styles.chips}>
                {popularTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className={styles.chip}
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                  >
                    <SearchIcon />
                    {term}
                  </button>
                ))}
              </div>
            </>
          ) : isFetching ? (
            <SearchDialogRowsSkeleton count={4} />
          ) : isError ? (
            <StateBanner
              variant="error"
              prominence="exaggerated"
              title="Could not search right now"
              description="Check your connection and retry your search."
              actionLabel="Retry"
              onAction={() => void refetch()}
            />
          ) : noResults ? (
            <>
              <p className={styles.emptyMsg}>
                No results for <b>“{query.trim()}”</b>.
              </p>
              <h2 className={styles.heading}>Popular searches</h2>
              <div className={styles.chips}>
                {popularTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className={styles.chip}
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                  >
                    <SearchIcon />
                    {term}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              {matchingCollections.length > 0 ? (
                <>
                  <h2 className={styles.heading}>Collections</h2>
                  <div className={styles.chips}>
                    {matchingCollections.map((col) => (
                      <StoreLink
                        key={col.title}
                        className={styles.chip}
                        href={col.href}
                        onClick={closeSearch}
                      >
                        {col.title}
                      </StoreLink>
                    ))}
                  </div>
                </>
              ) : null}

              {matchingProducts.length > 0 ? (
                <>
                  <h2 className={styles.heading}>Products</h2>
                  <ul className={styles.list}>
                    {matchingProducts.map((product) => (
                      <li key={product.id}>
                        <StoreLink
                          className={styles.row}
                          href={product.href}
                          onClick={closeSearch}
                        >
                          <img
                            src={product.image}
                            alt=""
                            width={64}
                            height={64}
                            loading="lazy"
                            decoding="async"
                          />
                          <span>
                            <span className={styles.rowTitle}>
                              <HighlightMatch text={product.title} query={query} />
                            </span>
                            <span className={styles.rowSub}>{product.subtitle}</span>
                            <span className={styles.rowPrice}>
                              {formatInr(product.price)}
                              {product.compareAtPrice &&
                              product.compareAtPrice > product.price ? (
                                <s>{formatInr(product.compareAtPrice)}</s>
                              ) : null}
                            </span>
                          </span>
                          <ArrowRightIcon />
                        </StoreLink>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              <StoreLink
                className={styles.seeAll}
                href={`/search?q=${encodeURIComponent(trimmed)}`}
                onClick={closeSearch}
              >
                See all results for “{trimmed}”
                <ArrowRightIcon />
              </StoreLink>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { APP_LOCALE } from "@repo/shared";
import { useUiStore } from "@/stores/ui.store";
import {
  POPULAR_SEARCH_TERMS,
  SEARCH_CATALOG_ITEMS,
  SEARCH_COLLECTIONS,
} from "../../data/catalog";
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

  const trimmed = query.trim().toLowerCase();

  const matchingCollections = useMemo(() => {
    if (!trimmed) return [];
    return SEARCH_COLLECTIONS.filter((c) => c.title.toLowerCase().includes(trimmed));
  }, [trimmed]);

  const matchingProducts = useMemo(() => {
    if (!trimmed) return [];
    return SEARCH_CATALOG_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed) ||
        item.keywords.some((kw) => kw.includes(trimmed)),
    ).slice(0, 8);
  }, [trimmed]);

  if (!isSearchOpen) return null;

  const noResults =
    Boolean(trimmed) && matchingCollections.length === 0 && matchingProducts.length === 0;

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
            placeholder="Search Chandan, havan cups, gifts…"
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
          {!trimmed ? (
            <>
              <h2 className={styles.heading}>Popular searches</h2>
              <div className={styles.chips}>
                {POPULAR_SEARCH_TERMS.map((term) => (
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
          ) : noResults ? (
            <>
              <p className={styles.emptyMsg}>
                No results for <b>“{query.trim()}”</b>.
              </p>
              <h2 className={styles.heading}>Popular searches</h2>
              <div className={styles.chips}>
                {POPULAR_SEARCH_TERMS.map((term) => (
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

              <a
                className={styles.seeAll}
                href={`https://sadhna.co/search?q=${encodeURIComponent(query.trim())}`}
              >
                See all results for “{query.trim()}”
                <ArrowRightIcon />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

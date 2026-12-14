import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { formatInr } from "@repo/shared";
import { SearchDialogRowsSkeleton } from "@/components/ui/StateFeedback";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontSearch, useStorefrontShell } from "../../api";
import { BackArrowIcon, CloseIcon, SearchIcon, TagIcon } from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./SearchDialog.module.css";

export function SearchDialog() {
  const navigate = useNavigate();
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const closeSearch = useUiStore((s) => s.closeSearch);

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const shellQuery = useStorefrontShell();
  const searchQuery = useStorefrontSearch(query, isSearchOpen);

  useEffect(() => {
    if (!isSearchOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSearchOpen, closeSearch]);

  if (!isSearchOpen) return null;

  const settings = shellQuery.data?.settings;
  const popularTerms =
    searchQuery.data?.popularTerms ?? settings?.popularSearchTerms ?? [];
  const products = searchQuery.data?.products ?? [];
  const categories = searchQuery.data?.categories ?? [];
  const trimmed = query.trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    closeSearch();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/products");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search incense sticks"
      className={styles.dialog}
    >
      <div className={styles.top}>
        <button
          type="button"
          className={styles.backBtn}
          aria-label="Close search"
          onClick={closeSearch}
        >
          <BackArrowIcon />
        </button>

        <form className={styles.form} onSubmit={handleSubmit}>
          <SearchIcon className={styles.lens} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={settings?.searchPlaceholder ?? "Search incense scents…"}
            className={styles.input}
          />
          {query ? (
            <button
              type="button"
              className={styles.clearBtn}
              aria-label="Clear search"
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
        <div className={styles.wrap}>
          {popularTerms.length > 0 ? (
            <>
              <h3 className={styles.heading}>Popular Scents</h3>
              <div className={styles.chips}>
                {popularTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className={styles.chip}
                    onClick={() => setQuery(term)}
                  >
                    <SearchIcon />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {categories.length > 0 ? (
            <>
              <h3 className={styles.heading}>Filter Categories</h3>
              <div className={styles.chips}>
                {categories.map((cat) => (
                  <StoreLink
                    key={cat.id}
                    href={`/products?category=${encodeURIComponent(cat.slug)}`}
                    className={styles.chip}
                    onClick={closeSearch}
                  >
                    <TagIcon />
                    <span>{cat.name}</span>
                  </StoreLink>
                ))}
              </div>
            </>
          ) : null}

          <h3 className={styles.heading}>
            {trimmed ? `Results for "${trimmed}"` : "Recommended Incense Sticks"}
          </h3>

          {searchQuery.isLoading ? (
            <SearchDialogRowsSkeleton count={4} />
          ) : products.length === 0 ? (
            <p className={styles.emptyMsg}>
              No matching incense sticks found.{" "}
              <StoreLink
                href="/products"
                onClick={closeSearch}
                style={{ textDecoration: "underline", fontWeight: 700 }}
              >
                Browse all products
              </StoreLink>
            </p>
          ) : (
            <ul className={styles.list}>
              {products.slice(0, 8).map((prod) => {
                const defaultVar =
                  prod.variants.find((v) => v.isDefault) ?? prod.variants[0];
                return (
                  <li key={prod.id}>
                    <StoreLink
                      href={`/products/${prod.slug}`}
                      className={styles.row}
                      onClick={closeSearch}
                    >
                      <img
                        src={resolveDisplayMediaUrl(prod.primaryImage)}
                        alt={prod.name}
                        loading="lazy"
                      />
                      <div>
                        <span className={styles.rowTitle}>
                          {prod.name}
                          {prod.hindiName ? ` · ${prod.hindiName}` : ""}
                        </span>
                        <span className={styles.rowSub}>
                          {prod.subtitle ?? prod.scentGroup ?? "Incense Sticks"}
                        </span>
                      </div>
                      <span className={styles.rowPrice}>
                        {defaultVar ? formatInr(defaultVar.price) : ""}
                      </span>
                    </StoreLink>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

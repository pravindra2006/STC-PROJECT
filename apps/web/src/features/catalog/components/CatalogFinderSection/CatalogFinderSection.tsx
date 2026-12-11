import clsx from "clsx";
import { Fragment, useMemo, useRef, useState } from "react";
import { StoreLink } from "@/features/storefront";
import styles from "./CatalogFinderSection.module.css";

export interface CatalogFinderOption {
  value: string;
  label: string;
  image?: string;
}

export interface CatalogFinderGroup {
  key: string;
  heading: string;
  kind: "tiles" | "pills";
  equalWidthOnDesktop?: boolean;
  visualSize?: "contain" | "cover";
  options: readonly CatalogFinderOption[];
}

export interface CatalogFinderProductItem {
  id: string;
  name: string;
  href: string;
  image: string;
  summary: string;
  finderTokens: Readonly<Partial<Record<string, string>>>;
}

export interface CatalogFinderSectionProps {
  heading: string;
  groups: readonly CatalogFinderGroup[];
  products: readonly CatalogFinderProductItem[];
  className?: string;
  variant?: "band" | "contained";
  onJumpToProduct: (productName: string) => void;
}

export function CatalogFinderSection({
  heading,
  groups,
  products,
  className,
  variant = "band",
  onJumpToProduct,
}: CatalogFinderSectionProps) {
  const [selected, setSelected] = useState<Partial<Record<string, string>>>({});
  const resultsRef = useRef<HTMLDivElement>(null);

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const matches = useMemo(() => {
    if (selectedCount === 0) return [];
    const activeEntries = Object.keys(selected).filter((k) => Boolean(selected[k]));
    return products
      .map((product, idx) => {
        const score = activeEntries.filter((key) => {
          const needle = selected[key] ?? "";
          const haystack = product.finderTokens[key] ?? "";
          return needle !== "" && haystack.includes(needle);
        }).length;
        return { product, idx, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .slice(0, 6);
  }, [products, selected, selectedCount]);

  const hasVisibleGroup = groups.some((g) => g.options.length > 0);
  if (!hasVisibleGroup) return null;

  const hasExactMatch = matches.some((m) => m.score === selectedCount);

  const toggleValue = (key: string, val: string) => {
    setSelected((prev) => ({
      ...prev,
      [key]: prev[key] === val ? "" : val,
    }));
    if (resultsRef.current) resultsRef.current.scrollLeft = 0;
  };

  return (
    <section
      className={clsx(
        styles.section,
        variant === "contained" && styles.contained,
        className,
      )}
      aria-label={heading}
    >
      <div className={styles.scallop} aria-hidden="true" />
      <h2>{heading}</h2>

      {groups.map((group) => (
        <Fragment key={group.key}>
          <h3>{group.heading}</h3>
          {group.kind === "tiles" ? (
            <div className={styles.visualGrid}>
              {group.options.map((opt) => {
                const pressed = selected[group.key] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={clsx(
                      styles.visualBtn,
                      group.visualSize === "cover"
                        ? styles.visualCover
                        : styles.visualContain,
                    )}
                    aria-pressed={pressed}
                    style={
                      opt.image ? { backgroundImage: `url("${opt.image}")` } : undefined
                    }
                    onClick={() => toggleValue(group.key, opt.value)}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className={clsx(
                styles.pillRow,
                group.equalWidthOnDesktop && styles.equalRow,
              )}
            >
              {group.options.map((opt) => {
                const pressed = selected[group.key] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.op}
                    aria-pressed={pressed}
                    onClick={() => toggleValue(group.key, opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </Fragment>
      ))}

      {selectedCount > 0 ? (
        <>
          <div className={styles.matchHeader}>
            <span aria-live="polite">
              {hasExactMatch ? "Picked for you" : "These come close"}
            </span>
            <button type="button" onClick={() => setSelected({})}>
              Start again
            </button>
          </div>

          <div ref={resultsRef} className={styles.resultsStrip}>
            {matches.map(({ product, score }) => {
              const isExact = score === selectedCount;
              return (
                <StoreLink
                  key={product.id}
                  href={product.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onJumpToProduct(product.name);
                  }}
                >
                  <div>
                    <img
                      src={product.image}
                      alt=""
                      width={150}
                      height={150}
                      loading="lazy"
                      decoding="async"
                    />
                    <em className={isExact ? styles.matchExact : undefined}>
                      {isExact ? "Your match" : "Close"}
                    </em>
                  </div>
                  <b>{product.name}</b>
                  <i>{product.summary}</i>
                </StoreLink>
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}

import clsx from "clsx";
import { Fragment, useMemo, useRef, useState } from "react";
import type { SgcFinderConfig, SgcProduct } from "../../types";
import styles from "./SgcFinderSection.module.css";

interface SgcFinderSectionProps {
  finder: SgcFinderConfig;
  products: readonly SgcProduct[];
  className?: string;
  onJumpToProduct: (productName: string) => void;
}

export function SgcFinderSection({
  finder,
  products,
  className,
  onJumpToProduct,
}: SgcFinderSectionProps) {
  const [selected, setSelected] = useState<Partial<Record<"w" | "t" | "s", string>>>({});
  const resultsRef = useRef<HTMLDivElement>(null);

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const matches = useMemo(() => {
    if (selectedCount === 0) return [];
    const activeEntries = (["w", "t", "s"] as const).filter((k) => Boolean(selected[k]));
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

  const hasExactMatch = matches.some((m) => m.score === selectedCount);

  const toggleValue = (key: "w" | "t" | "s", val: string) => {
    setSelected((prev) => ({
      ...prev,
      [key]: prev[key] === val ? "" : val,
    }));
    if (resultsRef.current) resultsRef.current.scrollLeft = 0;
  };

  return (
    <section className={clsx(styles.section, className)}>
      <div className={styles.scallop} aria-hidden="true" />
      <h2>{finder.heading}</h2>

      {finder.groups.map((group) => (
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
                    className={clsx(styles.op, styles.visualBtn)}
                    aria-pressed={pressed}
                    style={
                      opt.image
                        ? { backgroundImage: `url("${opt.image}")` }
                        : undefined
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
              const summaryText =
                product.variants[product.variants.length - 1]?.description ?? "";
              return (
                <a
                  key={product.name}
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
                  <i>{summaryText.replace(/\n/g, " ")}</i>
                </a>
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}

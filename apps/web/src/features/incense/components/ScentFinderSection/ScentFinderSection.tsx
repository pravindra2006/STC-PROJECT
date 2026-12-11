import clsx from "clsx";
import { useMemo, useRef, useState } from "react";
import {
  FINDER_AROMA_OPTIONS,
  FINDER_PURPOSE_OPTIONS,
  FINDER_TIME_OPTIONS,
  INCENSE_PRODUCTS,
} from "../../data/incense";
import type {
  AromaFacet,
  IncenseProduct,
  PurposeFacet,
  ScentName,
  TimeFacet,
} from "../../types";
import styles from "./ScentFinderSection.module.css";

interface ScentFinderSectionProps {
  className?: string;
  variant?: "band" | "contained";
  products?: readonly IncenseProduct[];
  onJumpToProduct: (scent: ScentName) => void;
}

export function ScentFinderSection({
  className,
  variant = "band",
  products = INCENSE_PRODUCTS,
  onJumpToProduct,
}: ScentFinderSectionProps) {
  const [selectedAroma, setSelectedAroma] = useState<AromaFacet | "">("");
  const [selectedPurpose, setSelectedPurpose] = useState<PurposeFacet | "">("");
  const [selectedTime, setSelectedTime] = useState<TimeFacet | "">("");

  const resultsRef = useRef<HTMLDivElement>(null);

  const selectedCount =
    (selectedAroma ? 1 : 0) + (selectedPurpose ? 1 : 0) + (selectedTime ? 1 : 0);

  const matches = useMemo(() => {
    if (selectedCount === 0) return [];
    return products
      .map((product, index) => {
      let score = 0;
      if (selectedPurpose && product.purposeFacets.includes(selectedPurpose)) score += 1;
      if (selectedTime && product.timeFacets.includes(selectedTime)) score += 1;
      if (selectedAroma && product.aromaFacets.includes(selectedAroma)) score += 1;
      return { product, index, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, 6);
  }, [products, selectedAroma, selectedPurpose, selectedTime, selectedCount]);

  const hasExactMatch = matches.some((m) => m.score === selectedCount);

  const handleReset = () => {
    setSelectedAroma("");
    setSelectedPurpose("");
    setSelectedTime("");
  };

  const resetScroll = () => {
    if (resultsRef.current) resultsRef.current.scrollLeft = 0;
  };

  return (
    <section
      className={clsx(
        styles.section,
        variant === "contained" && styles.contained,
        className,
      )}
      aria-label="Need help choosing?"
    >
      <div className={styles.scallop} aria-hidden="true" />
      <h2>Need help choosing?</h2>

      <h3>Which smell do you love?</h3>
      <div className={styles.visualGrid}>
        {FINDER_AROMA_OPTIONS.map((opt) => {
          const pressed = selectedAroma === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className={clsx(styles.op, styles.visualBtn)}
              aria-pressed={pressed}
              style={{ backgroundImage: `url(${opt.image})` }}
              onClick={() => {
                setSelectedAroma((prev) => (prev === opt.value ? "" : opt.value));
                resetScroll();
              }}
            >
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      <h3>What is it for?</h3>
      <div className={styles.pillRow}>
        {FINDER_PURPOSE_OPTIONS.map((opt) => {
          const pressed = selectedPurpose === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className={styles.op}
              aria-pressed={pressed}
              onClick={() => {
                setSelectedPurpose((prev) => (prev === opt.value ? "" : opt.value));
                resetScroll();
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <h3>When?</h3>
      <div className={clsx(styles.pillRow, styles.timeRow)}>
        {FINDER_TIME_OPTIONS.map((opt) => {
          const pressed = selectedTime === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className={styles.op}
              aria-pressed={pressed}
              onClick={() => {
                setSelectedTime((prev) => (prev === opt.value ? "" : opt.value));
                resetScroll();
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {selectedCount > 0 ? (
        <>
          <div className={styles.matchHeader}>
            <span aria-live="polite">
              {hasExactMatch ? "Picked for you" : "These come close"}
            </span>
            <button type="button" onClick={handleReset}>
              Start again
            </button>
          </div>

          <div ref={resultsRef} className={styles.resultsStrip}>
            {matches.map(({ product, score }) => {
              const isExact = score === selectedCount;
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
                  <i>{product.description}</i>
                </a>
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}

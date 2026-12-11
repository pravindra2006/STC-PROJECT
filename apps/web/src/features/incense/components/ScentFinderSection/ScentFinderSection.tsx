import clsx from "clsx";
import { useMemo, useRef, useState } from "react";
import { StoreLink } from "@/features/storefront";
import type {
  AromaFacet,
  IncenseFinderConfig,
  IncenseProduct,
  PurposeFacet,
  ScentName,
  TimeFacet,
} from "../../types";
import styles from "./ScentFinderSection.module.css";

interface ScentFinderSectionProps {
  className?: string;
  variant?: "band" | "contained";
  finder: IncenseFinderConfig;
  products: readonly IncenseProduct[];
  onJumpToProduct: (scent: ScentName) => void;
}

export function ScentFinderSection({
  className,
  variant = "band",
  finder,
  products,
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

  if (
    finder.aromaOptions.length === 0 &&
    finder.purposeOptions.length === 0 &&
    finder.timeOptions.length === 0
  ) {
    return null;
  }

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
      aria-label={finder.heading}
    >
      <div className={styles.scallop} aria-hidden="true" />
      <h2>{finder.heading}</h2>

      <h3>{finder.aromaHeading}</h3>
      <div className={styles.visualGrid}>
        {finder.aromaOptions.map((opt) => {
          const pressed = selectedAroma === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className={clsx(styles.op, styles.visualBtn)}
              aria-pressed={pressed}
              style={opt.image ? { backgroundImage: `url(${opt.image})` } : undefined}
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

      <h3>{finder.purposeHeading}</h3>
      <div className={styles.pillRow}>
        {finder.purposeOptions.map((opt) => {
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

      <h3>{finder.timeHeading}</h3>
      <div className={clsx(styles.pillRow, styles.timeRow)}>
        {finder.timeOptions.map((opt) => {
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
                  <i>{product.description}</i>
                </StoreLink>
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}

import clsx from "clsx";
import { useRef, useState, type CSSProperties } from "react";
import { StoreLink } from "@/features/storefront";
import type {
  PerfumeItem,
  PerfumeOfferConfig,
  PerfumeScentCategory,
} from "../../types";
import styles from "./PerfumeEditorialSection.module.css";

interface PerfumeEditorialSectionProps {
  perfumes: readonly PerfumeItem[];
  scentFilters: readonly PerfumeScentCategory[];
  offer: PerfumeOfferConfig;
  activeScent: PerfumeScentCategory | null;
  onSelectScent: (scent: PerfumeScentCategory | null) => void;
  onAddOne: (perfume: PerfumeItem) => void;
}

export function PerfumeEditorialSection({
  perfumes,
  scentFilters,
  offer,
  activeScent,
  onSelectScent,
  onAddOne,
}: PerfumeEditorialSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const platesRef = useRef<HTMLDivElement>(null);

  const currentPerfume = perfumes[activeIndex] ?? perfumes[0];
  const stepPlate = (dir: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(perfumes.length - 1, activeIndex + dir));
    setActiveIndex(nextIdx);
    const el = platesRef.current;
    const card = el?.children[nextIdx] as HTMLElement | undefined;
    if (el && card) {
      el.scrollTo({
        left: card.offsetLeft - el.offsetLeft,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      className={styles.ed}
      id="find"
      aria-labelledby="pv5-find-h"
      style={{ "--now": currentPerfume?.accent ?? "#C96A14" } as CSSProperties}
    >
      <div className={styles.in}>
        <div className={styles.edTop}>
          <div>
            <p className={styles.eyebrow}>What each name means</p>
            <h2 id="pv5-find-h">
              All {perfumes.length}, side by side
              <i aria-hidden="true" />
            </h2>
          </div>

          <div className={styles.edNav}>
            <button
              type="button"
              aria-label="Previous perfume"
              disabled={activeIndex <= 0}
              onClick={() => stepPlate(-1)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M14 8H3M7 4L3 8l4 4" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next perfume"
              disabled={activeIndex >= perfumes.length - 1}
              onClick={() => stepPlate(1)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 8h11M9 4l4 4-4 4" />
              </svg>
            </button>
          </div>
        </div>

        <p className={styles.edBy} id="pv5-ed-by">
          Choose by scent
        </p>

        <div className={styles.edTabs} role="group" aria-labelledby="pv5-ed-by">
          <button
            type="button"
            aria-pressed={activeScent === null}
            onClick={() => {
              onSelectScent(null);
              setActiveIndex(0);
            }}
          >
            All {perfumes.length}
          </button>
          {scentFilters.map((scent) => {
            const pressed = activeScent === scent;
            return (
              <button
                key={scent}
                type="button"
                aria-pressed={pressed}
                onClick={() => {
                  onSelectScent(pressed ? null : scent);
                  setActiveIndex(0);
                }}
              >
                {scent}
              </button>
            );
          })}
        </div>

        <div ref={platesRef} className={styles.chaps}>
          {perfumes.map((perfume, idx) => (
            <article
              key={perfume.id}
              className={clsx(styles.chap, idx === activeIndex && styles.chapNow)}
              style={
                {
                  "--acc": perfume.accent,
                  "--mist": perfume.mist,
                } as CSSProperties
              }
              onMouseEnter={() => setActiveIndex(idx)}
            >
              <div className={styles.cPic}>
                <img
                  src={perfume.nicheImage}
                  alt={`${perfume.name}, 30 ml bottle`}
                  width={1080}
                  height={1080}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <p className={styles.cNo} aria-hidden="true">
                {String(idx + 1).padStart(2, "0")}
                <span> / {String(perfumes.length).padStart(2, "0")}</span>
              </p>

              <div className={styles.cTxt}>
                <h3>
                  <StoreLink href={perfume.url}>{perfume.name}</StoreLink>
                </h3>
                <p className={styles.cSub}>
                  <span lang="hi">{perfume.hindi}</span>
                  <span className={styles.dot} aria-hidden="true" />
                  means “{perfume.meaning}”
                </p>
                <p className={styles.cLine}>Wear it when {perfume.wear}.</p>
                <p className={styles.cNotes}>
                  {perfume.notes.top}
                  <span className={styles.dot} aria-hidden="true" />
                  {perfume.notes.heart}
                  <span className={styles.dot} aria-hidden="true" />
                  {perfume.notes.base}
                </p>
                <button
                  type="button"
                  className={styles.cAdd}
                  onClick={() => onAddOne(perfume)}
                >
                  <span>
                    Add to cart
                    <span className={styles.dot} aria-hidden="true" />₹
                    {perfume.price || offer.price}
                  </span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2.5 3.5h2.7l2.3 11.2h10.3l1.9-7.9H6.1" />
                    <circle cx="8.7" cy="19.1" r="1.5" />
                    <circle cx="16.6" cy="19.1" r="1.5" />
                  </svg>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

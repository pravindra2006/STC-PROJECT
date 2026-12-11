import clsx from "clsx";
import type { CSSProperties, RefObject } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import { StoreLink } from "@/features/storefront";
import type {
  PerfumeItem,
  PerfumeOfferConfig,
  PerfumeScentCategory,
  PerfumeSortBy,
} from "../../types";
import styles from "./PerfumeGridSection.module.css";

interface PerfumeGridSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  gridRef: RefObject<HTMLDivElement | null>;
  stripRef: RefObject<HTMLDivElement | null>;
  perfumes: readonly PerfumeItem[];
  totalCount: number;
  offer: PerfumeOfferConfig;
  activeScent: PerfumeScentCategory | null;
  sortBy: PerfumeSortBy;
  picking: boolean;
  pickedIds: readonly PerfumeItem["id"][];
  onOpenFilter: () => void;
  onOpenSort: () => void;
  onClearFilter: () => void;
  onTogglePick: (id: PerfumeItem["id"]) => void;
  onStopPicking: () => void;
  onPickAction: () => void;
  onAddOne: (perfume: PerfumeItem) => void;
}

export function PerfumeGridSection({
  sectionRef,
  gridRef,
  stripRef,
  perfumes,
  totalCount,
  offer,
  activeScent,
  sortBy,
  picking,
  pickedIds,
  onOpenFilter,
  onOpenSort,
  onClearFilter,
  onTogglePick,
  onStopPicking,
  onPickAction,
  onAddOne,
}: PerfumeGridSectionProps) {
  const pickCount = pickedIds.length;

  return (
    <section
      ref={sectionRef}
      className={styles.browse}
      id="browse"
      aria-labelledby="pv5-gh-t"
    >
      <div className={styles.in}>
        <div className={styles.gh}>
          <h2 className={styles.ghTitle} id="pv5-gh-t">
            All perfumes
          </h2>
          {!picking ? (
            <div className={styles.ghActs}>
              <button
                type="button"
                className={styles.ghBtn}
                aria-haspopup="dialog"
                onClick={onOpenFilter}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 7h9m6 0h3M3 17h3m6 0h9" />
                  <circle cx="15" cy="7" r="2.6" />
                  <circle cx="9" cy="17" r="2.6" />
                </svg>
                Filter
                {activeScent ? <b>1</b> : null}
              </button>
              <button
                type="button"
                className={styles.ghBtn}
                aria-haspopup="dialog"
                onClick={onOpenSort}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M7 12h10M10 17h4" />
                </svg>
                Sort
                {sortBy !== "featured" ? <b className={styles.dotBadge} /> : null}
              </button>
            </div>
          ) : null}
        </div>

        {activeScent && !picking ? (
          <p className={styles.ghOn}>
            <span>
              {activeScent} · {perfumes.length} of {totalCount}
            </span>
            <button type="button" onClick={onClearFilter}>
              Clear
            </button>
          </p>
        ) : null}

        {picking ? (
          <p className={styles.lede}>
            Tap any three bottles to choose your trio.
            <button type="button" className={styles.undoBtn} onClick={onStopPicking}>
              Cancel
            </button>
          </p>
        ) : null}

        {perfumes.length === 0 ? (
          <StateBanner
            variant="info"
            prominence="exaggerated"
            title={
              activeScent
                ? `No perfumes found for “${activeScent}”`
                : "No perfumes available right now"
            }
            description="Clear the active scent filter to view all body perfumes."
            actionLabel={activeScent ? "Clear filter" : undefined}
            onAction={activeScent ? onClearFilter : undefined}
          />
        ) : null}

        <div ref={gridRef} className={styles.grid}>
          {perfumes.map((perfume, idx) => {
            const pickIndex = pickedIds.indexOf(perfume.id);
            const selected = picking && pickIndex >= 0;
            const noteItems = [
              { label: perfume.notes.top, image: perfume.noteCutouts.top },
              { label: perfume.notes.heart, image: perfume.noteCutouts.heart },
              { label: perfume.notes.base, image: perfume.noteCutouts.base },
            ].filter((n) => Boolean(n.label));

            return (
              <article
                key={perfume.id}
                className={clsx(styles.tile, selected && styles.tileSelected)}
                style={
                  {
                    "--i": idx,
                    "--mist": perfume.mist,
                  } as CSSProperties
                }
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (target.closest("a, button")) return;
                  if (picking) onTogglePick(perfume.id);
                }}
              >
                <StoreLink
                  className={styles.tOpen}
                  href={perfume.url}
                  role={picking ? "button" : undefined}
                  aria-pressed={picking ? selected : undefined}
                  aria-label={`${perfume.name}. Notes: ${perfume.notes.top}, ${perfume.notes.heart}, ${perfume.notes.base}.`}
                  onClick={(e) => {
                    if (picking) {
                      e.preventDefault();
                      onTogglePick(perfume.id);
                    }
                  }}
                >
                  <span className={styles.ph}>
                    <img
                      className={styles.lst}
                      src={perfume.popImage}
                      alt={perfume.name}
                      width={480}
                      height={480}
                      loading={idx > 1 ? "lazy" : "eager"}
                      decoding="async"
                    />
                    {picking ? (
                      <span className={styles.tick} aria-hidden="true">
                        {selected ? String(pickIndex + 1) : ""}
                      </span>
                    ) : null}
                  </span>
                </StoreLink>

                {perfume.nudge ? (
                  <p
                    className={clsx(
                      styles.tTag,
                      perfume.nudge.isTop && styles.tTagTop,
                      picking && styles.tTagHidden,
                    )}
                  >
                    {perfume.nudge.text}
                  </p>
                ) : null}

                <div className={styles.tBody}>
                  <h3 className={styles.nm}>
                    <StoreLink
                      href={perfume.url}
                      onClick={(e) => {
                        if (picking) {
                          e.preventDefault();
                          onTogglePick(perfume.id);
                        }
                      }}
                    >
                      {perfume.name}
                    </StoreLink>
                  </h3>
                  <p className={styles.sb}>
                    <span lang="hi">{perfume.hindi}</span>
                    <span className={styles.dot} aria-hidden="true" />
                    30 ml
                  </p>

                  <p
                    className={styles.rt}
                    role="img"
                    aria-label={`Rated ${perfume.rating.toFixed(2)} out of 5, ${perfume.reviewCount} reviews`}
                  >
                    <i
                      className={styles.st}
                      style={
                        {
                          "--pct": `${((perfume.rating / 5) * 100).toFixed(1)}%`,
                        } as CSSProperties
                      }
                    />
                    <b>{perfume.rating.toFixed(2)}</b>
                    <span>({perfume.reviewCount})</span>
                  </p>

                  <ul className={styles.tNotes} aria-label="Notes">
                    {noteItems.map((note) => (
                      <li key={note.label}>
                        {note.image ? (
                          <img
                            src={note.image}
                            alt=""
                            width={176}
                            height={176}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : null}
                        <span>{note.label}</span>
                      </li>
                    ))}
                  </ul>

                  <p className={styles.pr}>
                    <b>₹{perfume.price}</b>
                    <s>₹{perfume.mrp.toLocaleString("en-IN")}</s>
                    <span className={styles.sv}>
                      Save ₹{Math.max(0, perfume.mrp - perfume.price)}
                    </span>
                  </p>

                  {!picking ? (
                    <div className={styles.tActs}>
                      <button
                        type="button"
                        className={styles.atcBtn}
                        aria-label={`Add ${perfume.name} to cart`}
                        onClick={() => onAddOne(perfume)}
                      >
                        <span>Add to cart</span>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M2.5 3.5h2.7l2.3 11.2h10.3l1.9-7.9H6.1" />
                          <circle cx="8.7" cy="19.1" r="1.5" />
                          <circle cx="16.6" cy="19.1" r="1.5" />
                        </svg>
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>

        <div ref={stripRef} className={styles.strip}>
          <div>
            {picking ? (
              pickCount === 3 ? (
                <>
                  <span className={styles.stripPrice}>
                    ₹{offer.trioPrice.toLocaleString("en-IN")}{" "}
                    <s>₹{(3 * offer.price).toLocaleString("en-IN")}</s>
                  </span>
                  <small>Third bottle free</small>
                </>
              ) : (
                <>
                  <span className={styles.stripPrice}>{pickCount} of 3 chosen</span>
                  <small>Buy two, the third is free</small>
                </>
              )
            ) : (
              <>
                <span className={styles.stripPrice}>
                  ₹{offer.price} <s>₹{offer.mrp.toLocaleString("en-IN")}</s>
                </span>
                <small>
                  Each · any three for ₹{offer.trioPrice.toLocaleString("en-IN")}
                </small>
              </>
            )}
            {picking ? (
              <button
                type="button"
                className={styles.undoBtn}
                onClick={onStopPicking}
              >
                Stop choosing
              </button>
            ) : null}
          </div>

          <button
            type="button"
            className={styles.pickBtn}
            aria-disabled={picking && pickCount < 3 ? "true" : undefined}
            onClick={onPickAction}
          >
            {picking
              ? pickCount === 3
                ? "Add three"
                : `Choose ${3 - pickCount} more`
              : "Pick any 3"}
          </button>
        </div>

        <ul className={styles.trust} aria-label="Good to know">
          <li>
            <i aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="11" cy="12" r="4.6" />
                <path d="M14.3 8.7 19 4M15.2 4H19v3.8M11 16.6V21M8.6 18.9h4.8" />
              </svg>
            </i>
            <span>Unisex</span>
          </li>
          <li>
            <i aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M2.5 6.5h10.5v10H2.5zM13 9.5h4.2l3.3 3.4v3.6H13" />
                <circle cx="6.8" cy="17" r="1.9" />
                <circle cx="16.6" cy="17" r="1.9" />
              </svg>
            </i>
            <span>Free delivery on prepaid</span>
          </li>
          <li>
            <i aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="9.3" r="5.8" />
                <path d="m9.4 9.4 1.8 1.8 3.4-3.6M8.6 14.2 7.2 21l4.8-2.4 4.8 2.4-1.4-6.8" />
              </svg>
            </i>
            <span>IFRA compliant</span>
          </li>
          <li>
            <i aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <rect x="5" y="10.5" width="14" height="10" rx="2" />
                <path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7M12 14.6v2" />
              </svg>
            </i>
            <span>Secure payments</span>
          </li>
          <li>
            <i aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M4.5 12A7.5 7.5 0 1 0 12 4.5c-2.1 0-4 .9-5.4 2.2L4.5 8.8" />
                <path d="M4.5 4.6v4.2h4.2" />
              </svg>
            </i>
            <span>Damage replaced</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

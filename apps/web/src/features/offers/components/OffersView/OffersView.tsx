import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  BuyerReviewsSection,
  IncenseFaqSection,
  IncenseFilterBar,
  IncenseProductCard,
  ReorderGallerySection,
  ScentFinderSection,
  type IncenseFilterKey,
  type IncensePackVariant,
  type IncenseProduct,
  type ScentName,
} from "@/features/incense";
import { useUiStore } from "@/stores/ui.store";
import {
  OFFER_BOX_CONFIG,
  OFFER_BOX_PRODUCTS,
  OFFER_FAQS,
  OFFER_VALUE_BREAKDOWN,
} from "../../data/offers";
import { OffersHero } from "../OffersHero";
import { OffersTray } from "../OffersTray";
import styles from "./OffersView.module.css";

const LazySeeWhyDialog = lazy(() =>
  import("@/features/incense/seeWhy").then((m) => ({ default: m.SeeWhyDialog })),
);

function getInitialBoxPicks(): IncenseProduct[] {
  if (typeof window === "undefined") return [];
  const match = window.location.hash.match(/^#add=(.+)/);
  if (!match?.[1]) return [];
  try {
    const names = decodeURIComponent(match[1])
      .split(",")
      .map((s) => s.trim());
    const found: IncenseProduct[] = [];
    for (const name of names) {
      const p = OFFER_BOX_PRODUCTS.find((item) => item.name === name);
      if (p && found.length < OFFER_BOX_CONFIG.requiredSlots) {
        found.push(p);
      }
    }
    return found;
  } catch {
    return [];
  }
}

export function OffersView() {
  const addToCart = useUiStore((s) => s.addToCart);

  const [picks, setPicks] = useState<IncenseProduct[]>(getInitialBoxPicks);
  const [trayMessage, setTrayMessage] = useState("");
  const [activeFilter, setActiveFilter] = useState<IncenseFilterKey>("");
  const [activeReviewScent, setActiveReviewScent] = useState<"All" | ScentName>("All");
  const [highlightedScent, setHighlightedScent] = useState<ScentName | null>(null);
  const [nudgeFirstUnpicked, setNudgeFirstUnpicked] = useState(false);
  const [seeWhyTarget, setSeeWhyTarget] = useState<{
    product: IncenseProduct;
    pack: IncensePackVariant;
  } | null>(null);

  const reviewsSectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Partial<Record<ScentName, HTMLElement | null>>>({});
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (window.location.hash.startsWith("#add=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleAddToBox = useCallback((product: IncenseProduct) => {
    setPicks((prev) => {
      if (prev.length >= OFFER_BOX_CONFIG.requiredSlots) {
        setTrayMessage("Your box is full. Tap × in the box to swap.");
        return prev;
      }
      setTrayMessage("");
      setNudgeFirstUnpicked(false);
      return [...prev, product];
    });
  }, []);

  const handleRemoveAt = useCallback((index: number) => {
    setTrayMessage("");
    setPicks((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const focusNextUnpicked = useCallback((msg: string) => {
    setTrayMessage(msg);
    setActiveFilter("");
    const firstUnpicked =
      OFFER_BOX_PRODUCTS.find((p) => !picks.some((picked) => picked.name === p.name)) ??
      OFFER_BOX_PRODUCTS[0];
    if (!firstUnpicked) return;
    setNudgeFirstUnpicked(true);
    window.requestAnimationFrame(() => {
      cardRefs.current[firstUnpicked.name]?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    });
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setNudgeFirstUnpicked(false);
    }, 2200);
  }, [picks]);

  const handlePrimaryTrayAction = useCallback(() => {
    const remaining = OFFER_BOX_CONFIG.requiredSlots - picks.length;
    if (remaining > 0) {
      focusNextUnpicked(
        `Tap Add to box on ${remaining}${remaining < OFFER_BOX_CONFIG.requiredSlots ? " more." : " scents."}`,
      );
      return;
    }
    addToCart({
      id: `box-${picks.map((p) => p.name.toLowerCase().replace(/\s+/g, "-")).join("+")}`,
      title: "Any 3 Packs + Free Chandan Attar Spray",
      subtitle: `${picks.map((p) => p.name).join(" + ")} · 300 sticks + 2 stands`,
      price: OFFER_BOX_CONFIG.price,
      compareAtPrice: OFFER_BOX_CONFIG.compareAtPrice,
      image: OFFER_BOX_CONFIG.heroImage,
      rating: "4.8 (3,400+)",
      href: "/pages/999-combo-free-chandan-attar-spray",
    });
  }, [addToCart, focusNextUnpicked, picks]);

  const handleJumpToProduct = useCallback((scent: ScentName) => {
    setActiveFilter("");
    setHighlightedScent(scent);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      cardRefs.current[scent]?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    });
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedScent(null);
    }, 2200);
  }, []);

  const handleOpenReviews = useCallback((scent: ScentName) => {
    setActiveReviewScent(scent);
    reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const firstUnpickedName =
    nudgeFirstUnpicked
      ? (OFFER_BOX_PRODUCTS.find((p) => !picks.some((x) => x.name === p.name))?.name ??
          null)
      : null;

  return (
    <div className={styles.pageShell}>
      <OffersHero picks={picks} />

      <div className={styles.filterWrap}>
        <IncenseFilterBar
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />
      </div>

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          <div
            className={clsx(styles.grid, activeFilter !== "" && styles.gridFiltered)}
          >
            {OFFER_BOX_PRODUCTS.map((product, index) => {
              const filteredOut =
                activeFilter !== "" && !product.filterFlags.includes(activeFilter);
              const pickedCount = picks.filter((p) => p.name === product.name).length;
              return (
                <IncenseProductCard
                  key={product.name}
                  product={product}
                  eager={index < 4}
                  priority={index === 0}
                  hidden={filteredOut}
                  highlighted={highlightedScent === product.name}
                  className={clsx(
                    activeFilter !== "" && !filteredOut && styles.orderFilteredCard,
                    firstUnpickedName === product.name && styles.highlightUnpicked,
                  )}
                  boxSelection={{
                    count: pickedCount,
                    onAddToBox: handleAddToBox,
                  }}
                  articleRef={(el) => {
                    cardRefs.current[product.name] = el;
                  }}
                  onOpenReviews={handleOpenReviews}
                  onOpenSeeWhy={(prod, pack) =>
                    setSeeWhyTarget({ product: prod, pack })
                  }
                  onAddToCart={(prod) => handleAddToBox(prod)}
                />
              );
            })}
          </div>

          <ScentFinderSection
            variant="contained"
            products={OFFER_BOX_PRODUCTS}
            onJumpToProduct={handleJumpToProduct}
          />
        </div>

        <OffersTray
          picks={picks}
          message={trayMessage}
          onRemoveAt={handleRemoveAt}
          onEmptySlotClick={() =>
            focusNextUnpicked("Tap Add to box to fill this space.")
          }
          onPrimaryAction={handlePrimaryTrayAction}
        />
      </div>

      <ReorderGallerySection />

      <div className={styles.valueSection}>
        <section className={styles.valueBox} aria-labelledby="offers-vb-heading">
          <h2 id="offers-vb-heading">What you get</h2>
          {OFFER_VALUE_BREAKDOWN.map((row) => (
            <p key={row.label} className={row.emphasis ? styles.valueTotal : undefined}>
              <span>{row.label}</span>
              <span>{row.value}</span>
            </p>
          ))}
          <small>The 3 packs alone are ₹1,797.</small>
        </section>
      </div>

      <BuyerReviewsSection
        sectionRef={reviewsSectionRef}
        activeScent={activeReviewScent}
        onSelectScent={setActiveReviewScent}
      />

      <IncenseFaqSection faqs={OFFER_FAQS} />

      {seeWhyTarget ? (
        <Suspense fallback={null}>
          <LazySeeWhyDialog
            product={seeWhyTarget.product}
            pack={seeWhyTarget.pack}
            primaryCtaDisabled={picks.length >= OFFER_BOX_CONFIG.requiredSlots}
            primaryCtaLabel={
              picks.length >= OFFER_BOX_CONFIG.requiredSlots
                ? "Your box is full"
                : `Add ${seeWhyTarget.product.name} to box`
            }
            onClose={() => setSeeWhyTarget(null)}
            onAddToCart={(prod) => handleAddToBox(prod)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { formatInr } from "@repo/shared";
import { ViewportLazy } from "@/components/ViewportLazy/ViewportLazy";
import {
  StoreCatalogSkeleton,
  StoreErrorState,
  StoreSectionBandSkeleton,
} from "@/components/ui/StateFeedback";
import { useStorefrontCategory } from "@/features/storefront";
import { useUiStore } from "@/stores/ui.store";
import { mapStorefrontCategoryToPerfumeCatalog } from "../../mappers";
import type { PerfumeId, PerfumeItem, PerfumeScentCategory, PerfumeSortBy } from "../../types";
import { PerfumeGridSection } from "../PerfumeGridSection";
import { PerfumeHeroDiscovery } from "../PerfumeHeroDiscovery";
import styles from "./PerfumeCatalogView.module.css";

const LazyPerfumeEditorialSection = lazy(() =>
  import("../PerfumeEditorialSection/PerfumeEditorialSection").then((m) => ({
    default: m.PerfumeEditorialSection,
  })),
);

const LazyPerfumeOffersFaq = lazy(() =>
  import("../PerfumeOffersFaq/PerfumeOffersFaq").then((m) => ({
    default: m.PerfumeOffersFaq,
  })),
);

function parseInitialPickIds(perfumes: readonly PerfumeItem[]): PerfumeId[] {
  if (typeof window === "undefined" || perfumes.length === 0) return [];
  const pickParam = new URLSearchParams(window.location.search).get("pick") ?? "";
  if (!pickParam) return [];
  const unique: PerfumeId[] = [];
  for (const rawPart of pickParam.split(",")) {
    const part = rawPart.trim().toLowerCase();
    const match = perfumes.find(
      (item) =>
        item.id.toLowerCase() === part ||
        item.slug.toLowerCase() === part ||
        item.name.toLowerCase() === part ||
        item.slug.toLowerCase().startsWith(`${part}-`),
    );
    if (match && !unique.includes(match.id)) {
      unique.push(match.id);
      if (unique.length >= 3) break;
    }
  }
  return unique;
}

function toCartItem(perfume: PerfumeItem) {
  return {
    id: perfume.variantId,
    title: `${perfume.name} Body Perfume`,
    subtitle: `${perfume.hindi} · 30 ml`,
    price: perfume.price,
    compareAtPrice: perfume.mrp,
    image: perfume.cardImage,
    rating: `${perfume.rating.toFixed(2)} (${perfume.reviewCount})`,
    href: perfume.url,
    isPerfume: true,
  };
}

export function PerfumeCatalogView() {
  const addToCart = useUiStore((s) => s.addToCart);
  const openCart = useUiStore((s) => s.openCart);
  const cartItems = useUiStore((s) => s.cartItems);

  const {
    data: categoryCatalog,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useStorefrontCategory("body-perfume");

  const mapped = useMemo(
    () => (categoryCatalog ? mapStorefrontCategoryToPerfumeCatalog(categoryCatalog) : null),
    [categoryCatalog],
  );

  const perfumes = useMemo(() => mapped?.perfumes ?? [], [mapped]);
  const scentFilters = useMemo(() => mapped?.scentFilters ?? [], [mapped]);
  const offer = mapped?.offer;

  const initialPickIds = useMemo(() => parseInitialPickIds(perfumes), [perfumes]);
  const [selectedPersonaId, setSelectedPersonaId] = useState<PerfumeId | null>(null);
  const [activeScent, setActiveScent] = useState<PerfumeScentCategory | null>(null);
  const [editorialScent, setEditorialScent] = useState<PerfumeScentCategory | null>(null);
  const [sortBy, setSortBy] = useState<PerfumeSortBy>("featured");
  const [manualPicking, setManualPicking] = useState<boolean | null>(null);
  const [manualPickedIds, setManualPickedIds] = useState<PerfumeId[] | null>(null);
  const picking = manualPicking ?? initialPickIds.length > 0;
  const pickedIds = manualPickedIds ?? initialPickIds;
  const [openSheet, setOpenSheet] = useState<"filter" | "sort" | null>(null);
  const [snackState, setSnackState] = useState<{ title: string; sub: string } | null>(null);

  const [isPastHero, setIsPastHero] = useState(false);
  const { ref: stripInViewRef, inView: isStripVisible } = useInView({
    rootMargin: "0px 0px -72px 0px",
    initialInView: false,
    fallbackInView: false,
  });
  const { ref: gridInViewRef, inView: isGridVisible } = useInView({
    rootMargin: "-80px 0px -80px 0px",
    initialInView: false,
    fallbackInView: false,
  });

  const firstFoldRef = useRef<HTMLDivElement>(null);
  const browseSectionRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const snackTimerRef = useRef<number | null>(null);

  const assignStripRef = useCallback(
    (el: HTMLDivElement | null) => {
      stripRef.current = el;
      stripInViewRef(el);
    },
    [stripInViewRef],
  );
  const assignGridRef = useCallback(
    (el: HTMLDivElement | null) => {
      gridRef.current = el;
      gridInViewRef(el);
    },
    [gridInViewRef],
  );

  const showSnack = useCallback((title: string, sub: string) => {
    setSnackState({ title, sub });
    if (snackTimerRef.current !== null) {
      window.clearTimeout(snackTimerRef.current);
    }
    snackTimerRef.current = window.setTimeout(() => {
      setSnackState(null);
      snackTimerRef.current = null;
    }, 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (snackTimerRef.current !== null) {
        window.clearTimeout(snackTimerRef.current);
      }
    };
  }, []);

  const scrolledFromUrl = useRef(false);
  useEffect(() => {
    if (scrolledFromUrl.current || initialPickIds.length === 0) return;
    scrolledFromUrl.current = true;
    browseSectionRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [initialPickIds.length]);

  useEffect(() => {
    const checkPast = () => {
      const el = firstFoldRef.current;
      if (!el) return;
      setIsPastHero(el.getBoundingClientRect().bottom < 96);
    };
    checkPast();
    window.addEventListener("scroll", checkPast, { passive: true });
    window.addEventListener("resize", checkPast, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkPast);
      window.removeEventListener("resize", checkPast);
    };
  }, [perfumes.length]);

  useEffect(() => {
    if (!openSheet) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSheet(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [openSheet]);

  const scrollToBrowse = useCallback(() => {
    browseSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const gridPerfumes = useMemo(() => {
    const filtered = activeScent
      ? perfumes.filter((item) => item.scents.includes(activeScent))
      : [...perfumes];

    if (sortBy === "az") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "za") {
      filtered.sort((a, b) => b.name.localeCompare(a.name));
    }
    return filtered;
  }, [activeScent, perfumes, sortBy]);

  const editorialPerfumes = useMemo(() => {
    if (!editorialScent) return perfumes;
    return perfumes.filter((item) => item.scents.includes(editorialScent));
  }, [editorialScent, perfumes]);

  const scentCounts = useMemo(() => {
    const counts = new Map<PerfumeScentCategory, number>();
    for (const scent of scentFilters) {
      counts.set(
        scent,
        perfumes.filter((item) => item.scents.includes(scent)).length,
      );
    }
    return counts;
  }, [perfumes, scentFilters]);

  const unitPrice = offer?.price ?? 999;
  const trioPrice = offer?.trioPrice ?? 1999;

  const cartSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    let perfumeCount = 0;
    for (const item of cartItems) {
      count += item.quantity;
      total += item.price * item.quantity;
      if (item.isPerfume) perfumeCount += item.quantity;
    }
    const freePerfumes = Math.floor(perfumeCount / 3);
    const adjustedTotal = Math.max(0, total - freePerfumes * unitPrice);
    const mod = perfumeCount % 3;
    const nudge =
      perfumeCount > 0 && mod === 1
        ? `Add 2 more and pay for 2 (any three ${formatInr(trioPrice)})`
        : perfumeCount > 0 && mod === 2
          ? "Add 1 more perfume free with your trio"
          : `${offer?.freeGiftTitle || "Free Panch Mukhi Rudraksh bracelet"} included`;
    return { count, total: adjustedTotal, nudge };
  }, [cartItems, offer?.freeGiftTitle, trioPrice, unitPrice]);

  const handleAddOne = useCallback(
    (perfume: PerfumeItem) => {
      addToCart(toCartItem(perfume));
      showSnack(`${perfume.name} added`, cartSummary.nudge);
    },
    [addToCart, cartSummary.nudge, showSnack],
  );

  const handleStartPickThree = useCallback(() => {
    setManualPicking(true);
    setActiveScent(null);
    scrollToBrowse();
  }, [scrollToBrowse]);

  const handleTogglePick = useCallback(
    (id: PerfumeId) => {
      if (!pickedIds.includes(id) && pickedIds.length >= 3) {
        showSnack(
          "Trio box is full (3 of 3 chosen)",
          "Deselect a bottle to swap or tap Add three.",
        );
        return;
      }
      setManualPicking(true);
      setManualPickedIds(
        pickedIds.includes(id)
          ? pickedIds.filter((entry) => entry !== id)
          : [...pickedIds, id],
      );
    },
    [pickedIds, showSnack],
  );

  const handlePickAction = useCallback(() => {
    if (pickedIds.length < 3) {
      scrollToBrowse();
      return;
    }
    for (const id of pickedIds) {
      const found = perfumes.find((item) => item.id === id);
      if (found) addToCart(toCartItem(found));
    }
    setManualPicking(false);
    setManualPickedIds([]);
    openCart();
  }, [addToCart, openCart, perfumes, pickedIds, scrollToBrowse]);

  const handleAddAllSix = useCallback(() => {
    for (const perfume of perfumes) {
      addToCart(toCartItem(perfume));
    }
    openCart();
  }, [addToCart, openCart, perfumes]);

  if (isLoading) {
    return (
      <div className={styles.pv5}>
        <StoreCatalogSkeleton cardCount={6} showFilterBar={false} />
      </div>
    );
  }

  if (isError || !mapped || !offer) {
    return (
      <div className={styles.pv5}>
        <StoreErrorState
          title="Unable to load body perfumes"
          description={
            error instanceof Error
              ? error.message
              : "We couldn't load our body perfumes right now. Please try again."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </div>
    );
  }

  const pickCount = pickedIds.length;
  const stickyPriceText = picking
    ? pickCount === 3
      ? formatInr(offer.trioPrice)
      : `${pickCount} of 3 chosen`
    : cartSummary.count === 0
      ? `${formatInr(offer.price)} each`
      : `${cartSummary.count} in cart · ${formatInr(cartSummary.total)}`;

  const stickyNote = picking
    ? pickCount === 3
      ? "Third bottle free"
      : "Buy two, the third is free"
    : cartSummary.count === 0
      ? `Any three for ${formatInr(offer.trioPrice)}`
      : cartSummary.nudge;

  const stickyActionLabel = picking
    ? pickCount === 3
      ? "Add three"
      : `Choose ${3 - pickCount} more`
    : cartSummary.count === 0
      ? "Pick any 3"
      : "View cart";

  const handleStickyAction = () => {
    if (picking) {
      handlePickAction();
    } else if (cartSummary.count > 0) {
      openCart();
    } else {
      handleStartPickThree();
    }
  };

  return (
    <div
      className={clsx(
        styles.pv5,
        isPastHero && styles.past,
        isStripVisible && styles.stripIn,
        isGridVisible && styles.gridIn,
        picking && styles.picking,
      )}
    >
      <div className={styles.main}>
        <div ref={firstFoldRef}>
          <PerfumeHeroDiscovery
            hero={mapped.hero}
            perfumes={perfumes}
            offer={offer}
            selectedId={selectedPersonaId}
            onSelectPersona={setSelectedPersonaId}
            onBrowseAll={scrollToBrowse}
            onAddToCart={handleAddOne}
          />
        </div>

        <PerfumeGridSection
          sectionRef={browseSectionRef}
          gridRef={assignGridRef}
          stripRef={assignStripRef}
          perfumes={gridPerfumes}
          totalCount={perfumes.length}
          offer={offer}
          activeScent={activeScent}
          sortBy={sortBy}
          picking={picking}
          pickedIds={pickedIds}
          onOpenFilter={() => setOpenSheet("filter")}
          onOpenSort={() => setOpenSheet("sort")}
          onClearFilter={() => setActiveScent(null)}
          onTogglePick={handleTogglePick}
          onStopPicking={() => {
            setManualPicking(false);
            setManualPickedIds([]);
          }}
          onPickAction={handlePickAction}
          onAddOne={handleAddOne}
        />

        <ViewportLazy
          rootMargin="500px 0px"
          fallback={<StoreSectionBandSkeleton dark cards={3} />}
        >
          <Suspense fallback={<StoreSectionBandSkeleton dark cards={3} />}>
            <LazyPerfumeEditorialSection
              perfumes={editorialPerfumes}
              scentFilters={scentFilters}
              offer={offer}
              activeScent={editorialScent}
              onSelectScent={setEditorialScent}
              onAddOne={handleAddOne}
            />

            <LazyPerfumeOffersFaq
              perfumes={perfumes}
              offer={offer}
              faqs={mapped.faqs}
              faqsHeading={mapped.faqsHeading}
              onStartPickThree={handleStartPickThree}
              onAddAllSix={handleAddAllSix}
            />
          </Suspense>
        </ViewportLazy>
      </div>

      <div className={styles.sticky}>
        <div>
          <span className={styles.skPrice}>
            {stickyPriceText}
            {picking && pickCount === 3 ? (
              <s>{formatInr(3 * offer.price)}</s>
            ) : null}
          </span>
          <small className={styles.skNote}>{stickyNote}</small>
          {picking ? (
            <button
              type="button"
              className={styles.undo}
              onClick={() => {
                setManualPicking(false);
                setManualPickedIds([]);
              }}
            >
              Stop choosing
            </button>
          ) : null}
        </div>
        <button
          type="button"
          className={clsx(styles.btn, styles.btnSolid)}
          onClick={handleStickyAction}
        >
          {stickyActionLabel}
        </button>
      </div>

      <div
        className={clsx(styles.scrim, openSheet && styles.scrimOn)}
        onClick={() => setOpenSheet(null)}
        aria-hidden="true"
      />

      <div
        className={clsx(styles.sheet, openSheet === "filter" && styles.sheetOn)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pv5-f-sheet-h"
        aria-hidden={openSheet !== "filter"}
      >
        <header>
          <h2 id="pv5-f-sheet-h">Filter</h2>
          <button
            type="button"
            className={styles.closeX}
            aria-label="Close filter"
            onClick={() => setOpenSheet(null)}
          >
            ×
          </button>
        </header>
        <div className={styles.sheetBody}>
          <p className={styles.shLabel} id="pv5-f-sheet-l">
            Scent
          </p>
          <div className={styles.shChips} role="group" aria-labelledby="pv5-f-sheet-l">
            {scentFilters.map((scent) => {
              const pressed = activeScent === scent;
              return (
                <button
                  key={scent}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setActiveScent(pressed ? null : scent)}
                >
                  {scent}
                  <small>{scentCounts.get(scent) ?? 0}</small>
                </button>
              );
            })}
          </div>
        </div>
        <footer>
          <button
            type="button"
            className={clsx(styles.btn, styles.btnLine)}
            disabled={activeScent === null}
            onClick={() => setActiveScent(null)}
          >
            Clear
          </button>
          <button
            type="button"
            className={clsx(styles.btn, styles.btnSolid)}
            onClick={() => setOpenSheet(null)}
          >
            {activeScent
              ? `Show ${gridPerfumes.length} perfume${gridPerfumes.length === 1 ? "" : "s"}`
              : `Show all ${perfumes.length}`}
          </button>
        </footer>
      </div>

      <div
        className={clsx(styles.sheet, openSheet === "sort" && styles.sheetOn)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pv5-s-sheet-h"
        aria-hidden={openSheet !== "sort"}
      >
        <header>
          <h2 id="pv5-s-sheet-h">Sort by</h2>
          <button
            type="button"
            className={styles.closeX}
            aria-label="Close sort"
            onClick={() => setOpenSheet(null)}
          >
            ×
          </button>
        </header>
        <div className={styles.sheetBody} role="radiogroup" aria-labelledby="pv5-s-sheet-h">
          {(
            [
              { id: "featured", label: "Featured" },
              { id: "az", label: "Name: A to Z" },
              { id: "za", label: "Name: Z to A" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              className={styles.shOpt}
              role="radio"
              aria-checked={sortBy === option.id}
              onClick={() => {
                setSortBy(option.id);
                setOpenSheet(null);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={clsx(styles.snack, snackState && styles.snackOn)}
        role="status"
        aria-live="polite"
      >
        <div>
          <span>{snackState?.title ?? ""}</span>
          <small>{snackState?.sub ?? ""}</small>
        </div>
        <button
          type="button"
          onClick={() => {
            setSnackState(null);
            openCart();
          }}
        >
          View cart
        </button>
      </div>
    </div>
  );
}

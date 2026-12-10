import clsx from "clsx";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useUiStore } from "@/stores/ui.store";
import { INCENSE_PRODUCTS } from "../../data/incense";
import type {
  IncenseFilterKey,
  IncensePackVariant,
  IncenseProduct,
  ScentName,
} from "../../types";
import { AnyThreeBanner } from "../AnyThreeBanner";
import { BuyerReviewsSection } from "../BuyerReviewsSection";
import { DailyPoojaComparison } from "../DailyPoojaComparison";
import { IncenseFaqSection } from "../IncenseFaqSection";
import { IncenseFilterBar } from "../IncenseFilterBar";
import { IncenseHero } from "../IncenseHero";
import { IncenseMarquee } from "../IncenseMarquee";
import { IncenseProductCard } from "../IncenseProductCard";
import { ReorderGallerySection } from "../ReorderGallerySection";
import { ScentFinderSection } from "../ScentFinderSection";
import { StickyOfferBar } from "../StickyOfferBar";
import styles from "./IncenseCatalogView.module.css";

const LazySeeWhyDialog = lazy(() =>
  import("../SeeWhyDialog").then((m) => ({ default: m.SeeWhyDialog })),
);

const LazyBoxBuilderDialog = lazy(() =>
  import("../BoxBuilderDialog").then((m) => ({ default: m.BoxBuilderDialog })),
);

function parseHashAction(hash: string): { openBox: boolean; scents: ScentName[] } | null {
  if (!hash) return null;
  if (hash === "#box") {
    return { openBox: true, scents: [] };
  }
  const match = /^#add=(.+)/.exec(hash);
  if (!match?.[1]) return null;
  try {
    const raw = decodeURIComponent(match[1]);
    const valid = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is ScentName => INCENSE_PRODUCTS.some((p) => p.name === s));
    return { openBox: true, scents: Array.from(new Set(valid)).slice(0, 3) };
  } catch {
    return null;
  }
}

export function IncenseCatalogView() {
  const { hash, pathname, search } = useLocation();
  const navigate = useNavigate();
  const addToCart = useUiStore((s) => s.addToCart);
  const openCart = useUiStore((s) => s.openCart);

  const [lastHandledHash, setLastHandledHash] = useState("");
  const [activeFilter, setActiveFilter] = useState<IncenseFilterKey>("");
  const [activeReviewScent, setActiveReviewScent] = useState<"All" | ScentName>("All");
  const [highlightedScent, setHighlightedScent] = useState<ScentName | null>(null);
  const [seeWhyTarget, setSeeWhyTarget] = useState<{
    product: IncenseProduct;
    pack: IncensePackVariant;
  } | null>(null);
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [boxPicked, setBoxPicked] = useState<ScentName[]>([]);
  const [boxInitialMsg, setBoxInitialMsg] = useState("");
  const [scrolledPastFirstCta, setScrolledPastFirstCta] = useState(false);

  const pendingHashAction = hash !== lastHandledHash ? parseHashAction(hash) : null;
  if (hash !== lastHandledHash) {
    setLastHandledHash(hash);
    if (pendingHashAction) {
      setBoxInitialMsg("");
      if (pendingHashAction.scents.length > 0) {
        setBoxPicked(pendingHashAction.scents);
      }
      setIsBoxOpen(true);
    }
  }

  const firstAtcRef = useRef<HTMLButtonElement>(null);
  const reviewsSectionRef = useRef<HTMLElement>(null);
  const articleRefs = useRef<Partial<Record<ScentName, HTMLElement | null>>>({});
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = firstAtcRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const passedAbove = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
        setScrolledPastFirstCta(passedAbove);
      },
      { threshold: 0 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!parseHashAction(hash)) return;
    void navigate({ pathname, search }, { replace: true });
  }, [hash, pathname, search, navigate]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleAddSingleToCart = useCallback(
    (product: IncenseProduct, pack: IncensePackVariant) => {
      const variantId =
        pack.quantity === 100 ? product.variantId100 : product.variantId40;
      addToCart({
        id: variantId,
        title: `${product.name} (${pack.quantity} sticks)`,
        subtitle: `${pack.quantity} bambooless sticks · ${product.description}`,
        price: pack.price,
        compareAtPrice: pack.compareAtPrice,
        image: product.image,
        rating: "4.7",
        href: pack.href,
        refillScent: pack.quantity === 100 ? product.name : undefined,
      });
    },
    [addToCart],
  );

  const handleAddBoxToCart = useCallback(
    (scents: readonly ScentName[]) => {
      addToCart({
        id: `any3-box-${scents.join("-")}`,
        title: "Any 3 Incense Box",
        subtitle: `${scents.join(", ")} · Free attar + 2 stands`,
        price: 1099,
        compareAtPrice: 1797,
        image: "/assets/menu/sgc-home-any3.webp",
        rating: "4.8",
        href: "/collections/incense-sticks",
      });
    },
    [addToCart],
  );

  const handleOpenReviews = useCallback((scent: ScentName) => {
    setActiveReviewScent(scent);
    reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleJumpToProduct = useCallback((scent: ScentName) => {
    setActiveFilter("");
    setHighlightedScent(scent);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      articleRefs.current[scent]?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    });
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedScent(null);
    }, 2200);
  }, []);

  const handleOpenSeeWhy = useCallback(
    (product: IncenseProduct, pack: IncensePackVariant) => {
      setSeeWhyTarget({ product, pack });
    },
    [],
  );

  const handleCloseSeeWhy = useCallback(() => {
    setSeeWhyTarget(null);
  }, []);

  const handleOpenBoxWithScent = useCallback((scent: ScentName | null) => {
    setBoxInitialMsg("");
    if (scent) {
      setBoxPicked((prev) => {
        if (prev.includes(scent)) return prev;
        if (prev.length >= 3) {
          setBoxInitialMsg("Your box is full. Tap a pack in the box to swap it.");
          return prev;
        }
        return [...prev, scent];
      });
    }
    setIsBoxOpen(true);
  }, []);

  const handleCloseBox = useCallback(() => {
    setIsBoxOpen(false);
    setBoxInitialMsg("");
  }, []);

  const renderCard = (product: IncenseProduct, index: number) => {
    const filteredOut =
      activeFilter !== "" && !product.filterFlags.includes(activeFilter);
    return (
      <IncenseProductCard
        key={product.name}
        product={product}
        eager={index < 4}
        priority={index === 0}
        hidden={filteredOut}
        highlighted={highlightedScent === product.name}
        className={clsx(
          index >= 4 && styles.orderTail,
          activeFilter !== "" && !filteredOut && styles.orderFilteredCard,
        )}
        articleRef={(el) => {
          articleRefs.current[product.name] = el;
        }}
        firstAtcRef={index === 0 ? firstAtcRef : undefined}
        onOpenReviews={handleOpenReviews}
        onOpenSeeWhy={handleOpenSeeWhy}
        onOpenBoxBuilder={(s) => handleOpenBoxWithScent(s)}
        onAddToCart={handleAddSingleToCart}
      />
    );
  };

  return (
    <div className={styles.pageShell}>
      <IncenseHero />

      <IncenseFilterBar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
      />

      <div className={clsx(styles.grid, activeFilter !== "" && styles.gridFiltered)}>
        {INCENSE_PRODUCTS.slice(0, 2).map((p, idx) => renderCard(p, idx))}

        <IncenseMarquee />

        {INCENSE_PRODUCTS.slice(2, 4).map((p, idx) => renderCard(p, idx + 2))}

        <AnyThreeBanner
          className={styles.orderBanner}
          onChooseBox={() => handleOpenBoxWithScent(null)}
        />

        {INCENSE_PRODUCTS.slice(4, 8).map((p, idx) => renderCard(p, idx + 4))}

        <ScentFinderSection
          className={styles.orderFinder}
          onJumpToProduct={handleJumpToProduct}
        />

        {INCENSE_PRODUCTS.slice(8, 12).map((p, idx) => renderCard(p, idx + 8))}
      </div>

      <ReorderGallerySection />
      <DailyPoojaComparison />
      <BuyerReviewsSection
        activeScent={activeReviewScent}
        onSelectScent={setActiveReviewScent}
        sectionRef={reviewsSectionRef}
      />
      <IncenseFaqSection />

      <StickyOfferBar
        visible={scrolledPastFirstCta}
        onChooseBox={() => handleOpenBoxWithScent(null)}
      />

      <Suspense fallback={null}>
        {seeWhyTarget ? (
          <LazySeeWhyDialog
            key={`${seeWhyTarget.product.name}-${seeWhyTarget.pack.quantity}`}
            product={seeWhyTarget.product}
            pack={seeWhyTarget.pack}
            onClose={handleCloseSeeWhy}
            onAddToCart={handleAddSingleToCart}
            onStartBox={(s) => handleOpenBoxWithScent(s)}
          />
        ) : null}

        {isBoxOpen ? (
          <LazyBoxBuilderDialog
            key={`box-${boxInitialMsg}`}
            isOpen={isBoxOpen}
            picked={boxPicked}
            initialMessage={boxInitialMsg}
            onPickedChange={setBoxPicked}
            onClose={handleCloseBox}
            onAddBoxToCart={handleAddBoxToCart}
            onOpenCart={openCart}
          />
        ) : null}
      </Suspense>
    </div>
  );
}

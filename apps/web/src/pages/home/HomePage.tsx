import { lazy, Suspense, useEffect } from "react";
import { ViewportLazy } from "@/components/ViewportLazy/ViewportLazy";
import { Seo } from "@/components/seo/Seo";
import {
  HomeSectionBandSkeleton,
  StoreErrorState,
  StoreHomeSkeleton,
  type HomeBandKey,
} from "@/components/ui/StateFeedback";
import {
  HeroSection,
  type HeroSlideViewProps,
} from "@/features/landing/components/HeroSection/HeroSection";
import { RitualCategoriesSection } from "@/features/landing/components/RitualCategoriesSection/RitualCategoriesSection";
import { ScentRibbon } from "@/features/landing/components/ScentRibbon/ScentRibbon";
import {
  useStorefrontHome,
  useStorefrontHomeSection,
  useStorefrontShell,
} from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";

const loadHouseOfferSection = () =>
  import("@/features/landing/components/HouseOfferSection/HouseOfferSection");
const loadBestsellersSection = () =>
  import("@/features/landing/components/BestsellersSection/BestsellersSection");
const loadPlacesSection = () =>
  import("@/features/landing/components/PlacesSection/PlacesSection");
const loadHavanSection = () =>
  import("@/features/landing/components/HavanSection/HavanSection");
const loadPerfumeSection = () =>
  import("@/features/landing/components/PerfumeSection/PerfumeSection");
const loadCraftSection = () =>
  import("@/features/landing/components/CraftSection/CraftSection");
const loadVoicesSection = () =>
  import("@/features/landing/components/VoicesSection/VoicesSection");
const loadGiftingSection = () =>
  import("@/features/landing/components/GiftingSection/GiftingSection");

const BAND_CHUNK_LOADERS = {
  house_offer: loadHouseOfferSection,
  bestsellers: loadBestsellersSection,
  places: loadPlacesSection,
  havan_feature: loadHavanSection,
  perfume_showcase: loadPerfumeSection,
  craft: loadCraftSection,
  voices: loadVoicesSection,
  gifting: loadGiftingSection,
} as const satisfies Record<HomeBandKey, () => Promise<unknown>>;

const LazyHouseOfferSection = lazy(() =>
  loadHouseOfferSection().then((m) => ({ default: m.HouseOfferSection })),
);
const LazyBestsellersSection = lazy(() =>
  loadBestsellersSection().then((m) => ({ default: m.BestsellersSection })),
);
const LazyPlacesSection = lazy(() =>
  loadPlacesSection().then((m) => ({ default: m.PlacesSection })),
);
const LazyHavanSection = lazy(() =>
  loadHavanSection().then((m) => ({ default: m.HavanSection })),
);
const LazyPerfumeSection = lazy(() =>
  loadPerfumeSection().then((m) => ({ default: m.PerfumeSection })),
);
const LazyCraftSection = lazy(() =>
  loadCraftSection().then((m) => ({ default: m.CraftSection })),
);
const LazyVoicesSection = lazy(() =>
  loadVoicesSection().then((m) => ({ default: m.VoicesSection })),
);
const LazyGiftingSection = lazy(() =>
  loadGiftingSection().then((m) => ({ default: m.GiftingSection })),
);

const BAND_CONFIG = [
  { key: "house_offer" },
  { key: "bestsellers" },
  { key: "places" },
  { key: "havan_feature" },
  { key: "perfume_showcase" },
  { key: "craft" },
  { key: "voices" },
  { key: "gifting" },
] as const satisfies ReadonlyArray<{ key: HomeBandKey }>;

type BandKey = (typeof BAND_CONFIG)[number]["key"];

function HomeLazyBand({
  sectionKey,
  happyCustomersLabel,
  repeatCustomersLabel,
  bulkWhatsappUrl,
}: {
  sectionKey: BandKey;
  happyCustomersLabel?: string | null;
  repeatCustomersLabel?: string | null;
  bulkWhatsappUrl?: string | null;
}) {
  const { data, isPending } = useStorefrontHomeSection(sectionKey);

  // Preload the lazy section module in parallel with its API payload.
  useEffect(() => {
    void BAND_CHUNK_LOADERS[sectionKey]();
  }, [sectionKey]);

  if (isPending && !data) {
    return <HomeSectionBandSkeleton sectionKey={sectionKey} />;
  }

  const section = data?.sections.find((s) => s.sectionKey === sectionKey);
  if (!section && sectionKey !== "craft" && sectionKey !== "voices") {
    return null;
  }

  switch (sectionKey) {
    case "house_offer":
      return section ? (
        <LazyHouseOfferSection
          pill={section.pillText}
          headingLines={[
            section.title ?? "",
            section.titleHighlight ?? "",
          ].filter(Boolean)}
          description={section.description}
          stats={section.stats}
          imageUrl={section.desktopImageUrl}
          imageAlt={section.desktopImageAlt}
          ctaLabel={section.buttons[0]?.label}
          ctaHref={section.buttons[0]?.href}
          note={section.footnote}
        />
      ) : null;
    case "bestsellers":
      return (
        <LazyBestsellersSection
          section={section}
          products={data?.bestsellers ?? []}
        />
      );
    case "places":
      return section ? <LazyPlacesSection section={section} /> : null;
    case "havan_feature":
      return section ? <LazyHavanSection section={section} /> : null;
    case "perfume_showcase":
      return section ? <LazyPerfumeSection section={section} /> : null;
    case "craft":
      return section ? (
        <LazyCraftSection
          pillars={(data?.trustFacts ?? [])
            .filter((tf) => tf.placement === "CRAFT_PILLAR")
            .map((tf) => ({
              id: tf.id,
              iconKey: tf.iconKey,
              title: tf.title,
              description: tf.subtitle,
            }))}
          eyebrow={section.eyebrow ?? undefined}
          heading={[section.title, section.titleHighlight]
            .filter(Boolean)
            .join(" ")}
          description={section.description ?? undefined}
          badgeNumber={section.badgeNumber ?? undefined}
          badgeLabel={section.badgeLabel ?? undefined}
          imageUrl={section.desktopImageUrl ?? undefined}
          imageAlt={section.desktopImageAlt ?? undefined}
        />
      ) : null;
    case "voices":
      return section ? (
        <LazyVoicesSection
          testimonials={(data?.reviews ?? []).map((rv) => ({
            id: rv.id,
            quote: rv.quote,
            author: rv.authorName,
            role: rv.authorRole,
            initial: rv.authorInitial,
            rating: rv.rating,
          }))}
          eyebrow={section.eyebrow ?? undefined}
          featuredQuote={section.featuredQuote ?? undefined}
          featuredQuoteAuthor={section.featuredQuoteAuthor ?? undefined}
          backgroundImageUrl={section.backgroundImageUrl ?? undefined}
          happyCustomersLabel={happyCustomersLabel}
          repeatCustomersLabel={repeatCustomersLabel}
        />
      ) : null;
    case "gifting":
      return section ? (
        <LazyGiftingSection
          section={section}
          bulkWhatsappUrl={bulkWhatsappUrl}
        />
      ) : null;
  }
}

export default function HomePage() {
  const { data: home, isPending, isError, error, refetch, isFetching } =
    useStorefrontHome({ band: "above" });
  const { data: shell } = useStorefrontShell();

  if (isPending && !home) {
    return <StoreHomeSkeleton />;
  }

  if (isError && !home) {
    return (
      <StoreErrorState
        title="Unable to load homepage"
        description={
          error instanceof Error
            ? error.message
            : "We couldn't load the STC home storefront right now."
        }
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  const byKey = new Map(
    (home?.sections ?? []).map((sec) => [sec.sectionKey, sec]),
  );

  const heroSection = byKey.get("hero");
  const rawSlide = heroSection?.slides[0];
  const heroSlide: HeroSlideViewProps | undefined = rawSlide
    ? {
        id: rawSlide.id,
        eyebrow: rawSlide.eyebrow,
        pillText: rawSlide.pillText,
        titleLines: [rawSlide.title],
        titleHighlight: rawSlide.titleHighlight,
        lead: rawSlide.description,
        desktopImage: rawSlide.desktopImageUrl,
        desktopAlt: rawSlide.desktopImageAlt,
        mobileImage: rawSlide.mobileImageUrl,
        mobileAlt: rawSlide.mobileImageAlt,
        buttons: rawSlide.buttons.map((b) => ({
          label: b.label,
          href: b.href,
          variant: b.variant as "PRIMARY" | "SECONDARY" | "OUTLINE" | "GHOST" | "LINK",
        })),
        ratingValue: heroSection?.stats[0]?.value ?? null,
        ratingText: heroSection?.stats[0]?.label ?? null,
        customerCountValue: heroSection?.stats[1]?.value ?? null,
        customerCountText: heroSection?.stats[1]?.label ?? null,
      }
    : undefined;

  const scents = (home?.marqueeItems ?? []).map((m) => m.text);
  const availableKeys = home?.availableSectionKeys
    ? new Set(home.availableSectionKeys)
    : null;
  const visibleBelowBands = BAND_CONFIG.filter(
    (band) => !availableKeys || availableKeys.has(band.key),
  );

  return (
    <>
      {home ? (
        <Seo
          title={home.page.seoTitle}
          exactTitle
          description={home.page.seoDescription}
          image={
            heroSlide?.desktopImage
              ? resolveDisplayMediaUrl(
                  heroSlide.desktopImage,
                  "carousel",
                  heroSlide.id ?? "hero",
                )
              : undefined
          }
        />
      ) : null}

      <HeroSection slide={heroSlide} />
      <ScentRibbon scents={scents} />
      <RitualCategoriesSection
        section={byKey.get("ritual_categories")}
        categories={home?.categories ?? []}
      />

      {visibleBelowBands.map((band) => (
        <ViewportLazy
          key={band.key}
          rootMargin="2200px 0px"
          fallback={<HomeSectionBandSkeleton sectionKey={band.key} />}
        >
          <Suspense fallback={<HomeSectionBandSkeleton sectionKey={band.key} />}>
            <HomeLazyBand
              sectionKey={band.key}
              happyCustomersLabel={shell?.settings.happyCustomersLabel}
              repeatCustomersLabel={shell?.settings.repeatCustomersLabel}
              bulkWhatsappUrl={shell?.settings.bulkGiftingWhatsappUrl}
            />
          </Suspense>
        </ViewportLazy>
      ))}
    </>
  );
}

import { lazy, Suspense } from "react";
import { Seo } from "@/components/seo";
import {
  HomeSectionBandSkeleton,
  StoreErrorState,
  StoreHomeSkeleton,
} from "@/components/ui/StateFeedback";
import { ViewportLazy } from "@/components/ViewportLazy";
import {
  HeroSection,
  RitualCategoriesSection,
  ScentRibbon,
} from "@/features/landing";
import {
  useStorefrontHomeAbove,
  useStorefrontHomeSection,
  useStorefrontShell,
} from "@/features/storefront";
import { toUserMessage } from "@/lib/api/errors";

const LazyBestsellersSection = lazy(() =>
  import("@/features/landing/components/BestsellersSection").then((m) => ({
    default: m.BestsellersSection,
  })),
);
const LazyPlacesSection = lazy(() =>
  import("@/features/landing/components/PlacesSection").then((m) => ({
    default: m.PlacesSection,
  })),
);
const LazyCraftSection = lazy(() =>
  import("@/features/landing/components/CraftSection").then((m) => ({
    default: m.CraftSection,
  })),
);
const LazyVoicesSection = lazy(() =>
  import("@/features/landing/components/VoicesSection").then((m) => ({
    default: m.VoicesSection,
  })),
);

function DeferredBestsellers() {
  const query = useStorefrontHomeSection("bestsellers", true);
  if (query.isLoading || !query.data) return <HomeSectionBandSkeleton sectionKey="bestsellers" />;
  return (
    <BestsellersSuspense>
      <LazyBestsellersSection
        sectionConfig={query.data.sectionConfigs?.["bestsellers"]}
        products={query.data.bestsellers ?? []}
      />
    </BestsellersSuspense>
  );
}

function DeferredPlaces() {
  const query = useStorefrontHomeSection("places", true);
  if (query.isLoading || !query.data) return <HomeSectionBandSkeleton sectionKey="places" />;
  return (
    <BestsellersSuspense>
      <LazyPlacesSection
        sectionConfig={query.data.sectionConfigs?.["places"]}
        places={query.data.scentPlaces ?? []}
      />
    </BestsellersSuspense>
  );
}

function DeferredCraft() {
  const query = useStorefrontHomeSection("craft", true);
  if (query.isLoading || !query.data) return <HomeSectionBandSkeleton sectionKey="craft" />;
  return (
    <BestsellersSuspense>
      <LazyCraftSection
        sectionConfig={query.data.sectionConfigs?.["craft"]}
        pillars={query.data.craftPillars ?? []}
        imageUrl={query.data.craftImage}
      />
    </BestsellersSuspense>
  );
}

function DeferredVoices({
  happyCustomersLabel,
  repeatCustomersLabel,
}: {
  happyCustomersLabel?: string | null;
  repeatCustomersLabel?: string | null;
}) {
  const query = useStorefrontHomeSection("voices", true);
  if (query.isLoading || !query.data) return <HomeSectionBandSkeleton sectionKey="voices" />;
  return (
    <BestsellersSuspense>
      <LazyVoicesSection
        sectionConfig={query.data.sectionConfigs?.["voices"]}
        reviews={query.data.voices ?? []}
        happyCustomersLabel={happyCustomersLabel}
        repeatCustomersLabel={repeatCustomersLabel}
      />
    </BestsellersSuspense>
  );
}

function BestsellersSuspense({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

export default function HomePage() {
  const shellQuery = useStorefrontShell();
  const homeAbove = useStorefrontHomeAbove();

  if (homeAbove.isLoading) {
    return <StoreHomeSkeleton />;
  }

  if (homeAbove.isError || !homeAbove.data) {
    return (
      <StoreErrorState
        title="Could not load homepage"
        description={toUserMessage(homeAbove.error)}
        onRetry={() => void homeAbove.refetch()}
      />
    );
  }

  const { heroSlides, scentRibbon, homeCategories, sectionConfigs } = homeAbove.data;
  const settings = shellQuery.data?.settings;

  const ribbonLabels = scentRibbon.map((item) =>
    item.hindiText ? `${item.text} · ${item.hindiText}` : item.text,
  );

  return (
    <>
      <Seo
        title={`${settings?.brandName ?? "STC"} — Pure Bamboo-Less Incense Sticks`}
        description="Hand-rolled bamboo-less incense sticks in 12 heritage scents and curated multi-packs. Zero charcoal, pure sacred woods and temple blossoms."
        canonicalPath="/"
      />

      <HeroSection
        slides={heroSlides}
        happyCustomersLabel={settings?.happyCustomersLabel}
      />

      <ScentRibbon scents={ribbonLabels} />

      <RitualCategoriesSection
        sectionConfig={sectionConfigs["categories"]}
        categories={homeCategories}
      />

      <ViewportLazy
        fallback={<HomeSectionBandSkeleton sectionKey="bestsellers" />}
        rootMargin="1200px 0px"
      >
        <DeferredBestsellers />
      </ViewportLazy>

      <ViewportLazy
        fallback={<HomeSectionBandSkeleton sectionKey="places" />}
        rootMargin="1400px 0px"
      >
        <DeferredPlaces />
      </ViewportLazy>

      <ViewportLazy
        fallback={<HomeSectionBandSkeleton sectionKey="craft" />}
        rootMargin="1400px 0px"
      >
        <DeferredCraft />
      </ViewportLazy>

      <ViewportLazy
        fallback={<HomeSectionBandSkeleton sectionKey="voices" />}
        rootMargin="1400px 0px"
      >
        <DeferredVoices
          happyCustomersLabel={settings?.happyCustomersLabel}
          repeatCustomersLabel={settings?.repeatCustomersLabel}
        />
      </ViewportLazy>
    </>
  );
}

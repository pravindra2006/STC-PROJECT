import { useEffect } from "react";
import {
  BestsellersSection,
  CraftSection,
  GiftingSection,
  HavanSection,
  HeroSection,
  type HeroSlideViewProps,
  HouseOfferSection,
  PerfumeSection,
  PlacesSection,
  RitualCategoriesSection,
  ScentRibbon,
  VoicesSection,
} from "@/features/landing";
import { StoreErrorState, StoreHomeSkeleton } from "@/components/ui/StateFeedback";
import { useStorefrontHome, useStorefrontShell } from "@/features/storefront";

export default function HomePage() {
  const { data: home, isPending, isError, error, refetch, isFetching } =
    useStorefrontHome();
  const { data: shell } = useStorefrontShell();

  useEffect(() => {
    if (home?.page.seoTitle) {
      document.title = home.page.seoTitle;
    }
  }, [home?.page.seoTitle]);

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
            : "We couldn't load the Sadhna.co home storefront right now."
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
        ratingValue: heroSection?.stats[0]?.value ?? "4.7",
        ratingText: heroSection?.stats[0]?.label ?? null,
        customerCountValue: heroSection?.stats[1]?.value ?? "5 lakh+",
        customerCountText: heroSection?.stats[1]?.label ?? null,
      }
    : undefined;

  const houseOfferSec = byKey.get("house_offer");
  const craftSec = byKey.get("craft");
  const voicesSec = byKey.get("voices");

  const scents = (home?.marqueeItems ?? []).map((m) => m.text);
  const craftPillars = (home?.trustFacts ?? [])
    .filter((tf) => tf.placement === "CRAFT_PILLAR")
    .map((tf) => ({
      id: tf.id,
      iconKey: tf.iconKey,
      title: tf.title,
      description: tf.subtitle,
    }));

  const testimonials = (home?.reviews ?? []).map((rv) => ({
    id: rv.id,
    quote: rv.quote,
    author: rv.authorName,
    role: rv.authorRole,
    initial: rv.authorInitial,
    rating: rv.rating,
  }));

  return (
    <>
      <HeroSection slide={heroSlide} />
      <ScentRibbon scents={scents} />
      <RitualCategoriesSection
        section={byKey.get("ritual_categories")}
        categories={home?.categories ?? []}
      />
      {houseOfferSec && (
        <HouseOfferSection
          pill={houseOfferSec.pillText}
          headingLines={[
            houseOfferSec.title ?? "",
            houseOfferSec.titleHighlight ?? "",
          ].filter(Boolean)}
          description={houseOfferSec.description}
          stats={houseOfferSec.stats}
          imageUrl={houseOfferSec.desktopImageUrl}
          imageAlt={houseOfferSec.desktopImageAlt}
          ctaLabel={houseOfferSec.buttons[0]?.label}
          ctaHref={houseOfferSec.buttons[0]?.href}
          note={houseOfferSec.footnote}
        />
      )}
      <BestsellersSection
        section={byKey.get("bestsellers")}
        products={home?.bestsellers ?? []}
      />
      <PlacesSection section={byKey.get("places")} />
      <HavanSection section={byKey.get("havan_feature")} />
      <PerfumeSection section={byKey.get("perfume_showcase")} />
      {craftSec && (
        <CraftSection
          pillars={craftPillars}
          eyebrow={craftSec.eyebrow ?? undefined}
          heading={[craftSec.title, craftSec.titleHighlight]
            .filter(Boolean)
            .join(" ")}
          description={craftSec.description ?? undefined}
          badgeNumber={craftSec.badgeNumber ?? undefined}
          badgeLabel={craftSec.badgeLabel ?? undefined}
          imageUrl={craftSec.desktopImageUrl ?? undefined}
        />
      )}
      {voicesSec && (
        <VoicesSection
          testimonials={testimonials}
          eyebrow={voicesSec.eyebrow ?? undefined}
          featuredQuote={voicesSec.featuredQuote ?? undefined}
          featuredQuoteAuthor={voicesSec.featuredQuoteAuthor ?? undefined}
          backgroundImageUrl={voicesSec.backgroundImageUrl ?? undefined}
        />
      )}
      <GiftingSection
        section={byKey.get("gifting")}
        bulkWhatsappUrl={shell?.settings.bulkGiftingWhatsappUrl}
      />
    </>
  );
}

import { Seo } from "@/components/seo/Seo";
import {
  BestsellersSection,
  CraftSection,
  GiftingSection,
  HavanSection,
  HeroSection,
  HouseOfferSection,
  PerfumeSection,
  PlacesSection,
  RitualCategoriesSection,
  ScentRibbon,
  VoicesSection,
} from "@/features/landing";

export default function HomePage() {
  return (
    <>
      <Seo
        title="Sadhna.co – Sadhna.co™"
        exactTitle
        description="Offer only what is pure. Bambooless incense, charcoal-free dhoop cones, handmade havan cups, and alcohol-free attar & body perfume from Sadhna.co."
      />
      <HeroSection />
      <ScentRibbon />
      <RitualCategoriesSection />
      <HouseOfferSection />
      <BestsellersSection />
      <PlacesSection />
      <HavanSection />
      <PerfumeSection />
      <CraftSection />
      <VoicesSection />
      <GiftingSection />
    </>
  );
}

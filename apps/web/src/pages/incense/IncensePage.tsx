import { Seo } from "@/components/seo/Seo";
import { IncenseCatalogView } from "@/features/incense";

export default function IncensePage() {
  return (
    <>
      <Seo
        title="Bambooless Incense Sticks – Low Smoke & Eco-Friendly – STC™"
        exactTitle
        description="Handcrafted bambooless incense sticks with zero bamboo core, low smoke, and 40+ minutes burn time across 12 traditional Indian scents from STC."
      />
      <IncenseCatalogView />
    </>
  );
}

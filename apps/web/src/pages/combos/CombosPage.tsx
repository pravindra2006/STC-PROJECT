import { Seo } from "@/components/seo/Seo";
import { COMBOS_COLLECTION_CONFIG } from "@/features/combos";
import { SgcCollectionView } from "@/features/sgc-collection";

export default function CombosPage() {
  return (
    <>
      <Seo
        title="Pooja Combos — Sadhna.co™"
        description="Curated pooja and fragrance combo sets — sticks, dhoop cones, havan cups, and attar sprays bundled to save."
      />
      <SgcCollectionView config={COMBOS_COLLECTION_CONFIG} />
    </>
  );
}

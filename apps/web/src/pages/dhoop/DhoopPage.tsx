import { Seo } from "@/components/seo/Seo";
import { DHOOP_COLLECTION_CONFIG } from "@/features/dhoop";
import { SgcCollectionView } from "@/features/sgc-collection";

export default function DhoopPage() {
  return (
    <>
      <Seo
        title="Dhoop Cones for Pooja – 100% Natural & Fragrant | Low Smoke – Sadhna.co™"
        description="Charcoal-free Indian dhoop cones made with herbs, ghee, and cow dung in 6 natural scents. Free ceramic stand inside every pack."
      />
      <SgcCollectionView config={DHOOP_COLLECTION_CONFIG} />
    </>
  );
}

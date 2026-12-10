import { Seo } from "@/components/seo/Seo";
import { ATTAR_COLLECTION_CONFIG } from "@/features/attar";
import { SgcCollectionView } from "@/features/sgc-collection";

export default function AttarPage() {
  return (
    <>
      <Seo
        title="Chandan Attar Spray for Pooja – Alcohol-Free Fragrance – Sadhna.co™"
        description="Alcohol-free sacred pooja attar sprays crafted with Ganga Jal and rose water in 6 traditional scents."
      />
      <SgcCollectionView config={ATTAR_COLLECTION_CONFIG} />
    </>
  );
}

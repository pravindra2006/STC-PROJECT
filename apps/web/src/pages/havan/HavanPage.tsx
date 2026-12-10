import { Seo } from "@/components/seo/Seo";
import { SgcCollectionView } from "@/features/sgc-collection";
import { HAVAN_COLLECTION_CONFIG } from "@/features/havan";

export default function HavanPage() {
  return (
    <>
      <Seo
        title="Organic Havan Cups - Pure Ingredients, Low Smoke – Sadhna.co™"
        description="Handcrafted desi cow dung and resin havan cups in Chandan, Guggal, and Loban. Each box includes a free ceramic holder."
      />
      <SgcCollectionView config={HAVAN_COLLECTION_CONFIG} />
    </>
  );
}

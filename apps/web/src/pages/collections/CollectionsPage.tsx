import { Seo } from "@/components/seo/Seo";
import { CollectionsGrid } from "@/features/collections";

export default function CollectionsPage() {
  return (
    <>
      <Seo
        title="Collections – STC™"
        exactTitle
        description="Pooja Samagri & Vidhi"
      />
      <CollectionsGrid />
    </>
  );
}

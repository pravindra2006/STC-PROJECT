import { Seo } from "@/components/seo/Seo";
import { GUGGAL_HAVAN_CUP_DETAIL, ProductDetailView } from "@/features/product-detail";

export default function ProductDetailPage() {
  return (
    <>
      <Seo
        title={GUGGAL_HAVAN_CUP_DETAIL.seoTitle}
        description={GUGGAL_HAVAN_CUP_DETAIL.seoDescription}
      />
      <ProductDetailView product={GUGGAL_HAVAN_CUP_DETAIL} />
    </>
  );
}

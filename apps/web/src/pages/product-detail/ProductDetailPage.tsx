import { useParams } from "react-router";
import { Seo } from "@/components/seo";
import { StoreErrorState, StorePdpSkeleton } from "@/components/ui/StateFeedback";
import { ProductDetailView } from "@/features/product-detail";
import { useStorefrontProductDetail } from "@/features/storefront";
import { toUserMessage } from "@/lib/api/errors";

export default function ProductDetailPage() {
  const { slug = "" } = useParams();
  const query = useStorefrontProductDetail(slug);

  if (query.isLoading) {
    return <StorePdpSkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <StoreErrorState
        title="Incense product not found"
        description={toUserMessage(query.error)}
        onRetry={() => void query.refetch()}
        secondaryHref="/products"
        secondaryLabel="Browse All Incense Sticks"
      />
    );
  }

  const { product } = query.data;

  return (
    <>
      <Seo
        title={`${product.name} — STC Pure Bamboo-Less Incense`}
        description={product.subtitle ?? product.description}
        image={product.primaryImage}
        canonicalPath={`/products/${product.slug}`}
      />
      <ProductDetailView data={query.data} />
    </>
  );
}

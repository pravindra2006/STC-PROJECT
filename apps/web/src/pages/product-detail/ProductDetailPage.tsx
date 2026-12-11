import { useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { StoreErrorState, StorePdpSkeleton } from "@/components/ui/StateFeedback";
import { ProductDetailView } from "@/features/product-detail";
import { useStorefrontProduct } from "@/features/storefront";
import { ApiError } from "@/lib/api/errors";

export default function ProductDetailPage() {
  const { slug = "guggal-havan-cup" } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const variant = searchParams.get("variant") ?? undefined;

  const { data, isPending, isError, error, refetch, isFetching } =
    useStorefrontProduct(slug, variant);

  useEffect(() => {
    if (!data?.product) return;
    document.title = data.product.seoTitle ?? `${data.product.fullName} – Sadhna.co`;
  }, [data]);

  if (isPending) {
    return <StorePdpSkeleton />;
  }

  if (isError || !data) {
    const isNotFound = error instanceof ApiError && error.status === 404;
    return (
      <StoreErrorState
        title={isNotFound ? "Product not found" : "Unable to load product details"}
        description={
          isNotFound
            ? "We couldn't find this product in our catalog. It may have been moved or updated."
            : error instanceof Error
              ? error.message
              : "Something went wrong while fetching this product."
        }
        onRetry={isNotFound ? () => void navigate("/collections/incense-sticks") : () => void refetch()}
        retryLabel={isNotFound ? "Browse Incense" : "Try again"}
        isRetrying={isFetching}
        secondaryHref="/collections"
        secondaryLabel="All Collections"
      />
    );
  }

  return (
    <ProductDetailView
      key={`${data.product.id}-${data.selectedVariantId ?? ""}`}
      data={data}
    />
  );
}

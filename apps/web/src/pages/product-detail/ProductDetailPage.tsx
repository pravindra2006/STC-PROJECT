import { useMemo, type Ref } from "react";
import { useInView } from "react-intersection-observer";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { Seo } from "@/components/seo/Seo";
import { StoreErrorState, StorePdpSkeleton } from "@/components/ui/StateFeedback";
import { ProductDetailView } from "@/features/product-detail";
import {
  useStorefrontProductCore,
  useStorefrontProductSecondary,
} from "@/features/storefront";
import { ApiError } from "@/lib/api/errors";
import { resolveDisplayMediaUrl } from "@/lib/media";

export default function ProductDetailPage() {
  const { slug = "guggal-havan-cup" } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const variant = searchParams.get("variant") ?? undefined;

  const {
    data: coreData,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useStorefrontProductCore(slug, variant);

  const wantsReviewsHash =
    typeof window !== "undefined" && window.location.hash === "#reviews";

  const { ref: secondarySentinelRef, inView: nearSecondary } = useInView({
    rootMargin: "1800px 0px",
    triggerOnce: true,
    fallbackInView: true,
  });

  const { data: secondaryData, isError: isSecondaryError } =
    useStorefrontProductSecondary(slug, Boolean(coreData) && (nearSecondary || wantsReviewsHash));

  const mergedData = useMemo(() => {
    if (!coreData) return null;
    if (!secondaryData) return coreData;
    return {
      ...coreData,
      product: {
        ...coreData.product,
        ingredients: secondaryData.ingredients,
        craftNotes: secondaryData.craftNotes,
        usageSteps: secondaryData.usageSteps,
        goesWellWith: secondaryData.goesWellWith,
        reviews: secondaryData.reviews,
        faqs: secondaryData.faqs,
        trustFacts: secondaryData.trustFacts,
      },
    };
  }, [coreData, secondaryData]);

  if (isPending && !coreData) {
    return <StorePdpSkeleton />;
  }

  if (isError || !mergedData) {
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
        onRetry={
          isNotFound
            ? () => void navigate("/collections/incense-sticks")
            : () => void refetch()
        }
        retryLabel={isNotFound ? "Browse Incense" : "Try again"}
        isRetrying={isFetching}
        secondaryHref="/collections"
        secondaryLabel="All Collections"
      />
    );
  }

  return (
    <>
      <Seo
        title={
          mergedData.product.seoTitle ?? `${mergedData.product.fullName} – STC™`
        }
        exactTitle
        description={
          mergedData.product.seoDescription ??
          mergedData.product.shortDescription ??
          undefined
        }
        image={
          resolveDisplayMediaUrl(
            mergedData.product.primaryImageUrl,
            "products",
            mergedData.product.id,
          ) || undefined
        }
        type="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: mergedData.product.fullName,
          description:
            mergedData.product.seoDescription ??
            mergedData.product.shortDescription ??
            undefined,
          brand: { "@type": "Brand", name: "STC" },
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: mergedData.product.price,
            availability: "https://schema.org/InStock",
          },
        }}
      />
      <ProductDetailView
        key={`${mergedData.product.id}-${mergedData.selectedVariantId ?? ""}`}
        data={mergedData}
        secondarySentinelRef={secondarySentinelRef as Ref<HTMLDivElement>}
        isSecondaryLoading={!secondaryData && !isSecondaryError}
        prefetchSecondary={nearSecondary || wantsReviewsHash}
      />
    </>
  );
}

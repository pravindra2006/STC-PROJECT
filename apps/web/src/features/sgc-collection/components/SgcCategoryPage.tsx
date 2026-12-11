import { useMemo, type Ref } from "react";
import { useInView } from "react-intersection-observer";
import { useNavigate } from "react-router";
import { Seo } from "@/components/seo/Seo";
import {
  StoreCatalogSkeleton,
  StoreErrorState,
} from "@/components/ui/StateFeedback";
import {
  useStorefrontCategoryCore,
  useStorefrontCategorySecondary,
} from "@/features/storefront";
import { ApiError } from "@/lib/api/errors";
import { mapCategoryToSgcConfig } from "../mappers";
import { SgcCollectionView } from "./SgcCollectionView/SgcCollectionView";

export function SgcCategoryPage({
  slug,
  fallbackTitle,
}: {
  slug: string;
  fallbackTitle?: string;
}) {
  const navigate = useNavigate();
  const {
    data: coreCatalog,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useStorefrontCategoryCore(slug);

  const wantsReviewsHash =
    typeof window !== "undefined" && window.location.hash === "#reviews";

  const { ref: secondarySentinelRef, inView: nearSecondary } = useInView({
    rootMargin: "1800px 0px",
    triggerOnce: true,
    fallbackInView: true,
  });

  const { data: secondaryCatalog, isError: isSecondaryError } =
    useStorefrontCategorySecondary(slug, Boolean(coreCatalog) && (nearSecondary || wantsReviewsHash));

  const mergedCatalog = useMemo(() => {
    if (!coreCatalog) return null;
    if (!secondaryCatalog) return coreCatalog;
    return {
      ...coreCatalog,
      sections: secondaryCatalog.sections,
      trustFacts: secondaryCatalog.trustFacts,
      reviews: secondaryCatalog.reviews,
      faqs: secondaryCatalog.faqs,
      seeWhyConfig: secondaryCatalog.seeWhyConfig,
      offers: secondaryCatalog.offers,
    };
  }, [coreCatalog, secondaryCatalog]);

  if (isPending && !coreCatalog) {
    return (
      <>
        {fallbackTitle ? <Seo title={fallbackTitle} exactTitle /> : null}
        <StoreCatalogSkeleton cardCount={6} showFilterBar />
      </>
    );
  }

  if (isError || !mergedCatalog) {
    const isNotFound = error instanceof ApiError && error.status === 404;
    return (
      <StoreErrorState
        title={isNotFound ? "Collection not found" : "Unable to load collection"}
        description={
          isNotFound
            ? "We couldn't find this collection in our catalog right now."
            : error instanceof Error
              ? error.message
              : "Something went wrong while loading this collection."
        }
        onRetry={
          isNotFound ? () => void navigate("/collections") : () => void refetch()
        }
        retryLabel={isNotFound ? "View all collections" : "Try again"}
        isRetrying={isFetching}
        secondaryHref="/"
        secondaryLabel="Go Home"
      />
    );
  }

  return (
    <>
      <Seo
        title={mergedCatalog.seoTitle ?? `${mergedCatalog.name} – STC™`}
        exactTitle
        description={mergedCatalog.seoDescription ?? undefined}
      />
      <SgcCollectionView
        config={mapCategoryToSgcConfig(mergedCatalog)}
        secondarySentinelRef={secondarySentinelRef as Ref<HTMLDivElement>}
        isSecondaryLoading={!secondaryCatalog && !isSecondaryError}
        prefetchSecondary={nearSecondary || wantsReviewsHash}
      />
    </>
  );
}

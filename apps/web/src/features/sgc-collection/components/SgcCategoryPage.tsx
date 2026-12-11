import { useEffect } from "react";
import { useNavigate } from "react-router";
import {
  StoreCatalogSkeleton,
  StoreErrorState,
} from "@/components/ui/StateFeedback";
import { useStorefrontCategory } from "@/features/storefront";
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
  const { data, isPending, isError, error, refetch, isFetching } =
    useStorefrontCategory(slug);

  useEffect(() => {
    if (data) {
      document.title = data.seoTitle ?? `${data.name} – Sadhna.co™`;
    } else if (fallbackTitle) {
      document.title = fallbackTitle;
    }
  }, [data, fallbackTitle]);

  if (isPending && !data) {
    return <StoreCatalogSkeleton cardCount={6} showFilterBar />;
  }

  if (isError || !data) {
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

  return <SgcCollectionView config={mapCategoryToSgcConfig(data)} />;
}

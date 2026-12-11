import {
  type CreateStorefrontReviewInput,
  type CreateStorefrontReviewResponse,
  STOREFRONT_REVIEW_LIMITS,
  type StorefrontCategoryCatalog,
  type StorefrontCollectionsDirectory,
  type StorefrontHome,
  type StorefrontOfferDetail,
  type StorefrontProductDetail,
  type StorefrontReviewUploadResult,
  type StorefrontSearch,
  type StorefrontShell,
  createStorefrontReviewResponseSchema,
  storefrontCategoryCatalogSchema,
  storefrontCollectionsDirectorySchema,
  storefrontHomeSchema,
  storefrontOfferDetailSchema,
  storefrontProductDetailSchema,
  storefrontReviewUploadResultSchema,
  storefrontSearchSchema,
  storefrontShellSchema,
} from "@repo/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

export const storefrontKeys = {
  all: ["storefront"] as const,
  shell: () => [...storefrontKeys.all, "shell"] as const,
  home: () => [...storefrontKeys.all, "home"] as const,
  collections: (page: number, limit?: number) =>
    [...storefrontKeys.all, "collections", page, limit ?? "default"] as const,
  category: (slug: string) => [...storefrontKeys.all, "category", slug] as const,
  offer: (slug: string) => [...storefrontKeys.all, "offer", slug] as const,
  product: (slug: string, variant?: string) =>
    [...storefrontKeys.all, "product", slug, variant ?? "default"] as const,
  search: (query: string) => [...storefrontKeys.all, "search", query] as const,
};

export function useStorefrontShell() {
  return useQuery<StorefrontShell>({
    queryKey: storefrontKeys.shell(),
    queryFn: () =>
      api.get("/storefront/shell", {
        schema: storefrontShellSchema,
      }),
    staleTime: 1000 * 60 * 5,
  });
}

export function useStorefrontHome() {
  return useQuery<StorefrontHome>({
    queryKey: storefrontKeys.home(),
    queryFn: () =>
      api.get("/storefront/home", {
        schema: storefrontHomeSchema,
      }),
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontCollections(page = 1, limit?: number) {
  return useQuery<StorefrontCollectionsDirectory>({
    queryKey: storefrontKeys.collections(page, limit),
    queryFn: () =>
      api.get("/storefront/collections", {
        query: limit ? { page, limit } : { page },
        schema: storefrontCollectionsDirectorySchema,
      }),
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontCategory(slug: string, enabled = true) {
  return useQuery<StorefrontCategoryCatalog>({
    queryKey: storefrontKeys.category(slug),
    queryFn: () =>
      api.get(`/storefront/categories/${encodeURIComponent(slug)}`, {
        schema: storefrontCategoryCatalogSchema,
      }),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontOffer(slug: string, enabled = true) {
  return useQuery<StorefrontOfferDetail>({
    queryKey: storefrontKeys.offer(slug),
    queryFn: () =>
      api.get(`/storefront/offers/${encodeURIComponent(slug)}`, {
        schema: storefrontOfferDetailSchema,
      }),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontProduct(
  slug: string,
  variant?: string,
  enabled = true,
) {
  return useQuery<StorefrontProductDetail>({
    queryKey: storefrontKeys.product(slug, variant),
    queryFn: () =>
      api.get(`/storefront/products/${encodeURIComponent(slug)}`, {
        query: variant ? { variant } : undefined,
        schema: storefrontProductDetailSchema,
      }),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontSearch(query: string, enabled = true) {
  return useQuery<StorefrontSearch>({
    queryKey: storefrontKeys.search(query),
    queryFn: () =>
      api.get("/storefront/search", {
        query: { q: query },
        schema: storefrontSearchSchema,
      }),
    enabled,
    staleTime: 1000 * 30,
  });
}

export async function uploadStorefrontReviewMedia(
  file: File,
): Promise<StorefrontReviewUploadResult> {
  if (file.size <= 0) {
    throw new ApiError("Selected image file is empty.", 400, "VALIDATION_FAILED");
  }
  if (file.size > STOREFRONT_REVIEW_LIMITS.MAX_IMAGE_BYTES) {
    throw new ApiError(
      "Attached image exceeds the 5 MB limit.",
      413,
      "VALIDATION_FAILED",
    );
  }
  const formData = new FormData();
  formData.append("file", file);
  return api.post<StorefrontReviewUploadResult>(
    "/storefront/reviews/media",
    formData,
    {
      schema: storefrontReviewUploadResultSchema,
    },
  );
}

export function useSubmitStorefrontReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    CreateStorefrontReviewResponse,
    Error,
    CreateStorefrontReviewInput
  >({
    mutationFn: (input) =>
      api.post<CreateStorefrontReviewResponse>("/storefront/reviews", input, {
        schema: createStorefrontReviewResponseSchema,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: storefrontKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
    },
  });
}

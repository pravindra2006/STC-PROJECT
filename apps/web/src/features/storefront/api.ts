import {
  type CreateStorefrontReviewInput,
  type CreateStorefrontReviewResponse,
  STOREFRONT_REVIEW_LIMITS,
  type StorefrontCategoryCatalog,
  type StorefrontCategorySecondary,
  type StorefrontCollectionsDirectory,
  type StorefrontHome,
  type StorefrontHomeSectionsResponse,
  type StorefrontOfferDetail,
  type StorefrontProductDetail,
  type StorefrontProductSecondary,
  type StorefrontReviewUploadResult,
  type StorefrontSearch,
  type StorefrontShell,
  createStorefrontReviewResponseSchema,
  storefrontCategoryCatalogSchema,
  storefrontCategorySecondarySchema,
  storefrontCollectionsDirectorySchema,
  storefrontHomeSchema,
  storefrontOfferDetailSchema,
  storefrontProductDetailSchema,
  storefrontProductSecondarySchema,
  storefrontReviewUploadResultSchema,
  storefrontSearchSchema,
  storefrontShellSchema,
} from "@repo/shared";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api, fetchBatchedHomeSection } from "@/lib/api";
import { ApiError } from "@/lib/api/errors";

export const storefrontKeys = {
  all: ["storefront"] as const,
  shell: () => [...storefrontKeys.all, "shell"] as const,
  home: (band: "above" | "all" = "all") => [...storefrontKeys.all, "home", band] as const,
  homeSection: (sectionKey: string) =>
    [...storefrontKeys.all, "homeSection", sectionKey] as const,
  collections: (page: number, limit?: number) =>
    [...storefrontKeys.all, "collections", page, limit ?? "default"] as const,
  collectionsInfinite: (limit: number) =>
    [...storefrontKeys.all, "collections-infinite", limit] as const,
  category: (slug: string, part: "core" | "all" = "all") =>
    [...storefrontKeys.all, "category", slug, part] as const,
  categorySecondary: (slug: string) =>
    [...storefrontKeys.all, "category-secondary", slug] as const,
  offer: (slug: string) => [...storefrontKeys.all, "offer", slug] as const,
  product: (slug: string, variant?: string, part: "core" | "all" = "all") =>
    [...storefrontKeys.all, "product", slug, variant ?? "default", part] as const,
  productSecondary: (slug: string) =>
    [...storefrontKeys.all, "product-secondary", slug] as const,
  search: (query: string) => [...storefrontKeys.all, "search", query] as const,
};

export function useStorefrontShell(options: { enabled?: boolean } = {}) {
  return useQuery<StorefrontShell>({
    queryKey: storefrontKeys.shell(),
    enabled: options.enabled ?? true,
    queryFn: () =>
      api.get("/storefront/shell", {
        schema: storefrontShellSchema,
      }),
    staleTime: 1000 * 60 * 5,
  });
}

export function useStorefrontHome(options: { band?: "above" | "all" } = {}) {
  const band = options.band ?? "all";
  return useQuery<StorefrontHome>({
    queryKey: storefrontKeys.home(band),
    queryFn: () =>
      api.get("/storefront/home", {
        query: band === "above" ? { band: "above" } : undefined,
        schema: storefrontHomeSchema,
      }),
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Loads a single below-the-fold home section via `fetchBatchedHomeSection`, compacting
 * simultaneous viewport-adjacent mounts into a single `/storefront/home/sections?keys=...` call.
 */
export function useStorefrontHomeSection(sectionKey: string, enabled = true) {
  return useQuery<StorefrontHomeSectionsResponse>({
    queryKey: storefrontKeys.homeSection(sectionKey),
    enabled: Boolean(sectionKey) && enabled,
    queryFn: () => fetchBatchedHomeSection(sectionKey),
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

export function useInfiniteStorefrontCollections(limit = 12) {
  return useInfiniteQuery<StorefrontCollectionsDirectory>({
    queryKey: storefrontKeys.collectionsInfinite(limit),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      api.get("/storefront/collections", {
        query: { page: typeof pageParam === "number" ? pageParam : 1, limit },
        schema: storefrontCollectionsDirectorySchema,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages
        ? lastPage.pagination.page + 1
        : undefined,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontCategory(slug: string, enabled = true) {
  return useQuery<StorefrontCategoryCatalog>({
    queryKey: storefrontKeys.category(slug, "all"),
    queryFn: () =>
      api.get(`/storefront/categories/${encodeURIComponent(slug)}`, {
        schema: storefrontCategoryCatalogSchema,
      }),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontCategoryCore(slug: string, enabled = true) {
  return useQuery<StorefrontCategoryCatalog>({
    queryKey: storefrontKeys.category(slug, "core"),
    queryFn: () =>
      api.get(`/storefront/categories/${encodeURIComponent(slug)}`, {
        query: { part: "core" },
        schema: storefrontCategoryCatalogSchema,
      }),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontCategorySecondary(slug: string, enabled = true) {
  return useQuery<StorefrontCategorySecondary>({
    queryKey: storefrontKeys.categorySecondary(slug),
    queryFn: () =>
      api.get(`/storefront/categories/${encodeURIComponent(slug)}/secondary`, {
        schema: storefrontCategorySecondarySchema,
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
    queryKey: storefrontKeys.product(slug, variant, "all"),
    queryFn: () =>
      api.get(`/storefront/products/${encodeURIComponent(slug)}`, {
        query: variant ? { variant } : undefined,
        schema: storefrontProductDetailSchema,
      }),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontProductCore(
  slug: string,
  variant?: string,
  enabled = true,
) {
  return useQuery<StorefrontProductDetail>({
    queryKey: storefrontKeys.product(slug, variant, "core"),
    queryFn: () =>
      api.get(`/storefront/products/${encodeURIComponent(slug)}`, {
        query: variant ? { variant, part: "core" } : { part: "core" },
        schema: storefrontProductDetailSchema,
      }),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useStorefrontProductSecondary(slug: string, enabled = true) {
  return useQuery<StorefrontProductSecondary>({
    queryKey: storefrontKeys.productSecondary(slug),
    queryFn: () =>
      api.get(`/storefront/products/${encodeURIComponent(slug)}/secondary`, {
        schema: storefrontProductSecondarySchema,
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

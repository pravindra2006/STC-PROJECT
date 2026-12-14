import {
  type CreateStorefrontReviewInput,
  type MediaUploadResult,
  mediaUploadResultSchema,
  type StorefrontHomeAboveResponse,
  StorefrontHomeAboveResponseSchema,
  type StorefrontHomeSectionsResponse,
  type StorefrontProductDetailResponse,
  StorefrontProductDetailResponseSchema,
  type StorefrontProductDetailSecondaryResponse,
  StorefrontProductDetailSecondaryResponseSchema,
  type StorefrontProductsCatalogResponse,
  StorefrontProductsCatalogResponseSchema,
  type StorefrontProductsSecondaryResponse,
  StorefrontProductsSecondaryResponseSchema,
  type StorefrontReview,
  StorefrontReviewSchema,
  type StorefrontSearchResponse,
  StorefrontSearchResponseSchema,
  type StorefrontShellResponse,
  StorefrontShellResponseSchema,
} from "@repo/shared";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiFetch } from "@/lib/api/client";
import { fetchBatchedHomeSection } from "@/lib/api/section-batcher";

export const storefrontKeys = {
  all: ["storefront"] as const,
  shell: () => [...storefrontKeys.all, "shell"] as const,
  homeAbove: () => [...storefrontKeys.all, "home", "above"] as const,
  homeSection: (key: string) => [...storefrontKeys.all, "home", "section", key] as const,
  productsCatalog: () => [...storefrontKeys.all, "products", "catalog"] as const,
  productsSecondary: () => [...storefrontKeys.all, "products", "secondary"] as const,
  productDetail: (slug: string) => [...storefrontKeys.all, "product", slug] as const,
  productDetailSecondary: (slug: string) =>
    [...storefrontKeys.all, "product", slug, "secondary"] as const,
  search: (query: string) => [...storefrontKeys.all, "search", query] as const,
};

export function storefrontShellQueryOptions(options?: { enabled?: boolean }) {
  return queryOptions<StorefrontShellResponse>({
    queryKey: storefrontKeys.shell(),
    enabled: options?.enabled ?? true,
    staleTime: 120_000,
    queryFn: () =>
      api.get<StorefrontShellResponse>("/storefront/shell", {
        schema: StorefrontShellResponseSchema,
      }),
  });
}

export function useStorefrontShell(options?: { enabled?: boolean }) {
  return useQuery(storefrontShellQueryOptions(options));
}

export function useStorefrontHomeAbove() {
  return useQuery<StorefrontHomeAboveResponse>({
    queryKey: storefrontKeys.homeAbove(),
    staleTime: 120_000,
    queryFn: () =>
      api.get<StorefrontHomeAboveResponse>("/storefront/home", {
        schema: StorefrontHomeAboveResponseSchema,
      }),
  });
}

export function useStorefrontHomeSection(sectionKey: string, enabled = true) {
  return useQuery<StorefrontHomeSectionsResponse>({
    queryKey: storefrontKeys.homeSection(sectionKey),
    enabled,
    staleTime: 120_000,
    queryFn: () => fetchBatchedHomeSection(sectionKey),
  });
}

export function useStorefrontProductsCatalog() {
  return useQuery<StorefrontProductsCatalogResponse>({
    queryKey: storefrontKeys.productsCatalog(),
    staleTime: 120_000,
    queryFn: () =>
      api.get<StorefrontProductsCatalogResponse>("/storefront/products", {
        schema: StorefrontProductsCatalogResponseSchema,
      }),
  });
}

export function useStorefrontProductsSecondary(enabled = true) {
  return useQuery<StorefrontProductsSecondaryResponse>({
    queryKey: storefrontKeys.productsSecondary(),
    enabled,
    staleTime: 120_000,
    queryFn: () =>
      api.get<StorefrontProductsSecondaryResponse>("/storefront/products/secondary", {
        schema: StorefrontProductsSecondaryResponseSchema,
      }),
  });
}

export function useStorefrontProductDetail(slug: string) {
  return useQuery<StorefrontProductDetailResponse>({
    queryKey: storefrontKeys.productDetail(slug),
    enabled: Boolean(slug),
    staleTime: 120_000,
    queryFn: () =>
      api.get<StorefrontProductDetailResponse>(
        `/storefront/products/${encodeURIComponent(slug)}`,
        { schema: StorefrontProductDetailResponseSchema },
      ),
  });
}

export function useStorefrontProductDetailSecondary(slug: string, enabled = true) {
  return useQuery<StorefrontProductDetailSecondaryResponse>({
    queryKey: storefrontKeys.productDetailSecondary(slug),
    enabled: Boolean(slug) && enabled,
    staleTime: 120_000,
    queryFn: () =>
      api.get<StorefrontProductDetailSecondaryResponse>(
        `/storefront/products/${encodeURIComponent(slug)}/secondary`,
        { schema: StorefrontProductDetailSecondaryResponseSchema },
      ),
  });
}

export function useStorefrontSearch(query: string, enabled = true) {
  const normalized = query.trim();
  return useQuery<StorefrontSearchResponse>({
    queryKey: storefrontKeys.search(normalized),
    enabled,
    staleTime: 60_000,
    queryFn: () =>
      api.get<StorefrontSearchResponse>("/storefront/search", {
        query: normalized ? { q: normalized } : undefined,
        schema: StorefrontSearchResponseSchema,
      }),
  });
}

export async function uploadStorefrontReviewMedia(
  file: File,
  productId?: string,
): Promise<MediaUploadResult> {
  const form = new FormData();
  form.append("file", file);
  if (productId) form.append("productId", productId);

  return apiFetch<MediaUploadResult>("/storefront/reviews/media", {
    method: "POST",
    body: form,
    schema: mediaUploadResultSchema,
  });
}

export function useSubmitStorefrontReviewMutation() {
  const qc = useQueryClient();
  return useMutation<StorefrontReview, Error, CreateStorefrontReviewInput>({
    mutationFn: (input) =>
      api.post<StorefrontReview>("/storefront/reviews", input, {
        schema: StorefrontReviewSchema,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: storefrontKeys.all });
    },
  });
}

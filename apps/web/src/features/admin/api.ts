import {
  adminCategoryDetailSchema,
  adminCollectionDetailSchema,
  adminFaqSchema,
  adminOfferDetailSchema,
  adminOverviewStatsSchema,
  adminProductDetailSchema,
  adminReviewSchema,
  adminTabCountsSchema,
  adminUserSchema,
  announcementListSchema,
  announcementSchema,
  carouselSlideListSchema,
  carouselSlideSchema,
  categoryListResponseSchema,
  collectionListResponseSchema,
  deletedResultSchema,
  faqListResponseSchema,
  marqueeItemListSchema,
  marqueeItemSchema,
  mediaUploadResultSchema,
  navMenuGroupListSchema,
  navMenuGroupSchema,
  offerListResponseSchema,
  optionGroupListSchema,
  optionGroupSchema,
  pageConfigListSchema,
  pageConfigSchema,
  pageSectionSchema,
  productListResponseSchema,
  reviewListResponseSchema,
  siteSettingsSchema,
  socialLinkListSchema,
  socialLinkSchema,
  trustFactListSchema,
  trustFactSchema,
  userListResponseSchema,
  type AdminCategoryDetail,
  type AdminCollectionDetail,
  type AdminFaq,
  type AdminOfferDetail,
  type AdminOptionGroup,
  type AdminPageConfig,
  type AdminPageSection,
  type AdminProductDetail,
  type AdminReview,
  type AdminSiteSettings,
  type AdminUser,
  type AnnouncementListQuery,
  type FaqListQuery,
  type MarqueeListQuery,
  type MediaUploadResult,
  type OptionGroupListQuery,
  type ProductListQuery,
  type ReviewListQuery,
  type TrustFactListQuery,
  type UpdateSiteSettingsInput,
  type UpsertAnnouncementInput,
  type UpsertCarouselSlideInput,
  type UpsertCategoryInput,
  type UpsertCollectionInput,
  type UpsertFaqInput,
  type UpsertMarqueeItemInput,
  type UpsertNavMenuGroupInput,
  type UpsertOfferInput,
  type UpsertOptionGroupInput,
  type UpsertPageConfigInput,
  type UpsertPageSectionInput,
  type UpsertProductInput,
  type UpsertReviewInput,
  type UpsertSocialLinkInput,
  type UpsertTrustFactInput,
  type UserListQuery,
} from "@repo/shared";
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api, ApiError, toUserMessage } from "@/lib/api";

const NO_CACHE_HEADERS = { "X-No-Cache": "1" } as const;

export function toAdminErrorMessage(err: unknown): string {
  const base = toUserMessage(err);
  if (err instanceof ApiError && Array.isArray(err.details) && err.details.length > 0) {
    const first = err.details[0] as { path?: string; message?: string } | undefined;
    if (first?.message) {
      return first.path ? `${first.path}: ${first.message}` : first.message;
    }
  }
  return base;
}

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  tabCounts: () => [...adminKeys.all, "tabCounts"] as const,
  products: (q?: ProductListQuery) => [...adminKeys.all, "products", q ?? {}] as const,
  productDetail: (id: string) => [...adminKeys.all, "product", id] as const,
  categories: (q?: Record<string, string | number | undefined>) =>
    [...adminKeys.all, "categories", q ?? {}] as const,
  categoryDetail: (id: string) => [...adminKeys.all, "category", id] as const,
  collections: (q?: Record<string, string | number | undefined>) =>
    [...adminKeys.all, "collections", q ?? {}] as const,
  collectionDetail: (id: string) => [...adminKeys.all, "collection", id] as const,
  options: (q?: OptionGroupListQuery) => [...adminKeys.all, "options", q ?? {}] as const,
  offers: (q?: Record<string, string | number | undefined>) =>
    [...adminKeys.all, "offers", q ?? {}] as const,
  offerDetail: (id: string) => [...adminKeys.all, "offer", id] as const,
  pages: () => [...adminKeys.all, "pages"] as const,
  carousel: () => [...adminKeys.all, "carousel"] as const,
  navigation: (location?: string) =>
    [...adminKeys.all, "navigation", location ?? "ALL"] as const,
  announcements: (q?: AnnouncementListQuery) =>
    [...adminKeys.all, "announcements", q ?? {}] as const,
  marquees: (q?: MarqueeListQuery) => [...adminKeys.all, "marquees", q ?? {}] as const,
  trustFacts: (q?: TrustFactListQuery) =>
    [...adminKeys.all, "trustFacts", q ?? {}] as const,
  socialLinks: () => [...adminKeys.all, "socialLinks"] as const,
  reviews: (q?: ReviewListQuery) => [...adminKeys.all, "reviews", q ?? {}] as const,
  faqs: (q?: FaqListQuery) => [...adminKeys.all, "faqs", q ?? {}] as const,
  settings: () => [...adminKeys.all, "settings"] as const,
  users: (q?: UserListQuery) => [...adminKeys.all, "users", q ?? {}] as const,
};

// ── Media Upload Helper ──────────────────────────────────────────────────────

const ALLOWED_IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"];

export function validateAdminImageFile(file: File): {
  valid: boolean;
  error?: string;
  isSvg?: boolean;
} {
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  const isSvg = type === "image/svg+xml" || name.endsWith(".svg");
  const maxBytes = isSvg ? 2 * 1024 * 1024 : 15 * 1024 * 1024;
  if (file.size <= 0) return { valid: false, error: "Selected file is empty." };
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File exceeds max size (${isSvg ? "2 MB for SVG" : "15 MB"}).`,
    };
  }
  const hasAllowedExt = ALLOWED_IMAGE_EXT.some((ext) => name.endsWith(ext));
  if (!hasAllowedExt && !type.startsWith("image/")) {
    return {
      valid: false,
      error: "Unsupported format. Use JPG, PNG, WEBP, GIF, AVIF, or SVG.",
    };
  }
  return { valid: true, isSvg };
}

async function compressToWebP(file: File, quality = 0.82, maxDim = 1920): Promise<File> {
  if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
    return file;
  }
  if (file.type === "image/webp" && file.size < 300 * 1024) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas 2D context unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Failed to encode WebP image"));
            return;
          }
          const cleanName = file.name
            .replace(/\.[^/.]+$/, "")
            .replace(/[^a-zA-Z0-9_-]/g, "-");
          resolve(
            new File([blob], `${cleanName || "image"}.webp`, { type: "image/webp" }),
          );
        },
        "image/webp",
        quality,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image file"));
    };

    img.src = url;
  });
}

export async function uploadAdminMedia(
  entity: string,
  entityId: string,
  rawFile: File,
): Promise<MediaUploadResult> {
  const check = validateAdminImageFile(rawFile);
  if (!check.valid) throw new Error(check.error || "Invalid image file");

  const processed = await compressToWebP(rawFile);
  const formData = new FormData();
  formData.append("file", processed);
  formData.append("entity", entity);
  formData.append("entityId", entityId);

  return api.post<MediaUploadResult>("/admin/media/upload", formData, {
    headers: NO_CACHE_HEADERS,
    schema: mediaUploadResultSchema,
  });
}

export async function deleteAdminMediaByUrl(urlOrPath: string): Promise<void> {
  const match = urlOrPath.match(/\/api\/media\/([^/]+)\/([^/]+)\/([^/?#]+)/);
  if (!match) return;
  const [, entity, id, filename] = match;
  if (!entity || !id || !filename) return;
  await api.delete(`/admin/media/${entity}/${id}/${filename}`, {
    headers: NO_CACHE_HEADERS,
    schema: deletedResultSchema,
  });
}

// ── Stats & Tab Counts ───────────────────────────────────────────────────────

export const adminOverviewStatsQuery = () =>
  queryOptions({
    queryKey: adminKeys.stats(),
    queryFn: () =>
      api.get("/admin/stats/overview", {
        headers: NO_CACHE_HEADERS,
        schema: adminOverviewStatsSchema,
      }),
    staleTime: 20_000,
  });

export const adminTabCountsQuery = () =>
  queryOptions({
    queryKey: adminKeys.tabCounts(),
    queryFn: () =>
      api.get("/admin/stats/tab-counts", {
        headers: NO_CACHE_HEADERS,
        schema: adminTabCountsSchema,
      }),
    staleTime: 20_000,
  });

export const useAdminStats = () => useQuery(adminOverviewStatsQuery());
export const useAdminTabCounts = () => useQuery(adminTabCountsQuery());

// ── Products ─────────────────────────────────────────────────────────────────

export const useAdminProducts = (query: ProductListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.products(query),
    queryFn: () =>
      api.get("/admin/products", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: productListResponseSchema,
      }),
    placeholderData: keepPreviousData,
  });

export const useAdminProductDetail = (id: string | null) =>
  useQuery({
    queryKey: adminKeys.productDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: () =>
      api.get(`/admin/products/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: adminProductDetailSchema,
      }),
  });

export function useProductMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "products"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertProductInput) =>
      api.post<AdminProductDetail>("/admin/products", body, {
        headers: NO_CACHE_HEADERS,
        schema: adminProductDetailSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertProductInput }) =>
      api.put<AdminProductDetail>(`/admin/products/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminProductDetailSchema,
      }),
    onSuccess: (_data, vars) => {
      invalidate();
      void qc.invalidateQueries({ queryKey: adminKeys.productDetail(vars.id) });
    },
  });

  const quickPatch = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: {
        status?: "DRAFT" | "ACTIVE" | "ARCHIVED";
        isFeatured?: boolean;
        isBestseller?: boolean;
        isNew?: boolean;
        showInCartCrossSell?: boolean;
      };
    }) =>
      api.patch<AdminProductDetail>(`/admin/products/${id}/quick`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminProductDetailSchema,
      }),
    onSuccess: (_data, vars) => {
      invalidate();
      void qc.invalidateQueries({ queryKey: adminKeys.productDetail(vars.id) });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/products/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, quickPatch, remove };
}

// ── Categories ───────────────────────────────────────────────────────────────

export const useAdminCategories = (
  query: Record<string, string | number | undefined> = {},
) =>
  useQuery({
    queryKey: adminKeys.categories(query),
    queryFn: () =>
      api.get("/admin/categories", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: categoryListResponseSchema,
      }),
    placeholderData: keepPreviousData,
  });

export const useAdminCategoryDetail = (id: string | null) =>
  useQuery({
    queryKey: adminKeys.categoryDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: () =>
      api.get(`/admin/categories/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: adminCategoryDetailSchema,
      }),
  });

export function useCategoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "categories"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertCategoryInput) =>
      api.post<AdminCategoryDetail>("/admin/categories", body, {
        headers: NO_CACHE_HEADERS,
        schema: adminCategoryDetailSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertCategoryInput }) =>
      api.put<AdminCategoryDetail>(`/admin/categories/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminCategoryDetailSchema,
      }),
    onSuccess: (_d, vars) => {
      invalidate();
      void qc.invalidateQueries({ queryKey: adminKeys.categoryDetail(vars.id) });
    },
  });

  const quickPatch = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: {
        showInHeader?: boolean;
        showInRituals?: boolean;
        showInSearch?: boolean;
        isActive?: boolean;
      };
    }) =>
      api.patch<AdminCategoryDetail>(`/admin/categories/${id}/quick`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminCategoryDetailSchema,
      }),
    onSuccess: (_d, vars) => {
      invalidate();
      void qc.invalidateQueries({ queryKey: adminKeys.categoryDetail(vars.id) });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/categories/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, quickPatch, remove };
}

// ── Collections ──────────────────────────────────────────────────────────────

export const useAdminCollections = (
  query: Record<string, string | number | undefined> = {},
) =>
  useQuery({
    queryKey: adminKeys.collections(query),
    queryFn: () =>
      api.get("/admin/collections", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: collectionListResponseSchema,
      }),
    placeholderData: keepPreviousData,
  });

export const useAdminCollectionDetail = (id: string | null) =>
  useQuery({
    queryKey: adminKeys.collectionDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: () =>
      api.get(`/admin/collections/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: adminCollectionDetailSchema,
      }),
  });

export function useCollectionMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "collections"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertCollectionInput) =>
      api.post<AdminCollectionDetail>("/admin/collections", body, {
        headers: NO_CACHE_HEADERS,
        schema: adminCollectionDetailSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertCollectionInput }) =>
      api.put<AdminCollectionDetail>(`/admin/collections/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminCollectionDetailSchema,
      }),
    onSuccess: (_d, vars) => {
      invalidate();
      void qc.invalidateQueries({ queryKey: adminKeys.collectionDetail(vars.id) });
    },
  });

  const quickPatch = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { showInDirectory?: boolean; isFeatured?: boolean; isActive?: boolean };
    }) =>
      api.patch<AdminCollectionDetail>(`/admin/collections/${id}/quick`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminCollectionDetailSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/collections/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, quickPatch, remove };
}

// ── Options ──────────────────────────────────────────────────────────────────

export const useAdminOptions = (query: OptionGroupListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.options(query),
    queryFn: () =>
      api.get("/admin/options", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: optionGroupListSchema,
      }),
    placeholderData: keepPreviousData,
  });

export function useOptionMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "options"] });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertOptionGroupInput) =>
      api.post<AdminOptionGroup>("/admin/options", body, {
        headers: NO_CACHE_HEADERS,
        schema: optionGroupSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertOptionGroupInput }) =>
      api.put<AdminOptionGroup>(`/admin/options/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: optionGroupSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/options/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

// ── Offers ───────────────────────────────────────────────────────────────────

export const useAdminOffers = (query: Record<string, string | number | undefined> = {}) =>
  useQuery({
    queryKey: adminKeys.offers(query),
    queryFn: () =>
      api.get("/admin/offers", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: offerListResponseSchema,
      }),
    placeholderData: keepPreviousData,
  });

export const useAdminOfferDetail = (id: string | null) =>
  useQuery({
    queryKey: adminKeys.offerDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: () =>
      api.get(`/admin/offers/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: adminOfferDetailSchema,
      }),
  });

export function useOfferMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "offers"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertOfferInput) =>
      api.post<AdminOfferDetail>("/admin/offers", body, {
        headers: NO_CACHE_HEADERS,
        schema: adminOfferDetailSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertOfferInput }) =>
      api.put<AdminOfferDetail>(`/admin/offers/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminOfferDetailSchema,
      }),
    onSuccess: (_d, vars) => {
      invalidate();
      void qc.invalidateQueries({ queryKey: adminKeys.offerDetail(vars.id) });
    },
  });

  const quickPatch = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch<AdminOfferDetail>(
        `/admin/offers/${id}/quick`,
        { isActive },
        { headers: NO_CACHE_HEADERS, schema: adminOfferDetailSchema },
      ),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/offers/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, quickPatch, remove };
}

// ── Pages, Sections, Carousel, Navigation ────────────────────────────────────

export const useAdminPages = () =>
  useQuery({
    queryKey: adminKeys.pages(),
    queryFn: () =>
      api.get("/admin/pages", {
        headers: NO_CACHE_HEADERS,
        schema: pageConfigListSchema,
      }),
  });

export function usePageMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: adminKeys.pages() });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const createPage = useMutation({
    mutationFn: (body: UpsertPageConfigInput) =>
      api.post<AdminPageConfig>("/admin/pages", body, {
        headers: NO_CACHE_HEADERS,
        schema: pageConfigSchema,
      }),
    onSuccess: invalidate,
  });

  const updatePage = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertPageConfigInput }) =>
      api.put<AdminPageConfig>(`/admin/pages/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: pageConfigSchema,
      }),
    onSuccess: invalidate,
  });

  const deletePage = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/pages/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  const createSection = useMutation({
    mutationFn: (body: UpsertPageSectionInput) =>
      api.post<AdminPageSection>("/admin/sections", body, {
        headers: NO_CACHE_HEADERS,
        schema: pageSectionSchema,
      }),
    onSuccess: invalidate,
  });

  const updateSection = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertPageSectionInput }) =>
      api.put<AdminPageSection>(`/admin/sections/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: pageSectionSchema,
      }),
    onSuccess: invalidate,
  });

  const deleteSection = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/sections/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return {
    createPage,
    updatePage,
    deletePage,
    createSection,
    updateSection,
    deleteSection,
  };
}

export const useAdminCarousel = () =>
  useQuery({
    queryKey: adminKeys.carousel(),
    queryFn: () =>
      api.get("/admin/carousel", {
        headers: NO_CACHE_HEADERS,
        schema: carouselSlideListSchema,
      }),
  });

export function useCarouselMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: adminKeys.carousel() });
    void qc.invalidateQueries({ queryKey: adminKeys.pages() });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertCarouselSlideInput) =>
      api.post("/admin/carousel", body, {
        headers: NO_CACHE_HEADERS,
        schema: carouselSlideSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertCarouselSlideInput }) =>
      api.put(`/admin/carousel/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: carouselSlideSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/carousel/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export const useAdminNavigation = (location?: string) =>
  useQuery({
    queryKey: adminKeys.navigation(location),
    queryFn: () =>
      api.get("/admin/navigation", {
        query: location ? { location } : undefined,
        headers: NO_CACHE_HEADERS,
        schema: navMenuGroupListSchema,
      }),
  });

export function useNavigationMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "navigation"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertNavMenuGroupInput) =>
      api.post("/admin/navigation", body, {
        headers: NO_CACHE_HEADERS,
        schema: navMenuGroupSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertNavMenuGroupInput }) =>
      api.put(`/admin/navigation/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: navMenuGroupSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/navigation/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

// ── Announcements, Marquees, Trust Facts, Social Links, Settings ─────────────

export const useAdminAnnouncements = (query: AnnouncementListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.announcements(query),
    queryFn: () =>
      api.get("/admin/announcements", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: announcementListSchema,
      }),
    placeholderData: keepPreviousData,
  });

export function useAnnouncementMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "announcements"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertAnnouncementInput) =>
      api.post("/admin/announcements", body, {
        headers: NO_CACHE_HEADERS,
        schema: announcementSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertAnnouncementInput }) =>
      api.put(`/admin/announcements/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: announcementSchema,
      }),
    onSuccess: invalidate,
  });

  const quickPatch = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(
        `/admin/announcements/${id}/quick`,
        { isActive },
        { headers: NO_CACHE_HEADERS, schema: announcementSchema },
      ),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/announcements/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, quickPatch, remove };
}

export const useAdminMarquees = (query: MarqueeListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.marquees(query),
    queryFn: () =>
      api.get("/admin/marquees", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: marqueeItemListSchema,
      }),
    placeholderData: keepPreviousData,
  });

export function useMarqueeMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "marquees"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertMarqueeItemInput) =>
      api.post("/admin/marquees", body, {
        headers: NO_CACHE_HEADERS,
        schema: marqueeItemSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertMarqueeItemInput }) =>
      api.put(`/admin/marquees/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: marqueeItemSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/marquees/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export const useAdminTrustFacts = (query: TrustFactListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.trustFacts(query),
    queryFn: () =>
      api.get("/admin/trust-facts", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: trustFactListSchema,
      }),
    placeholderData: keepPreviousData,
  });

export function useTrustFactMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "trustFacts"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertTrustFactInput) =>
      api.post("/admin/trust-facts", body, {
        headers: NO_CACHE_HEADERS,
        schema: trustFactSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertTrustFactInput }) =>
      api.put(`/admin/trust-facts/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: trustFactSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/trust-facts/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export const useAdminSocialLinks = () =>
  useQuery({
    queryKey: adminKeys.socialLinks(),
    queryFn: () =>
      api.get("/admin/social-links", {
        headers: NO_CACHE_HEADERS,
        schema: socialLinkListSchema,
      }),
  });

export function useSocialLinkMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: adminKeys.socialLinks() });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertSocialLinkInput) =>
      api.post("/admin/social-links", body, {
        headers: NO_CACHE_HEADERS,
        schema: socialLinkSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertSocialLinkInput }) =>
      api.put(`/admin/social-links/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: socialLinkSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/social-links/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export const useAdminSiteSettings = () =>
  useQuery({
    queryKey: adminKeys.settings(),
    queryFn: () =>
      api.get("/admin/settings", {
        headers: NO_CACHE_HEADERS,
        schema: siteSettingsSchema,
      }),
  });

export function useSiteSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateSiteSettingsInput) =>
      api.put<AdminSiteSettings>("/admin/settings", body, {
        headers: NO_CACHE_HEADERS,
        schema: siteSettingsSchema,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.settings() });
      void qc.invalidateQueries({ queryKey: ["storefront"] });
    },
  });
}

// ── Reviews, FAQs, Users ─────────────────────────────────────────────────────

export const useAdminReviews = (query: ReviewListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.reviews(query),
    queryFn: () =>
      api.get("/admin/reviews", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: reviewListResponseSchema,
      }),
    placeholderData: keepPreviousData,
  });

export function useReviewMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "reviews"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertReviewInput) =>
      api.post<AdminReview>("/admin/reviews", body, {
        headers: NO_CACHE_HEADERS,
        schema: adminReviewSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertReviewInput }) =>
      api.put<AdminReview>(`/admin/reviews/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminReviewSchema,
      }),
    onSuccess: invalidate,
  });

  const quickPatch = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { isApproved?: boolean; isFeatured?: boolean; isVerified?: boolean };
    }) =>
      api.patch<AdminReview>(`/admin/reviews/${id}/quick`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminReviewSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/reviews/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, quickPatch, remove };
}

export const useAdminFaqs = (query: FaqListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.faqs(query),
    queryFn: () =>
      api.get("/admin/faqs", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: faqListResponseSchema,
      }),
    placeholderData: keepPreviousData,
  });

export function useFaqMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "faqs"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const create = useMutation({
    mutationFn: (body: UpsertFaqInput) =>
      api.post<AdminFaq>("/admin/faqs", body, {
        headers: NO_CACHE_HEADERS,
        schema: adminFaqSchema,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertFaqInput }) =>
      api.put<AdminFaq>(`/admin/faqs/${id}`, body, {
        headers: NO_CACHE_HEADERS,
        schema: adminFaqSchema,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/faqs/${id}`, {
        headers: NO_CACHE_HEADERS,
        schema: deletedResultSchema,
      }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export const useAdminUsers = (query: UserListQuery = {}) =>
  useQuery({
    queryKey: adminKeys.users(query),
    queryFn: () =>
      api.get("/admin/users", {
        query,
        headers: NO_CACHE_HEADERS,
        schema: userListResponseSchema,
      }),
    placeholderData: keepPreviousData,
  });

export function useUserMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: adminKeys.tabCounts() });
    void qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: "USER" | "ADMIN" }) =>
      api.patch<AdminUser>(
        `/admin/users/${id}/role`,
        { role },
        { headers: NO_CACHE_HEADERS, schema: adminUserSchema },
      ),
    onSuccess: invalidate,
  });

  return { updateRole };
}

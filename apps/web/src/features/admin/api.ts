import type {
  AdminAnnouncementRecord,
  AdminAnnouncementUpsertInput,
  AdminCategoryRecord,
  AdminCategoryUpsertInput,
  AdminFaqRecord,
  AdminFaqUpsertInput,
  AdminFooterLinkRecord,
  AdminFooterLinkUpsertInput,
  AdminHeroSlideRecord,
  AdminHeroSlideUpsertInput,
  AdminHomepageBundle,
  AdminHomeSectionRecord,
  AdminHomeSectionUpdateInput,
  AdminMarqueeItemRecord,
  AdminMarqueeItemUpsertInput,
  AdminOfferRecord,
  AdminOfferUpsertInput,
  AdminProductDetail,
  AdminProductListItem,
  AdminProductStatus,
  AdminProductUpsertInput,
  AdminReviewRecord,
  AdminReviewUpdateInput,
  AdminScentPlaceRecord,
  AdminScentPlaceUpsertInput,
  AdminSiteSettingsUpdateInput,
  AdminSocialLinkRecord,
  AdminSocialLinkUpsertInput,
  AdminStatsOverview,
  AdminTabCounts,
  AdminTrustFactRecord,
  AdminTrustFactUpsertInput,
  AdminUserRecord,
  MediaUploadResult,
  Role,
  StorefrontSiteSettings,
} from "@repo/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, toUserMessage } from "@/lib/api";
import { storefrontKeys } from "@/features/storefront";

const ADMIN_HEADERS = { "X-No-Cache": "1" } as const;

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  products: () => [...adminKeys.all, "products"] as const,
  productDetail: (id: string) => [...adminKeys.all, "products", id] as const,
  categories: () => [...adminKeys.all, "categories"] as const,
  offers: () => [...adminKeys.all, "offers"] as const,
  homepage: () => [...adminKeys.all, "homepage"] as const,
  settings: () => [...adminKeys.all, "settings"] as const,
  reviews: () => [...adminKeys.all, "reviews"] as const,
  faqs: () => [...adminKeys.all, "faqs"] as const,
  users: () => [...adminKeys.all, "users"] as const,
};

const SAFE_ADMIN_MESSAGES: ReadonlyArray<readonly [RegExp, string]> = [
  [/already exists|different name|different web link/i, "An item with that name already exists. Please use a slightly different name."],
  [/already used by/i, "That pack item code is already used by another product. Please enter a unique code."],
  [/primary category for/i, ""],
  [/selected category no longer exists/i, "One or more selected categories no longer exist. Please refresh and choose a valid category."],
  [/replacement category/i, "Please choose a valid replacement category before deleting."],
  [/cannot be updated or removed|in use|connected/i, "This item is linked to other items and cannot be deleted yet."],
  [/too large|under 18 mb/i, "That file or entry is too large. Please try a smaller photo or shorter description."],
  [/valid date/i, "Please enter a valid date."],
  [/cannot remove your own/i, "You cannot remove your own store administrator access."],
  [/which product this question/i, "Please select which product this question belongs to."],
  [/valid photo|different image|image file/i, "Please choose a valid photo (JPG, PNG, WEBP, or SVG)."],
];

export function toAdminErrorMessage(err: unknown): string {
  const safeBase = toUserMessage(err);
  if (err && typeof err === "object" && "message" in err) {
    const rawMsg = String((err as { message?: unknown }).message ?? "").trim();
    for (const [pattern, friendly] of SAFE_ADMIN_MESSAGES) {
      if (pattern.test(rawMsg)) {
        return friendly || rawMsg;
      }
    }
    if (
      rawMsg.length > 0 &&
      rawMsg.length <= 220 &&
      !/prisma|sql|stack|select\s|insert\s|update\s|delete\s|database|postgres|redis/i.test(rawMsg)
    ) {
      if (
        err instanceof Error &&
        "status" in err &&
        typeof (err as { status?: unknown }).status === "number"
      ) {
        const status = (err as { status: number }).status;
        if (status === 400 || status === 404 || status === 409 || status === 422 || status === 429) {
          return rawMsg;
        }
      }
    }
  }
  return safeBase;
}

function adminGet<T>(path: string): Promise<T> {
  return apiFetch<T>(`/admin${path}`, {
    method: "GET",
    headers: ADMIN_HEADERS,
  });
}

function adminMutate<T>(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<T> {
  return apiFetch<T>(`/admin${path}`, {
    method,
    headers: ADMIN_HEADERS,
    ...(body !== undefined ? { body } : {}),
  });
}

function useInvalidateAdmin(keys: readonly (readonly unknown[])[]) {
  const qc = useQueryClient();
  return () => {
    for (const key of keys) {
      void qc.invalidateQueries({ queryKey: key });
    }
    void qc.invalidateQueries({ queryKey: adminKeys.stats() });
    void qc.invalidateQueries({ queryKey: storefrontKeys.all });
  };
}

// ============================================================================
// STATS & MEDIA UPLOAD
// ============================================================================

export function useAdminStats() {
  return useQuery<AdminStatsOverview>({
    queryKey: adminKeys.stats(),
    staleTime: 10_000,
    queryFn: () => adminGet<AdminStatsOverview>("/stats/overview"),
  });
}

export function useAdminTabCounts(): { data: Partial<AdminTabCounts> | undefined } {
  const { data } = useAdminStats();
  return { data: data?.tabCounts };
}

const ALLOWED_IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"];

export function validateAdminImageFile(file: File): { valid: boolean; error?: string } {
  const lower = file.name.toLowerCase();
  if (!ALLOWED_IMAGE_EXT.some((ext) => lower.endsWith(ext))) {
    return { valid: false, error: "Unsupported format. Upload JPG, PNG, WEBP, AVIF, or SVG." };
  }
  const maxBytes = lower.endsWith(".svg") ? 2 * 1024 * 1024 : 15 * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, error: "File exceeds size limit." };
  }
  return { valid: true };
}

export async function uploadAdminMedia(
  entity: string,
  entityId: string,
  file: File,
): Promise<MediaUploadResult> {
  const form = new FormData();
  form.append("file", file);
  form.append("entity", entity);
  form.append("entityId", entityId);

  return apiFetch<MediaUploadResult>("/admin/media/upload", {
    method: "POST",
    headers: ADMIN_HEADERS,
    body: form,
  });
}

export async function deleteAdminMediaByUrl(url: string): Promise<void> {
  const match = /^\/api\/media\/([^/]+)\/([^/]+)\/([^/]+)$/.exec(url.trim());
  if (!match) return;
  const [, entity, id, filename] = match;
  if (!entity || !id || !filename) return;
  await adminMutate("DELETE", `/media/${entity}/${id}/${filename}`);
}

// ============================================================================
// PRODUCTS & CATEGORIES
// ============================================================================

export function useAdminProducts() {
  return useQuery<{ items: AdminProductListItem[] }>({
    queryKey: adminKeys.products(),
    queryFn: () => adminGet<{ items: AdminProductListItem[] }>("/catalog/products"),
  });
}

export function useAdminProductDetail(id: string | null) {
  return useQuery<AdminProductDetail>({
    queryKey: adminKeys.productDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: () => adminGet<AdminProductDetail>(`/catalog/products/${id}`),
  });
}

export function useSaveAdminProduct() {
  const invalidate = useInvalidateAdmin([adminKeys.products()]);
  const qc = useQueryClient();
  return useMutation<
    AdminProductDetail,
    Error,
    { id?: string; input: AdminProductUpsertInput }
  >({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminProductDetail>("PUT", `/catalog/products/${id}`, input)
        : adminMutate<AdminProductDetail>("POST", "/catalog/products", input),
    onSuccess: (saved) => {
      invalidate();
      void qc.invalidateQueries({ queryKey: adminKeys.productDetail(saved.id) });
    },
  });
}

export function useQuickPatchAdminProduct() {
  const invalidate = useInvalidateAdmin([adminKeys.products()]);
  return useMutation<
    AdminProductListItem,
    Error,
    {
      id: string;
      patch: { status?: AdminProductStatus; isBestseller?: boolean; showOnHome?: boolean };
    }
  >({
    mutationFn: ({ id, patch }) =>
      adminMutate<AdminProductListItem>("PATCH", `/catalog/products/${id}/quick`, patch),
    onSuccess: invalidate,
  });
}

export function useDeleteAdminProduct() {
  const invalidate = useInvalidateAdmin([adminKeys.products()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/catalog/products/${id}`),
    onSuccess: invalidate,
  });
}

export function useAdminCategories() {
  return useQuery<{ items: AdminCategoryRecord[] }>({
    queryKey: adminKeys.categories(),
    queryFn: () => adminGet<{ items: AdminCategoryRecord[] }>("/catalog/categories"),
  });
}

export function useSaveAdminCategory() {
  const invalidate = useInvalidateAdmin([adminKeys.categories(), adminKeys.products()]);
  return useMutation<
    AdminCategoryRecord,
    Error,
    { id?: string; input: AdminCategoryUpsertInput }
  >({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminCategoryRecord>("PUT", `/catalog/categories/${id}`, input)
        : adminMutate<AdminCategoryRecord>("POST", "/catalog/categories", input),
    onSuccess: invalidate,
  });
}

export function useQuickPatchAdminCategory() {
  const invalidate = useInvalidateAdmin([adminKeys.categories()]);
  return useMutation<
    AdminCategoryRecord,
    Error,
    { id: string; patch: { isActive?: boolean; showInHeader?: boolean; showOnHome?: boolean } }
  >({
    mutationFn: ({ id, patch }) =>
      adminMutate<AdminCategoryRecord>("PATCH", `/catalog/categories/${id}/quick`, patch),
    onSuccess: invalidate,
  });
}

export function useDeleteAdminCategory() {
  const invalidate = useInvalidateAdmin([adminKeys.categories(), adminKeys.products()]);
  return useMutation<
    { deleted: true; id: string },
    Error,
    { id: string; reassignTo?: string } | string
  >({
    mutationFn: (arg) => {
      const id = typeof arg === "string" ? arg : arg.id;
      const reassignTo = typeof arg === "string" ? undefined : arg.reassignTo;
      const query = reassignTo ? `?reassignTo=${encodeURIComponent(reassignTo)}` : "";
      return adminMutate("DELETE", `/catalog/categories/${id}${query}`);
    },
    onSuccess: invalidate,
  });
}

// ============================================================================
// CART OFFERS
// ============================================================================

export function useAdminOffers() {
  return useQuery<{ items: AdminOfferRecord[] }>({
    queryKey: adminKeys.offers(),
    queryFn: () => adminGet<{ items: AdminOfferRecord[] }>("/offers"),
  });
}

export function useSaveAdminOffer() {
  const invalidate = useInvalidateAdmin([adminKeys.offers()]);
  return useMutation<AdminOfferRecord, Error, { id?: string; input: AdminOfferUpsertInput }>({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminOfferRecord>("PUT", `/offers/${id}`, input)
        : adminMutate<AdminOfferRecord>("POST", "/offers", input),
    onSuccess: invalidate,
  });
}

export function useToggleAdminOffer() {
  const invalidate = useInvalidateAdmin([adminKeys.offers()]);
  return useMutation<AdminOfferRecord, Error, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }) =>
      adminMutate<AdminOfferRecord>("PATCH", `/offers/${id}/quick`, { isActive }),
    onSuccess: invalidate,
  });
}

export function useDeleteAdminOffer() {
  const invalidate = useInvalidateAdmin([adminKeys.offers()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/offers/${id}`),
    onSuccess: invalidate,
  });
}

// ============================================================================
// HOMEPAGE & SETTINGS
// ============================================================================

export function useAdminHomepage() {
  return useQuery<AdminHomepageBundle>({
    queryKey: adminKeys.homepage(),
    queryFn: () => adminGet<AdminHomepageBundle>("/cms/homepage"),
  });
}

export function useSaveHeroSlide() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<AdminHeroSlideRecord, Error, { id?: string; input: AdminHeroSlideUpsertInput }>({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminHeroSlideRecord>("PUT", `/cms/hero-slides/${id}`, input)
        : adminMutate<AdminHeroSlideRecord>("POST", "/cms/hero-slides", input),
    onSuccess: invalidate,
  });
}

export function useDeleteHeroSlide() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/cms/hero-slides/${id}`),
    onSuccess: invalidate,
  });
}

export function useUpdateHomeSection() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<AdminHomeSectionRecord, Error, { key: string; input: AdminHomeSectionUpdateInput }>({
    mutationFn: ({ key, input }) =>
      adminMutate<AdminHomeSectionRecord>("PUT", `/cms/home-sections/${key}`, input),
    onSuccess: invalidate,
  });
}

export function useSaveAnnouncement() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<
    AdminAnnouncementRecord,
    Error,
    { id?: string; input: AdminAnnouncementUpsertInput }
  >({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminAnnouncementRecord>("PUT", `/cms/announcements/${id}`, input)
        : adminMutate<AdminAnnouncementRecord>("POST", "/cms/announcements", input),
    onSuccess: invalidate,
  });
}

export function useDeleteAnnouncement() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/cms/announcements/${id}`),
    onSuccess: invalidate,
  });
}

export function useSaveScentPlace() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<
    AdminScentPlaceRecord,
    Error,
    { id?: string; input: AdminScentPlaceUpsertInput }
  >({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminScentPlaceRecord>("PUT", `/cms/scent-places/${id}`, input)
        : adminMutate<AdminScentPlaceRecord>("POST", "/cms/scent-places", input),
    onSuccess: invalidate,
  });
}

export function useDeleteScentPlace() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/cms/scent-places/${id}`),
    onSuccess: invalidate,
  });
}

export function useSaveMarqueeItem() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<
    AdminMarqueeItemRecord,
    Error,
    { id?: string; input: AdminMarqueeItemUpsertInput }
  >({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminMarqueeItemRecord>("PUT", `/cms/marquee-items/${id}`, input)
        : adminMutate<AdminMarqueeItemRecord>("POST", "/cms/marquee-items", input),
    onSuccess: invalidate,
  });
}

export function useDeleteMarqueeItem() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/cms/marquee-items/${id}`),
    onSuccess: invalidate,
  });
}

export function useSaveTrustFact() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<AdminTrustFactRecord, Error, { id?: string; input: AdminTrustFactUpsertInput }>({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminTrustFactRecord>("PUT", `/cms/trust-facts/${id}`, input)
        : adminMutate<AdminTrustFactRecord>("POST", "/cms/trust-facts", input),
    onSuccess: invalidate,
  });
}

export function useDeleteTrustFact() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/cms/trust-facts/${id}`),
    onSuccess: invalidate,
  });
}

export function useSaveSocialLink() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<
    AdminSocialLinkRecord,
    Error,
    { id?: string; input: AdminSocialLinkUpsertInput }
  >({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminSocialLinkRecord>("PUT", `/cms/social-links/${id}`, input)
        : adminMutate<AdminSocialLinkRecord>("POST", "/cms/social-links", input),
    onSuccess: invalidate,
  });
}

export function useDeleteSocialLink() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/cms/social-links/${id}`),
    onSuccess: invalidate,
  });
}

export function useSaveFooterLink() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<
    AdminFooterLinkRecord,
    Error,
    { id?: string; input: AdminFooterLinkUpsertInput }
  >({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminFooterLinkRecord>("PUT", `/cms/footer-links/${id}`, input)
        : adminMutate<AdminFooterLinkRecord>("POST", "/cms/footer-links", input),
    onSuccess: invalidate,
  });
}

export function useDeleteFooterLink() {
  const invalidate = useInvalidateAdmin([adminKeys.homepage()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/cms/footer-links/${id}`),
    onSuccess: invalidate,
  });
}

export function useAdminSiteSettings() {
  return useQuery<StorefrontSiteSettings>({
    queryKey: adminKeys.settings(),
    queryFn: () => adminGet<StorefrontSiteSettings>("/cms/settings"),
  });
}

export function useUpdateAdminSiteSettings() {
  const invalidate = useInvalidateAdmin([adminKeys.settings()]);
  return useMutation<StorefrontSiteSettings, Error, AdminSiteSettingsUpdateInput>({
    mutationFn: (input) => adminMutate<StorefrontSiteSettings>("PUT", "/cms/settings", input),
    onSuccess: invalidate,
  });
}

// ============================================================================
// REVIEWS, FAQS & USERS
// ============================================================================

export function useAdminReviews() {
  return useQuery<{ items: AdminReviewRecord[] }>({
    queryKey: adminKeys.reviews(),
    queryFn: () => adminGet<{ items: AdminReviewRecord[] }>("/community/reviews"),
  });
}

export function useUpdateAdminReview() {
  const invalidate = useInvalidateAdmin([adminKeys.reviews(), adminKeys.products()]);
  return useMutation<AdminReviewRecord, Error, { id: string; input: AdminReviewUpdateInput }>({
    mutationFn: ({ id, input }) =>
      adminMutate<AdminReviewRecord>("PATCH", `/community/reviews/${id}`, input),
    onSuccess: invalidate,
  });
}

export function useDeleteAdminReview() {
  const invalidate = useInvalidateAdmin([adminKeys.reviews(), adminKeys.products()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/community/reviews/${id}`),
    onSuccess: invalidate,
  });
}

export function useAdminFaqs() {
  return useQuery<{ items: AdminFaqRecord[] }>({
    queryKey: adminKeys.faqs(),
    queryFn: () => adminGet<{ items: AdminFaqRecord[] }>("/community/faqs"),
  });
}

export function useSaveAdminFaq() {
  const invalidate = useInvalidateAdmin([adminKeys.faqs()]);
  return useMutation<AdminFaqRecord, Error, { id?: string; input: AdminFaqUpsertInput }>({
    mutationFn: ({ id, input }) =>
      id
        ? adminMutate<AdminFaqRecord>("PUT", `/community/faqs/${id}`, input)
        : adminMutate<AdminFaqRecord>("POST", "/community/faqs", input),
    onSuccess: invalidate,
  });
}

export function useDeleteAdminFaq() {
  const invalidate = useInvalidateAdmin([adminKeys.faqs()]);
  return useMutation<{ deleted: true; id: string }, Error, string>({
    mutationFn: (id) => adminMutate("DELETE", `/community/faqs/${id}`),
    onSuccess: invalidate,
  });
}

export function useAdminUsers() {
  return useQuery<{ items: AdminUserRecord[] }>({
    queryKey: adminKeys.users(),
    queryFn: () => adminGet<{ items: AdminUserRecord[] }>("/community/users"),
  });
}

export function useUpdateAdminUserRole() {
  const invalidate = useInvalidateAdmin([adminKeys.users()]);
  return useMutation<AdminUserRecord, Error, { id: string; role: Role }>({
    mutationFn: ({ id, role }) =>
      adminMutate<AdminUserRecord>("PATCH", `/community/users/${id}/role`, { role }),
    onSuccess: invalidate,
  });
}

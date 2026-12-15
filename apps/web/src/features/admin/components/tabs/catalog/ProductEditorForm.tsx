import {
  ADMIN_PRODUCT_LIMITS,
  ADMIN_PRODUCT_STATUSES,
  adminProductUpsertSchema,
  type AdminCategoryRecord,
  type AdminProductDetail,
  type AdminProductStatus,
} from "@repo/shared";
import clsx from "clsx";
import { useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import { ApiError } from "@/lib/api/errors";
import { compressImageForUpload } from "@/lib/image-compression";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  uploadAdminMedia,
  useSaveAdminProduct,
  validateAdminImageFile,
} from "../../../api";
import { PRODUCT_STATUS_LABELS } from "../../../labels";
import { toSlug } from "../../../utils/slug";
import { UploadCloudIcon } from "../../AdminIcons";
import {
  AdminChipListInput,
  AdminFormCard,
  AdminFormSkeleton,
  AdminImageUploader,
  AdminQueryError,
  adminSharedStyles as styles,
  AdminToggleCheckbox,
} from "../../shared";
import {
  createEmptyProductForm,
  productDetailToFormState,
  type ProductFormState,
} from "./catalog-types";

export interface ProductEditorHandle {
  selectPrimaryCategory: (categoryId: string) => void;
  scrollIntoView: () => void;
}

interface ProductEditorFormProps {
  ref?: Ref<ProductEditorHandle>;
  formRef: React.RefObject<HTMLDivElement | null>;
  editingId: string | null;
  initialDetail: AdminProductDetail | null;
  initialPrimaryCategoryId?: string;
  isLoadingDetail: boolean;
  isDetailError: boolean;
  detailError: unknown;
  onRetryDetail: () => void;
  categories: AdminCategoryRecord[];
  defaultSortOrder: number;
  onRequestCreateCategory: () => void;
  onSaved: (saved: AdminProductDetail, wasEditing: boolean) => void;
  onReset: () => void;
}

export function ProductEditorForm({
  ref,
  formRef,
  editingId,
  initialDetail,
  initialPrimaryCategoryId = "",
  isLoadingDetail,
  isDetailError,
  detailError,
  onRetryDetail,
  categories,
  defaultSortOrder,
  onRequestCreateCategory,
  onSaved,
  onReset,
}: ProductEditorFormProps) {
  const saveMutation = useSaveAdminProduct();
  const [slugLocked, setSlugLocked] = useState(Boolean(initialDetail));
  const [showDisplayAndTags, setShowDisplayAndTags] = useState(() =>
    Boolean(
      initialDetail &&
        (initialDetail.additionalCategoryIds.length > 0 ||
          initialDetail.shortTitle ||
          initialDetail.hindiName ||
          initialDetail.scentGroup ||
          initialDetail.badge),
    ),
  );
  const [showScentAndMedia, setShowScentAndMedia] = useState(() =>
    Boolean(
      initialDetail &&
        (initialDetail.notes.length > 0 ||
          initialDetail.media.some((m) => m.role !== "PRIMARY")),
    ),
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [touched, setTouched] = useState<{
    name: boolean;
    primaryCategoryId: boolean;
    description: boolean;
  }>({
    name: false,
    primaryCategoryId: false,
    description: false,
  });
  const [serverError, setServerError] = useState<{ kind: "rate-limit" | "error"; message: string } | null>(null);

  const [form, setForm] = useState<ProductFormState>(() =>
    initialDetail
      ? productDetailToFormState(initialDetail)
      : createEmptyProductForm(defaultSortOrder, initialPrimaryCategoryId),
  );

  const nameRef = useRef<HTMLInputElement>(null);
  const categorySelectRef = useRef<HTMLSelectElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    selectPrimaryCategory: (categoryId: string) => {
      setForm((prev) => ({
        ...prev,
        primaryCategoryId: categoryId,
        additionalCategoryIds: prev.additionalCategoryIds.filter((id) => id !== categoryId),
      }));
      setTouched((prev) => ({ ...prev, primaryCategoryId: true }));
      requestAnimationFrame(() => {
        categorySelectRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        categorySelectRef.current?.focus();
      });
    },
    scrollIntoView: () => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      requestAnimationFrame(() => {
        if (!form.primaryCategoryId) {
          categorySelectRef.current?.focus();
        } else {
          nameRef.current?.focus();
        }
      });
    },
  }));

  if (editingId && isLoadingDetail) {
    return (
      <div ref={formRef}>
        <AdminFormSkeleton fields={8} />
      </div>
    );
  }

  if (editingId && isDetailError) {
    return (
      <div ref={formRef} className={styles.formCard}>
        <AdminQueryError
          title="Could not load product details"
          description={toAdminErrorMessage(detailError)}
          onRetry={onRetryDetail}
        />
        <div style={{ marginTop: "0.75rem" }}>
          <button type="button" className={styles.btnSecondary} onClick={onReset}>
            Close Product Form
          </button>
        </div>
      </div>
    );
  }

  const trimmedName = form.name.trim();
  const nameTooLong = form.name.length > ADMIN_PRODUCT_LIMITS.NAME_MAX;
  const nameError = (() => {
    if (nameTooLong) {
      return `Product name cannot exceed ${ADMIN_PRODUCT_LIMITS.NAME_MAX} characters.`;
    }
    if (!touched.name && !submitAttempted) return "";
    if (trimmedName.length < ADMIN_PRODUCT_LIMITS.NAME_MIN) {
      return `Product name must be at least ${ADMIN_PRODUCT_LIMITS.NAME_MIN} characters.`;
    }
    return "";
  })();
  const isNameValid = trimmedName.length >= ADMIN_PRODUCT_LIMITS.NAME_MIN && !nameTooLong;

  const selectedCategoryExists = categories.some((c) => c.id === form.primaryCategoryId);
  const categoryError = (() => {
    if (categories.length === 0) {
      return "Create at least one category in Step 1 above first.";
    }
    if (!touched.primaryCategoryId && !submitAttempted) return "";
    if (!form.primaryCategoryId || !selectedCategoryExists) {
      return "Please select a primary category from the dropdown.";
    }
    return "";
  })();
  const isCategoryValid = Boolean(form.primaryCategoryId) && selectedCategoryExists;

  const trimmedDesc = form.description.trim();
  const descLen = form.description.length;
  const descNearLimit =
    descLen >= ADMIN_PRODUCT_LIMITS.DESCRIPTION_WARN &&
    descLen <= ADMIN_PRODUCT_LIMITS.DESCRIPTION_MAX;
  const descOverLimit = descLen > ADMIN_PRODUCT_LIMITS.DESCRIPTION_MAX;
  const descError = (() => {
    if (descOverLimit) {
      return `Over character limit by ${descLen - ADMIN_PRODUCT_LIMITS.DESCRIPTION_MAX} characters.`;
    }
    if (!touched.description && !submitAttempted) return "";
    if (trimmedDesc.length < ADMIN_PRODUCT_LIMITS.DESCRIPTION_MIN) {
      return `Description must be at least ${ADMIN_PRODUCT_LIMITS.DESCRIPTION_MIN} characters (${ADMIN_PRODUCT_LIMITS.DESCRIPTION_MIN - trimmedDesc.length} more needed).`;
    }
    return "";
  })();
  const isDescValid =
    trimmedDesc.length >= ADMIN_PRODUCT_LIMITS.DESCRIPTION_MIN && !descOverLimit;

  const primaryPhotoError =
    submitAttempted && !form.primaryImage.trim()
      ? "Please upload or paste a primary cover photo."
      : "";

  const variantIssues: string[] = [];
  if (submitAttempted) {
    form.variants.forEach((v, idx) => {
      if (!v.title.trim()) {
        variantIssues.push(`Pack #${idx + 1} needs a pack label.`);
      }
      if ((Number(v.price) || 0) < 1) {
        variantIssues.push(`Pack #${idx + 1} needs a valid selling price (₹1+).`);
      }
      const mrp = v.compareAtPrice.trim() ? Number(v.compareAtPrice) : null;
      if (mrp !== null && mrp < (Number(v.price) || 0)) {
        variantIssues.push(`Pack #${idx + 1} Original MRP must be >= Selling Price.`);
      }
    });
  }

  const validationIssues: string[] = [];
  if (submitAttempted) {
    if (categoryError) validationIssues.push(categoryError);
    if (nameError) validationIssues.push(nameError);
    if (descError) validationIssues.push(descError);
    if (primaryPhotoError) validationIssues.push(primaryPhotoError);
    validationIssues.push(...variantIssues);
  }

  const optionalNotesCount = form.notes.filter((n) => n.title.trim().length > 0).length;
  const optionalPhotosCount =
    form.galleryImages.length + (form.cardImage.trim() ? 1 : 0);

  const handleGalleryUpload = async (file: File | undefined) => {
    if (!file) return;
    const check = validateAdminImageFile(file);
    if (!check.valid) {
      setGalleryError("Please choose a valid JPG, PNG, WEBP, or AVIF photo under 15 MB.");
      return;
    }
    setGalleryError(null);
    setGalleryUploading(true);
    try {
      const prepared = await compressImageForUpload(file, {
        maxWidthOrHeight: 1920,
        maxSizeMB: 1.2,
      });
      const uploaded = await uploadAdminMedia("product", editingId ?? (form.slug || "gallery"), prepared);
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, uploaded.url],
      }));
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setGalleryError("Too many uploads right now. Please wait a moment and try again.");
      } else {
        setGalleryError("Could not upload gallery photo right now. Please try again.");
      }
    } finally {
      setGalleryUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setTouched({ name: true, primaryCategoryId: true, description: true });
    setServerError(null);

    const cleanSlug = form.slug.trim() || toSlug(form.name);
    const media = [
      ...(form.primaryImage.trim()
        ? [{ role: "PRIMARY" as const, url: form.primaryImage.trim(), altText: form.name, sortOrder: 0 }]
        : []),
      ...(form.cardImage.trim()
        ? [{ role: "CARD" as const, url: form.cardImage.trim(), altText: `${form.name} notes`, sortOrder: 1 }]
        : []),
      ...form.galleryImages
        .filter((u) => u.trim().length > 0)
        .map((url, idx) => ({
          role: "GALLERY" as const,
          url: url.trim(),
          altText: `${form.name} view ${idx + 1}`,
          sortOrder: idx + 2,
        })),
    ];

    const variants = form.variants.map((v, idx) => ({
      ...(v.id ? { id: v.id } : {}),
      sku: v.sku.trim() || `STC-${cleanSlug.slice(0, 6).toUpperCase()}-${idx + 1}`,
      title: v.title.trim(),
      stickCount: v.stickCount.trim() ? Number(v.stickCount) : null,
      weightGrams: v.weightGrams.trim() ? Number(v.weightGrams) : null,
      price: Math.max(1, Number(v.price) || 1),
      compareAtPrice: v.compareAtPrice.trim() ? Number(v.compareAtPrice) : null,
      stockCount: Math.max(0, Number(v.stockCount) || 0),
      isDefault: v.isDefault,
      sortOrder: idx,
      isActive: v.isActive,
    }));

    const notes = form.notes
      .filter((n) => n.title.trim().length > 0)
      .map((n, idx) => ({
        stage: n.stage.trim() || "Note",
        title: n.title.trim(),
        description: n.description.trim() || null,
        sortOrder: idx,
      }));

    const ingredients = form.ingredients
      .filter((i) => i.name.trim().length > 0)
      .map((i, idx) => ({
        name: i.name.trim(),
        role: i.role.trim() || "Botanical",
        origin: i.origin.trim() || null,
        description: i.description.trim() || null,
        sortOrder: idx,
      }));

    const specs = [
      ...form.highlightChips.map((chip, idx) => ({
        kind: "HIGHLIGHT_CHIP" as const,
        label: chip,
        value: chip,
        score: null,
        iconName: null,
        sortOrder: idx,
      })),
      ...form.preservedTraitSpecs,
    ];

    const parsed = adminProductUpsertSchema.safeParse({
      slug: cleanSlug,
      name: form.name,
      shortTitle: form.shortTitle.trim() || null,
      hindiName: form.hindiName.trim() || null,
      subtitle: form.subtitle.trim() || null,
      description: form.description,
      quote: form.quote.trim() || null,
      scentGroup: form.scentGroup.trim() || null,
      badge: form.badge.trim() || null,
      burnTime: form.burnTime.trim() || null,
      stickLength: form.stickLength.trim() || null,
      netWeight: form.netWeight.trim() || null,
      cardBgColor: form.cardBgColor.trim() || null,
      status: form.status,
      isBestseller: form.isBestseller,
      showOnHome: form.showOnHome,
      sortOrder: Number(form.sortOrder) || 0,
      primaryCategoryId: form.primaryCategoryId,
      additionalCategoryIds: form.additionalCategoryIds.filter(
        (id) => id !== form.primaryCategoryId,
      ),
      variants,
      media,
      notes,
      specs,
      ingredients,
      craftNotes: form.craftNotes,
      usageSteps: form.usageSteps,
    });

    if (!parsed.success) {
      if (!isCategoryValid) {
        categorySelectRef.current?.focus();
      } else if (!isNameValid) {
        nameRef.current?.focus();
      } else if (!isDescValid) {
        descriptionRef.current?.focus();
      }
      return;
    }

    try {
      const saved = await saveMutation.mutateAsync({
        id: editingId ?? undefined,
        input: parsed.data,
      });
      const wasEditing = Boolean(editingId);
      if (!wasEditing) {
        setSlugLocked(false);
        setSubmitAttempted(false);
        setTouched({ name: false, primaryCategoryId: false, description: false });
        setForm(createEmptyProductForm(defaultSortOrder + 1));
      }
      onReset();
      onSaved(saved, wasEditing);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setServerError({
          kind: "rate-limit",
          message: "You're saving changes too quickly. Please wait a moment and try again.",
        });
      } else {
        setServerError({
          kind: "error",
          message: toAdminErrorMessage(err),
        });
      }
    }
  };

  return (
    <AdminFormCard
      formRef={formRef}
      isEditing={Boolean(editingId)}
      editingLabel={form.name}
      addTitle="Create New Product"
      editTitle="Edit Incense Product"
      submitLabel={editingId ? "Update Product" : "Create Product"}
      isSubmitting={saveMutation.isPending}
      onCancel={onReset}
      onSubmit={(e) => void handleSubmit(e)}
    >
      {validationIssues.length > 0 ? (
        <div className={clsx(styles.field, styles.fullSpan)}>
          <StateBanner
            variant="invalid"
            prominence="exaggerated"
            title={`Please review ${validationIssues.length} field issue${validationIssues.length === 1 ? "" : "s"} before saving`}
            description={validationIssues[0]}
          />
        </div>
      ) : null}

      {serverError ? (
        <div className={clsx(styles.field, styles.fullSpan)}>
          <StateBanner
            variant={serverError.kind === "rate-limit" ? "warning" : "error"}
            prominence="exaggerated"
            title={
              serverError.kind === "rate-limit"
                ? "Slow down — too many updates"
                : "Could not save product"
            }
            description={serverError.message}
          />
        </div>
      ) : null}

      {/* Essential Fields */}
      <div className={clsx(styles.field, styles.fullSpan)}>
        <div className={styles.fieldLabelRow}>
          <label htmlFor="prod-primary-cat" className={styles.fieldLabel}>
            Primary Category <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          {isCategoryValid ? (
            <span className={clsx(styles.badge, styles.badgeSuccess)}>✓ Linked</span>
          ) : null}
        </div>

        {categories.length === 0 ? (
          <StateBanner
            variant="warning"
            prominence="exaggerated"
            title="No categories available yet"
            description="Create a category in Step 1 above first so you can assign this product to it."
            actionLabel="Create Category ↑"
            onAction={onRequestCreateCategory}
          />
        ) : (
          <div className={styles.inlineActionRow}>
            <select
              ref={categorySelectRef}
              id="prod-primary-cat"
              className={clsx(
                styles.select,
                categoryError && styles.inputInvalid,
                !categoryError && isCategoryValid && styles.inputValid,
              )}
              required
              aria-invalid={Boolean(categoryError)}
              value={form.primaryCategoryId}
              onBlur={() => setTouched((prev) => ({ ...prev, primaryCategoryId: true }))}
              onChange={(e) => {
                const nextCatId = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  primaryCategoryId: nextCatId,
                  additionalCategoryIds: prev.additionalCategoryIds.filter(
                    (id) => id !== nextCatId,
                  ),
                }));
              }}
            >
              <option value="">Select a category from above…</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.primaryProductCount} products)
                  {cat.isActive ? "" : " — Hidden"}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={onRequestCreateCategory}
            >
              + New Category
            </button>
          </div>
        )}

        {categoryError && categories.length > 0 ? (
          <span className={styles.fieldError}>{categoryError}</span>
        ) : null}
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabelRow}>
          <label htmlFor="prod-name-input" className={styles.fieldLabel}>
            Product Name <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <span
            className={clsx(
              styles.charCount,
              nameTooLong && styles.charCountOver,
              !nameTooLong && isNameValid && styles.charCountValid,
            )}
          >
            {form.name.length}/{ADMIN_PRODUCT_LIMITS.NAME_MAX}
          </span>
        </div>
        <input
          ref={nameRef}
          id="prod-name-input"
          type="text"
          className={clsx(
            styles.input,
            nameError && styles.inputInvalid,
            !nameError && isNameValid && touched.name && styles.inputValid,
          )}
          aria-invalid={Boolean(nameError)}
          required
          placeholder="e.g. Chandan Incense Sticks"
          value={form.name}
          onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
          onChange={(e) => {
            const name = e.target.value;
            setForm((prev) => ({
              ...prev,
              name,
              slug: slugLocked ? prev.slug : toSlug(name),
            }));
          }}
        />
        {nameError ? <span className={styles.fieldError}>{nameError}</span> : null}
      </div>

      <div className={styles.field}>
        <label htmlFor="prod-subtitle-input" className={styles.fieldLabel}>
          One-Line Summary
        </label>
        <input
          id="prod-subtitle-input"
          type="text"
          maxLength={ADMIN_PRODUCT_LIMITS.SUBTITLE_MAX}
          className={styles.input}
          placeholder="Creamy heartwood sandalwood for daily pooja"
          value={form.subtitle}
          onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
        />
      </div>

      <div className={clsx(styles.field, styles.fullSpan)}>
        <div className={styles.fieldLabelRow}>
          <label htmlFor="prod-desc-input" className={styles.fieldLabel}>
            Full Description <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <span
            className={clsx(
              styles.charCount,
              descOverLimit && styles.charCountOver,
              !descOverLimit && descNearLimit && styles.charCountNear,
              !descOverLimit && !descNearLimit && isDescValid && styles.charCountValid,
            )}
          >
            {descLen}/{ADMIN_PRODUCT_LIMITS.DESCRIPTION_MAX}
          </span>
        </div>
        <textarea
          ref={descriptionRef}
          id="prod-desc-input"
          className={clsx(
            styles.textarea,
            descError && styles.inputInvalid,
            !descError && descNearLimit && styles.inputWarning,
            !descError && !descNearLimit && isDescValid && touched.description && styles.inputValid,
          )}
          aria-invalid={Boolean(descError)}
          rows={3}
          required
          placeholder="Describe the ingredients, aroma profile, and best daily ritual usage (min 10 characters)…"
          value={form.description}
          onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
        />
        {descError ? <span className={styles.fieldError}>{descError}</span> : null}
      </div>

      {/* Pack Sizes & Pricing */}
      <div className={clsx(styles.field, styles.fullSpan)}>
        <div className={styles.fieldLabelRow} style={{ marginTop: 4 }}>
          <span className={styles.fieldLabel}>
            Pack Sizes &amp; Prices <span style={{ color: "var(--color-danger)" }}>*</span>
          </span>
          <button
            type="button"
            className={styles.btnSecondary}
            style={{ fontSize: "0.8rem", padding: "0.35rem 0.75rem" }}
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                variants: [
                  ...prev.variants,
                  {
                    sku: "",
                    title: "100 Sticks",
                    stickCount: "100",
                    weightGrams: "120",
                    price: 599,
                    compareAtPrice: "",
                    stockCount: 100,
                    isDefault: false,
                    isActive: true,
                  },
                ],
              }))
            }
          >
            + Add Pack Size
          </button>
        </div>
        <div className={styles.builderList}>
          {form.variants.map((variant, idx) => {
            const mrpVal = variant.compareAtPrice.trim()
              ? Number(variant.compareAtPrice)
              : null;
            const mrpInvalid = mrpVal !== null && mrpVal < (Number(variant.price) || 0);

            return (
              <div key={variant.id ?? `new-${idx}`} className={styles.builderRow}>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Pack Label *</span>
                  <input
                    type="text"
                    className={clsx(
                      styles.input,
                      submitAttempted && !variant.title.trim() && styles.inputInvalid,
                    )}
                    required
                    value={variant.title}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.map((v, i) =>
                          i === idx ? { ...v, title: e.target.value } : v,
                        ),
                      }))
                    }
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Sticks</span>
                  <input
                    type="number"
                    min={1}
                    className={styles.input}
                    value={variant.stickCount}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.map((v, i) =>
                          i === idx ? { ...v, stickCount: e.target.value } : v,
                        ),
                      }))
                    }
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Price (₹) *</span>
                  <input
                    type="number"
                    min={1}
                    className={clsx(
                      styles.input,
                      submitAttempted && (Number(variant.price) || 0) < 1 && styles.inputInvalid,
                    )}
                    required
                    value={variant.price}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.map((v, i) =>
                          i === idx ? { ...v, price: Number(e.target.value) || 0 } : v,
                        ),
                      }))
                    }
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Original MRP (₹)</span>
                  <input
                    type="number"
                    min={1}
                    placeholder="Optional"
                    className={clsx(styles.input, mrpInvalid && styles.inputInvalid)}
                    value={variant.compareAtPrice}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.map((v, i) =>
                          i === idx ? { ...v, compareAtPrice: e.target.value } : v,
                        ),
                      }))
                    }
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Stock</span>
                  <input
                    type="number"
                    min={0}
                    className={styles.input}
                    value={variant.stockCount}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.map((v, i) =>
                          i === idx ? { ...v, stockCount: Number(e.target.value) || 0 } : v,
                        ),
                      }))
                    }
                  />
                </label>
                {showAdvanced ? (
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Item Code</span>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Auto-generated"
                      value={variant.sku}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((v, i) =>
                            i === idx ? { ...v, sku: e.target.value } : v,
                          ),
                        }))
                      }
                    />
                  </label>
                ) : null}
                <div className={styles.builderRowActions}>
                  <AdminToggleCheckbox
                    label="Default"
                    checked={variant.isDefault}
                    onChange={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.map((v, i) => ({
                          ...v,
                          isDefault: i === idx,
                        })),
                      }))
                    }
                  />
                  {form.variants.length > 1 ? (
                    <button
                      type="button"
                      className={clsx(styles.btnAction, styles.btnDelete)}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Photo + Visibility */}
      <AdminImageUploader
        label="Primary Cover Photo"
        required
        value={form.primaryImage}
        onChange={(url) => setForm((prev) => ({ ...prev, primaryImage: url }))}
        entity="product"
        entityId={editingId ?? (form.slug || "new")}
        recommendedSize="Square 800×800 PNG/WEBP"
        invalid={Boolean(primaryPhotoError)}
        errorText={primaryPhotoError || undefined}
      />

      <div className={styles.field}>
        <label className={styles.fieldLabel}>Status &amp; Visibility</label>
        <select
          className={styles.select}
          value={form.status}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              status: e.target.value as AdminProductStatus,
            }))
          }
        >
          {ADMIN_PRODUCT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {PRODUCT_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
        <div style={{ paddingTop: 6 }}>
          <AdminToggleCheckbox
            label="Feature on Homepage Bestsellers"
            checked={form.showOnHome}
            onChange={(checked) =>
              setForm((prev) => ({ ...prev, showOnHome: checked, isBestseller: checked }))
            }
          />
        </div>
      </div>

      {/* Optional Collapsible Section 1: Extra Categories, Badges & Display */}
      <div className={styles.formSection}>
        <div className={styles.formSectionHeader}>
          <div>
            <h4 className={styles.formSectionTitle}>
              Optional: Extra Categories, Badges &amp; Labels
            </h4>
            <span className={styles.fieldHint}>
              {form.additionalCategoryIds.length > 0
                ? `${form.additionalCategoryIds.length} extra filter tag${form.additionalCategoryIds.length === 1 ? "" : "s"} selected`
                : "Cross-list in extra categories, add Hindi title, scent family, badge, or burn time."}
            </span>
          </div>
          <button
            type="button"
            className={styles.btnSecondary}
            style={{ fontSize: "0.8rem", padding: "0.35rem 0.75rem" }}
            onClick={() => setShowDisplayAndTags((prev) => !prev)}
          >
            {showDisplayAndTags ? "Hide" : "Customize"}
          </button>
        </div>

        {showDisplayAndTags ? (
          <div className={styles.formGrid}>
            {categories.length > 1 ? (
              <div className={clsx(styles.field, styles.fullSpan)}>
                <span className={styles.fieldLabel}>
                  Also Show In Extra Filter Categories
                </span>
                <div className={styles.checkboxGroup}>
                  {categories.map((cat) => {
                    const isPrimary = cat.id === form.primaryCategoryId;
                    const checked = isPrimary || form.additionalCategoryIds.includes(cat.id);
                    return (
                      <AdminToggleCheckbox
                        key={cat.id}
                        label={isPrimary ? `${cat.name} (Primary)` : cat.name}
                        checked={checked}
                        disabled={isPrimary}
                        onChange={(on) =>
                          setForm((prev) => ({
                            ...prev,
                            additionalCategoryIds: on
                              ? [...prev.additionalCategoryIds, cat.id]
                              : prev.additionalCategoryIds.filter((id) => id !== cat.id),
                          }))
                        }
                      />
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className={styles.field}>
              <label className={styles.fieldLabel}>Short Card Name</label>
              <input
                type="text"
                maxLength={ADMIN_PRODUCT_LIMITS.SHORT_TITLE_MAX}
                className={styles.input}
                placeholder="e.g. Chandan"
                value={form.shortTitle}
                onChange={(e) => setForm((prev) => ({ ...prev, shortTitle: e.target.value }))}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel}>Hindi Name</label>
              <input
                type="text"
                maxLength={ADMIN_PRODUCT_LIMITS.HINDI_NAME_MAX}
                className={styles.input}
                placeholder="e.g. चन्दन"
                value={form.hindiName}
                onChange={(e) => setForm((prev) => ({ ...prev, hindiName: e.target.value }))}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel}>Scent Family</label>
              <input
                type="text"
                maxLength={ADMIN_PRODUCT_LIMITS.SCENT_GROUP_MAX}
                className={styles.input}
                placeholder="Woody & Warm / Sacred Floral"
                value={form.scentGroup}
                onChange={(e) => setForm((prev) => ({ ...prev, scentGroup: e.target.value }))}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel}>Highlight Badge</label>
              <input
                type="text"
                maxLength={ADMIN_PRODUCT_LIMITS.BADGE_MAX}
                className={styles.input}
                placeholder="#1 Bestseller / Gift Box"
                value={form.badge}
                onChange={(e) => setForm((prev) => ({ ...prev, badge: e.target.value }))}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel}>Burn Time</label>
              <input
                type="text"
                className={styles.input}
                value={form.burnTime}
                onChange={(e) => setForm((prev) => ({ ...prev, burnTime: e.target.value }))}
              />
            </div>

            <div className={clsx(styles.field, styles.fullSpan)}>
              <button
                type="button"
                className={styles.btnSecondary}
                style={{ width: "fit-content", fontSize: "0.8rem", padding: "0.35rem 0.75rem" }}
                onClick={() => setShowAdvanced((prev) => !prev)}
              >
                {showAdvanced ? "Hide Web Link & Order" : "Advanced (Web Link, Order & Item Codes)"}
              </button>
            </div>

            {showAdvanced ? (
              <>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Web Link Address</label>
                  <input
                    type="text"
                    className={styles.input}
                    required
                    placeholder="chandan-incense"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugLocked(true);
                      setForm((prev) => ({ ...prev, slug: toSlug(e.target.value) }));
                    }}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Display Order</label>
                  <input
                    type="number"
                    min={0}
                    className={styles.input}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) || 0 }))
                    }
                  />
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Optional Collapsible Section 2: Scent Notes, Highlights & Extra Photos */}
      <div className={styles.formSection}>
        <div className={styles.formSectionHeader}>
          <div>
            <h4 className={styles.formSectionTitle}>
              Optional: Scent Notes, Highlights &amp; Extra Photos
            </h4>
            <span className={styles.fieldHint}>
              {optionalNotesCount > 0 || optionalPhotosCount > 0
                ? `${optionalNotesCount} scent note${optionalNotesCount === 1 ? "" : "s"} · ${optionalPhotosCount} extra photo${optionalPhotosCount === 1 ? "" : "s"}`
                : "Add fragrance notes (Top / Heart / Base), gallery photos, and highlight chips."}
            </span>
          </div>
          <button
            type="button"
            className={styles.btnSecondary}
            style={{ fontSize: "0.8rem", padding: "0.35rem 0.75rem" }}
            onClick={() => setShowScentAndMedia((prev) => !prev)}
          >
            {showScentAndMedia ? "Hide" : "Add Details"}
          </button>
        </div>

        {showScentAndMedia ? (
          <div className={styles.formGrid}>
            <AdminImageUploader
              label="Scent Notes Card Photo (Optional)"
              value={form.cardImage}
              onChange={(url) => setForm((prev) => ({ ...prev, cardImage: url }))}
              entity="product"
              entityId={editingId ?? (form.slug || "new")}
              recommendedSize="Square 800×800 photo"
              fullWidth
            />

            <AdminChipListInput
              label="Key Highlights (e.g. Zero Charcoal, 45 Min Burn)"
              values={form.highlightChips}
              onChange={(next) => setForm((prev) => ({ ...prev, highlightChips: next }))}
              fullWidth
            />

            <div className={clsx(styles.field, styles.fullSpan)}>
              <div className={styles.fieldLabelRow}>
                <span className={styles.fieldLabel}>Extra Gallery Photos</span>
                <label
                  className={styles.btnSecondary}
                  style={{
                    fontSize: "0.82rem",
                    padding: "0.4rem 0.8rem",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <UploadCloudIcon size={15} />
                  <span>{galleryUploading ? "Optimizing & uploading…" : "+ Upload Extra Photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    disabled={galleryUploading}
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      void handleGalleryUpload(f);
                    }}
                  />
                </label>
              </div>

              {galleryError ? <span className={styles.fieldError}>{galleryError}</span> : null}

              {form.galleryImages.length > 0 ? (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
                  {form.galleryImages.map((imgUrl, idx) => (
                    <div key={`${imgUrl}-${idx}`} className={styles.uploaderThumb}>
                      <img
                        src={resolveDisplayMediaUrl(imgUrl, "product", editingId ?? (form.slug || "new"))}
                        alt={`${form.name || "Product"} gallery ${idx + 1}`}
                        loading="lazy"
                      />
                      <button
                        type="button"
                        className={styles.uploaderRemoveBtn}
                        aria-label="Remove gallery photo"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <span className={styles.fieldHint}>
                  No extra gallery photos yet — upload additional angles or packaging photos above.
                </span>
              )}
            </div>

            <div className={clsx(styles.field, styles.fullSpan)}>
              <span className={styles.fieldLabel}>Fragrance Notes (Top / Heart / Base)</span>
              <div className={styles.builderList}>
                {form.notes.map((note, idx) => (
                  <div key={idx} className={styles.builderRow}>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Top Note"
                      value={note.stage}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          notes: prev.notes.map((n, i) =>
                            i === idx ? { ...n, stage: e.target.value } : n,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Scent Ingredient (e.g. Mysore Sandalwood)"
                      value={note.title}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          notes: prev.notes.map((n, i) =>
                            i === idx ? { ...n, title: e.target.value } : n,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Short description"
                      value={note.description}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          notes: prev.notes.map((n, i) =>
                            i === idx ? { ...n, description: e.target.value } : n,
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AdminFormCard>
  );
}

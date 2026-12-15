import {
  ADMIN_CATEGORY_LIMITS,
  adminCategoryUpsertSchema,
  type AdminCategoryRecord,
} from "@repo/shared";
import clsx from "clsx";
import { useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
import { StateBanner } from "@/components/ui/StateFeedback";
import { ApiError } from "@/lib/api/errors";
import {
  toAdminErrorMessage,
  useDeleteAdminCategory,
  useQuickPatchAdminCategory,
  useSaveAdminCategory,
} from "../../../api";
import type { AdminTabFeedbackProps } from "../../../types";
import { toSlug } from "../../../utils/slug";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminImageUploader,
  AdminQueryError,
  adminSharedStyles as styles,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
} from "../../shared";
import { createEmptyCategoryForm, type CategoryFormState } from "./catalog-types";

export interface CategoriesSectionHandle {
  openCreate: (fromProductForm?: boolean) => void;
}

interface CategoriesSectionProps {
  ref?: Ref<CategoriesSectionHandle>;
  categories: AdminCategoryRecord[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  activeFilterCategoryId: string;
  onFilterProductsByCategory: (categoryId: string) => void;
  onCategoryCreated: (category: AdminCategoryRecord, returnToProductForm: boolean) => void;
  onUseCategoryInNewProduct?: (categoryId: string) => void;
  showAlert: AdminTabFeedbackProps["showAlert"];
  showConfirm: AdminTabFeedbackProps["showConfirm"];
}

export function CategoriesSection({
  ref,
  categories,
  isLoading,
  isError,
  error,
  onRetry,
  activeFilterCategoryId,
  onFilterProductsByCategory,
  onCategoryCreated,
  onUseCategoryInNewProduct,
  showAlert,
  showConfirm,
}: CategoriesSectionProps) {
  const saveMutation = useSaveAdminCategory();
  const patchMutation = useQuickPatchAdminCategory();
  const deleteMutation = useDeleteAdminCategory();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [returnToProductAfterCreate, setReturnToProductAfterCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [touched, setTouched] = useState<{ name: boolean; description: boolean }>({
    name: false,
    description: false,
  });
  const [form, setForm] = useState<CategoryFormState>(() => createEmptyCategoryForm(0));
  const [serverError, setServerError] = useState<{ kind: "rate-limit" | "error"; message: string } | null>(null);
  const [savedBanner, setSavedBanner] = useState<{
    message: string;
    createdCategoryId?: string;
  } | null>(null);

  const [reassignTarget, setReassignTarget] = useState<{
    category: AdminCategoryRecord;
    replacementId: string;
  } | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const shouldShowForm = isFormOpen || (!isLoading && !isError && categories.length === 0);

  const resetForm = (keepOpen = false) => {
    setEditingId(null);
    setSlugLocked(false);
    setShowAdvanced(false);
    setSubmitAttempted(false);
    setTouched({ name: false, description: false });
    setServerError(null);
    setForm(createEmptyCategoryForm(categories.length));
    setIsFormOpen(keepOpen);
    if (!keepOpen) setReturnToProductAfterCreate(false);
  };

  useImperativeHandle(ref, () => ({
    openCreate: (fromProductForm = false) => {
      setSavedBanner(null);
      setReturnToProductAfterCreate(fromProductForm);
      resetForm(true);
      requestAnimationFrame(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        nameInputRef.current?.focus();
      });
    },
  }));

  const handleEdit = (cat: AdminCategoryRecord) => {
    setSavedBanner(null);
    setServerError(null);
    setReturnToProductAfterCreate(false);
    setEditingId(cat.id);
    setSlugLocked(true);
    setSubmitAttempted(false);
    setTouched({ name: false, description: false });
    setForm({
      name: cat.name,
      slug: cat.slug,
      hindiName: cat.hindiName ?? "",
      description: cat.description ?? "",
      imageUrl: cat.imageUrl ?? "",
      showInHeader: cat.showInHeader,
      showOnHome: cat.showOnHome,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    });
    setIsFormOpen(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      nameInputRef.current?.focus();
    });
  };

  const trimmedName = form.name.trim();
  const nameTooLong = form.name.length > ADMIN_CATEGORY_LIMITS.NAME_MAX;
  const nameError = (() => {
    if (nameTooLong) {
      return `Category name cannot exceed ${ADMIN_CATEGORY_LIMITS.NAME_MAX} characters.`;
    }
    if (!touched.name && !submitAttempted) return "";
    if (trimmedName.length < ADMIN_CATEGORY_LIMITS.NAME_MIN) {
      return "Please enter a category name (e.g. Daily Pooja).";
    }
    return "";
  })();
  const isNameValid = trimmedName.length >= ADMIN_CATEGORY_LIMITS.NAME_MIN && !nameTooLong;

  const descLen = form.description.length;
  const descNearLimit =
    descLen >= ADMIN_CATEGORY_LIMITS.DESCRIPTION_WARN &&
    descLen <= ADMIN_CATEGORY_LIMITS.DESCRIPTION_MAX;
  const descOverLimit = descLen > ADMIN_CATEGORY_LIMITS.DESCRIPTION_MAX;
  const descError = descOverLimit
    ? `Over limit by ${descLen - ADMIN_CATEGORY_LIMITS.DESCRIPTION_MAX} characters.`
    : "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setTouched({ name: true, description: true });
    setServerError(null);
    setSavedBanner(null);

    const resolvedSlug = form.slug.trim() || toSlug(form.name);
    const parsed = adminCategoryUpsertSchema.safeParse({
      name: form.name,
      slug: resolvedSlug,
      hindiName: form.hindiName.trim() || null,
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      showInHeader: form.showInHeader,
      showOnHome: form.showOnHome,
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
    });

    if (!parsed.success) {
      if (!isNameValid) nameInputRef.current?.focus();
      return;
    }

    try {
      const saved = await saveMutation.mutateAsync({
        id: editingId ?? undefined,
        input: parsed.data,
      });
      const shouldReturn = !editingId && returnToProductAfterCreate;
      const wasEditing = Boolean(editingId);
      resetForm(false);
      setSavedBanner({
        message: wasEditing
          ? `Category "${saved.name}" updated.`
          : `Category "${saved.name}" created and is now available in the Product Category dropdown below.`,
        createdCategoryId: wasEditing ? undefined : saved.id,
      });
      if (!wasEditing) {
        onCategoryCreated(saved, shouldReturn);
      }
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

  const handleRequestDelete = (cat: AdminCategoryRecord) => {
    const others = categories.filter((c) => c.id !== cat.id);

    if (cat.primaryProductCount > 0) {
      if (others.length === 0) {
        showAlert(
          `"${cat.name}" is the primary category for ${cat.primaryProductCount} product(s), and no other category exists yet. Create another category first before deleting this one.`,
          "Cannot Delete Only Category",
        );
        return;
      }
      setReassignTarget({
        category: cat,
        replacementId: others[0]?.id ?? "",
      });
      return;
    }

    const secondaryOnlyCount = cat.productCount;
    const msg =
      secondaryOnlyCount > 0
        ? `Delete category "${cat.name}"? It is currently an extra filter tag on ${secondaryOnlyCount} product(s); those products will keep their primary categories.`
        : `Delete category "${cat.name}"?`;

    showConfirm(
      msg,
      () => {
        void deleteMutation
          .mutateAsync({ id: cat.id })
          .then(() => {
            if (editingId === cat.id) resetForm(false);
            setSavedBanner({ message: `Category "${cat.name}" deleted.` });
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete Failed"));
      },
      "Delete Category",
    );
  };

  const handleConfirmReassignDelete = async (e: FormEvent) => {
    e.preventDefault();
    if (!reassignTarget || !reassignTarget.replacementId) return;
    const { category, replacementId } = reassignTarget;
    try {
      await deleteMutation.mutateAsync({ id: category.id, reassignTo: replacementId });
      const targetName =
        categories.find((c) => c.id === replacementId)?.name ?? "the replacement category";
      if (editingId === category.id) resetForm(false);
      setReassignTarget(null);
      setSavedBanner({
        message: `Moved ${category.primaryProductCount} product(s) to "${targetName}" and deleted "${category.name}".`,
      });
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Reassign & Delete Failed");
    }
  };

  return (
    <section
      id="admin-categories"
      ref={sectionRef}
      className={styles.catalogSectionCard}
      aria-labelledby="admin-categories-heading"
    >
      <div className={styles.tabHeader} style={{ paddingBottom: "0.75rem" }}>
        <div>
          <span className={styles.catalogStepTag}>Step 1 · Categories</span>
          <h2 id="admin-categories-heading" className={styles.tabHeaderTitle} style={{ marginTop: 6 }}>
            Product Categories
          </h2>
          <p className={styles.tabHeaderDesc}>
            Create and organize categories here first. Products below link directly to these categories via dropdown.
          </p>
        </div>
        <div className={styles.tabHeaderActions}>
          {shouldShowForm && categories.length > 0 ? (
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => resetForm(false)}
            >
              Close Category Form
            </button>
          ) : (
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => {
                setSavedBanner(null);
                setReturnToProductAfterCreate(false);
                resetForm(true);
                requestAnimationFrame(() => {
                  formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  nameInputRef.current?.focus();
                });
              }}
            >
              + Create Category
            </button>
          )}
        </div>
      </div>

      {savedBanner ? (
        <StateBanner
          variant="success"
          prominence="exaggerated"
          title="Category saved"
          description={savedBanner.message}
          actionLabel={
            savedBanner.createdCategoryId && onUseCategoryInNewProduct
              ? "+ Create Product in This Category"
              : undefined
          }
          onAction={
            savedBanner.createdCategoryId && onUseCategoryInNewProduct
              ? () => {
                  const catId = savedBanner.createdCategoryId!;
                  setSavedBanner(null);
                  onUseCategoryInNewProduct(catId);
                }
              : undefined
          }
          onDismiss={() => setSavedBanner(null)}
        />
      ) : null}

      {isError ? (
        <AdminQueryError
          title="Could not load categories"
          description={toAdminErrorMessage(error)}
          onRetry={onRetry}
        />
      ) : null}

      {shouldShowForm ? (
        <AdminFormCard
          formRef={formRef}
          isEditing={Boolean(editingId)}
          editingLabel={form.name}
          addTitle={
            returnToProductAfterCreate
              ? "Create Category (will auto-select in your Product below)"
              : "Create New Category"
          }
          editTitle="Edit Category"
          submitLabel={editingId ? "Save Category Changes" : "Create Category"}
          isSubmitting={saveMutation.isPending}
          onCancel={() => resetForm(false)}
          onSubmit={(e) => void handleSubmit(e)}
        >
          {serverError ? (
            <div className={clsx(styles.field, styles.fullSpan)}>
              <StateBanner
                variant={serverError.kind === "rate-limit" ? "warning" : "error"}
                prominence="exaggerated"
                title={
                  serverError.kind === "rate-limit"
                    ? "Slow down — too many updates"
                    : "Could not save category"
                }
                description={serverError.message}
              />
            </div>
          ) : null}

          <div className={styles.field}>
            <div className={styles.fieldLabelRow}>
              <label htmlFor="cat-name-input" className={styles.fieldLabel}>
                Category Name <span style={{ color: "var(--color-danger)" }}>*</span>
              </label>
              <span
                className={clsx(
                  styles.charCount,
                  nameTooLong && styles.charCountOver,
                  !nameTooLong && isNameValid && styles.charCountValid,
                )}
              >
                {form.name.length}/{ADMIN_CATEGORY_LIMITS.NAME_MAX}
              </span>
            </div>
            <input
              ref={nameInputRef}
              id="cat-name-input"
              type="text"
              className={clsx(
                styles.input,
                nameError && styles.inputInvalid,
                !nameError && isNameValid && touched.name && styles.inputValid,
              )}
              aria-invalid={Boolean(nameError)}
              required
              placeholder="e.g. Daily Pooja"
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
            {nameError ? (
              <span className={styles.fieldError}>{nameError}</span>
            ) : (
              <span className={styles.fieldHint}>
                Shown in the Product Category dropdown and storefront filter pills.
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="cat-hindi-input" className={styles.fieldLabel}>
              Hindi Name (Optional)
            </label>
            <input
              id="cat-hindi-input"
              type="text"
              maxLength={ADMIN_CATEGORY_LIMITS.HINDI_NAME_MAX}
              className={styles.input}
              placeholder="e.g. दैनिक पूजा"
              value={form.hindiName}
              onChange={(e) => setForm((prev) => ({ ...prev, hindiName: e.target.value }))}
            />
          </div>

          <div className={clsx(styles.field, styles.fullSpan)}>
            <div className={styles.fieldLabelRow}>
              <label htmlFor="cat-desc-input" className={styles.fieldLabel}>
                Short Description (Optional)
              </label>
              <span
                className={clsx(
                  styles.charCount,
                  descOverLimit && styles.charCountOver,
                  descNearLimit && styles.charCountNear,
                )}
              >
                {descLen}/{ADMIN_CATEGORY_LIMITS.DESCRIPTION_MAX}
              </span>
            </div>
            <input
              id="cat-desc-input"
              type="text"
              className={clsx(
                styles.input,
                descError && styles.inputInvalid,
                !descError && descNearLimit && styles.inputWarning,
              )}
              aria-invalid={Boolean(descError)}
              placeholder="Shown when shoppers filter by this category"
              value={form.description}
              onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
            {descError ? <span className={styles.fieldError}>{descError}</span> : null}
          </div>

          <div className={clsx(styles.field, styles.fullSpan)}>
            <button
              type="button"
              className={styles.btnSecondary}
              style={{ width: "fit-content", fontSize: "0.82rem", padding: "0.35rem 0.75rem" }}
              onClick={() => setShowAdvanced((prev) => !prev)}
            >
              {showAdvanced ? "Hide Advanced Options" : "Advanced Options (Web Link & Display Order)"}
            </button>
          </div>

          {showAdvanced ? (
            <>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Web Link Key (Auto-filled)</label>
                <input
                  type="text"
                  className={styles.input}
                  required
                  placeholder="daily-pooja"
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

          <AdminImageUploader
            label="Category Thumbnail Image (Optional)"
            value={form.imageUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
            entity="category"
            entityId={editingId ?? (form.slug || "shared")}
            recommendedSize="Square 600×600 PNG/WEBP"
            fullWidth
          />

          <div className={clsx(styles.field, styles.fullSpan)}>
            <span className={styles.fieldLabel}>Visibility</span>
            <div className={styles.checkboxGroup}>
              <AdminToggleCheckbox
                label="Show in Header 'Products' Dropdown"
                checked={form.showInHeader}
                onChange={(checked) => setForm((prev) => ({ ...prev, showInHeader: checked }))}
              />
              <AdminToggleCheckbox
                label="Show in Homepage Category Grid"
                checked={form.showOnHome}
                onChange={(checked) => setForm((prev) => ({ ...prev, showOnHome: checked }))}
              />
              <AdminToggleCheckbox
                label="Active (Visible to shoppers)"
                checked={form.isActive}
                onChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
              />
            </div>
          </div>
        </AdminFormCard>
      ) : null}

      <div className={styles.tableCard}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Image</th>
                <th>Category</th>
                <th>Assigned Products</th>
                <th>Shown In</th>
                <th>Status</th>
                <th className={styles.thRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <AdminTableSkeleton
                  rows={5}
                  columns={["thumb", "title", "badge", "badges", "badge", "actions"]}
                />
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <AdminEmptyState
                      title="No categories yet"
                      description="Create your first category in the form above so products below can select it."
                    />
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const isFiltered = activeFilterCategoryId === cat.id;
                  const extraTagged = Math.max(0, cat.productCount - cat.primaryProductCount);

                  return (
                    <tr
                      key={cat.id}
                      className={clsx(editingId === cat.id && styles.rowEditing)}
                    >
                      <td>
                        <AdminThumbnailCell
                          src={cat.imageUrl}
                          alt={cat.name}
                          entity="category"
                          entityId={cat.id}
                        />
                      </td>
                      <td>
                        <strong>{cat.name}</strong>
                        <div className={styles.subText}>
                          {cat.hindiName ? `${cat.hindiName} · ` : ""}?category={cat.slug}
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={clsx(
                            styles.badge,
                            styles.badgeInteractive,
                            isFiltered && styles.badgePrimary,
                          )}
                          title="Filter products below by this category"
                          onClick={() => onFilterProductsByCategory(isFiltered ? "all" : cat.id)}
                        >
                          {cat.primaryProductCount} primary
                          {extraTagged > 0 ? ` · +${extraTagged} tagged` : ""}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <AdminToggleCheckbox
                            label="Header"
                            checked={cat.showInHeader}
                            onChange={(checked) =>
                              void patchMutation.mutate({
                                id: cat.id,
                                patch: { showInHeader: checked },
                              })
                            }
                          />
                          <AdminToggleCheckbox
                            label="Home"
                            checked={cat.showOnHome}
                            onChange={(checked) =>
                              void patchMutation.mutate({
                                id: cat.id,
                                patch: { showOnHome: checked },
                              })
                            }
                          />
                        </div>
                      </td>
                      <td>
                        <AdminToggleCheckbox
                          label={cat.isActive ? "Active" : "Hidden"}
                          checked={cat.isActive}
                          onChange={(checked) =>
                            void patchMutation.mutate({
                              id: cat.id,
                              patch: { isActive: checked },
                            })
                          }
                        />
                      </td>
                      <td className={styles.tdRight}>
                        <AdminTableActions
                          onEdit={() => handleEdit(cat)}
                          onDelete={() => handleRequestDelete(cat)}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {reassignTarget ? (
        <ModalDialog
          open
          onOpenChange={(open) => {
            if (!open && !deleteMutation.isPending) setReassignTarget(null);
          }}
          title="Move Products Before Deleting Category"
          variant="center"
          overlayClassName={styles.modalOverlay}
          cardClassName={styles.modalCard}
        >
          <div className={styles.modalHeader}>
            <h3 className={styles.modalTitle}>Move Products Before Deleting</h3>
            <ModalDialogClose asChild>
              <button
                type="button"
                className={styles.modalCloseBtn}
                disabled={deleteMutation.isPending}
                aria-label="Close dialog"
              >
                &times;
              </button>
            </ModalDialogClose>
          </div>
          <form className={styles.modalBody} onSubmit={(e) => void handleConfirmReassignDelete(e)}>
            <p style={{ margin: 0, lineHeight: 1.5 }}>
              <strong>{reassignTarget.category.name}</strong> is currently the primary category for{" "}
              <strong>{reassignTarget.category.primaryProductCount}</strong> product
              {reassignTarget.category.primaryProductCount === 1 ? "" : "s"}. Select a
              replacement category so none of those products become uncategorized:
            </p>
            <div className={styles.field}>
              <label htmlFor="reassign-cat-select" className={styles.fieldLabel}>
                Replacement Primary Category *
              </label>
              <select
                id="reassign-cat-select"
                className={styles.select}
                required
                value={reassignTarget.replacementId}
                disabled={deleteMutation.isPending}
                onChange={(e) =>
                  setReassignTarget((prev) =>
                    prev ? { ...prev, replacementId: e.target.value } : null,
                  )
                }
              >
                {categories
                  .filter((c) => c.id !== reassignTarget.category.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.isActive ? "" : " (Hidden)"}
                    </option>
                  ))}
              </select>
            </div>
            <div className={styles.modalActions}>
              <ModalDialogClose asChild>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </button>
              </ModalDialogClose>
              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={deleteMutation.isPending || !reassignTarget.replacementId}
              >
                {deleteMutation.isPending
                  ? "Moving & Deleting…"
                  : `Move ${reassignTarget.category.primaryProductCount} Product${reassignTarget.category.primaryProductCount === 1 ? "" : "s"} & Delete`}
              </button>
            </div>
          </form>
        </ModalDialog>
      ) : null}
    </section>
  );
}

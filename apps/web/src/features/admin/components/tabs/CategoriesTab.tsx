import {
  adminCategoryUpsertSchema,
  type AdminCategoryRecord,
} from "@repo/shared";
import clsx from "clsx";
import { useRef, useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useDeleteAdminCategory,
  useQuickPatchAdminCategory,
  useSaveAdminCategory,
} from "../../api";
import type { AdminTabFeedbackProps } from "../../types";
import { toSlug } from "../../utils/slug";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminImageUploader,
  AdminSectionGuide,
  adminSharedStyles as styles,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
} from "../shared";

interface CategoryFormState {
  name: string;
  slug: string;
  hindiName: string;
  description: string;
  imageUrl: string;
  showInHeader: boolean;
  showOnHome: boolean;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  hindiName: "",
  description: "",
  imageUrl: "",
  showInHeader: true,
  showOnHome: true,
  sortOrder: 0,
  isActive: true,
};

export function CategoriesTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const { data, isLoading } = useAdminCategories();
  const saveMutation = useSaveAdminCategory();
  const patchMutation = useQuickPatchAdminCategory();
  const deleteMutation = useDeleteAdminCategory();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const formRef = useRef<HTMLDivElement>(null);

  const categories = data?.items ?? [];

  const resetForm = () => {
    setEditingId(null);
    setSlugLocked(false);
    setForm({ ...EMPTY_FORM, sortOrder: categories.length });
  };

  const handleEdit = (cat: AdminCategoryRecord) => {
    setEditingId(cat.id);
    setSlugLocked(true);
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
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = adminCategoryUpsertSchema.safeParse({
      name: form.name,
      slug: form.slug || toSlug(form.name),
      hindiName: form.hindiName.trim() || null,
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      showInHeader: form.showInHeader,
      showOnHome: form.showOnHome,
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
    });

    if (!parsed.success) {
      showAlert("Please enter a category name.", "Check Details");
      return;
    }

    try {
      await saveMutation.mutateAsync({ id: editingId ?? undefined, input: parsed.data });
      resetForm();
      showAlert(
        editingId ? "Category updated." : "Filter category created.",
        "Saved",
      );
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Save Failed");
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <AdminTabHeader
        title="Product Categories"
        description="Group your incense sticks so shoppers can filter scents quickly from the menu and Products page."
        actions={
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            + Add Category
          </button>
        }
      />

      <AdminSectionGuide
        title="How categories work"
        summary="Create categories like Daily Pooja or Woody, then tick them inside any Product so shoppers can filter scents easily."
      />

      <div className={styles.tableCard}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Image</th>
                <th>Category</th>
                <th>Products</th>
                <th>Shown In</th>
                <th>Status</th>
                <th className={styles.thRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <AdminTableSkeleton
                  rows={5}
                  columns={["thumb", "title", "number", "badges", "badge", "actions"]}
                />
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <AdminEmptyState
                      title="No categories yet"
                      description="Create your first category below so customers can filter products."
                    />
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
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
                      {cat.hindiName ? (
                        <div className={styles.subText}>{cat.hindiName}</div>
                      ) : null}
                    </td>
                    <td>
                      <span className={styles.badge}>{cat.productCount} items</span>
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
                        onDelete={() =>
                          showConfirm(
                            `Delete category "${cat.name}"? Products will keep existing data but unlink from this filter.`,
                            () => {
                              void deleteMutation.mutate(cat.id);
                              if (editingId === cat.id) resetForm();
                            },
                            "Delete Category",
                          )
                        }
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminFormCard
        formRef={formRef}
        isEditing={Boolean(editingId)}
        editingLabel={form.name}
        addTitle="Add Filter Category"
        editTitle="Edit Filter Category"
        isSubmitting={saveMutation.isPending}
        onCancel={resetForm}
        onSubmit={(e) => void handleSubmit(e)}
      >
        <div className={styles.field}>
          <label className={styles.fieldLabel}>
            Category Name <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <input
            type="text"
            className={styles.input}
            required
            placeholder="e.g. Daily Pooja"
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((prev) => ({
                ...prev,
                name,
                slug: slugLocked ? prev.slug : toSlug(name),
              }));
            }}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Hindi Name (Optional)</label>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. दैनिक पूजा"
            value={form.hindiName}
            onChange={(e) => setForm((prev) => ({ ...prev, hindiName: e.target.value }))}
          />
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <label className={styles.fieldLabel}>Short Description (Optional)</label>
          <input
            type="text"
            className={styles.input}
            placeholder="Shown when shoppers filter by this category"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />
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
          label="Category Thumbnail Image"
          value={form.imageUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
          entity="category"
          entityId={editingId ?? (form.slug || "shared")}
          recommendedSize="Square 600×600 PNG/WEBP"
          fullWidth
        />

        <div className={clsx(styles.field, styles.fullSpan)}>
          <span className={styles.fieldLabel}>Visibility</span>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", paddingTop: 4 }}>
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
              label="Active"
              checked={form.isActive}
              onChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
            />
          </div>
        </div>
      </AdminFormCard>
    </div>
  );
}

import {
  ADMIN_PRODUCT_STATUSES,
  type AdminCategoryRecord,
  type AdminProductDetail,
  type AdminProductListItem,
  type AdminProductStatus,
} from "@repo/shared";
import clsx from "clsx";
import { useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import {
  toAdminErrorMessage,
  useAdminProductDetail,
  useDeleteAdminProduct,
  useQuickPatchAdminProduct,
} from "../../../api";
import { PRODUCT_STATUS_LABELS } from "../../../labels";
import type { AdminTabFeedbackProps } from "../../../types";
import { formatInr } from "../../../utils/slug";
import {
  AdminEmptyState,
  AdminQueryError,
  adminSharedStyles as styles,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
} from "../../shared";
import { ProductEditorForm, type ProductEditorHandle } from "./ProductEditorForm";

export interface ProductsSectionHandle {
  openCreateWithCategory: (categoryId?: string) => void;
  selectCategoryInOpenForm: (categoryId: string) => void;
}

interface ProductsSectionProps {
  ref?: Ref<ProductsSectionHandle>;
  products: AdminProductListItem[];
  categories: AdminCategoryRecord[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  filterCategoryId: string;
  onFilterCategoryChange: (categoryId: string) => void;
  onRequestCreateCategory: () => void;
  showAlert: AdminTabFeedbackProps["showAlert"];
  showConfirm: AdminTabFeedbackProps["showConfirm"];
}

export function ProductsSection({
  ref,
  products,
  categories,
  isLoading,
  isError,
  error,
  onRetry,
  filterCategoryId,
  onFilterCategoryChange,
  onRequestCreateCategory,
  showAlert,
  showConfirm,
}: ProductsSectionProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftPrimaryCategoryId, setDraftPrimaryCategoryId] = useState("");
  const detailQuery = useAdminProductDetail(editingId);

  const quickPatchMutation = useQuickPatchAdminProduct();
  const deleteMutation = useDeleteAdminProduct();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<AdminProductStatus | "all">("all");
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<ProductEditorHandle>(null);

  const shouldShowForm = isFormOpen || (!isLoading && !isError && products.length === 0);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCategoryId !== "all" && !p.categoryIds.includes(filterCategoryId)) {
        return false;
      }
      if (filterStatus !== "all" && p.status !== filterStatus) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.primaryCategoryName.toLowerCase().includes(q) ||
        (p.scentGroup ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, search, filterCategoryId, filterStatus]);

  const hasActiveFilters =
    Boolean(search.trim()) || filterCategoryId !== "all" || filterStatus !== "all";

  const openCreate = (preselectCategoryId = "") => {
    setSavedBanner(null);
    setEditingId(null);
    setDraftPrimaryCategoryId(preselectCategoryId);
    setIsFormOpen(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (preselectCategoryId) {
        editorRef.current?.selectPrimaryCategory(preselectCategoryId);
      } else {
        editorRef.current?.scrollIntoView();
      }
    });
  };

  useImperativeHandle(ref, () => ({
    openCreateWithCategory: (categoryId = "") => {
      openCreate(categoryId);
    },
    selectCategoryInOpenForm: (categoryId: string) => {
      setIsFormOpen(true);
      setDraftPrimaryCategoryId(categoryId);
      requestAnimationFrame(() => {
        editorRef.current?.selectPrimaryCategory(categoryId);
      });
    },
  }));

  const handleEdit = (item: AdminProductListItem) => {
    setSavedBanner(null);
    setEditingId(item.id);
    setIsFormOpen(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setDraftPrimaryCategoryId("");
    setIsFormOpen(false);
  };

  const handleSavedProduct = (saved: AdminProductDetail, wasEditing: boolean) => {
    setSavedBanner(
      wasEditing
        ? `"${saved.name}" updated under ${saved.primaryCategoryName}.`
        : `"${saved.name}" created under ${saved.primaryCategoryName}.`,
    );
  };

  return (
    <section
      id="admin-products"
      className={styles.catalogSectionCard}
      aria-labelledby="admin-products-heading"
    >
      <div className={styles.tabHeader} style={{ paddingBottom: "0.75rem" }}>
        <div>
          <span className={styles.catalogStepTag}>Step 2 · Products</span>
          <h2
            id="admin-products-heading"
            className={styles.tabHeaderTitle}
            style={{ marginTop: 6 }}
          >
            Incense Products
          </h2>
          <p className={styles.tabHeaderDesc}>
            Browse, filter, and create incense products linked to your categories above via dropdown.
          </p>
        </div>
        <div className={styles.tabHeaderActions}>
          {shouldShowForm && products.length > 0 ? (
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={resetForm}
            >
              Close Product Form
            </button>
          ) : (
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => openCreate(filterCategoryId !== "all" ? filterCategoryId : "")}
            >
              + Create Product
            </button>
          )}
        </div>
      </div>

      {savedBanner ? (
        <StateBanner
          variant="success"
          prominence="exaggerated"
          title="Product saved"
          description={savedBanner}
          onDismiss={() => setSavedBanner(null)}
        />
      ) : null}

      {isError ? (
        <AdminQueryError
          title="Could not load products"
          description={toAdminErrorMessage(error)}
          onRetry={onRetry}
        />
      ) : null}

      {shouldShowForm ? (
        <ProductEditorForm
          key={editingId ? (detailQuery.data?.id ?? `loading-${editingId}`) : "new"}
          ref={editorRef}
          formRef={formRef}
          editingId={editingId}
          initialDetail={editingId ? (detailQuery.data ?? null) : null}
          initialPrimaryCategoryId={draftPrimaryCategoryId}
          isLoadingDetail={Boolean(editingId && detailQuery.isLoading)}
          isDetailError={Boolean(editingId && detailQuery.isError)}
          detailError={detailQuery.error}
          onRetryDetail={() => void detailQuery.refetch()}
          categories={categories}
          defaultSortOrder={products.length}
          onRequestCreateCategory={onRequestCreateCategory}
          onSaved={handleSavedProduct}
          onReset={resetForm}
        />
      ) : null}

      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.searchInput}
          placeholder="Search by product name, scent, or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className={styles.selectFilter}
          aria-label="Filter products by category"
          value={filterCategoryId}
          onChange={(e) => onFilterCategoryChange(e.target.value)}
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.productCount})
            </option>
          ))}
        </select>
        <select
          className={styles.selectFilter}
          aria-label="Filter products by status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as AdminProductStatus | "all")}
        >
          <option value="all">All Statuses</option>
          {ADMIN_PRODUCT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {PRODUCT_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Product</th>
                <th>Category</th>
                <th>Prices</th>
                <th>Quick Toggles</th>
                <th className={styles.thRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <AdminTableSkeleton
                  rows={6}
                  columns={["thumb", "title", "badges", "text", "badges", "actions"]}
                />
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <AdminEmptyState
                      title={
                        hasActiveFilters
                          ? "No incense products match these filters"
                          : "No incense products yet"
                      }
                      description={
                        hasActiveFilters
                          ? "Clear your search or category filter, or add a new product above."
                          : "Create your first incense product in the form above."
                      }
                      action={
                        hasActiveFilters ? (
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            onClick={() => {
                              setSearch("");
                              onFilterCategoryChange("all");
                              setFilterStatus("all");
                            }}
                          >
                            Clear Filters
                          </button>
                        ) : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                filteredProducts.map((item) => {
                  const secondaryNames = item.categoryNames.filter(
                    (name) => name !== item.primaryCategoryName,
                  );

                  return (
                    <tr
                      key={item.id}
                      className={clsx(editingId === item.id && styles.rowEditing)}
                    >
                      <td>
                        <AdminThumbnailCell
                          src={item.primaryImage}
                          alt={item.name}
                          entity="product"
                          entityId={item.id}
                        />
                      </td>
                      <td>
                        <strong>{item.name}</strong>
                        <div className={styles.subText}>
                          {item.hindiName ? `${item.hindiName} · ` : ""}
                          {item.scentGroup ?? "Incense Sticks"}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          <span
                            className={clsx(styles.badge, styles.badgePrimary)}
                            title="Primary Category"
                          >
                            {item.primaryCategoryName}
                          </span>
                          {secondaryNames.map((catName) => (
                            <span
                              key={catName}
                              className={clsx(styles.badge, styles.badgeSecondary)}
                              title="Extra Filter Tag"
                            >
                              {catName}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <strong>
                          {item.minPrice === item.maxPrice
                            ? formatInr(item.minPrice)
                            : `${formatInr(item.minPrice)} – ${formatInr(item.maxPrice)}`}
                        </strong>
                        <div className={styles.subText}>
                          {item.variantCount}{" "}
                          {item.variantCount === 1 ? "pack size" : "pack sizes"}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "grid", gap: 4 }}>
                          <AdminToggleCheckbox
                            label="Live"
                            checked={item.status === "ACTIVE"}
                            onChange={(checked) =>
                              void quickPatchMutation.mutate({
                                id: item.id,
                                patch: { status: checked ? "ACTIVE" : "DRAFT" },
                              })
                            }
                          />
                          <AdminToggleCheckbox
                            label="Homepage Bestseller"
                            checked={item.showOnHome}
                            onChange={(checked) =>
                              void quickPatchMutation.mutate({
                                id: item.id,
                                patch: { showOnHome: checked, isBestseller: checked },
                              })
                            }
                          />
                        </div>
                      </td>
                      <td className={styles.tdRight}>
                        <AdminTableActions
                          onView={() => window.open(`/products/${item.slug}`, "_blank")}
                          onEdit={() => handleEdit(item)}
                          onDelete={() =>
                            showConfirm(
                              `Delete "${item.name}" permanently?`,
                              () => {
                                void deleteMutation
                                  .mutateAsync(item.id)
                                  .then(() => {
                                    if (editingId === item.id) resetForm();
                                    setSavedBanner(`Deleted "${item.name}".`);
                                  })
                                  .catch((err) =>
                                    showAlert(toAdminErrorMessage(err), "Delete Failed"),
                                  );
                              },
                              "Delete Product",
                            )
                          }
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
    </section>
  );
}

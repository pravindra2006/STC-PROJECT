import type {
  AdminCollectionDetail,
  AdminCollectionSummary,
  AdminProductSummary,
  UpsertCollectionInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { CollectionCard } from "@/features/collections";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  useAdminCollectionDetail,
  useAdminCollections,
  useAdminProducts,
  useCollectionMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import type { AdminTabFeedbackProps } from "../../types";
import { toSlug } from "../../utils/slug";
import { PlusIcon, TrashIcon } from "../AdminIcons";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminImageUploader,
  AdminPaginationBar,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

interface CollectionProductDraft {
  productId: string;
  isFeatured: boolean;
  sortOrder: number;
}

export function CollectionsTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [sortBy, setSortBy] = useState("sort_asc");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminCollections({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    sortBy,
  });
  const { data: allProductsData } = useAdminProducts({});
  const allProducts = useMemo(
    () => allProductsData?.items ?? [],
    [allProductsData?.items],
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFormSeq, setNewFormSeq] = useState(0);
  const { data: editingDetail } = useAdminCollectionDetail(editingId);
  const { quickPatch, remove } = useCollectionMutations();
  const formRef = useRef<HTMLDivElement>(null);

  const resetToNew = () => {
    setEditingId(null);
    setNewFormSeq((n) => n + 1);
  };

  const handleEdit = (col: AdminCollectionSummary) => {
    setEditingId(col.id);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (col: AdminCollectionSummary) => {
    showConfirm(
      `Delete collection "${col.title}"? Products inside it will remain in the catalog.`,
      () => {
        remove.mutate(col.id, {
          onSuccess: () => {
            if (editingId === col.id) resetToNew();
            showAlert("Collection deleted.", "Deleted");
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Delete Failed"),
        });
      },
      "Delete Collection",
    );
  };

  const items = data?.items ?? [];
  const total = data?.meta?.total ?? items.length;

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Collections Directory"
        description="Manage storefront collections, featured tiles, and curated product ordering."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              resetToNew();
              formRef.current?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <PlusIcon size={15} />
            <span>New Collection</span>
          </button>
        }
      />

      <div className={s.controlBar}>
        <input
          type="text"
          className={s.searchInput}
          placeholder="Search collections by title or slug…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={s.selectFilter}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="sort_asc">Sort Order</option>
          <option value="title_asc">Title A–Z</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      <div className={s.tableContainer}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Image</th>
              <th>Collection</th>
              <th>Products</th>
              <th>Directory</th>
              <th>Featured</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <AdminTableSkeleton
                rows={5}
                columns={["thumb", "title", "badge", "badge", "badge", "badge", "actions"]}
              />
            ) : items.length > 0 ? (
              items.map((col) => (
                <tr
                  key={col.id}
                  className={editingId === col.id ? s.editingRow : undefined}
                >
                  <td>
                    <AdminThumbnailCell
                      src={col.imageUrl}
                      alt={col.imageAlt ?? col.title}
                      entity="collections"
                      entityId={col.id}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{col.title}</div>
                    <div className={s.fieldHint}>
                      {col.href ?? `/collections/${col.slug}`}
                    </div>
                  </td>
                  <td>
                    <span className={clsx(s.badge, s.badgeGold)}>
                      {col.productCount ?? 0} products
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={clsx(
                        s.quickToggle,
                        col.showInDirectory && s.quickToggleOn,
                      )}
                      onClick={() =>
                        quickPatch.mutate({
                          id: col.id,
                          body: { showInDirectory: !col.showInDirectory },
                        })
                      }
                    >
                      {col.showInDirectory ? "Shown" : "Hidden"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={clsx(s.quickToggle, col.isFeatured && s.quickToggleOn)}
                      onClick={() =>
                        quickPatch.mutate({
                          id: col.id,
                          body: { isFeatured: !col.isFeatured },
                        })
                      }
                    >
                      {col.isFeatured ? "★ Featured" : "Standard"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={clsx(s.quickToggle, col.isActive && s.quickToggleOn)}
                      onClick={() =>
                        quickPatch.mutate({
                          id: col.id,
                          body: { isActive: !col.isActive },
                        })
                      }
                    >
                      {col.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td>
                    <AdminTableActions
                      onEdit={() => handleEdit(col)}
                      onDelete={() => handleDelete(col)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7}>
                  <AdminEmptyState title="No collections found" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdminPaginationBar total={total} page={page} limit={10} onChange={setPage} />

      <div ref={formRef}>
        {editingId && !editingDetail ? (
          <div className={s.formCard}>
            <p className={s.fieldHint}>Loading collection details…</p>
          </div>
        ) : (
          <CollectionEditorForm
            key={
              editingDetail && editingId
                ? `${editingDetail.id}:${editingDetail.updatedAt}`
                : `new:${newFormSeq}`
            }
            initialDetail={editingId ? editingDetail : undefined}
            allProducts={allProducts}
            showAlert={showAlert}
            onReset={resetToNew}
          />
        )}
      </div>
    </div>
  );
}

function CollectionEditorForm({
  initialDetail,
  allProducts,
  showAlert,
  onReset,
}: {
  initialDetail?: AdminCollectionDetail;
  allProducts: AdminProductSummary[];
  showAlert: AdminTabFeedbackProps["showAlert"];
  onReset: () => void;
}) {
  const editingId = initialDetail?.id ?? null;
  const [formEntityId] = useState<string>(() => initialDetail?.id ?? crypto.randomUUID());
  const { create, update } = useCollectionMutations();

  const [slugTouched, setSlugTouched] = useState(() => Boolean(initialDetail));
  const [title, setTitle] = useState(() => initialDetail?.title ?? "");
  const [slug, setSlug] = useState(() => initialDetail?.slug ?? "");
  const [subtitle, setSubtitle] = useState(() => initialDetail?.subtitle ?? "");
  const [description, setDescription] = useState(() => initialDetail?.description ?? "");
  const [href, setHref] = useState(() => initialDetail?.href ?? "");
  const [imageUrl, setImageUrl] = useState(() => initialDetail?.imageUrl ?? "");
  const [imageAlt, setImageAlt] = useState(() => initialDetail?.imageAlt ?? "");
  const [seoTitle, setSeoTitle] = useState(() => initialDetail?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    () => initialDetail?.seoDescription ?? "",
  );
  const [showInDirectory, setShowInDirectory] = useState(
    () => initialDetail?.showInDirectory ?? true,
  );
  const [isFeatured, setIsFeatured] = useState(() => initialDetail?.isFeatured ?? false);
  const [isActive, setIsActive] = useState(() => initialDetail?.isActive ?? true);
  const [sortOrder, setSortOrder] = useState(() => initialDetail?.sortOrder ?? 0);
  const [boundProducts, setBoundProducts] = useState<CollectionProductDraft[]>(() =>
    initialDetail
      ? initialDetail.products.map((p) => ({
          productId: p.productId,
          isFeatured: p.isFeatured,
          sortOrder: p.sortOrder,
        }))
      : [],
  );
  const [pickProductId, setPickProductId] = useState("");

  const handleAddProduct = () => {
    if (!pickProductId) return;
    if (boundProducts.some((p) => p.productId === pickProductId)) {
      showAlert("That product is already assigned to this collection.", "Duplicate");
      return;
    }
    setBoundProducts((prev) => [
      ...prev,
      { productId: pickProductId, isFeatured: false, sortOrder: prev.length },
    ]);
    setPickProductId("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      showAlert("Title and slug are required.", "Validation Error");
      return;
    }

    const payload: UpsertCollectionInput = {
      slug: slug.trim().toLowerCase(),
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      description: description.trim() || null,
      href: href.trim() || null,
      imageUrl: imageUrl.trim() || null,
      imageAlt: imageAlt.trim() || null,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      showInDirectory,
      isFeatured,
      isActive,
      sortOrder: Number(sortOrder) || 0,
      products: boundProducts,
    };

    if (editingId) {
      update.mutate(
        { id: editingId, body: payload },
        {
          onSuccess: () => {
            showAlert("Collection updated.", "Saved");
            onReset();
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Update Failed"),
        },
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          showAlert("Collection created.", "Created");
          onReset();
        },
        onError: (err) => showAlert(toAdminErrorMessage(err), "Create Failed"),
      });
    }
  };

  const previewImageSrc = resolveDisplayMediaUrl(imageUrl, "collections", formEntityId);

  return (
    <AdminFormCard
      isEditing={Boolean(editingId)}
      editingLabel={title}
      addTitle="Create Collection"
      editTitle="Edit Collection"
      isSubmitting={create.isPending || update.isPending}
      onCancel={onReset}
      onSubmit={handleSubmit}
      preview={
        <div className={s.storePreviewFrame}>
          <div className={s.storePreviewPad} style={{ maxWidth: 320, margin: "0 auto" }}>
            <CollectionCard
              previewMode
              item={{
                id: editingId ?? "preview",
                title: title.trim() || "Collection Title",
                href: href.trim() || `/collections/${slug || "sample"}`,
                image: previewImageSrc || null,
                alt: imageAlt.trim() || title.trim() || "Collection cover",
              }}
            />
          </div>
        </div>
      }
    >
      <div className={s.field}>
        <label className={s.fieldLabel}>Title *</label>
        <input
          type="text"
          className={s.input}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!editingId && !slugTouched) setSlug(toSlug(e.target.value));
          }}
          required
        />
      </div>

      <div className={s.field}>
        <label className={s.fieldLabel}>Slug *</label>
        <input
          type="text"
          className={s.input}
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          required
        />
      </div>

      <div className={s.field}>
        <label className={s.fieldLabel}>Target Href</label>
        <input
          type="text"
          className={s.input}
          value={href}
          onChange={(e) => setHref(e.target.value)}
          placeholder="/collections/incense-sticks"
        />
      </div>

      <div className={s.field}>
        <label className={s.fieldLabel}>Sort Order</label>
        <input
          type="number"
          className={s.input}
          value={sortOrder}
          onChange={(e) => setSortOrder(Number(e.target.value))}
        />
      </div>

      <div className={clsx(s.field, s.fullSpan)}>
        <label className={s.fieldLabel}>Subtitle</label>
        <input
          type="text"
          className={s.input}
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
        />
      </div>

      <div className={clsx(s.field, s.fullSpan)}>
        <label className={s.fieldLabel}>Description</label>
        <textarea
          className={s.textarea}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <AdminImageUploader
        label="Collection Card Image"
        value={imageUrl}
        onChange={setImageUrl}
        entity="collections"
        entityId={formEntityId}
        recommendedSize="960×1200 (4:5)"
        fullWidth
      />

      <div className={s.field}>
        <label className={s.fieldLabel}>Image Alt Text</label>
        <input
          type="text"
          className={s.input}
          value={imageAlt}
          onChange={(e) => setImageAlt(e.target.value)}
        />
      </div>

      <div className={s.field}>
        <label className={s.fieldLabel}>SEO Title</label>
        <input
          type="text"
          className={s.input}
          value={seoTitle}
          onChange={(e) => setSeoTitle(e.target.value)}
        />
      </div>

      <div className={clsx(s.field, s.fullSpan)}>
        <label className={s.fieldLabel}>SEO Description</label>
        <textarea
          className={s.textarea}
          value={seoDescription}
          onChange={(e) => setSeoDescription(e.target.value)}
        />
      </div>

      <div className={clsx(s.checkboxGroup, s.fullSpan)}>
        <AdminToggleCheckbox
          label="Show in /collections Directory"
          checked={showInDirectory}
          onChange={setShowInDirectory}
        />
        <AdminToggleCheckbox
          label="Featured Collection"
          checked={isFeatured}
          onChange={setIsFeatured}
        />
        <AdminToggleCheckbox label="Active" checked={isActive} onChange={setIsActive} />
      </div>

      <div className={s.formSection}>
        <div className={s.formSectionHeader}>
          <h4 className={s.formSectionTitle}>
            Assigned Products ({boundProducts.length})
          </h4>
          <div className={s.chipEntryRow} style={{ maxWidth: "420px" }}>
            <select
              className={s.select}
              value={pickProductId}
              onChange={(e) => setPickProductId(e.target.value)}
            >
              <option value="">Select product to add…</option>
              {allProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.slug})
                </option>
              ))}
            </select>
            <button type="button" className={s.btnSecondary} onClick={handleAddProduct}>
              Add
            </button>
          </div>
        </div>

        <div className={s.builderList}>
          {boundProducts.map((bp, idx) => {
            const prod = allProducts.find((p) => p.id === bp.productId);
            return (
              <div key={bp.productId} className={s.builderRow}>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Product</label>
                  <input
                    type="text"
                    className={s.input}
                    readOnly
                    value={prod ? `${prod.name} (${prod.slug})` : bp.productId}
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Sort Order</label>
                  <input
                    type="number"
                    className={s.input}
                    value={bp.sortOrder}
                    onChange={(e) =>
                      setBoundProducts((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, sortOrder: Number(e.target.value) } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <AdminToggleCheckbox
                    label="Featured in Collection"
                    checked={bp.isFeatured}
                    onChange={(checked) =>
                      setBoundProducts((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, isFeatured: checked } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.builderRowActions}>
                  <button
                    type="button"
                    className={clsx(s.btnAction, s.btnDelete)}
                    onClick={() =>
                      setBoundProducts((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <TrashIcon size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminFormCard>
  );
}

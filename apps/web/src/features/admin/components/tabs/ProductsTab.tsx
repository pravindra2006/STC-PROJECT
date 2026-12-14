import {
  ADMIN_PRODUCT_STATUSES,
  adminProductUpsertSchema,
  type AdminProductListItem,
  type AdminProductStatus,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  uploadAdminMedia,
  useAdminCategories,
  useAdminProductDetail,
  useAdminProducts,
  useDeleteAdminProduct,
  useQuickPatchAdminProduct,
  useSaveAdminProduct,
  validateAdminImageFile,
} from "../../api";
import { PRODUCT_STATUS_LABELS } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { formatInr, toSlug } from "../../utils/slug";
import { UploadCloudIcon } from "../AdminIcons";
import {
  AdminChipListInput,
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

interface VariantDraft {
  sku: string;
  title: string;
  stickCount: string;
  weightGrams: string;
  price: number;
  compareAtPrice: string;
  stockCount: number;
  isDefault: boolean;
  isActive: boolean;
}

interface NoteDraft {
  stage: string;
  title: string;
  description: string;
}

interface IngredientDraft {
  name: string;
  role: string;
  origin: string;
  description: string;
}

interface ProductFormState {
  name: string;
  slug: string;
  shortTitle: string;
  hindiName: string;
  subtitle: string;
  description: string;
  quote: string;
  scentGroup: string;
  badge: string;
  burnTime: string;
  stickLength: string;
  netWeight: string;
  cardBgColor: string;
  status: AdminProductStatus;
  isBestseller: boolean;
  showOnHome: boolean;
  sortOrder: number;
  categoryIds: string[];
  primaryImage: string;
  cardImage: string;
  galleryImages: string[];
  highlightChips: string[];
  variants: VariantDraft[];
  notes: NoteDraft[];
  ingredients: IngredientDraft[];
  // Preserved advanced specs/craft/usage when editing existing item
  preservedTraitSpecs: Array<{
    kind: "TRAIT_METER";
    label: string;
    value: string | null;
    score: number | null;
    iconName: string | null;
    sortOrder: number;
  }>;
  craftNotes: Array<{ title: string; body: string; iconName?: string | null; sortOrder: number }>;
  usageSteps: Array<{ stepNumber: number; title: string; instruction: string }>;
}

const DEFAULT_USAGE_STEPS = [
  {
    stepNumber: 1,
    title: "Light the tip",
    instruction: "Hold a flame to the incense tip until it glows evenly.",
  },
  {
    stepNumber: 2,
    title: "Fan out the flame",
    instruction: "Gently blow or wave out the open flame so a steady ember remains.",
  },
  {
    stepNumber: 3,
    title: "Rest in holder",
    instruction: "Place in an upright brass or ceramic incense stand away from drafts.",
  },
];

const DEFAULT_CRAFT_NOTES = [
  {
    title: "100% Bamboo-Less Core",
    body: "Hand-rolled solely from aromatic woods, herbs, flowers, and jiggat bark gum.",
    sortOrder: 0,
  },
  {
    title: "Zero Synthetic Charcoal",
    body: "Clean burning ash with zero harsh soot or petroleum accelerators.",
    sortOrder: 1,
  },
];

function createEmptyForm(): ProductFormState {
  return {
    name: "",
    slug: "",
    shortTitle: "",
    hindiName: "",
    subtitle: "",
    description: "",
    quote: "",
    scentGroup: "",
    badge: "",
    burnTime: "40–45 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#f7efe1",
    status: "ACTIVE",
    isBestseller: false,
    showOnHome: false,
    sortOrder: 0,
    categoryIds: [],
    primaryImage: "",
    cardImage: "",
    galleryImages: [],
    highlightChips: ["Zero Charcoal", "Bamboo-Less"],
    variants: [
      {
        sku: "",
        title: "100 Sticks",
        stickCount: "100",
        weightGrams: "120",
        price: 599,
        compareAtPrice: "849",
        stockCount: 100,
        isDefault: true,
        isActive: true,
      },
    ],
    notes: [
      { stage: "Top Note", title: "", description: "" },
      { stage: "Heart Note", title: "", description: "" },
      { stage: "Base Note", title: "", description: "" },
    ],
    ingredients: [{ name: "", role: "Primary Scent", origin: "India", description: "" }],
    preservedTraitSpecs: [],
    craftNotes: DEFAULT_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  };
}

function detailToFormState(d: NonNullable<ReturnType<typeof useAdminProductDetail>["data"]>): ProductFormState {
  const primary = d.media.find((m) => m.role === "PRIMARY")?.url ?? "";
  const card = d.media.find((m) => m.role === "CARD")?.url ?? "";
  const gallery = d.media.filter((m) => m.role === "GALLERY").map((m) => m.url);

  return {
    name: d.name,
    slug: d.slug,
    shortTitle: d.shortTitle ?? "",
    hindiName: d.hindiName ?? "",
    subtitle: d.subtitle ?? "",
    description: d.description,
    quote: d.quote ?? "",
    scentGroup: d.scentGroup ?? "",
    badge: d.badge ?? "",
    burnTime: d.burnTime ?? "",
    stickLength: d.stickLength ?? "",
    netWeight: d.netWeight ?? "",
    cardBgColor: d.cardBgColor ?? "",
    status: d.status,
    isBestseller: d.isBestseller,
    showOnHome: d.showOnHome,
    sortOrder: d.sortOrder,
    categoryIds: d.categoryIds,
    primaryImage: primary,
    cardImage: card,
    galleryImages: gallery,
    highlightChips: d.specs
      .filter((s) => s.kind === "HIGHLIGHT_CHIP")
      .map((s) => s.label),
    variants: d.variants.map((v) => ({
      sku: v.sku,
      title: v.title,
      stickCount: v.stickCount != null ? String(v.stickCount) : "",
      weightGrams: v.weightGrams != null ? String(v.weightGrams) : "",
      price: v.price,
      compareAtPrice: v.compareAtPrice != null ? String(v.compareAtPrice) : "",
      stockCount: v.stockCount,
      isDefault: v.isDefault,
      isActive: v.isActive,
    })),
    notes: d.notes.map((n) => ({
      stage: n.stage,
      title: n.title,
      description: n.description ?? "",
    })),
    ingredients: d.ingredients.map((i) => ({
      name: i.name,
      role: i.role,
      origin: i.origin ?? "",
      description: i.description ?? "",
    })),
    preservedTraitSpecs: d.specs
      .filter((s) => s.kind === "TRAIT_METER")
      .map((s) => ({
        kind: "TRAIT_METER" as const,
        label: s.label,
        value: s.value ?? null,
        score: s.score ?? null,
        iconName: s.iconName ?? null,
        sortOrder: s.sortOrder,
      })),
    craftNotes: d.craftNotes.length > 0 ? d.craftNotes : DEFAULT_CRAFT_NOTES,
    usageSteps: d.usageSteps.length > 0 ? d.usageSteps : DEFAULT_USAGE_STEPS,
  };
}

export function ProductsTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const productsQuery = useAdminProducts();
  const categoriesQuery = useAdminCategories();

  const [editingId, setEditingId] = useState<string | null>(null);
  const detailQuery = useAdminProductDetail(editingId);

  const quickPatchMutation = useQuickPatchAdminProduct();
  const deleteMutation = useDeleteAdminProduct();

  const [search, setSearch] = useState("");
  const [filterCategoryId, setFilterCategoryId] = useState("all");
  const formRef = useRef<HTMLDivElement>(null);

  const products = useMemo(
    () => productsQuery.data?.items ?? [],
    [productsQuery.data?.items],
  );
  const categories = categoriesQuery.data?.items ?? [];

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCategoryId !== "all" && !p.categoryIds.includes(filterCategoryId)) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.scentGroup ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, search, filterCategoryId]);

  const handleEdit = (item: AdminProductListItem) => {
    setEditingId(item.id);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetForm = () => {
    setEditingId(null);
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <AdminTabHeader
        title="Incense Products"
        description="Manage single scents and pure incense multi-packs shown in your store."
        actions={
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            + Add Incense Product
          </button>
        }
      />

      <AdminSectionGuide
        title="Simple 3-Step Product Editor"
        summary="Fill in basics & categories, set your pack sizes & prices, and upload your product photos."
      />

      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.searchInput}
          placeholder="Search by product name or scent…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className={styles.select}
          style={{ maxWidth: 240 }}
          value={filterCategoryId}
          onChange={(e) => setFilterCategoryId(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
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
                <th>Categories</th>
                <th>Prices</th>
                <th>Quick Toggles</th>
                <th className={styles.thRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {productsQuery.isLoading ? (
                <AdminTableSkeleton
                  rows={6}
                  columns={["thumb", "title", "badges", "text", "badges", "actions"]}
                />
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <AdminEmptyState
                      title="No matching incense products"
                      description="Clear your search filter or add a new incense scent below."
                    />
                  </td>
                </tr>
              ) : (
                filteredProducts.map((item) => (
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
                        {item.categoryNames.map((catName) => (
                          <span key={catName} className={styles.badge}>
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
                        {item.variantCount} {item.variantCount === 1 ? "pack size" : "pack sizes"}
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
                              void deleteMutation.mutate(item.id);
                              if (editingId === item.id) resetForm();
                            },
                            "Delete Product",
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

      <ProductEditorForm
        key={editingId ? (detailQuery.data?.id ?? `loading-${editingId}`) : "new"}
        formRef={formRef}
        editingId={editingId}
        initialDetail={editingId ? (detailQuery.data ?? null) : null}
        isLoadingDetail={Boolean(editingId && detailQuery.isLoading)}
        categories={categories}
        defaultSortOrder={products.length}
        showAlert={showAlert}
        onReset={resetForm}
      />
    </div>
  );
}

function ProductEditorForm({
  formRef,
  editingId,
  initialDetail,
  isLoadingDetail,
  categories,
  defaultSortOrder,
  showAlert,
  onReset,
}: {
  formRef: React.RefObject<HTMLDivElement | null>;
  editingId: string | null;
  initialDetail: ReturnType<typeof useAdminProductDetail>["data"] | null;
  isLoadingDetail: boolean;
  categories: NonNullable<ReturnType<typeof useAdminCategories>["data"]>["items"];
  defaultSortOrder: number;
  showAlert: AdminTabFeedbackProps["showAlert"];
  onReset: () => void;
}) {
  const saveMutation = useSaveAdminProduct();
  const [slugLocked, setSlugLocked] = useState(Boolean(initialDetail));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() =>
    initialDetail
      ? detailToFormState(initialDetail)
      : { ...createEmptyForm(), sortOrder: defaultSortOrder },
  );

  const handleGalleryUpload = async (file: File | undefined) => {
    if (!file) return;
    const check = validateAdminImageFile(file);
    if (!check.valid) {
      showAlert("Please choose a valid JPG, PNG, or WEBP photo under 15 MB.", "Photo Check");
      return;
    }
    setGalleryUploading(true);
    try {
      const uploaded = await uploadAdminMedia("product", editingId ?? (form.slug || "gallery"), file);
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, uploaded.url],
      }));
    } catch {
      showAlert("Could not upload gallery photo right now. Please try again.", "Upload Issue");
    } finally {
      setGalleryUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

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
      categoryIds: form.categoryIds,
      variants,
      media,
      notes,
      specs,
      ingredients,
      craftNotes: form.craftNotes,
      usageSteps: form.usageSteps,
    });

    if (!parsed.success) {
      showAlert(
        "Please fill in the product name, full description, primary photo, and at least one pack price.",
        "Check Details",
      );
      return;
    }

    try {
      await saveMutation.mutateAsync({ id: editingId ?? undefined, input: parsed.data });
      if (!editingId) {
        setSlugLocked(false);
        setForm({ ...createEmptyForm(), sortOrder: defaultSortOrder + 1 });
      }
      onReset();
      showAlert(editingId ? "Product updated." : "Incense product created.", "Saved");
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Save Failed");
    }
  };

  return (
    <AdminFormCard
      formRef={formRef}
      isEditing={Boolean(editingId)}
      editingLabel={form.name || (isLoadingDetail ? "Loading product…" : "")}
      addTitle="Add Incense Product"
      editTitle="Edit Incense Product"
      isSubmitting={saveMutation.isPending}
      onCancel={onReset}
      onSubmit={(e) => void handleSubmit(e)}
    >
        {/* 1. Basics */}
        <div className={clsx(styles.field, styles.fullSpan)}>
          <h4 style={{ margin: "4px 0", fontSize: 15, color: "var(--admin-accent)" }}>
            Step 1 — Basics &amp; Categories
          </h4>
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Product Name *</label>
          <input
            type="text"
            className={styles.input}
            required
            placeholder="e.g. Chandan Incense Sticks"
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
          <label className={styles.fieldLabel}>Short Card Name</label>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. Chandan"
            value={form.shortTitle}
            onChange={(e) => setForm((prev) => ({ ...prev, shortTitle: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Hindi Name (Optional)</label>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. चन्दन"
            value={form.hindiName}
            onChange={(e) => setForm((prev) => ({ ...prev, hindiName: e.target.value }))}
          />
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <label className={styles.fieldLabel}>One-Line Summary</label>
          <input
            type="text"
            className={styles.input}
            placeholder="Creamy heartwood sandalwood for daily pooja"
            value={form.subtitle}
            onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
          />
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <label className={styles.fieldLabel}>Full Description *</label>
          <textarea
            className={styles.textarea}
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Scent Family</label>
          <input
            type="text"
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

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Status</label>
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
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <span className={styles.fieldLabel}>
            Show Under Categories
          </span>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", paddingTop: 4 }}>
            {categories.map((cat) => {
              const checked = form.categoryIds.includes(cat.id);
              return (
                <AdminToggleCheckbox
                  key={cat.id}
                  label={cat.name}
                  checked={checked}
                  onChange={(on) =>
                    setForm((prev) => ({
                      ...prev,
                      categoryIds: on
                        ? [...prev.categoryIds, cat.id]
                        : prev.categoryIds.filter((id) => id !== cat.id),
                    }))
                  }
                />
              );
            })}
          </div>
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <AdminToggleCheckbox
              label="Feature on Homepage Bestsellers"
              checked={form.showOnHome}
              onChange={(checked) =>
                setForm((prev) => ({ ...prev, showOnHome: checked, isBestseller: checked }))
              }
            />
            <button
              type="button"
              className={styles.btnSecondary}
              style={{ fontSize: "0.82rem", padding: "0.35rem 0.75rem" }}
              onClick={() => setShowAdvanced((prev) => !prev)}
            >
              {showAdvanced ? "Hide Advanced Options" : "Advanced Options (Web Link & Order)"}
            </button>
          </div>
        </div>

        {showAdvanced ? (
          <>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Web Link Address (Auto-filled)</label>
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

        {/* 2. Pack Sizes & Pricing */}
        <div className={clsx(styles.field, styles.fullSpan)}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <h4 style={{ margin: 0, fontSize: 15, color: "var(--admin-accent)" }}>
              Step 2 — Pack Sizes &amp; Prices *
            </h4>
            <button
              type="button"
              className={styles.btnSecondary}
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
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <div style={{ display: "grid", gap: 10 }}>
            {form.variants.map((variant, idx) => (
              <div
                key={idx}
                style={{
                  border: "1px solid var(--admin-border)",
                  borderRadius: 10,
                  padding: 12,
                  background: "var(--admin-surface-soft)",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                  gap: 10,
                  alignItems: "end",
                }}
              >
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Pack Label *</span>
                  <input
                    type="text"
                    className={styles.input}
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
                  <span className={styles.fieldLabel}>No. of Sticks</span>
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
                  <span className={styles.fieldLabel}>Selling Price (₹) *</span>
                  <input
                    type="number"
                    min={1}
                    className={styles.input}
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
                    className={styles.input}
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
                  <span className={styles.fieldLabel}>Stock Qty</span>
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
                    <span className={styles.fieldLabel}>Item Code (Auto-filled)</span>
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
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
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
            ))}
          </div>
        </div>

        {/* 3. Photos & Fragrance Details */}
        <div className={clsx(styles.field, styles.fullSpan)}>
          <h4 style={{ margin: "8px 0 4px", fontSize: 15, color: "var(--admin-accent)" }}>
            Step 3 — Product Photos &amp; Scent Notes
          </h4>
        </div>

        <AdminImageUploader
          label="Primary Cover Photo"
          required
          value={form.primaryImage}
          onChange={(url) => setForm((prev) => ({ ...prev, primaryImage: url }))}
          entity="product"
          entityId={editingId ?? (form.slug || "new")}
          recommendedSize="Square 800×800 PNG/WEBP"
        />

        <AdminImageUploader
          label="Scent Notes Card Photo (Optional)"
          value={form.cardImage}
          onChange={(url) => setForm((prev) => ({ ...prev, cardImage: url }))}
          entity="product"
          entityId={editingId ?? (form.slug || "new")}
          recommendedSize="Square 800×800 photo"
        />

        <AdminChipListInput
          label="Key Highlights (e.g. Zero Charcoal, 45 Min Burn)"
          values={form.highlightChips}
          onChange={(next) => setForm((prev) => ({ ...prev, highlightChips: next }))}
          fullWidth
        />

        <div className={clsx(styles.field, styles.fullSpan)}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className={styles.fieldLabel}>Extra Gallery Photos (Optional)</span>
            <label
              className={styles.btnSecondary}
              style={{ fontSize: "0.82rem", padding: "0.4rem 0.8rem", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <UploadCloudIcon size={15} />
              <span>{galleryUploading ? "Uploading…" : "+ Upload Extra Photo"}</span>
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
          <div style={{ display: "grid", gap: 8 }}>
            {form.notes.map((note, idx) => (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "140px 1fr 1.5fr",
                  gap: 8,
                }}
              >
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
      </AdminFormCard>
  );
}

import {
  PRODUCT_MEDIA_ROLES,
  PRODUCT_RELATION_TYPES,
  PRODUCT_SPEC_KINDS,
  PRODUCT_STATUSES,
  type AdminCategorySummary,
  type AdminCollectionSummary,
  type AdminOptionGroup,
  type AdminProductDetail,
  type AdminProductSummary,
  type ProductVariantInput,
  type SeeWhyConfigInput,
  type UpsertProductInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { SgcProductCard, type SgcProduct } from "@/features/sgc-collection";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useAdminCollections,
  useAdminOptions,
  useAdminProductDetail,
  useAdminProducts,
  useProductMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { PRODUCT_SPEC_KIND_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { formatInr, toSlug } from "../../utils/slug";
import { CopyIcon, PlusIcon, TrashIcon } from "../AdminIcons";
import {
  AdminChipListInput,
  AdminEmptyState,
  AdminFormCard,
  AdminIconPicker,
  AdminImageUploader,
  AdminPaginationBar,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type ProductStatus = (typeof PRODUCT_STATUSES)[number];
type MediaRole = (typeof PRODUCT_MEDIA_ROLES)[number];
type SpecKind = (typeof PRODUCT_SPEC_KINDS)[number];
type RelationType = (typeof PRODUCT_RELATION_TYPES)[number];
type ProductEditorTab = "core" | "media" | "variants" | "specs" | "relations" | "seewhy";

interface DraftVariant extends ProductVariantInput {
  _key: string;
}

interface DraftMedia {
  _key: string;
  role: MediaRole;
  url: string;
  thumbUrl: string;
  alt: string;
  sortOrder: number;
}

interface DraftNote {
  _key: string;
  label: string;
  timeLabel: string;
  value: string;
  cutoutImageUrl: string;
  topPercent: string;
  sortOrder: number;
}

interface DraftSpec {
  _key: string;
  kind: SpecKind;
  iconKey: string;
  label: string;
  value: string;
  scoreOutOfFive: string;
  ariaLabel: string;
  sortOrder: number;
}

interface DraftCraftNote {
  _key: string;
  term: string;
  detail: string;
  sortOrder: number;
}

interface DraftUsageStep {
  _key: string;
  iconKey: string;
  label: string;
  description: string;
  sortOrder: number;
}

interface DraftRelation {
  _key: string;
  targetProductId: string;
  relationType: RelationType;
  customHeading: string;
  customDescription: string;
  customPrice: string;
  customCompareAtPrice: string;
  customCtaLabel: string;
  customImageUrl: string;
  sortOrder: number;
}

function createEmptyVariant(idx: number, baseSlug = ""): DraftVariant {
  return {
    _key: crypto.randomUUID(),
    slug: baseSlug ? `${baseSlug}-pack-${idx + 1}` : "",
    externalVariantId: "",
    sku: "",
    label: "",
    quantity: 1,
    unitName: "",
    price: 599,
    compareAtPrice: null,
    prepaidPrice: null,
    pricePerUnitLabel: "",
    unitWord: "",
    description: "",
    freeNote: "",
    badge: "",
    tooltipTitle: "",
    whySummary: "",
    imageUrl: "",
    href: "",
    isRefillPack: false,
    refillScentName: "",
    isPerfume: false,
    isDefault: idx === 0,
    stockCount: 100,
    isActive: true,
    sortOrder: idx,
  };
}

export function ProductsTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | ProductStatus>("");
  const [flagFilter, setFlagFilter] = useState<
    "" | "featured" | "bestseller" | "new" | "crossSell" | "lowStock"
  >("");
  const [sortBy, setSortBy] = useState("sort_asc");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminProducts({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    categoryId: categoryFilter || undefined,
    status: statusFilter || undefined,
    flag: flagFilter || undefined,
    sortBy,
  });

  const { data: allProductsData } = useAdminProducts({});
  const { data: categoriesData } = useAdminCategories({});
  const { data: collectionsData } = useAdminCollections({});
  const { data: optionsData } = useAdminOptions();

  const allProducts = useMemo(
    () => allProductsData?.items ?? [],
    [allProductsData?.items],
  );
  const categories = useMemo(() => categoriesData?.items ?? [], [categoriesData?.items]);
  const collections = useMemo(
    () => collectionsData?.items ?? [],
    [collectionsData?.items],
  );
  const optionGroups = useMemo(() => optionsData?.items ?? [], [optionsData?.items]);

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFormSeq, setNewFormSeq] = useState(0);
  const { data: editingDetail } = useAdminProductDetail(editingId);
  const { quickPatch, remove } = useProductMutations();

  const resetToNew = () => {
    setEditingId(null);
    setNewFormSeq((n) => n + 1);
  };

  const handleEdit = (prod: AdminProductSummary) => {
    setEditingId(prod.id);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (prod: AdminProductSummary) => {
    showConfirm(
      `Delete product "${prod.name}" and all its variants and media records?`,
      () => {
        remove.mutate(prod.id, {
          onSuccess: () => {
            if (editingId === prod.id) resetToNew();
            showAlert("Product deleted.", "Deleted");
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Delete Failed"),
        });
      },
      "Delete Product",
    );
  };

  const items = data?.items ?? [];
  const total = data?.meta?.total ?? items.length;

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Products & Variants Catalog"
        description="Manage STC products, pack variants, stock levels, fragrance notes, specs, and relations."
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
            <span>New Product</span>
          </button>
        }
      />

      <div className={s.controlBar}>
        <input
          type="text"
          className={s.searchInput}
          placeholder="Search products by name, slug, or description…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={s.selectFilter}
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className={s.selectFilter}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "" | ProductStatus);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {PRODUCT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          className={s.selectFilter}
          value={flagFilter}
          onChange={(e) => {
            setFlagFilter(e.target.value as typeof flagFilter);
            setPage(1);
          }}
        >
          <option value="">All Flags</option>
          <option value="featured">Featured Only</option>
          <option value="bestseller">Bestsellers</option>
          <option value="new">New Arrivals</option>
          <option value="crossSell">Cart Cross-Sell</option>
          <option value="lowStock">Low Stock (&le; 10)</option>
        </select>
        <select
          className={s.selectFilter}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="sort_asc">Sort Order</option>
          <option value="name_asc">Name A–Z</option>
          <option value="name_desc">Name Z–A</option>
          <option value="rating_desc">Highest Rated</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      <div className={s.tableContainer}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Image</th>
              <th>Product</th>
              <th>Category</th>
              <th>Price / Stock</th>
              <th>Status</th>
              <th>Merchandising</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <AdminTableSkeleton
                rows={6}
                columns={["thumb", "title", "badge", "title", "badge", "badges", "actions"]}
              />
            ) : items.length > 0 ? (
              items.map((prod) => (
                <tr
                  key={prod.id}
                  className={editingId === prod.id ? s.editingRow : undefined}
                >
                  <td>
                    <AdminThumbnailCell
                      src={prod.primaryImageUrl}
                      alt={prod.name}
                      entity="products"
                      entityId={prod.id}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>
                      {prod.name}{" "}
                      {prod.hindiName ? (
                        <span style={{ color: "var(--admin-accent)", fontWeight: 500 }}>
                          ({prod.hindiName})
                        </span>
                      ) : null}
                    </div>
                    <div className={s.fieldHint}>
                      /{prod.slug} &middot; ★ {prod.rating.toFixed(1)} ({prod.reviewCount}
                      )
                    </div>
                  </td>
                  <td>
                    <span className={clsx(s.badge, s.badgeGold)}>
                      {prod.categoryName ?? prod.categoryId}
                    </span>
                  </td>
                  <td>
                    <strong>{formatInr(prod.defaultPrice)}</strong>
                    <div className={s.fieldHint}>
                      {prod.variantCount ?? 0} variants &middot; {prod.totalStock ?? 0} in
                      stock
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={clsx(
                        s.quickToggle,
                        prod.status === "ACTIVE" && s.quickToggleOn,
                        prod.status === "DRAFT" && s.quickToggleWarn,
                      )}
                      onClick={() => {
                        const next: ProductStatus =
                          prod.status === "ACTIVE" ? "DRAFT" : "ACTIVE";
                        quickPatch.mutate({ id: prod.id, body: { status: next } });
                      }}
                      title="Click to toggle ACTIVE / DRAFT"
                    >
                      {prod.status}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className={clsx(
                          s.quickToggle,
                          prod.isFeatured && s.quickToggleOn,
                        )}
                        onClick={() =>
                          quickPatch.mutate({
                            id: prod.id,
                            body: { isFeatured: !prod.isFeatured },
                          })
                        }
                      >
                        Featured
                      </button>
                      <button
                        type="button"
                        className={clsx(
                          s.quickToggle,
                          prod.isBestseller && s.quickToggleOn,
                        )}
                        onClick={() =>
                          quickPatch.mutate({
                            id: prod.id,
                            body: { isBestseller: !prod.isBestseller },
                          })
                        }
                      >
                        Bestseller
                      </button>
                    </div>
                  </td>
                  <td>
                    <AdminTableActions
                      onEdit={() => handleEdit(prod)}
                      onDelete={() => handleDelete(prod)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7}>
                  <AdminEmptyState
                    title="No products match these filters"
                    description="Adjust search/filters or create a new product below."
                  />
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
            <p className={s.fieldHint}>Loading product details…</p>
          </div>
        ) : (
          <ProductEditorForm
            key={
              editingDetail && editingId
                ? `${editingDetail.id}:${editingDetail.updatedAt}`
                : `new:${newFormSeq}:${categories[0]?.id ?? ""}`
            }
            initialDetail={editingId ? editingDetail : undefined}
            allProducts={allProducts}
            categories={categories}
            collections={collections}
            optionGroups={optionGroups}
            showAlert={showAlert}
            onReset={resetToNew}
          />
        )}
      </div>
    </div>
  );
}

function ProductEditorForm({
  initialDetail,
  allProducts,
  categories,
  collections,
  optionGroups,
  showAlert,
  onReset,
}: {
  initialDetail?: AdminProductDetail;
  allProducts: AdminProductSummary[];
  categories: AdminCategorySummary[];
  collections: AdminCollectionSummary[];
  optionGroups: AdminOptionGroup[];
  showAlert: AdminTabFeedbackProps["showAlert"];
  onReset: () => void;
}) {
  const editingId = initialDetail?.id ?? null;
  const [editorTab, setEditorTab] = useState<ProductEditorTab>("core");
  const [formEntityId] = useState<string>(() => initialDetail?.id ?? crypto.randomUUID());
  const { create, update } = useProductMutations();

  const [slugTouched, setSlugTouched] = useState(() => Boolean(initialDetail));
  const [name, setName] = useState(() => initialDetail?.name ?? "");
  const [fullName, setFullName] = useState(() => initialDetail?.fullName ?? "");
  const [slug, setSlug] = useState(() => initialDetail?.slug ?? "");
  const [hindiName, setHindiName] = useState(() => initialDetail?.hindiName ?? "");
  const [hindiLine, setHindiLine] = useState(() => initialDetail?.hindiLine ?? "");
  const [meaning, setMeaning] = useState(() => initialDetail?.meaning ?? "");
  const [tagline, setTagline] = useState(() => initialDetail?.tagline ?? "");
  const [shortDescription, setShortDescription] = useState(
    () => initialDetail?.shortDescription ?? "",
  );
  const [fullDescription, setFullDescription] = useState(
    () => initialDetail?.fullDescription ?? "",
  );
  const [wearPrompt, setWearPrompt] = useState(() => initialDetail?.wearPrompt ?? "");
  const [categoryId, setCategoryId] = useState(
    () => initialDetail?.categoryId ?? categories[0]?.id ?? "",
  );
  const [status, setStatus] = useState<ProductStatus>(
    () => initialDetail?.status ?? "ACTIVE",
  );
  const [sortOrder, setSortOrder] = useState(() => initialDetail?.sortOrder ?? 0);

  const [primaryImageUrl, setPrimaryImageUrl] = useState(
    () => initialDetail?.primaryImageUrl ?? "",
  );
  const [primaryImageAlt, setPrimaryImageAlt] = useState(
    () => initialDetail?.primaryImageAlt ?? "",
  );
  const [secondSlideImageUrl, setSecondSlideImageUrl] = useState(
    () => initialDetail?.secondSlideImageUrl ?? "",
  );
  const [secondSlideAlt, setSecondSlideAlt] = useState(
    () => initialDetail?.secondSlideAlt ?? "",
  );
  const [secondSlideLabel, setSecondSlideLabel] = useState(
    () => initialDetail?.secondSlideLabel ?? "",
  );
  const [notesImageUrl, setNotesImageUrl] = useState(
    () => initialDetail?.notesImageUrl ?? "",
  );
  const [notesTagline, setNotesTagline] = useState(
    () => initialDetail?.notesTagline ?? "",
  );
  const [accentColor, setAccentColor] = useState(() => initialDetail?.accentColor ?? "");
  const [mistColor, setMistColor] = useState(() => initialDetail?.mistColor ?? "");

  const [badgeTag, setBadgeTag] = useState(() => initialDetail?.badgeTag ?? "");
  const [badgeIsTop, setBadgeIsTop] = useState(() => initialDetail?.badgeIsTop ?? false);
  const [badgeDesktopHidden, setBadgeDesktopHidden] = useState(
    () => initialDetail?.badgeDesktopHidden ?? false,
  );
  const [isWideCard, setIsWideCard] = useState(() => initialDetail?.isWideCard ?? false);
  const [isFeatured, setIsFeatured] = useState(() => initialDetail?.isFeatured ?? false);
  const [isBestseller, setIsBestseller] = useState(
    () => initialDetail?.isBestseller ?? false,
  );
  const [isNew, setIsNew] = useState(() => initialDetail?.isNew ?? false);
  const [showInCartCrossSell, setShowInCartCrossSell] = useState(
    () => initialDetail?.showInCartCrossSell ?? false,
  );
  const [rating, setRating] = useState(() => initialDetail?.rating ?? 4.8);
  const [reviewCount, setReviewCount] = useState(() => initialDetail?.reviewCount ?? 0);
  const [reviewsLabel, setReviewsLabel] = useState(
    () => initialDetail?.reviewsLabel ?? "",
  );

  const [smellNoteLabel, setSmellNoteLabel] = useState(
    () => initialDetail?.smellNoteLabel ?? "",
  );
  const [smellNoteTitle, setSmellNoteTitle] = useState(
    () => initialDetail?.smellNoteTitle ?? "",
  );
  const [smellStrengthPercent, setSmellStrengthPercent] = useState<string>(
    () => initialDetail?.smellStrengthPercent?.toString() ?? "",
  );
  const [smellStrengthLabel, setSmellStrengthLabel] = useState(
    () => initialDetail?.smellStrengthLabel ?? "",
  );
  const [feelsLike, setFeelsLike] = useState(() => initialDetail?.feelsLike ?? "");
  const [notInsideText, setNotInsideText] = useState(
    () => initialDetail?.notInsideText ?? "",
  );
  const [packSummaryLabel, setPackSummaryLabel] = useState(
    () => initialDetail?.packSummaryLabel ?? "",
  );
  const [packSummaryStrike, setPackSummaryStrike] = useState<string>(
    () => initialDetail?.packSummaryStrike?.toString() ?? "",
  );
  const [boxNudgeTitle, setBoxNudgeTitle] = useState(
    () => initialDetail?.boxNudgeTitle ?? "",
  );
  const [boxNudgeSubtitle, setBoxNudgeSubtitle] = useState(
    () => initialDetail?.boxNudgeSubtitle ?? "",
  );
  const [boxNudgeHref, setBoxNudgeHref] = useState(
    () => initialDetail?.boxNudgeHref ?? "",
  );
  const [ugcSummaryLabel, setUgcSummaryLabel] = useState(
    () => initialDetail?.ugcSummaryLabel ?? "",
  );
  const [trustBadgesImageUrl, setTrustBadgesImageUrl] = useState(
    () => initialDetail?.trustBadgesImageUrl ?? "",
  );
  const [trustBadgesAlt, setTrustBadgesAlt] = useState(
    () => initialDetail?.trustBadgesAlt ?? "",
  );
  const [trustBadgeLabels, setTrustBadgeLabels] = useState<string[]>(
    () => initialDetail?.trustBadgeLabels ?? [],
  );
  const [whatsappUrl, setWhatsappUrl] = useState(() => initialDetail?.whatsappUrl ?? "");
  const [searchKeywords, setSearchKeywords] = useState<string[]>(
    () => initialDetail?.searchKeywords ?? [],
  );
  const [seoTitle, setSeoTitle] = useState(() => initialDetail?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    () => initialDetail?.seoDescription ?? "",
  );

  const [variants, setVariants] = useState<DraftVariant[]>(() =>
    initialDetail && initialDetail.variants.length > 0
      ? initialDetail.variants.map((v) => ({
          _key: v.id,
          id: v.id,
          slug: v.slug,
          externalVariantId: v.externalVariantId ?? "",
          sku: v.sku ?? "",
          label: v.label,
          quantity: v.quantity,
          unitName: v.unitName ?? "",
          price: v.price,
          compareAtPrice: v.compareAtPrice,
          prepaidPrice: v.prepaidPrice,
          pricePerUnitLabel: v.pricePerUnitLabel ?? "",
          unitWord: v.unitWord ?? "",
          description: v.description ?? "",
          freeNote: v.freeNote ?? "",
          badge: v.badge ?? "",
          tooltipTitle: v.tooltipTitle ?? "",
          whySummary: v.whySummary ?? "",
          imageUrl: v.imageUrl ?? "",
          href: v.href ?? "",
          isRefillPack: v.isRefillPack,
          refillScentName: v.refillScentName ?? "",
          isPerfume: v.isPerfume,
          isDefault: v.isDefault,
          stockCount: v.stockCount,
          isActive: v.isActive,
          sortOrder: v.sortOrder,
        }))
      : [createEmptyVariant(0)],
  );
  const [media, setMedia] = useState<DraftMedia[]>(() =>
    initialDetail
      ? initialDetail.media.map((m) => ({
          _key: m.id,
          role: m.role,
          url: m.url,
          thumbUrl: m.thumbUrl ?? "",
          alt: m.alt ?? "",
          sortOrder: m.sortOrder,
        }))
      : [],
  );
  const [notes, setNotes] = useState<DraftNote[]>(() =>
    initialDetail
      ? initialDetail.notes.map((n) => ({
          _key: n.id,
          label: n.label,
          timeLabel: n.timeLabel ?? "",
          value: n.value,
          cutoutImageUrl: n.cutoutImageUrl ?? "",
          topPercent: n.topPercent ?? "",
          sortOrder: n.sortOrder,
        }))
      : [],
  );
  const [specs, setSpecs] = useState<DraftSpec[]>(() =>
    initialDetail
      ? initialDetail.specs.map((sp) => ({
          _key: sp.id,
          kind: sp.kind,
          iconKey: sp.iconKey ?? "",
          label: sp.label,
          value: sp.value,
          scoreOutOfFive: sp.scoreOutOfFive?.toString() ?? "",
          ariaLabel: sp.ariaLabel ?? "",
          sortOrder: sp.sortOrder,
        }))
      : [],
  );
  const [ingredients, setIngredients] = useState<string[]>(() =>
    initialDetail ? initialDetail.ingredients.map((i) => i.name) : [],
  );
  const [craftNotes, setCraftNotes] = useState<DraftCraftNote[]>(() =>
    initialDetail
      ? initialDetail.craftNotes.map((cn) => ({
          _key: cn.id,
          term: cn.term,
          detail: cn.detail,
          sortOrder: cn.sortOrder,
        }))
      : [],
  );
  const [usageSteps, setUsageSteps] = useState<DraftUsageStep[]>(() =>
    initialDetail
      ? initialDetail.usageSteps.map((us) => ({
          _key: us.id,
          iconKey: us.iconKey,
          label: us.label,
          description: us.description ?? "",
          sortOrder: us.sortOrder,
        }))
      : [],
  );
  const [optionValueIds, setOptionValueIds] = useState<string[]>(
    () => initialDetail?.optionValueIds ?? [],
  );
  const [collectionIds, setCollectionIds] = useState<string[]>(
    () => initialDetail?.collectionIds ?? [],
  );
  const [relations, setRelations] = useState<DraftRelation[]>(() =>
    initialDetail
      ? initialDetail.relatedFrom.map((rel) => ({
          _key: rel.id,
          targetProductId: rel.targetProductId,
          relationType: rel.relationType,
          customHeading: rel.customHeading ?? "",
          customDescription: rel.customDescription ?? "",
          customPrice: rel.customPrice?.toString() ?? "",
          customCompareAtPrice: rel.customCompareAtPrice?.toString() ?? "",
          customCtaLabel: rel.customCtaLabel ?? "",
          customImageUrl: rel.customImageUrl ?? "",
          sortOrder: rel.sortOrder,
        }))
      : [],
  );

  const [seeWhyEnabled, setSeeWhyEnabled] = useState(() =>
    Boolean(initialDetail?.seeWhyConfig),
  );
  const [seeWhy, setSeeWhy] = useState<SeeWhyConfigInput>(() =>
    initialDetail?.seeWhyConfig
      ? {
          title: initialDetail.seeWhyConfig.title,
          heading: initialDetail.seeWhyConfig.heading,
          subline: initialDetail.seeWhyConfig.subline,
          checks: initialDetail.seeWhyConfig.checks,
          benefitsHeading: initialDetail.seeWhyConfig.benefitsHeading ?? "",
          benefits: initialDetail.seeWhyConfig.benefits,
          materialsImageUrl: initialDetail.seeWhyConfig.materialsImageUrl ?? "",
          materialsImageAlt: initialDetail.seeWhyConfig.materialsImageAlt ?? "",
          ingredients: initialDetail.seeWhyConfig.ingredients,
          bullets: initialDetail.seeWhyConfig.bullets,
          noMaterialsNote: initialDetail.seeWhyConfig.noMaterialsNote ?? "",
          upsellNote: initialDetail.seeWhyConfig.upsellNote ?? "",
          upsellCtaLabel: initialDetail.seeWhyConfig.upsellCtaLabel ?? "",
          upsellTargetProductId: initialDetail.seeWhyConfig.upsellTargetProductId ?? "",
          craftNotes: initialDetail.seeWhyConfig.craftNotes.map((cn) => ({
            term: cn.term,
            detail: cn.detail,
            sortOrder: cn.sortOrder,
          })),
        }
      : {
          title: "",
          heading: "",
          subline: "",
          checks: [],
          benefits: [],
          ingredients: [],
          bullets: [],
          craftNotes: [],
        },
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !fullName.trim() || !slug.trim() || !shortDescription.trim()) {
      showAlert(
        "Name, Full Name, Slug, and Short Description are required.",
        "Validation Error",
      );
      setEditorTab("core");
      return;
    }
    if (!categoryId) {
      showAlert("Please select a category.", "Validation Error");
      setEditorTab("core");
      return;
    }
    if (!primaryImageUrl.trim()) {
      showAlert("Please provide or upload a primary product image.", "Validation Error");
      setEditorTab("media");
      return;
    }
    if (
      seeWhyEnabled &&
      (!seeWhy.title.trim() || !seeWhy.heading.trim() || !seeWhy.subline.trim())
    ) {
      showAlert(
        "When See-Why is enabled, Title, Heading, and Subline are required.",
        "Validation Error",
      );
      setEditorTab("seewhy");
      return;
    }

    const cleanedVariants: ProductVariantInput[] = variants
      .filter((v) => v.label.trim().length > 0 && v.slug.trim().length > 0)
      .map((v, idx) => ({
        ...(v.id ? { id: v.id } : {}),
        slug: v.slug.trim().toLowerCase(),
        externalVariantId: v.externalVariantId?.trim() || null,
        sku: v.sku?.trim() || null,
        label: v.label.trim(),
        quantity: Number(v.quantity) || 1,
        unitName: v.unitName?.trim() || null,
        price: Number(v.price) || 0,
        compareAtPrice:
          v.compareAtPrice !== null &&
          v.compareAtPrice !== undefined &&
          Number(v.compareAtPrice) > 0
            ? Number(v.compareAtPrice)
            : null,
        prepaidPrice:
          v.prepaidPrice !== null &&
          v.prepaidPrice !== undefined &&
          Number(v.prepaidPrice) > 0
            ? Number(v.prepaidPrice)
            : null,
        pricePerUnitLabel: v.pricePerUnitLabel?.trim() || null,
        unitWord: v.unitWord?.trim() || null,
        description: v.description?.trim() || null,
        freeNote: v.freeNote?.trim() || null,
        badge: v.badge?.trim() || null,
        tooltipTitle: v.tooltipTitle?.trim() || null,
        whySummary: v.whySummary?.trim() || null,
        imageUrl: v.imageUrl?.trim() || null,
        href: v.href?.trim() || null,
        isRefillPack: v.isRefillPack,
        refillScentName: v.refillScentName?.trim() || null,
        isPerfume: v.isPerfume,
        isDefault: v.isDefault,
        stockCount: Number(v.stockCount) >= 0 ? Number(v.stockCount) : 0,
        isActive: v.isActive,
        sortOrder: Number(v.sortOrder) || idx,
      }));

    const payload: UpsertProductInput = {
      slug: slug.trim().toLowerCase(),
      name: name.trim(),
      fullName: fullName.trim(),
      hindiName: hindiName.trim() || null,
      hindiLine: hindiLine.trim() || null,
      meaning: meaning.trim() || null,
      tagline: tagline.trim() || null,
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim() || null,
      wearPrompt: wearPrompt.trim() || null,
      categoryId,
      status,
      primaryImageUrl: primaryImageUrl.trim(),
      primaryImageAlt: primaryImageAlt.trim() || null,
      secondSlideImageUrl: secondSlideImageUrl.trim() || null,
      secondSlideAlt: secondSlideAlt.trim() || null,
      secondSlideLabel: secondSlideLabel.trim() || null,
      notesImageUrl: notesImageUrl.trim() || null,
      notesTagline: notesTagline.trim() || null,
      accentColor: accentColor.trim() || null,
      mistColor: mistColor.trim() || null,
      badgeTag: badgeTag.trim() || null,
      badgeIsTop,
      badgeDesktopHidden,
      isWideCard,
      isFeatured,
      isBestseller,
      isNew,
      showInCartCrossSell,
      rating: Number(rating) || 4.8,
      reviewCount: Number(reviewCount) || 0,
      reviewsLabel: reviewsLabel.trim() || null,
      smellNoteLabel: smellNoteLabel.trim() || null,
      smellNoteTitle: smellNoteTitle.trim() || null,
      smellStrengthPercent: smellStrengthPercent.trim()
        ? Number(smellStrengthPercent)
        : null,
      smellStrengthLabel: smellStrengthLabel.trim() || null,
      feelsLike: feelsLike.trim() || null,
      notInsideText: notInsideText.trim() || null,
      packSummaryLabel: packSummaryLabel.trim() || null,
      packSummaryStrike: packSummaryStrike.trim() ? Number(packSummaryStrike) : null,
      boxNudgeTitle: boxNudgeTitle.trim() || null,
      boxNudgeSubtitle: boxNudgeSubtitle.trim() || null,
      boxNudgeHref: boxNudgeHref.trim() || null,
      ugcSummaryLabel: ugcSummaryLabel.trim() || null,
      trustBadgesImageUrl: trustBadgesImageUrl.trim() || null,
      trustBadgesAlt: trustBadgesAlt.trim() || null,
      trustBadgeLabels,
      whatsappUrl: whatsappUrl.trim() || null,
      searchKeywords,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      sortOrder: Number(sortOrder) || 0,
      variants: cleanedVariants,
      media: media
        .filter((m) => m.url.trim().length > 0)
        .map((m, idx) => ({
          role: m.role,
          url: m.url.trim(),
          thumbUrl: m.thumbUrl.trim() || null,
          alt: m.alt.trim() || null,
          sortOrder: Number(m.sortOrder) || idx,
        })),
      notes: notes
        .filter((n) => n.label.trim().length > 0 && n.value.trim().length > 0)
        .map((n, idx) => ({
          label: n.label.trim(),
          timeLabel: n.timeLabel.trim() || null,
          value: n.value.trim(),
          cutoutImageUrl: n.cutoutImageUrl.trim() || null,
          topPercent: n.topPercent.trim() || null,
          sortOrder: Number(n.sortOrder) || idx,
        })),
      specs: specs
        .filter((sp) => sp.label.trim().length > 0 && sp.value.trim().length > 0)
        .map((sp, idx) => ({
          kind: sp.kind,
          iconKey: sp.iconKey.trim() || null,
          label: sp.label.trim(),
          value: sp.value.trim(),
          scoreOutOfFive: sp.scoreOutOfFive.trim() ? Number(sp.scoreOutOfFive) : null,
          ariaLabel: sp.ariaLabel.trim() || null,
          sortOrder: Number(sp.sortOrder) || idx,
        })),
      ingredients: ingredients.map((ing, idx) => ({ name: ing, sortOrder: idx })),
      craftNotes: craftNotes
        .filter((cn) => cn.term.trim().length > 0 && cn.detail.trim().length > 0)
        .map((cn, idx) => ({
          term: cn.term.trim(),
          detail: cn.detail.trim(),
          sortOrder: Number(cn.sortOrder) || idx,
        })),
      usageSteps: usageSteps
        .filter((us) => us.label.trim().length > 0)
        .map((us, idx) => ({
          iconKey: us.iconKey.trim() || "step",
          label: us.label.trim(),
          description: us.description.trim() || null,
          sortOrder: Number(us.sortOrder) || idx,
        })),
      optionValueIds,
      collectionIds,
      seeWhyConfig: seeWhyEnabled ? seeWhy : null,
      relatedFrom: relations
        .filter((r) => Boolean(r.targetProductId))
        .map((r, idx) => ({
          targetProductId: r.targetProductId,
          relationType: r.relationType,
          customHeading: r.customHeading.trim() || null,
          customDescription: r.customDescription.trim() || null,
          customPrice: r.customPrice.trim() ? Number(r.customPrice) : null,
          customCompareAtPrice: r.customCompareAtPrice.trim()
            ? Number(r.customCompareAtPrice)
            : null,
          customCtaLabel: r.customCtaLabel.trim() || null,
          customImageUrl: r.customImageUrl.trim() || null,
          sortOrder: Number(r.sortOrder) || idx,
        })),
    };

    if (editingId) {
      update.mutate(
        { id: editingId, body: payload },
        {
          onSuccess: () => {
            showAlert("Product updated successfully.", "Saved");
            onReset();
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Update Failed"),
        },
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          showAlert("Product created successfully.", "Created");
          onReset();
        },
        onError: (err) => showAlert(toAdminErrorMessage(err), "Create Failed"),
      });
    }
  };

  const previewImageUrl = resolveDisplayMediaUrl(
    primaryImageUrl,
    "products",
    formEntityId,
  );
  const previewSecondSlideUrl = secondSlideImageUrl
    ? resolveDisplayMediaUrl(secondSlideImageUrl, "products", formEntityId)
    : undefined;
  const previewNotesBgUrl = notesImageUrl
    ? resolveDisplayMediaUrl(notesImageUrl, "products", formEntityId)
    : undefined;

  const previewProduct: SgcProduct = {
    name: fullName.trim() || name.trim() || "Product Preview",
    filterFlags: "",
    finderTokens: {},
    image: previewImageUrl,
    imageAlt: primaryImageAlt.trim() || name.trim() || "Product preview",
    secondSlideImage: previewSecondSlideUrl || undefined,
    secondSlideAlt: secondSlideAlt.trim() || undefined,
    secondSlideLabel: secondSlideLabel.trim() || undefined,
    notesOverlay:
      notes.length > 0 || previewNotesBgUrl || notesTagline.trim()
        ? {
            tagline: notesTagline.trim() || undefined,
            image: previewNotesBgUrl || undefined,
            layers: notes.map((n) => ({
              label: n.label.trim() || "Note",
              value: n.value.trim(),
            })),
          }
        : undefined,
    tag: badgeTag.trim(),
    isDesktopHiddenTag: badgeDesktopHidden,
    isWide: isWideCard,
    href: `/products/${slug || "preview"}`,
    reviewsLabel: reviewsLabel.trim() || `${reviewCount} reviews`,
    ratingAriaLabel: `Rated ${Number(rating || 4.8).toFixed(1)} out of 5 from ${reviewCount} reviews`,
    packSummaryLabel: packSummaryLabel.trim() || undefined,
    packSummaryStrike: packSummaryStrike ? Number(packSummaryStrike) : undefined,
    boxNudge: boxNudgeTitle.trim()
      ? {
          title: boxNudgeTitle.trim(),
          subtitle: boxNudgeSubtitle.trim(),
          href: boxNudgeHref.trim() || "/offers",
          ariaLabel: boxNudgeTitle.trim(),
        }
      : undefined,
    variants:
      variants.length > 0
        ? variants.map((v, idx) => ({
            id: v.id ?? v._key,
            label: v.label.trim() || `Pack ${idx + 1}`,
            quantity: Number(v.quantity) || 1,
            price: Number(v.price) || 0,
            compareAtPrice:
              v.compareAtPrice && Number(v.compareAtPrice) > 0
                ? Number(v.compareAtPrice)
                : undefined,
            pricePerUnit: v.pricePerUnitLabel?.trim() || "",
            description: v.description?.trim() || shortDescription.trim() || "",
            freeNote: v.freeNote?.trim() || undefined,
            tooltipTitle: v.tooltipTitle?.trim() || fullName.trim() || name.trim() || "",
            whySummary: v.whySummary?.trim() || "",
            href: v.href?.trim() || `/products/${slug || "preview"}`,
            defaultSelected: v.isDefault || idx === 0,
          }))
        : [
            {
              id: "preview-default",
              label: "Standard Pack",
              quantity: 1,
              price: 599,
              pricePerUnit: "",
              description: shortDescription.trim() || "Pure botanical sacred incense",
              tooltipTitle: fullName.trim() || name.trim() || "STC Product",
              whySummary: "",
              href: `/products/${slug || "preview"}`,
              defaultSelected: true,
            },
          ],
  };

  return (
    <AdminFormCard
      isEditing={Boolean(editingId)}
      editingLabel={fullName || name}
      addTitle="Create Product"
      editTitle="Edit Product"
      isSubmitting={create.isPending || update.isPending}
      onCancel={onReset}
      onSubmit={handleSubmit}
      preview={
        <div className={s.storePreviewFrame}>
          {previewImageUrl ? (
            <div
              className={s.storePreviewPad}
              style={{ maxWidth: 320, margin: "0 auto" }}
            >
              <SgcProductCard previewMode eager product={previewProduct} />
            </div>
          ) : (
            <div className={s.storePreviewPad}>
              <AdminEmptyState
                title="Add primary image to preview card"
                description="Upload a primary product image under step 3 (Media & Notes) to inspect the live storefront card."
              />
            </div>
          )}
        </div>
      }
    >
      <div className={clsx(s.subTabs, s.fullSpan)}>
        {(
          [
            ["core", "1. Core & Flags"],
            ["variants", `2. Variants (${variants.length})`],
            ["media", `3. Media & Notes (${media.length})`],
            ["specs", "4. Specs, Craft & Usage"],
            ["relations", "5. Options, Collections & Cross-Sells"],
            ["seewhy", "6. See-Why & SEO"],
          ] as Array<[ProductEditorTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={clsx(s.subTabBtn, editorTab === id && s.subTabActive)}
            onClick={() => setEditorTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {editorTab === "core" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Short Name *</label>
            <input
              type="text"
              className={s.input}
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (!fullName) setFullName(val);
                if (!editingId && !slugTouched) setSlug(toSlug(val));
              }}
              placeholder="e.g. Chandan"
              required
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Full Name *</label>
            <input
              type="text"
              className={s.input}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Chandan Refill Pack"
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
              placeholder="chandan-incense"
              required
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Category *</label>
            <select
              className={s.select}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Status</label>
            <select
              className={s.select}
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
            >
              {PRODUCT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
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

          <div className={s.field}>
            <label className={s.fieldLabel}>Hindi Name</label>
            <input
              type="text"
              className={s.input}
              value={hindiName}
              onChange={(e) => setHindiName(e.target.value)}
              placeholder="समृद्ध"
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Hindi Subline (PDP)</label>
            <input
              type="text"
              className={s.input}
              value={hindiLine}
              onChange={(e) => setHindiLine(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Meaning (Perfume)</label>
            <input
              type="text"
              className={s.input}
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder="abundant"
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Tagline</label>
            <input
              type="text"
              className={s.input}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>

          <div className={clsx(s.field, s.fullSpan)}>
            <label className={s.fieldLabel}>Short Description *</label>
            <textarea
              className={s.textarea}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              required
            />
          </div>

          <div className={clsx(s.field, s.fullSpan)}>
            <label className={s.fieldLabel}>Full Description</label>
            <textarea
              className={s.textarea}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Badge Tag</label>
            <input
              type="text"
              className={s.input}
              value={badgeTag}
              onChange={(e) => setBadgeTag(e.target.value)}
              placeholder="#1 Bestseller"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Wear Prompt</label>
            <input
              type="text"
              className={s.input}
              value={wearPrompt}
              onChange={(e) => setWearPrompt(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Rating (0–5)</label>
            <input
              type="number"
              step="0.05"
              min={0}
              max={5}
              className={s.input}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Review Count</label>
            <input
              type="number"
              min={0}
              className={s.input}
              value={reviewCount}
              onChange={(e) => setReviewCount(Number(e.target.value))}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Reviews Label</label>
            <input
              type="text"
              className={s.input}
              value={reviewsLabel}
              onChange={(e) => setReviewsLabel(e.target.value)}
              placeholder="900+ reviews"
            />
          </div>

          <div className={clsx(s.checkboxGroup, s.fullSpan)}>
            <AdminToggleCheckbox
              label="Featured"
              checked={isFeatured}
              onChange={setIsFeatured}
            />
            <AdminToggleCheckbox
              label="Bestseller"
              checked={isBestseller}
              onChange={setIsBestseller}
            />
            <AdminToggleCheckbox label="New" checked={isNew} onChange={setIsNew} />
            <AdminToggleCheckbox
              label="Cart Cross-Sell"
              checked={showInCartCrossSell}
              onChange={setShowInCartCrossSell}
            />
            <AdminToggleCheckbox
              label="Wide Card"
              checked={isWideCard}
              onChange={setIsWideCard}
            />
            <AdminToggleCheckbox
              label="Badge Top"
              checked={badgeIsTop}
              onChange={setBadgeIsTop}
            />
            <AdminToggleCheckbox
              label="Hide Badge Desktop"
              checked={badgeDesktopHidden}
              onChange={setBadgeDesktopHidden}
            />
          </div>
        </>
      ) : null}

      {editorTab === "variants" ? (
        <div className={s.formSection}>
          <div className={s.formSectionHeader}>
            <h4 className={s.formSectionTitle}>Product Variants ({variants.length})</h4>
            <button
              type="button"
              className={s.btnSecondary}
              onClick={() =>
                setVariants((prev) => [...prev, createEmptyVariant(prev.length, slug)])
              }
            >
              <PlusIcon size={14} />
              <span>Add Variant</span>
            </button>
          </div>

          <div className={s.builderList}>
            {variants.map((v, idx) => (
              <div key={v._key} className={s.builderRow}>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Label *</label>
                  <input
                    type="text"
                    className={s.input}
                    value={v.label}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, label: e.target.value } : row,
                        ),
                      )
                    }
                    placeholder="100 sticks"
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Slug *</label>
                  <input
                    type="text"
                    className={s.input}
                    value={v.slug}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, slug: e.target.value } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Price (₹) *</label>
                  <input
                    type="number"
                    className={s.input}
                    value={v.price}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, price: Number(e.target.value) } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Compare-At (₹)</label>
                  <input
                    type="number"
                    className={s.input}
                    value={v.compareAtPrice ?? ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? {
                                ...row,
                                compareAtPrice: e.target.value
                                  ? Number(e.target.value)
                                  : null,
                              }
                            : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Prepaid (₹)</label>
                  <input
                    type="number"
                    className={s.input}
                    value={v.prepaidPrice ?? ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? {
                                ...row,
                                prepaidPrice: e.target.value
                                  ? Number(e.target.value)
                                  : null,
                              }
                            : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Qty / Pack</label>
                  <input
                    type="number"
                    min={1}
                    className={s.input}
                    value={v.quantity}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, quantity: Number(e.target.value) } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Unit Name</label>
                  <input
                    type="text"
                    className={s.input}
                    value={v.unitName ?? ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, unitName: e.target.value } : row,
                        ),
                      )
                    }
                    placeholder="stick / cup / ml"
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Stock Count</label>
                  <input
                    type="number"
                    min={0}
                    className={s.input}
                    value={v.stockCount}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? { ...row, stockCount: Number(e.target.value) }
                            : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>SKU</label>
                  <input
                    type="text"
                    className={s.input}
                    value={v.sku ?? ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, sku: e.target.value } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Free Note</label>
                  <input
                    type="text"
                    className={s.input}
                    value={v.freeNote ?? ""}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, freeNote: e.target.value } : row,
                        ),
                      )
                    }
                    placeholder="With a free ceramic stand"
                  />
                </div>
                <div className={clsx(s.checkboxGroup, s.fullSpan)}>
                  <AdminToggleCheckbox
                    label="Default Variant"
                    checked={v.isDefault}
                    onChange={(checked) =>
                      setVariants((prev) =>
                        prev.map((row, i) => ({
                          ...row,
                          isDefault:
                            i === idx ? checked : checked ? false : row.isDefault,
                        })),
                      )
                    }
                  />
                  <AdminToggleCheckbox
                    label="Refill Pack"
                    checked={v.isRefillPack}
                    onChange={(checked) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, isRefillPack: checked } : row,
                        ),
                      )
                    }
                  />
                  <AdminToggleCheckbox
                    label="Body Perfume"
                    checked={v.isPerfume}
                    onChange={(checked) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, isPerfume: checked } : row,
                        ),
                      )
                    }
                  />
                  <AdminToggleCheckbox
                    label="Active"
                    checked={v.isActive}
                    onChange={(checked) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, isActive: checked } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={clsx(s.builderRowActions, s.fullSpan)}>
                  <button
                    type="button"
                    className={clsx(s.btnAction, s.btnView)}
                    onClick={() =>
                      setVariants((prev) => [
                        ...prev.slice(0, idx + 1),
                        {
                          ...v,
                          _key: crypto.randomUUID(),
                          id: undefined,
                          slug: `${v.slug}-copy`,
                          sku: "",
                          externalVariantId: "",
                          isDefault: false,
                        },
                        ...prev.slice(idx + 1),
                      ])
                    }
                  >
                    <CopyIcon size={13} />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    className={clsx(s.btnAction, s.btnDelete)}
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <TrashIcon size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {editorTab === "media" ? (
        <>
          <AdminImageUploader
            label="Primary Image"
            value={primaryImageUrl}
            onChange={setPrimaryImageUrl}
            entity="products"
            entityId={formEntityId}
            recommendedSize="800×800 or 960×1200"
            required
            fullWidth
          />
          <div className={s.field}>
            <label className={s.fieldLabel}>Primary Image Alt</label>
            <input
              type="text"
              className={s.input}
              value={primaryImageAlt}
              onChange={(e) => setPrimaryImageAlt(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Second Slide Label</label>
            <input
              type="text"
              className={s.input}
              value={secondSlideLabel}
              onChange={(e) => setSecondSlideLabel(e.target.value)}
              placeholder="Stand"
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Second Slide Alt Text</label>
            <input
              type="text"
              className={s.input}
              value={secondSlideAlt}
              onChange={(e) => setSecondSlideAlt(e.target.value)}
            />
          </div>

          <AdminImageUploader
            label="Second Slide Image"
            value={secondSlideImageUrl}
            onChange={setSecondSlideImageUrl}
            entity="products"
            entityId={formEntityId}
            fullWidth
          />
          <AdminImageUploader
            label="Notes Slide Image"
            value={notesImageUrl}
            onChange={setNotesImageUrl}
            entity="products"
            entityId={formEntityId}
            fullWidth
          />
          <div className={s.field}>
            <label className={s.fieldLabel}>Notes Tagline</label>
            <input
              type="text"
              className={s.input}
              value={notesTagline}
              onChange={(e) => setNotesTagline(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Accent Color</label>
            <input
              type="text"
              className={s.input}
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              placeholder="#C96A14"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Mist Color</label>
            <input
              type="text"
              className={s.input}
              value={mistColor}
              onChange={(e) => setMistColor(e.target.value)}
              placeholder="#FFE9BF"
            />
          </div>

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>
                Gallery & Role Media ({media.length})
              </h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setMedia((prev) => [
                    ...prev,
                    {
                      _key: crypto.randomUUID(),
                      role: "GALLERY",
                      url: "",
                      thumbUrl: "",
                      alt: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Media Item</span>
              </button>
            </div>
            <div className={s.builderList}>
              {media.map((m, idx) => (
                <div key={m._key} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Role</label>
                    <select
                      className={s.select}
                      value={m.role}
                      onChange={(e) =>
                        setMedia((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, role: e.target.value as MediaRole }
                              : row,
                          ),
                        )
                      }
                    >
                      {PRODUCT_MEDIA_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Alt Text</label>
                    <input
                      type="text"
                      className={s.input}
                      value={m.alt}
                      onChange={(e) =>
                        setMedia((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, alt: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.fullSpan}>
                    <AdminImageUploader
                      label="Media Asset"
                      value={m.url}
                      onChange={(url) =>
                        setMedia((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, url } : row)),
                        )
                      }
                      entity="products"
                      entityId={formEntityId}
                    />
                  </div>
                  <div className={clsx(s.builderRowActions, s.fullSpan)}>
                    <button
                      type="button"
                      className={clsx(s.btnAction, s.btnDelete)}
                      onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <TrashIcon size={13} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>Fragrance Notes ({notes.length})</h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setNotes((prev) => [
                    ...prev,
                    {
                      _key: crypto.randomUUID(),
                      label: "Top",
                      timeLabel: "",
                      value: "",
                      cutoutImageUrl: "",
                      topPercent: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Note</span>
              </button>
            </div>
            <div className={s.builderList}>
              {notes.map((n, idx) => (
                <div key={n._key} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Note Label *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={n.label}
                      onChange={(e) =>
                        setNotes((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        )
                      }
                      placeholder="Top / Heart / Base"
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Scent Value *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={n.value}
                      onChange={(e) =>
                        setNotes((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, value: e.target.value } : row,
                          ),
                        )
                      }
                      placeholder="Mandarin"
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Time Label</label>
                    <input
                      type="text"
                      className={s.input}
                      value={n.timeLabel}
                      onChange={(e) =>
                        setNotes((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, timeLabel: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.fullSpan}>
                    <AdminImageUploader
                      label="Note Cutout Image"
                      value={n.cutoutImageUrl}
                      onChange={(url) =>
                        setNotes((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, cutoutImageUrl: url } : row,
                          ),
                        )
                      }
                      entity="products"
                      entityId={formEntityId}
                    />
                  </div>
                  <div className={clsx(s.builderRowActions, s.fullSpan)}>
                    <button
                      type="button"
                      className={clsx(s.btnAction, s.btnDelete)}
                      onClick={() => setNotes((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <TrashIcon size={13} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {editorTab === "specs" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Smell Note Label</label>
            <input
              type="text"
              className={s.input}
              value={smellNoteLabel}
              onChange={(e) => setSmellNoteLabel(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Smell Note Title</label>
            <input
              type="text"
              className={s.input}
              value={smellNoteTitle}
              onChange={(e) => setSmellNoteTitle(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Strength % (0–100)</label>
            <input
              type="number"
              min={0}
              max={100}
              className={s.input}
              value={smellStrengthPercent}
              onChange={(e) => setSmellStrengthPercent(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Strength Label</label>
            <input
              type="text"
              className={s.input}
              value={smellStrengthLabel}
              onChange={(e) => setSmellStrengthLabel(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Feels Like</label>
            <input
              type="text"
              className={s.input}
              value={feelsLike}
              onChange={(e) => setFeelsLike(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Not Inside Text</label>
            <input
              type="text"
              className={s.input}
              value={notInsideText}
              onChange={(e) => setNotInsideText(e.target.value)}
            />
          </div>

          <AdminChipListInput
            label="Ingredients"
            values={ingredients}
            onChange={setIngredients}
            placeholder="e.g. Olibanum, Benzoin, Desi cow dung"
            fullWidth
          />

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>Specs & Highlights ({specs.length})</h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setSpecs((prev) => [
                    ...prev,
                    {
                      _key: crypto.randomUUID(),
                      kind: "DETAIL_ROW",
                      iconKey: "",
                      label: "",
                      value: "",
                      scoreOutOfFive: "",
                      ariaLabel: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Spec</span>
              </button>
            </div>
            <div className={s.builderList}>
              {specs.map((sp, idx) => (
                <div key={sp._key} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Kind</label>
                    <select
                      className={s.select}
                      value={sp.kind}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, kind: e.target.value as SpecKind }
                              : row,
                          ),
                        )
                      }
                    >
                      {PRODUCT_SPEC_KINDS.map((k) => (
                        <option key={k} value={k}>
                          {PRODUCT_SPEC_KIND_META[k].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Label *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={sp.label}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Value *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={sp.value}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, value: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <AdminIconPicker
                    label="Spec Icon"
                    value={sp.iconKey}
                    onChange={(nextKey) =>
                      setSpecs((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, iconKey: nextKey } : row,
                        ),
                      )
                    }
                  />
                  <div className={s.builderRowActions}>
                    <button
                      type="button"
                      className={clsx(s.btnAction, s.btnDelete)}
                      onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>Usage Steps ({usageSteps.length})</h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setUsageSteps((prev) => [
                    ...prev,
                    {
                      _key: crypto.randomUUID(),
                      iconKey: "flame",
                      label: "",
                      description: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Step</span>
              </button>
            </div>
            <div className={s.builderList}>
              {usageSteps.map((st, idx) => (
                <div key={st._key} className={s.builderRow}>
                  <AdminIconPicker
                    label="Step Icon *"
                    value={st.iconKey}
                    onChange={(nextKey) =>
                      setUsageSteps((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, iconKey: nextKey || "flame" } : row,
                        ),
                      )
                    }
                  />
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Step Label *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={st.label}
                      onChange={(e) =>
                        setUsageSteps((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Description</label>
                    <input
                      type="text"
                      className={s.input}
                      value={st.description}
                      onChange={(e) =>
                        setUsageSteps((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, description: e.target.value } : row,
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
                        setUsageSteps((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>Craft Notes ({craftNotes.length})</h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setCraftNotes((prev) => [
                    ...prev,
                    {
                      _key: crypto.randomUUID(),
                      term: "",
                      detail: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Craft Note</span>
              </button>
            </div>
            <div className={s.builderList}>
              {craftNotes.map((cn, idx) => (
                <div key={cn._key} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Term *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={cn.term}
                      onChange={(e) =>
                        setCraftNotes((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, term: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Detail *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={cn.detail}
                      onChange={(e) =>
                        setCraftNotes((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, detail: e.target.value } : row,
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
                        setCraftNotes((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {editorTab === "relations" ? (
        <>
          <div className={s.formSection}>
            <h4 className={s.formSectionTitle}>Collections Membership</h4>
            <div className={s.checkboxGroup}>
              {collections.map((col) => {
                const checked = collectionIds.includes(col.id);
                return (
                  <AdminToggleCheckbox
                    key={col.id}
                    label={col.title}
                    checked={checked}
                    onChange={(next) =>
                      setCollectionIds((prev) =>
                        next ? [...prev, col.id] : prev.filter((id) => id !== col.id),
                      )
                    }
                  />
                );
              })}
            </div>
          </div>

          <div className={s.formSection}>
            <h4 className={s.formSectionTitle}>Product Options & Scent Facets</h4>
            <div className={s.builderList}>
              {optionGroups.map((group) => (
                <div key={group.id} style={{ paddingBottom: "0.5rem" }}>
                  <div className={s.fieldLabel} style={{ marginBottom: "0.4rem" }}>
                    {group.name}
                  </div>
                  <div className={s.checkboxGroup}>
                    {group.values.map((val) => {
                      const checked = optionValueIds.includes(val.id);
                      return (
                        <AdminToggleCheckbox
                          key={val.id}
                          label={
                            val.subtitle ? `${val.label} ${val.subtitle}` : val.label
                          }
                          checked={checked}
                          onChange={(next) =>
                            setOptionValueIds((prev) =>
                              next
                                ? [...prev, val.id]
                                : prev.filter((id) => id !== val.id),
                            )
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>
                Cross-Sells & Upsells ({relations.length})
              </h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setRelations((prev) => [
                    ...prev,
                    {
                      _key: crypto.randomUUID(),
                      targetProductId:
                        allProducts.find((p) => p.id !== editingId)?.id ?? "",
                      relationType: "CROSS_SELL",
                      customHeading: "",
                      customDescription: "",
                      customPrice: "",
                      customCompareAtPrice: "",
                      customCtaLabel: "",
                      customImageUrl: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Relation</span>
              </button>
            </div>
            <div className={s.builderList}>
              {relations.map((rel, idx) => (
                <div key={rel._key} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Target Product</label>
                    <select
                      className={s.select}
                      value={rel.targetProductId}
                      onChange={(e) =>
                        setRelations((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, targetProductId: e.target.value } : row,
                          ),
                        )
                      }
                    >
                      <option value="">Select product…</option>
                      {allProducts
                        .filter((p) => p.id !== editingId)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Relation Type</label>
                    <select
                      className={s.select}
                      value={rel.relationType}
                      onChange={(e) =>
                        setRelations((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, relationType: e.target.value as RelationType }
                              : row,
                          ),
                        )
                      }
                    >
                      {PRODUCT_RELATION_TYPES.map((rt) => (
                        <option key={rt} value={rt}>
                          {rt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Custom Heading</label>
                    <input
                      type="text"
                      className={s.input}
                      value={rel.customHeading}
                      onChange={(e) =>
                        setRelations((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, customHeading: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Custom Price (₹)</label>
                    <input
                      type="number"
                      className={s.input}
                      value={rel.customPrice}
                      onChange={(e) =>
                        setRelations((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, customPrice: e.target.value } : row,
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
                        setRelations((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {editorTab === "seewhy" ? (
        <>
          <AdminChipListInput
            label="Search Keywords"
            values={searchKeywords}
            onChange={setSearchKeywords}
            fullWidth
          />
          <AdminChipListInput
            label="Trust Badge Labels"
            values={trustBadgeLabels}
            onChange={setTrustBadgeLabels}
            fullWidth
          />
          <AdminImageUploader
            label="Trust Badges Strip Image"
            value={trustBadgesImageUrl}
            onChange={setTrustBadgesImageUrl}
            entity="products"
            entityId={formEntityId}
          />
          <div className={s.field}>
            <label className={s.fieldLabel}>Trust Badges Alt Text</label>
            <input
              type="text"
              className={s.input}
              value={trustBadgesAlt}
              onChange={(e) => setTrustBadgesAlt(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Pack Summary Label</label>
            <input
              type="text"
              className={s.input}
              value={packSummaryLabel}
              onChange={(e) => setPackSummaryLabel(e.target.value)}
              placeholder="Box of 60 Sticks"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Pack Summary Strike Price (INR)</label>
            <input
              type="number"
              className={s.input}
              value={packSummaryStrike}
              onChange={(e) => setPackSummaryStrike(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>UGC Summary Label</label>
            <input
              type="text"
              className={s.input}
              value={ugcSummaryLabel}
              onChange={(e) => setUgcSummaryLabel(e.target.value)}
              placeholder="4.9★ across 1,200+ families"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Box Nudge Title</label>
            <input
              type="text"
              className={s.input}
              value={boxNudgeTitle}
              onChange={(e) => setBoxNudgeTitle(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Box Nudge Subtitle</label>
            <input
              type="text"
              className={s.input}
              value={boxNudgeSubtitle}
              onChange={(e) => setBoxNudgeSubtitle(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Box Nudge Href</label>
            <input
              type="text"
              className={s.input}
              value={boxNudgeHref}
              onChange={(e) => setBoxNudgeHref(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>WhatsApp Inquiry URL</label>
            <input
              type="text"
              className={s.input}
              value={whatsappUrl}
              onChange={(e) => setWhatsappUrl(e.target.value)}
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

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>See-Why Modal Configuration</h4>
              <AdminToggleCheckbox
                label="Enable See-Why Modal"
                checked={seeWhyEnabled}
                onChange={setSeeWhyEnabled}
              />
            </div>

            {seeWhyEnabled ? (
              <div className={s.formGrid}>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Modal Title *</label>
                  <input
                    type="text"
                    className={s.input}
                    value={seeWhy.title}
                    onChange={(e) => setSeeWhy((p) => ({ ...p, title: e.target.value }))}
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Heading *</label>
                  <input
                    type="text"
                    className={s.input}
                    value={seeWhy.heading}
                    onChange={(e) =>
                      setSeeWhy((p) => ({ ...p, heading: e.target.value }))
                    }
                  />
                </div>
                <div className={clsx(s.field, s.fullSpan)}>
                  <label className={s.fieldLabel}>Subline *</label>
                  <input
                    type="text"
                    className={s.input}
                    value={seeWhy.subline}
                    onChange={(e) =>
                      setSeeWhy((p) => ({ ...p, subline: e.target.value }))
                    }
                  />
                </div>
                <AdminChipListInput
                  label="Checks"
                  values={seeWhy.checks}
                  onChange={(checks) => setSeeWhy((p) => ({ ...p, checks }))}
                  fullWidth
                />
                <AdminChipListInput
                  label="Bullets"
                  values={seeWhy.bullets}
                  onChange={(bullets) => setSeeWhy((p) => ({ ...p, bullets }))}
                  fullWidth
                />
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </AdminFormCard>
  );
}

import {
  CATEGORY_LAYOUT_TYPES,
  OPTION_GROUP_PLACEMENTS,
  type AdminCategoryDetail,
  type AdminCategorySummary,
  type AdminCollectionSummary,
  type AdminOptionGroup,
  type AdminProductSummary,
  type CategoryOptionGroupInput,
  type SeeWhyConfigInput,
  type UpsertCategoryInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useAdminCategoryDetail,
  useAdminCollections,
  useAdminOptions,
  useAdminProducts,
  useCategoryMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { CATEGORY_LAYOUT_META, OPTION_PLACEMENT_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { toSlug } from "../../utils/slug";
import { PlusIcon, TrashIcon } from "../AdminIcons";
import {
  AdminChipListInput,
  AdminEmptyState,
  AdminFormCard,
  AdminImageUploader,
  AdminPaginationBar,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type CategoryLayoutType = (typeof CATEGORY_LAYOUT_TYPES)[number];
type OptionGroupPlacement = (typeof OPTION_GROUP_PLACEMENTS)[number];
type EditorSubTab =
  "general" | "hero-banner" | "comparison-sticky" | "options" | "seewhy-seo";

export function CategoriesTab({
  showAlert,
  showConfirm,
  onNavigateTab,
}: AdminTabFeedbackProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [layoutFilter, setLayoutFilter] = useState("");
  const [sortBy, setSortBy] = useState("sort_asc");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminCategories({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    layoutType: layoutFilter || undefined,
    sortBy,
  });
  const { data: allCategoriesData } = useAdminCategories({});
  const { data: collectionsData } = useAdminCollections({});
  const { data: optionsData } = useAdminOptions();
  const { data: productsData } = useAdminProducts({});

  const allCategories = useMemo(
    () => allCategoriesData?.items ?? [],
    [allCategoriesData?.items],
  );
  const collections = useMemo(
    () => collectionsData?.items ?? [],
    [collectionsData?.items],
  );
  const optionGroups = useMemo(() => optionsData?.items ?? [], [optionsData?.items]);
  const products = useMemo(() => productsData?.items ?? [], [productsData?.items]);

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFormSeq, setNewFormSeq] = useState(0);
  const { data: editingDetail } = useAdminCategoryDetail(editingId);
  const { quickPatch, remove } = useCategoryMutations();

  const resetToNew = () => {
    setEditingId(null);
    setNewFormSeq((n) => n + 1);
  };

  const handleEdit = (cat: AdminCategorySummary) => {
    setEditingId(cat.id);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (cat: AdminCategorySummary) => {
    showConfirm(
      `Delete category "${cat.name}"?`,
      () => {
        remove.mutate(cat.id, {
          onSuccess: () => {
            if (editingId === cat.id) resetToNew();
            showAlert("Category deleted.", "Deleted");
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Delete Failed"),
        });
      },
      "Delete Category",
    );
  };

  const items = data?.items ?? [];
  const total = data?.meta?.total ?? items.length;

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Categories & Layouts"
        description="Configure storefront categories, ritual tiles, hero banners, and attached filter bars."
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
            <span>New Category</span>
          </button>
        }
      />

      <AdminSectionGuide
        title="Category Page Layouts & Filter Bindings"
        summary="Each category renders its own landing page layout. Attach Filters & Scent Attributes under the 'Option Bindings' tab when editing a category."
        steps={[
          "Pick 'Incense + Build-a-Box Split' for stick/cone categories that highlight the Any-3 Box tray.",
          "Pick 'Perfume Discovery Experience' for sprays and attars using mood pickers and trait meters.",
          "Inside Option Bindings, choose whether an attribute group appears as a Top Filter Strip or Guided Scent Finder.",
        ]}
        actionLabel={onNavigateTab ? "Manage Scent Filters ->" : undefined}
        onAction={onNavigateTab ? () => onNavigateTab("options") : undefined}
      />

      <div className={s.controlBar}>
        <input
          type="text"
          className={s.searchInput}
          placeholder="Search categories by name, Hindi label, or slug…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={s.selectFilter}
          value={layoutFilter}
          onChange={(e) => {
            setLayoutFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Layouts</option>
          {CATEGORY_LAYOUT_TYPES.map((lt) => (
            <option key={lt} value={lt}>
              {CATEGORY_LAYOUT_META[lt].label}
            </option>
          ))}
        </select>
        <select
          className={s.selectFilter}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="sort_asc">Sort Order</option>
          <option value="name_asc">Name A–Z</option>
          <option value="name_desc">Name Z–A</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      <div className={s.tableContainer}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Image</th>
              <th>Category</th>
              <th>Layout</th>
              <th>Products</th>
              <th>Header</th>
              <th>Rituals</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <AdminTableSkeleton
                rows={5}
                columns={["thumb", "title", "badge", "badge", "badge", "badge", "badge", "actions"]}
              />
            ) : items.length > 0 ? (
              items.map((cat) => (
                <tr
                  key={cat.id}
                  className={editingId === cat.id ? s.editingRow : undefined}
                >
                  <td>
                    <AdminThumbnailCell
                      src={cat.imageUrl}
                      alt={cat.imageAlt ?? cat.name}
                      entity="categories"
                      entityId={cat.id}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>
                      {cat.name}{" "}
                      {cat.hindiName ? (
                        <span style={{ color: "var(--admin-accent)", fontWeight: 500 }}>
                          ({cat.hindiName})
                        </span>
                      ) : null}
                    </div>
                    <div className={s.fieldHint}>
                      /{cat.slug} {cat.priceHint ? `· ${cat.priceHint}` : ""}
                    </div>
                  </td>
                  <td>
                    <span className={clsx(s.badge, s.badgeGold)}>
                      {CATEGORY_LAYOUT_META[cat.layoutType].label}
                    </span>
                  </td>
                  <td>{cat.productCount ?? 0}</td>
                  <td>
                    <button
                      type="button"
                      className={clsx(s.quickToggle, cat.showInHeader && s.quickToggleOn)}
                      onClick={() =>
                        quickPatch.mutate({
                          id: cat.id,
                          body: { showInHeader: !cat.showInHeader },
                        })
                      }
                    >
                      {cat.showInHeader ? "Header" : "Hidden"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={clsx(
                        s.quickToggle,
                        cat.showInRituals && s.quickToggleOn,
                      )}
                      onClick={() =>
                        quickPatch.mutate({
                          id: cat.id,
                          body: { showInRituals: !cat.showInRituals },
                        })
                      }
                    >
                      {cat.showInRituals ? "Rituals" : "Hidden"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={clsx(s.quickToggle, cat.isActive && s.quickToggleOn)}
                      onClick={() =>
                        quickPatch.mutate({
                          id: cat.id,
                          body: { isActive: !cat.isActive },
                        })
                      }
                    >
                      {cat.isActive ? "Active" : "Draft"}
                    </button>
                  </td>
                  <td>
                    <AdminTableActions
                      onEdit={() => handleEdit(cat)}
                      onDelete={() => handleDelete(cat)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8}>
                  <AdminEmptyState title="No categories found" />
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
            <p className={s.fieldHint}>Loading category details…</p>
          </div>
        ) : (
          <CategoryEditorForm
            key={
              editingDetail && editingId
                ? `${editingDetail.id}:${editingDetail.updatedAt}`
                : `new:${newFormSeq}`
            }
            initialDetail={editingId ? editingDetail : undefined}
            allCategories={allCategories}
            collections={collections}
            optionGroups={optionGroups}
            products={products}
            showAlert={showAlert}
            onReset={resetToNew}
          />
        )}
      </div>
    </div>
  );
}

function CategoryEditorForm({
  initialDetail,
  allCategories,
  collections,
  optionGroups,
  products,
  showAlert,
  onReset,
}: {
  initialDetail?: AdminCategoryDetail;
  allCategories: AdminCategorySummary[];
  collections: AdminCollectionSummary[];
  optionGroups: AdminOptionGroup[];
  products: AdminProductSummary[];
  showAlert: AdminTabFeedbackProps["showAlert"];
  onReset: () => void;
}) {
  const editingId = initialDetail?.id ?? null;
  const [editorTab, setEditorTab] = useState<EditorSubTab>("general");
  const [formEntityId] = useState<string>(() => initialDetail?.id ?? crypto.randomUUID());
  const { create, update } = useCategoryMutations();

  const [slugTouched, setSlugTouched] = useState(() => Boolean(initialDetail));
  const [name, setName] = useState(() => initialDetail?.name ?? "");
  const [slug, setSlug] = useState(() => initialDetail?.slug ?? "");
  const [hindiName, setHindiName] = useState(() => initialDetail?.hindiName ?? "");
  const [metaLabel, setMetaLabel] = useState(() => initialDetail?.metaLabel ?? "");
  const [priceHint, setPriceHint] = useState(() => initialDetail?.priceHint ?? "");
  const [badgeText, setBadgeText] = useState(() => initialDetail?.badgeText ?? "");
  const [description, setDescription] = useState(() => initialDetail?.description ?? "");
  const [imageUrl, setImageUrl] = useState(() => initialDetail?.imageUrl ?? "");
  const [imageAlt, setImageAlt] = useState(() => initialDetail?.imageAlt ?? "");
  const [lqipGradient, setLqipGradient] = useState(
    () => initialDetail?.lqipGradient ?? "",
  );
  const [collectionId, setCollectionId] = useState(
    () => initialDetail?.collectionId ?? "",
  );
  const [parentId, setParentId] = useState(() => initialDetail?.parentId ?? "");
  const [layoutType, setLayoutType] = useState<CategoryLayoutType>(
    () => initialDetail?.layoutType ?? "STANDARD_GRID",
  );
  const [sortOrder, setSortOrder] = useState(() => initialDetail?.sortOrder ?? 0);
  const [showInHeader, setShowInHeader] = useState(
    () => initialDetail?.showInHeader ?? true,
  );
  const [showInRituals, setShowInRituals] = useState(
    () => initialDetail?.showInRituals ?? true,
  );
  const [showInSearch, setShowInSearch] = useState(
    () => initialDetail?.showInSearch ?? true,
  );
  const [isActive, setIsActive] = useState(() => initialDetail?.isActive ?? true);

  const [seoTitle, setSeoTitle] = useState(() => initialDetail?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    () => initialDetail?.seoDescription ?? "",
  );
  const [heroEyebrow, setHeroEyebrow] = useState(() => initialDetail?.heroEyebrow ?? "");
  const [heroTitleMain, setHeroTitleMain] = useState(
    () => initialDetail?.heroTitleMain ?? "",
  );
  const [heroTitleEm, setHeroTitleEm] = useState(() => initialDetail?.heroTitleEm ?? "");
  const [heroSubtitle, setHeroSubtitle] = useState(
    () => initialDetail?.heroSubtitle ?? "",
  );
  const [heroBannerImageUrl, setHeroBannerImageUrl] = useState(
    () => initialDetail?.heroBannerImageUrl ?? "",
  );
  const [heroBannerImageAlt, setHeroBannerImageAlt] = useState(
    () => initialDetail?.heroBannerImageAlt ?? "",
  );
  const [wideLayoutOnDesktop, setWideLayoutOnDesktop] = useState(
    () => initialDetail?.wideLayoutOnDesktop ?? false,
  );
  const [threeColumnOnDesktop, setThreeColumnOnDesktop] = useState(
    () => initialDetail?.threeColumnOnDesktop ?? false,
  );
  const [preserveGridFlow, setPreserveGridFlow] = useState(
    () => initialDetail?.preserveGridFlow ?? false,
  );
  const [marqueeAfterIndex, setMarqueeAfterIndex] = useState<string>(
    () => initialDetail?.marqueeAfterIndex?.toString() ?? "",
  );
  const [bannerAfterIndex, setBannerAfterIndex] = useState<string>(
    () => initialDetail?.bannerAfterIndex?.toString() ?? "",
  );
  const [finderAfterIndex, setFinderAfterIndex] = useState<string>(
    () => initialDetail?.finderAfterIndex?.toString() ?? "",
  );

  const [bannerTitle, setBannerTitle] = useState(() => initialDetail?.bannerTitle ?? "");
  const [bannerDescription, setBannerDescription] = useState(
    () => initialDetail?.bannerDescription ?? "",
  );
  const [bannerPriceText, setBannerPriceText] = useState(
    () => initialDetail?.bannerPriceText ?? "",
  );
  const [bannerCompareAtText, setBannerCompareAtText] = useState(
    () => initialDetail?.bannerCompareAtText ?? "",
  );
  const [bannerUnitPriceText, setBannerUnitPriceText] = useState(
    () => initialDetail?.bannerUnitPriceText ?? "",
  );
  const [bannerCtaLabel, setBannerCtaLabel] = useState(
    () => initialDetail?.bannerCtaLabel ?? "",
  );
  const [bannerHref, setBannerHref] = useState(() => initialDetail?.bannerHref ?? "");
  const [bannerImageUrl, setBannerImageUrl] = useState(
    () => initialDetail?.bannerImageUrl ?? "",
  );
  const [bannerImageAlt, setBannerImageAlt] = useState(
    () => initialDetail?.bannerImageAlt ?? "",
  );
  const [bannerTargetProductId, setBannerTargetProductId] = useState(
    () => initialDetail?.bannerTargetProductId ?? "",
  );

  const [finderHeading, setFinderHeading] = useState(
    () => initialDetail?.finderHeading ?? "",
  );
  const [galleryHeading, setGalleryHeading] = useState(
    () => initialDetail?.galleryHeading ?? "",
  );
  const [comparisonHeading, setComparisonHeading] = useState(
    () => initialDetail?.comparisonHeading ?? "",
  );
  const [comparisonLeftPrice, setComparisonLeftPrice] = useState(
    () => initialDetail?.comparisonLeftPrice ?? "",
  );
  const [comparisonLeftLines, setComparisonLeftLines] = useState<string[]>(
    () => initialDetail?.comparisonLeftLines ?? [],
  );
  const [comparisonRightPrice, setComparisonRightPrice] = useState(
    () => initialDetail?.comparisonRightPrice ?? "",
  );
  const [comparisonRightLines, setComparisonRightLines] = useState<string[]>(
    () => initialDetail?.comparisonRightLines ?? [],
  );
  const [reviewsHeading, setReviewsHeading] = useState(
    () => initialDetail?.reviewsHeading ?? "",
  );
  const [faqsHeading, setFaqsHeading] = useState(() => initialDetail?.faqsHeading ?? "");
  const [stickyIdleTitle, setStickyIdleTitle] = useState(
    () => initialDetail?.stickyIdleTitle ?? "",
  );
  const [stickyIdleSubtitle, setStickyIdleSubtitle] = useState(
    () => initialDetail?.stickyIdleSubtitle ?? "",
  );
  const [stickyIdleCtaLabel, setStickyIdleCtaLabel] = useState(
    () => initialDetail?.stickyIdleCtaLabel ?? "",
  );
  const [stickyTargetProductId, setStickyTargetProductId] = useState(
    () => initialDetail?.stickyTargetProductId ?? "",
  );
  const [upsellCtaLabel, setUpsellCtaLabel] = useState(
    () => initialDetail?.upsellCtaLabel ?? "",
  );
  const [upsellTargetProductId, setUpsellTargetProductId] = useState(
    () => initialDetail?.upsellTargetProductId ?? "",
  );

  const [boundOptionGroups, setBoundOptionGroups] = useState<CategoryOptionGroupInput[]>(
    () =>
      initialDetail
        ? initialDetail.optionGroups.map((og) => ({
            optionGroupId: og.optionGroupId,
            placement: og.placement,
            headingOverride: og.headingOverride ?? "",
            includeAllOption: og.includeAllOption,
            allOptionLabel: og.allOptionLabel ?? "",
            sortOrder: og.sortOrder,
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

  const toOptInt = (val: string): number | null => {
    if (!val.trim()) return null;
    const num = Number(val);
    return Number.isFinite(num) ? Math.trunc(num) : null;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      showAlert("Name and slug are required.", "Validation Error");
      return;
    }

    if (
      seeWhyEnabled &&
      (!seeWhy.title.trim() || !seeWhy.heading.trim() || !seeWhy.subline.trim())
    ) {
      showAlert(
        "When See-Why drawer is enabled, Title, Heading, and Subline are required.",
        "Validation Error",
      );
      setEditorTab("seewhy-seo");
      return;
    }

    const payload: UpsertCategoryInput = {
      slug: slug.trim().toLowerCase(),
      name: name.trim(),
      hindiName: hindiName.trim() || null,
      metaLabel: metaLabel.trim() || null,
      priceHint: priceHint.trim() || null,
      badgeText: badgeText.trim() || null,
      description: description.trim() || null,
      imageUrl: imageUrl.trim() || null,
      imageAlt: imageAlt.trim() || null,
      lqipGradient: lqipGradient.trim() || null,
      collectionId: collectionId || null,
      parentId: parentId || null,
      layoutType,
      sortOrder: Number(sortOrder) || 0,
      showInHeader,
      showInRituals,
      showInSearch,
      isActive,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      heroEyebrow: heroEyebrow.trim() || null,
      heroTitleMain: heroTitleMain.trim() || null,
      heroTitleEm: heroTitleEm.trim() || null,
      heroSubtitle: heroSubtitle.trim() || null,
      heroBannerImageUrl: heroBannerImageUrl.trim() || null,
      heroBannerImageAlt: heroBannerImageAlt.trim() || null,
      wideLayoutOnDesktop,
      threeColumnOnDesktop,
      preserveGridFlow,
      marqueeAfterIndex: toOptInt(marqueeAfterIndex),
      bannerAfterIndex: toOptInt(bannerAfterIndex),
      finderAfterIndex: toOptInt(finderAfterIndex),
      bannerTitle: bannerTitle.trim() || null,
      bannerDescription: bannerDescription.trim() || null,
      bannerPriceText: bannerPriceText.trim() || null,
      bannerCompareAtText: bannerCompareAtText.trim() || null,
      bannerUnitPriceText: bannerUnitPriceText.trim() || null,
      bannerCtaLabel: bannerCtaLabel.trim() || null,
      bannerHref: bannerHref.trim() || null,
      bannerImageUrl: bannerImageUrl.trim() || null,
      bannerImageAlt: bannerImageAlt.trim() || null,
      bannerTargetProductId: bannerTargetProductId || null,
      finderHeading: finderHeading.trim() || null,
      galleryHeading: galleryHeading.trim() || null,
      comparisonHeading: comparisonHeading.trim() || null,
      comparisonLeftPrice: comparisonLeftPrice.trim() || null,
      comparisonLeftLines,
      comparisonRightPrice: comparisonRightPrice.trim() || null,
      comparisonRightLines,
      reviewsHeading: reviewsHeading.trim() || null,
      faqsHeading: faqsHeading.trim() || null,
      stickyIdleTitle: stickyIdleTitle.trim() || null,
      stickyIdleSubtitle: stickyIdleSubtitle.trim() || null,
      stickyIdleCtaLabel: stickyIdleCtaLabel.trim() || null,
      stickyTargetProductId: stickyTargetProductId || null,
      upsellCtaLabel: upsellCtaLabel.trim() || null,
      upsellTargetProductId: upsellTargetProductId || null,
      optionGroups: boundOptionGroups.filter((g) => Boolean(g.optionGroupId)),
      seeWhyConfig: seeWhyEnabled ? seeWhy : null,
    };

    if (editingId) {
      update.mutate(
        { id: editingId, body: payload },
        {
          onSuccess: () => {
            showAlert("Category updated successfully.", "Saved");
            onReset();
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Update Failed"),
        },
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          showAlert("Category created successfully.", "Created");
          onReset();
        },
        onError: (err) => showAlert(toAdminErrorMessage(err), "Create Failed"),
      });
    }
  };

  return (
    <AdminFormCard
      isEditing={Boolean(editingId)}
      editingLabel={name}
      addTitle="Create Category"
      editTitle="Edit Category & Landing Page"
      isSubmitting={create.isPending || update.isPending}
      onCancel={onReset}
      onSubmit={handleSubmit}
    >
      <div className={clsx(s.subTabs, s.fullSpan)}>
        {(
          [
            ["general", "1. General & Visibility"],
            ["hero-banner", "2. Hero & Offer Banner"],
            ["comparison-sticky", "3. Comparison, Finder & Sticky Bar"],
            ["options", `4. Option Groups (${boundOptionGroups.length})`],
            ["seewhy-seo", "5. See-Why & SEO"],
          ] as Array<[EditorSubTab, string]>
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

      {editorTab === "general" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Name *</label>
            <input
              type="text"
              className={s.input}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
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
            <label className={s.fieldLabel}>Hindi Name</label>
            <input
              type="text"
              className={s.input}
              value={hindiName}
              onChange={(e) => setHindiName(e.target.value)}
              placeholder="अगरबत्ती"
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Meta Label</label>
            <input
              type="text"
              className={s.input}
              value={metaLabel}
              onChange={(e) => setMetaLabel(e.target.value)}
              placeholder="12 scents"
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Price Hint</label>
            <input
              type="text"
              className={s.input}
              value={priceHint}
              onChange={(e) => setPriceHint(e.target.value)}
              placeholder="from ₹349"
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Badge Text</label>
            <input
              type="text"
              className={s.input}
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="NEW"
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Linked Collection</label>
            <select
              className={s.select}
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
            >
              <option value="">None</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Parent Category</label>
            <select
              className={s.select}
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
            >
              <option value="">Top Level (None)</option>
              {allCategories
                .filter((c) => c.id !== editingId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Landing Page Layout</label>
            <select
              className={s.select}
              value={layoutType}
              onChange={(e) => setLayoutType(e.target.value as CategoryLayoutType)}
            >
              {CATEGORY_LAYOUT_TYPES.map((lt) => (
                <option key={lt} value={lt}>
                  {CATEGORY_LAYOUT_META[lt].label}
                </option>
              ))}
            </select>
            <span className={s.fieldHint}>
              {CATEGORY_LAYOUT_META[layoutType].description}
            </span>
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
            <label className={s.fieldLabel}>Description</label>
            <textarea
              className={s.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <AdminImageUploader
            label="Category Ritual Image"
            value={imageUrl}
            onChange={setImageUrl}
            entity="categories"
            entityId={formEntityId}
            recommendedSize="480×640 (3:4)"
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
            <label className={s.fieldLabel}>LQIP Gradient CSS (optional)</label>
            <input
              type="text"
              className={s.input}
              value={lqipGradient}
              onChange={(e) => setLqipGradient(e.target.value)}
            />
          </div>

          <div className={clsx(s.checkboxGroup, s.fullSpan)}>
            <AdminToggleCheckbox
              label="Show in Header"
              checked={showInHeader}
              onChange={setShowInHeader}
            />
            <AdminToggleCheckbox
              label="Show in Rituals"
              checked={showInRituals}
              onChange={setShowInRituals}
            />
            <AdminToggleCheckbox
              label="Show in Search"
              checked={showInSearch}
              onChange={setShowInSearch}
            />
            <AdminToggleCheckbox
              label="Active"
              checked={isActive}
              onChange={setIsActive}
            />
          </div>
        </>
      ) : null}

      {editorTab === "hero-banner" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Hero Eyebrow</label>
            <input
              type="text"
              className={s.input}
              value={heroEyebrow}
              onChange={(e) => setHeroEyebrow(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Hero Title Main</label>
            <input
              type="text"
              className={s.input}
              value={heroTitleMain}
              onChange={(e) => setHeroTitleMain(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Hero Title Highlight (em)</label>
            <input
              type="text"
              className={s.input}
              value={heroTitleEm}
              onChange={(e) => setHeroTitleEm(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Hero Subtitle</label>
            <input
              type="text"
              className={s.input}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
            />
          </div>

          <AdminImageUploader
            label="Hero Banner Image"
            value={heroBannerImageUrl}
            onChange={setHeroBannerImageUrl}
            entity="categories"
            entityId={formEntityId}
            fullWidth
          />

          <div className={s.field}>
            <label className={s.fieldLabel}>Hero Banner Alt</label>
            <input
              type="text"
              className={s.input}
              value={heroBannerImageAlt}
              onChange={(e) => setHeroBannerImageAlt(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Marquee After Index</label>
            <input
              type="number"
              className={s.input}
              value={marqueeAfterIndex}
              onChange={(e) => setMarqueeAfterIndex(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Banner After Index</label>
            <input
              type="number"
              className={s.input}
              value={bannerAfterIndex}
              onChange={(e) => setBannerAfterIndex(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Finder After Index</label>
            <input
              type="number"
              className={s.input}
              value={finderAfterIndex}
              onChange={(e) => setFinderAfterIndex(e.target.value)}
            />
          </div>

          <div className={clsx(s.checkboxGroup, s.fullSpan)}>
            <AdminToggleCheckbox
              label="Wide Layout on Desktop"
              checked={wideLayoutOnDesktop}
              onChange={setWideLayoutOnDesktop}
            />
            <AdminToggleCheckbox
              label="3-Column on Desktop"
              checked={threeColumnOnDesktop}
              onChange={setThreeColumnOnDesktop}
            />
            <AdminToggleCheckbox
              label="Preserve Grid Flow"
              checked={preserveGridFlow}
              onChange={setPreserveGridFlow}
            />
          </div>

          <div className={s.formSection}>
            <h4 className={s.formSectionTitle}>In-Grid Offer Banner</h4>
            <div className={s.formGrid}>
              <div className={s.field}>
                <label className={s.fieldLabel}>Banner Title</label>
                <input
                  type="text"
                  className={s.input}
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Banner Price Text</label>
                <input
                  type="text"
                  className={s.input}
                  value={bannerPriceText}
                  onChange={(e) => setBannerPriceText(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Compare-At Price Text</label>
                <input
                  type="text"
                  className={s.input}
                  value={bannerCompareAtText}
                  onChange={(e) => setBannerCompareAtText(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Unit Price Text</label>
                <input
                  type="text"
                  className={s.input}
                  value={bannerUnitPriceText}
                  onChange={(e) => setBannerUnitPriceText(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>CTA Label</label>
                <input
                  type="text"
                  className={s.input}
                  value={bannerCtaLabel}
                  onChange={(e) => setBannerCtaLabel(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Banner Href</label>
                <input
                  type="text"
                  className={s.input}
                  value={bannerHref}
                  onChange={(e) => setBannerHref(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Target Product</label>
                <select
                  className={s.select}
                  value={bannerTargetProductId}
                  onChange={(e) => setBannerTargetProductId(e.target.value)}
                >
                  <option value="">None</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className={clsx(s.field, s.fullSpan)}>
                <label className={s.fieldLabel}>Banner Description</label>
                <textarea
                  className={s.textarea}
                  value={bannerDescription}
                  onChange={(e) => setBannerDescription(e.target.value)}
                />
              </div>
              <AdminImageUploader
                label="Banner Image"
                value={bannerImageUrl}
                onChange={setBannerImageUrl}
                entity="categories"
                entityId={formEntityId}
                fullWidth
              />
              <div className={s.field}>
                <label className={s.fieldLabel}>Banner Image Alt</label>
                <input
                  type="text"
                  className={s.input}
                  value={bannerImageAlt}
                  onChange={(e) => setBannerImageAlt(e.target.value)}
                />
              </div>
            </div>
          </div>
        </>
      ) : null}

      {editorTab === "comparison-sticky" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Finder Heading</label>
            <input
              type="text"
              className={s.input}
              value={finderHeading}
              onChange={(e) => setFinderHeading(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Gallery Heading</label>
            <input
              type="text"
              className={s.input}
              value={galleryHeading}
              onChange={(e) => setGalleryHeading(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Reviews Heading</label>
            <input
              type="text"
              className={s.input}
              value={reviewsHeading}
              onChange={(e) => setReviewsHeading(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>FAQs Heading</label>
            <input
              type="text"
              className={s.input}
              value={faqsHeading}
              onChange={(e) => setFaqsHeading(e.target.value)}
            />
          </div>

          <div className={s.formSection}>
            <h4 className={s.formSectionTitle}>Value Comparison Block</h4>
            <div className={s.formGrid}>
              <div className={clsx(s.field, s.fullSpan)}>
                <label className={s.fieldLabel}>Comparison Heading</label>
                <input
                  type="text"
                  className={s.input}
                  value={comparisonHeading}
                  onChange={(e) => setComparisonHeading(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Left Price</label>
                <input
                  type="text"
                  className={s.input}
                  value={comparisonLeftPrice}
                  onChange={(e) => setComparisonLeftPrice(e.target.value)}
                  placeholder="₹5.99"
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Right Price</label>
                <input
                  type="text"
                  className={s.input}
                  value={comparisonRightPrice}
                  onChange={(e) => setComparisonRightPrice(e.target.value)}
                  placeholder="₹3.66"
                />
              </div>
              <AdminChipListInput
                label="Left Comparison Lines"
                values={comparisonLeftLines}
                onChange={setComparisonLeftLines}
                placeholder="e.g. 100 sticks"
              />
              <AdminChipListInput
                label="Right Comparison Lines"
                values={comparisonRightLines}
                onChange={setComparisonRightLines}
                placeholder="e.g. Box of 300"
              />
            </div>
          </div>

          <div className={s.formSection}>
            <h4 className={s.formSectionTitle}>Sticky Bar & Upsell</h4>
            <div className={s.formGrid}>
              <div className={s.field}>
                <label className={s.fieldLabel}>Sticky Idle Title</label>
                <input
                  type="text"
                  className={s.input}
                  value={stickyIdleTitle}
                  onChange={(e) => setStickyIdleTitle(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Sticky Idle Subtitle</label>
                <input
                  type="text"
                  className={s.input}
                  value={stickyIdleSubtitle}
                  onChange={(e) => setStickyIdleSubtitle(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Sticky CTA Label</label>
                <input
                  type="text"
                  className={s.input}
                  value={stickyIdleCtaLabel}
                  onChange={(e) => setStickyIdleCtaLabel(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Sticky Target Product</label>
                <select
                  className={s.select}
                  value={stickyTargetProductId}
                  onChange={(e) => setStickyTargetProductId(e.target.value)}
                >
                  <option value="">None</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Upsell CTA Label</label>
                <input
                  type="text"
                  className={s.input}
                  value={upsellCtaLabel}
                  onChange={(e) => setUpsellCtaLabel(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Upsell Target Product</label>
                <select
                  className={s.select}
                  value={upsellTargetProductId}
                  onChange={(e) => setUpsellTargetProductId(e.target.value)}
                >
                  <option value="">None</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </>
      ) : null}

      {editorTab === "options" ? (
        <div className={s.formSection}>
          <div className={s.formSectionHeader}>
            <h4 className={s.formSectionTitle}>Option Group Bindings</h4>
            <button
              type="button"
              className={s.btnSecondary}
              onClick={() =>
                setBoundOptionGroups((prev) => [
                  ...prev,
                  {
                    optionGroupId: optionGroups[0]?.id ?? "",
                    placement: "FILTER_BAR",
                    headingOverride: "",
                    includeAllOption: false,
                    allOptionLabel: "All",
                    sortOrder: prev.length,
                  },
                ])
              }
            >
              <PlusIcon size={14} />
              <span>Bind Option Group</span>
            </button>
          </div>

          <div className={s.builderList}>
            {boundOptionGroups.map((og, idx) => (
              <div key={`${og.optionGroupId}-${idx}`} className={s.builderRow}>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Option Group</label>
                  <select
                    className={s.select}
                    value={og.optionGroupId}
                    onChange={(e) =>
                      setBoundOptionGroups((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, optionGroupId: e.target.value } : row,
                        ),
                      )
                    }
                  >
                    <option value="">Select…</option>
                    {optionGroups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Where Shown on Page</label>
                  <select
                    className={s.select}
                    value={og.placement}
                    onChange={(e) =>
                      setBoundOptionGroups((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? {
                                ...row,
                                placement: e.target.value as OptionGroupPlacement,
                              }
                            : row,
                        ),
                      )
                    }
                  >
                    {OPTION_GROUP_PLACEMENTS.map((pl) => (
                      <option key={pl} value={pl}>
                        {OPTION_PLACEMENT_META[pl].label}
                      </option>
                    ))}
                  </select>
                  <span className={s.fieldHint}>
                    {OPTION_PLACEMENT_META[og.placement].description}
                  </span>
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Heading Override</label>
                  <input
                    type="text"
                    className={s.input}
                    value={og.headingOverride ?? ""}
                    onChange={(e) =>
                      setBoundOptionGroups((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, headingOverride: e.target.value } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel}>All Option Label</label>
                  <input
                    type="text"
                    className={s.input}
                    value={og.allOptionLabel ?? ""}
                    onChange={(e) =>
                      setBoundOptionGroups((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, allOptionLabel: e.target.value } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className={s.field}>
                  <AdminToggleCheckbox
                    label="Include 'All'"
                    checked={og.includeAllOption}
                    onChange={(checked) =>
                      setBoundOptionGroups((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, includeAllOption: checked } : row,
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
                      setBoundOptionGroups((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <TrashIcon size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {editorTab === "seewhy-seo" ? (
        <>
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
              <h4 className={s.formSectionTitle}>See-Why Drawer Configuration</h4>
              <AdminToggleCheckbox
                label="Enable See-Why Drawer"
                checked={seeWhyEnabled}
                onChange={setSeeWhyEnabled}
              />
            </div>

            {seeWhyEnabled ? (
              <div className={s.formGrid}>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Title *</label>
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

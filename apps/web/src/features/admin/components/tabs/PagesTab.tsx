import {
  BUTTON_ACTION_TYPES,
  BUTTON_VARIANTS,
  PAGE_SECTION_TYPES,
  SECTION_ITEM_TYPES,
  type AdminPageConfig,
  type AdminPageSection,
  type UpsertPageConfigInput,
  type UpsertPageSectionInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { HouseOfferSection } from "@/features/landing";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useAdminCollections,
  useAdminPages,
  useAdminProducts,
  usePageMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import {
  BUTTON_ACTION_META,
  BUTTON_VARIANT_META,
  PAGE_SECTION_TYPE_META,
  SECTION_ITEM_TYPE_META,
} from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { PlusIcon, TrashIcon } from "../AdminIcons";
import {
  AdminChipListInput,
  AdminEmptyState,
  AdminFormCard,
  AdminIconPicker,
  AdminImageUploader,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type PagesSubTab = "pages" | "sections";

type ActionButtonDraft = NonNullable<UpsertPageSectionInput["buttons"]>[number];
type SectionStatDraft = NonNullable<UpsertPageSectionInput["stats"]>[number];
type SectionItemDraft = NonNullable<UpsertPageSectionInput["items"]>[number];

function createEmptyButton(sortOrder: number): ActionButtonDraft {
  return {
    label: "",
    href: "",
    variant: "PRIMARY",
    actionType: "NAVIGATE",
    iconKey: null,
    openInNewTab: false,
    targetProductId: null,
    targetVariantId: null,
    sortOrder,
  };
}

function createEmptyStat(sortOrder: number): SectionStatDraft {
  return {
    value: "",
    label: "",
    iconKey: null,
    sortOrder,
  };
}

function createEmptySectionItem(sortOrder: number): SectionItemDraft {
  return {
    itemType: "PRODUCT",
    slotRole: null,
    productId: null,
    variantId: null,
    categoryId: null,
    collectionId: null,
    titleOverride: null,
    subtitleOverride: null,
    descriptionOverride: null,
    badgeOverride: null,
    ctaLabel: null,
    hrefOverride: null,
    imageOverrideUrl: null,
    imageAlt: null,
    sortOrder,
    isActive: true,
  };
}

function parsePositiveIntOrNull(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function PagesTab({
  showAlert,
  showConfirm,
  onNavigateTab,
}: AdminTabFeedbackProps) {
  const [subTab, setSubTab] = useState<PagesSubTab>("pages");
  const [selectedPageFilter, setSelectedPageFilter] = useState<string>("");
  const [sectionSearch, setSectionSearch] = useState("");
  const debouncedSectionSearch = useDebounce(sectionSearch, 300);

  const { data: pagesData, isLoading } = useAdminPages();
  const { data: productsData } = useAdminProducts({ limit: 100 });
  const { data: categoriesData } = useAdminCategories({ limit: 100 });
  const { data: collectionsData } = useAdminCollections({ limit: 100 });

  const pages = useMemo(() => pagesData?.items ?? [], [pagesData?.items]);
  const products = useMemo(() => productsData?.items ?? [], [productsData?.items]);
  const categories = useMemo(() => categoriesData?.items ?? [], [categoriesData?.items]);
  const collections = useMemo(
    () => collectionsData?.items ?? [],
    [collectionsData?.items],
  );

  const {
    createPage,
    updatePage,
    deletePage,
    createSection,
    updateSection,
    deleteSection,
  } = usePageMutations();

  // ── Page Form State ─────────────────────────────────────────────────────────
  const pageFormRef = useRef<HTMLDivElement>(null);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [pageKey, setPageKey] = useState("");
  const [pageTitle, setPageTitle] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [exactTitle, setExactTitle] = useState(false);
  const [pageHeading, setPageHeading] = useState("");
  const [pageSubtitle, setPageSubtitle] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("");
  const [pageIsActive, setPageIsActive] = useState(true);

  const resetPageForm = () => {
    setEditingPageId(null);
    setPageKey("");
    setPageTitle("");
    setSeoTitle("");
    setSeoDescription("");
    setExactTitle(false);
    setPageHeading("");
    setPageSubtitle("");
    setItemsPerPage("");
    setPageIsActive(true);
  };

  const handleEditPage = (page: AdminPageConfig) => {
    setEditingPageId(page.id);
    setPageKey(page.pageKey);
    setPageTitle(page.title);
    setSeoTitle(page.seoTitle);
    setSeoDescription(page.seoDescription);
    setExactTitle(page.exactTitle);
    setPageHeading(page.heading ?? "");
    setPageSubtitle(page.subtitle ?? "");
    setItemsPerPage(page.itemsPerPage ? String(page.itemsPerPage) : "");
    setPageIsActive(page.isActive);
    pageFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePageSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !pageKey.trim() ||
      !pageTitle.trim() ||
      !seoTitle.trim() ||
      !seoDescription.trim()
    ) {
      showAlert("Page Key, Title, SEO Title, and SEO Description are required.");
      return;
    }

    const payload: UpsertPageConfigInput = {
      pageKey: pageKey.trim(),
      title: pageTitle.trim(),
      seoTitle: seoTitle.trim(),
      seoDescription: seoDescription.trim(),
      exactTitle,
      heading: pageHeading.trim() || null,
      subtitle: pageSubtitle.trim() || null,
      itemsPerPage: parsePositiveIntOrNull(itemsPerPage),
      isActive: pageIsActive,
    };

    try {
      if (editingPageId) {
        await updatePage.mutateAsync({ id: editingPageId, body: payload });
      } else {
        await createPage.mutateAsync(payload);
      }
      resetPageForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save page config");
    }
  };

  const handleDeletePage = (page: AdminPageConfig) => {
    showConfirm(
      `Delete page "${page.title}" (${page.pageKey}) and all ${page.sections.length} section(s)?`,
      () => {
        void deletePage
          .mutateAsync(page.id)
          .then(() => {
            if (editingPageId === page.id) resetPageForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Page Config",
    );
  };

  // ── Section Form State ──────────────────────────────────────────────────────
  const sectionFormRef = useRef<HTMLDivElement>(null);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionMediaEntityId, setSectionMediaEntityId] = useState<string>(() =>
    crypto.randomUUID(),
  );
  const [secPageId, setSecPageId] = useState("");
  const [sectionKey, setSectionKey] = useState("");
  const [sectionType, setSectionType] =
    useState<(typeof PAGE_SECTION_TYPES)[number]>("FEATURE_SPLIT");
  const [secEyebrow, setSecEyebrow] = useState("");
  const [secPillText, setSecPillText] = useState("");
  const [secTitle, setSecTitle] = useState("");
  const [secTitleHighlight, setSecTitleHighlight] = useState("");
  const [secSubtitle, setSecSubtitle] = useState("");
  const [secDescription, setSecDescription] = useState("");
  const [secFootnote, setSecFootnote] = useState("");
  const [secBadgeNumber, setSecBadgeNumber] = useState("");
  const [secBadgeLabel, setSecBadgeLabel] = useState("");
  const [secFeaturedQuote, setSecFeaturedQuote] = useState("");
  const [secFeaturedQuoteAuthor, setSecFeaturedQuoteAuthor] = useState("");
  const [secDesktopImageUrl, setSecDesktopImageUrl] = useState("");
  const [secDesktopImageAlt, setSecDesktopImageAlt] = useState("");
  const [secDesktopImageWidth, setSecDesktopImageWidth] = useState("");
  const [secDesktopImageHeight, setSecDesktopImageHeight] = useState("");
  const [secMobileImageUrl, setSecMobileImageUrl] = useState("");
  const [secMobileImageAlt, setSecMobileImageAlt] = useState("");
  const [secBackgroundImageUrl, setSecBackgroundImageUrl] = useState("");
  const [secBulletPoints, setSecBulletPoints] = useState<string[]>([]);
  const [secBulkCtaTitle, setSecBulkCtaTitle] = useState("");
  const [secBulkCtaDescription, setSecBulkCtaDescription] = useState("");
  const [secMaxItems, setSecMaxItems] = useState("");
  const [secSortOrder, setSecSortOrder] = useState(0);
  const [secIsActive, setSecIsActive] = useState(true);
  const [secButtons, setSecButtons] = useState<ActionButtonDraft[]>([]);
  const [secStats, setSecStats] = useState<SectionStatDraft[]>([]);
  const [secItems, setSecItems] = useState<SectionItemDraft[]>([]);

  const allSections = useMemo(() => {
    const flattened: Array<AdminPageSection & { pageKey: string; pageTitle: string }> =
      [];
    for (const pg of pages) {
      for (const sec of pg.sections) {
        flattened.push({ ...sec, pageKey: pg.pageKey, pageTitle: pg.title });
      }
    }
    return flattened.sort((a, b) => a.sortOrder - b.sortOrder);
  }, [pages]);

  const filteredSections = useMemo(() => {
    const q = debouncedSectionSearch.trim().toLowerCase();
    return allSections.filter((sec) => {
      if (selectedPageFilter && sec.pageId !== selectedPageFilter) return false;
      if (!q) return true;
      return (
        sec.sectionKey.toLowerCase().includes(q) ||
        sec.sectionType.toLowerCase().includes(q) ||
        PAGE_SECTION_TYPE_META[sec.sectionType].label.toLowerCase().includes(q) ||
        (sec.title ?? "").toLowerCase().includes(q) ||
        sec.pageTitle.toLowerCase().includes(q)
      );
    });
  }, [allSections, debouncedSectionSearch, selectedPageFilter]);

  const resetSectionForm = () => {
    setEditingSectionId(null);
    setSectionMediaEntityId(crypto.randomUUID());
    setSecPageId(selectedPageFilter || pages[0]?.id || "");
    setSectionKey("");
    setSectionType("FEATURE_SPLIT");
    setSecEyebrow("");
    setSecPillText("");
    setSecTitle("");
    setSecTitleHighlight("");
    setSecSubtitle("");
    setSecDescription("");
    setSecFootnote("");
    setSecBadgeNumber("");
    setSecBadgeLabel("");
    setSecFeaturedQuote("");
    setSecFeaturedQuoteAuthor("");
    setSecDesktopImageUrl("");
    setSecDesktopImageAlt("");
    setSecDesktopImageWidth("");
    setSecDesktopImageHeight("");
    setSecMobileImageUrl("");
    setSecMobileImageAlt("");
    setSecBackgroundImageUrl("");
    setSecBulletPoints([]);
    setSecBulkCtaTitle("");
    setSecBulkCtaDescription("");
    setSecMaxItems("");
    setSecSortOrder(0);
    setSecIsActive(true);
    setSecButtons([]);
    setSecStats([]);
    setSecItems([]);
  };

  const handleEditSection = (sec: AdminPageSection) => {
    setSubTab("sections");
    setEditingSectionId(sec.id);
    setSectionMediaEntityId(sec.id);
    setSecPageId(sec.pageId);
    setSectionKey(sec.sectionKey);
    setSectionType(sec.sectionType);
    setSecEyebrow(sec.eyebrow ?? "");
    setSecPillText(sec.pillText ?? "");
    setSecTitle(sec.title ?? "");
    setSecTitleHighlight(sec.titleHighlight ?? "");
    setSecSubtitle(sec.subtitle ?? "");
    setSecDescription(sec.description ?? "");
    setSecFootnote(sec.footnote ?? "");
    setSecBadgeNumber(sec.badgeNumber ?? "");
    setSecBadgeLabel(sec.badgeLabel ?? "");
    setSecFeaturedQuote(sec.featuredQuote ?? "");
    setSecFeaturedQuoteAuthor(sec.featuredQuoteAuthor ?? "");
    setSecDesktopImageUrl(sec.desktopImageUrl ?? "");
    setSecDesktopImageAlt(sec.desktopImageAlt ?? "");
    setSecDesktopImageWidth(sec.desktopImageWidth ? String(sec.desktopImageWidth) : "");
    setSecDesktopImageHeight(
      sec.desktopImageHeight ? String(sec.desktopImageHeight) : "",
    );
    setSecMobileImageUrl(sec.mobileImageUrl ?? "");
    setSecMobileImageAlt(sec.mobileImageAlt ?? "");
    setSecBackgroundImageUrl(sec.backgroundImageUrl ?? "");
    setSecBulletPoints(sec.bulletPoints);
    setSecBulkCtaTitle(sec.bulkCtaTitle ?? "");
    setSecBulkCtaDescription(sec.bulkCtaDescription ?? "");
    setSecMaxItems(sec.maxItems ? String(sec.maxItems) : "");
    setSecSortOrder(sec.sortOrder);
    setSecIsActive(sec.isActive);
    setSecButtons(
      sec.buttons.map((b) => ({
        label: b.label,
        href: b.href,
        variant: b.variant,
        actionType: b.actionType,
        iconKey: b.iconKey,
        openInNewTab: b.openInNewTab,
        targetProductId: b.targetProductId,
        targetVariantId: b.targetVariantId,
        sortOrder: b.sortOrder,
      })),
    );
    setSecStats(
      sec.stats.map((st) => ({
        value: st.value,
        label: st.label,
        iconKey: st.iconKey,
        sortOrder: st.sortOrder,
      })),
    );
    setSecItems(
      sec.items.map((it) => ({
        itemType: it.itemType,
        slotRole: it.slotRole,
        productId: it.productId,
        variantId: it.variantId,
        categoryId: it.categoryId,
        collectionId: it.collectionId,
        titleOverride: it.titleOverride,
        subtitleOverride: it.subtitleOverride,
        descriptionOverride: it.descriptionOverride,
        badgeOverride: it.badgeOverride,
        ctaLabel: it.ctaLabel,
        hrefOverride: it.hrefOverride,
        imageOverrideUrl: it.imageOverrideUrl,
        imageAlt: it.imageAlt,
        sortOrder: it.sortOrder,
        isActive: it.isActive,
      })),
    );
    sectionFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSectionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const resolvedPageId = secPageId || selectedPageFilter || pages[0]?.id || "";
    if (!resolvedPageId || !sectionKey.trim()) {
      showAlert("Target Page and Section Key are required.");
      return;
    }

    for (const [idx, btn] of secButtons.entries()) {
      if (!btn.label.trim() || !btn.href.trim()) {
        showAlert(`Action button #${idx + 1} requires both a label and href.`);
        return;
      }
    }
    for (const [idx, st] of secStats.entries()) {
      if (!st.value.trim() || !st.label.trim()) {
        showAlert(`Stat highlight #${idx + 1} requires both a value and label.`);
        return;
      }
    }

    const payload: UpsertPageSectionInput = {
      pageId: resolvedPageId,
      sectionKey: sectionKey.trim(),
      sectionType,
      eyebrow: secEyebrow.trim() || null,
      pillText: secPillText.trim() || null,
      title: secTitle.trim() || null,
      titleHighlight: secTitleHighlight.trim() || null,
      subtitle: secSubtitle.trim() || null,
      description: secDescription.trim() || null,
      footnote: secFootnote.trim() || null,
      badgeNumber: secBadgeNumber.trim() || null,
      badgeLabel: secBadgeLabel.trim() || null,
      featuredQuote: secFeaturedQuote.trim() || null,
      featuredQuoteAuthor: secFeaturedQuoteAuthor.trim() || null,
      desktopImageUrl: secDesktopImageUrl.trim() || null,
      desktopImageAlt: secDesktopImageAlt.trim() || null,
      desktopImageWidth: parsePositiveIntOrNull(secDesktopImageWidth),
      desktopImageHeight: parsePositiveIntOrNull(secDesktopImageHeight),
      mobileImageUrl: secMobileImageUrl.trim() || null,
      mobileImageAlt: secMobileImageAlt.trim() || null,
      backgroundImageUrl: secBackgroundImageUrl.trim() || null,
      bulletPoints: secBulletPoints,
      bulkCtaTitle: secBulkCtaTitle.trim() || null,
      bulkCtaDescription: secBulkCtaDescription.trim() || null,
      maxItems: parsePositiveIntOrNull(secMaxItems),
      sortOrder: Number.isFinite(secSortOrder) ? secSortOrder : 0,
      isActive: secIsActive,
      buttons: secButtons.map((b, idx) => ({
        ...b,
        label: b.label.trim(),
        href: b.href.trim(),
        iconKey: b.iconKey?.trim() || null,
        targetProductId: b.targetProductId || null,
        targetVariantId: b.targetVariantId || null,
        sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : idx,
      })),
      stats: secStats.map((st, idx) => ({
        value: st.value.trim(),
        label: st.label.trim(),
        iconKey: st.iconKey?.trim() || null,
        sortOrder: Number.isFinite(st.sortOrder) ? st.sortOrder : idx,
      })),
      items: secItems.map((it, idx) => ({
        ...it,
        slotRole: it.slotRole?.trim() || null,
        productId: it.productId || null,
        variantId: it.variantId || null,
        categoryId: it.categoryId || null,
        collectionId: it.collectionId || null,
        titleOverride: it.titleOverride?.trim() || null,
        subtitleOverride: it.subtitleOverride?.trim() || null,
        descriptionOverride: it.descriptionOverride?.trim() || null,
        badgeOverride: it.badgeOverride?.trim() || null,
        ctaLabel: it.ctaLabel?.trim() || null,
        hrefOverride: it.hrefOverride?.trim() || null,
        imageOverrideUrl: it.imageOverrideUrl?.trim() || null,
        imageAlt: it.imageAlt?.trim() || null,
        sortOrder: Number.isFinite(it.sortOrder) ? it.sortOrder : idx,
      })),
    };

    try {
      if (editingSectionId) {
        await updateSection.mutateAsync({ id: editingSectionId, body: payload });
      } else {
        await createSection.mutateAsync(payload);
      }
      resetSectionForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save section");
    }
  };

  const handleDeleteSection = (sec: AdminPageSection) => {
    showConfirm(
      `Delete section "${sec.sectionKey}" (${sec.sectionType})? Linked buttons, stats, items, and slides in this section will be removed.`,
      () => {
        void deleteSection
          .mutateAsync(sec.id)
          .then(() => {
            if (editingSectionId === sec.id) resetSectionForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Section",
    );
  };

  const handleOpenSectionsForPage = (pageId: string) => {
    setSelectedPageFilter(pageId);
    setSecPageId(pageId);
    setSubTab("sections");
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Page Layouts & Sections"
        description="Configure storefront page routes, SEO metadata, section copy blocks, action buttons, highlights, and linked items."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              if (subTab === "pages") {
                resetPageForm();
                pageFormRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              } else {
                resetSectionForm();
                sectionFormRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }}
          >
            <PlusIcon size={15} />
            {subTab === "pages" ? "New Page" : "New Section"}
          </button>
        }
      />

      <AdminSectionGuide
        title="Understanding Pages vs Page Sections"
        summary="Pages control the route URL and Google SEO title/description. Sections are the stacked content blocks inside each page."
        steps={[
          "Use the Pages sub-tab to edit SEO titles, descriptions, and page visibility.",
          "Switch to Page Sections to edit headlines, buttons, highlight numbers, and attached product/category slots.",
          "To swap homepage Hero Banner artwork or slide buttons, jump directly to Hero Slider Banners.",
        ]}
        actionLabel={onNavigateTab ? "Edit Hero Slider Banners ->" : undefined}
        onAction={onNavigateTab ? () => onNavigateTab("carousel") : undefined}
      />

      <div className={s.subTabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "pages"}
          className={clsx(s.subTabBtn, subTab === "pages" && s.subTabActive)}
          onClick={() => setSubTab("pages")}
        >
          Pages <span className={s.subTabCount}>{pages.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "sections"}
          className={clsx(s.subTabBtn, subTab === "sections" && s.subTabActive)}
          onClick={() => setSubTab("sections")}
        >
          Page Sections <span className={s.subTabCount}>{allSections.length}</span>
        </button>
      </div>

      {subTab === "pages" ? (
        <>
          <div className={s.tableContainer}>
            {isLoading ? (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Page Key</th>
                    <th>Title &amp; Heading</th>
                    <th>SEO Metadata</th>
                    <th>Sections</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AdminTableSkeleton
                    rows={4}
                    columns={["badge", "title", "title", "badge", "badge", "actions"]}
                  />
                </tbody>
              </table>
            ) : pages.length === 0 ? (
              <AdminEmptyState
                title="No pages configured"
                description="Create a page key (for example: home, about, collections, gifting) to organize storefront sections."
              />
            ) : (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Page Key</th>
                    <th>Title &amp; Heading</th>
                    <th>SEO Metadata</th>
                    <th>Sections</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pages.map((pg) => (
                    <tr
                      key={pg.id}
                      className={clsx(editingPageId === pg.id && s.editingRow)}
                    >
                      <td>
                        <span className={clsx(s.badge, s.badgeGold)}>{pg.pageKey}</span>
                      </td>
                      <td>
                        <strong>{pg.title}</strong>
                        {pg.heading ? (
                          <div className={s.fieldHint}>{pg.heading}</div>
                        ) : null}
                      </td>
                      <td>
                        <div style={{ maxWidth: 280 }}>
                          <div style={{ fontWeight: 600 }}>{pg.seoTitle}</div>
                          <div className={s.fieldHint}>{pg.seoDescription}</div>
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={clsx(s.badge, s.badgeGold)}
                          onClick={() => handleOpenSectionsForPage(pg.id)}
                          style={{ cursor: "pointer" }}
                        >
                          {pg.sections.length} section
                          {pg.sections.length === 1 ? "" : "s"} &rarr;
                        </button>
                      </td>
                      <td>
                        <span
                          className={clsx(
                            s.badge,
                            pg.isActive ? s.badgeSuccess : s.badgeDanger,
                          )}
                        >
                          {pg.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <AdminTableActions
                          onView={() => handleOpenSectionsForPage(pg.id)}
                          viewLabel="Sections"
                          onEdit={() => handleEditPage(pg)}
                          onDelete={() => handleDeletePage(pg)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AdminFormCard
            formRef={pageFormRef}
            isEditing={Boolean(editingPageId)}
            editingLabel={pageKey || pageTitle}
            addTitle="Add Storefront Page"
            editTitle="Edit Storefront Page"
            isSubmitting={createPage.isPending || updatePage.isPending}
            onCancel={resetPageForm}
            onSubmit={(e) => void handlePageSubmit(e)}
            preview={
              <div
                style={{
                  background: "var(--admin-surface-card)",
                  border: "1px solid var(--admin-border-subtle)",
                  borderRadius: "var(--radius-sm)",
                  padding: "0.9rem 1rem",
                  maxWidth: 560,
                }}
              >
                <div style={{ fontSize: "0.75rem", color: "var(--color-muted)" }}>
                  stc.store/
                  {pageKey.trim() === "home" ? "" : pageKey.trim() || "page-key"}
                </div>
                <div
                  style={{
                    fontSize: "1.02rem",
                    fontWeight: 700,
                    color: "#1a0dab",
                    marginTop: "0.18rem",
                  }}
                >
                  {seoTitle.trim() || pageTitle.trim() || "SEO Title Preview"}
                  {!exactTitle && seoTitle.trim() ? " | STC" : ""}
                </div>
                <div
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--ink-cream)",
                    marginTop: "0.25rem",
                  }}
                >
                  {seoDescription.trim() ||
                    "Search engine meta description preview appears here."}
                </div>
              </div>
            }
          >
            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="page-key">
                Page Key *
              </label>
              <input
                id="page-key"
                className={s.input}
                value={pageKey}
                onChange={(e) => setPageKey(e.target.value)}
                placeholder="home"
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="page-title">
                Internal Title *
              </label>
              <input
                id="page-title"
                className={s.input}
                value={pageTitle}
                onChange={(e) => setPageTitle(e.target.value)}
                placeholder="Home Landing Page"
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="page-seo-title">
                SEO Title *
              </label>
              <input
                id="page-seo-title"
                className={s.input}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="STC — Pure Temple Incense, Havan & Attars"
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="page-items-per-page">
                Items Per Page
              </label>
              <input
                id="page-items-per-page"
                type="number"
                min={1}
                className={s.input}
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(e.target.value)}
                placeholder="Optional (e.g. 12)"
              />
            </div>

            <div className={clsx(s.field, s.fullSpan)}>
              <label className={s.fieldLabel} htmlFor="page-seo-desc">
                SEO Description *
              </label>
              <textarea
                id="page-seo-desc"
                className={s.textarea}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Concise search summary (140–160 characters recommended)..."
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="page-heading">
                Visible Page Heading
              </label>
              <input
                id="page-heading"
                className={s.input}
                value={pageHeading}
                onChange={(e) => setPageHeading(e.target.value)}
                placeholder="Optional editorial H1"
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="page-subtitle">
                Visible Page Subtitle
              </label>
              <input
                id="page-subtitle"
                className={s.input}
                value={pageSubtitle}
                onChange={(e) => setPageSubtitle(e.target.value)}
                placeholder="Optional supporting copy"
              />
            </div>

            <div className={clsx(s.field, s.fullSpan)}>
              <div className={s.checkboxGroup}>
                <AdminToggleCheckbox
                  label="Use Exact SEO Title (omit brand suffix)"
                  checked={exactTitle}
                  onChange={setExactTitle}
                />
                <AdminToggleCheckbox
                  label="Page Active"
                  checked={pageIsActive}
                  onChange={setPageIsActive}
                />
              </div>
            </div>
          </AdminFormCard>
        </>
      ) : (
        <>
          <div className={s.controlBar}>
            <input
              type="search"
              className={s.searchInput}
              placeholder="Search section key, type, or heading..."
              value={sectionSearch}
              onChange={(e) => setSectionSearch(e.target.value)}
            />
            <select
              className={s.selectFilter}
              value={selectedPageFilter}
              onChange={(e) => setSelectedPageFilter(e.target.value)}
              aria-label="Filter sections by page"
            >
              <option value="">All Pages ({allSections.length})</option>
              {pages.map((pg) => (
                <option key={pg.id} value={pg.id}>
                  {pg.title} ({pg.pageKey})
                </option>
              ))}
            </select>
          </div>

          <div className={s.tableContainer}>
            {isLoading ? (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Section Key</th>
                    <th>Type</th>
                    <th>Page</th>
                    <th>Heading</th>
                    <th>CTAs / Items</th>
                    <th>Order</th>
                    <th>Active</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AdminTableSkeleton
                    rows={5}
                    columns={["thumb", "text", "badge", "text", "title", "text", "number", "badge", "actions"]}
                  />
                </tbody>
              </table>
            ) : filteredSections.length === 0 ? (
              <AdminEmptyState
                title="No matching page sections"
                description="Select another page filter or create a new section below."
              />
            ) : (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Section Key</th>
                    <th>Type</th>
                    <th>Page</th>
                    <th>Heading</th>
                    <th>CTAs / Items</th>
                    <th>Order</th>
                    <th>Active</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSections.map((sec) => (
                    <tr
                      key={sec.id}
                      className={clsx(editingSectionId === sec.id && s.editingRow)}
                    >
                      <td>
                        <AdminThumbnailCell
                          src={sec.desktopImageUrl ?? sec.backgroundImageUrl}
                          alt={sec.title ?? sec.sectionKey}
                          entity="sections"
                          entityId={sec.id}
                        />
                      </td>
                      <td>
                        <strong>{sec.sectionKey}</strong>
                      </td>
                      <td>
                        <span className={clsx(s.badge, s.badgeGold)}>
                          {PAGE_SECTION_TYPE_META[sec.sectionType].label}
                        </span>
                      </td>
                      <td>{sec.pageTitle}</td>
                      <td>
                        <div>{sec.title ?? "—"}</div>
                        {sec.eyebrow ? (
                          <div className={s.fieldHint}>{sec.eyebrow}</div>
                        ) : null}
                      </td>
                      <td>
                        <span className={s.fieldHint}>
                          {sec.buttons.length} btn &middot; {sec.stats.length} stat
                          &middot; {sec.items.length} item
                        </span>
                      </td>
                      <td>{sec.sortOrder}</td>
                      <td>
                        <span
                          className={clsx(
                            s.badge,
                            sec.isActive ? s.badgeSuccess : s.badgeDanger,
                          )}
                        >
                          {sec.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td>
                        <AdminTableActions
                          onEdit={() => handleEditSection(sec)}
                          onDelete={() => handleDeleteSection(sec)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AdminFormCard
            formRef={sectionFormRef}
            isEditing={Boolean(editingSectionId)}
            editingLabel={sectionKey || secTitle || undefined}
            addTitle="Create Page Section"
            editTitle="Edit Page Section"
            isSubmitting={createSection.isPending || updateSection.isPending}
            onCancel={resetSectionForm}
            onSubmit={(e) => void handleSectionSubmit(e)}
            preview={
              <div className={s.storePreviewFrame}>
                <HouseOfferSection
                  previewMode
                  pill={
                    secPillText.trim() ||
                    secEyebrow.trim() ||
                    PAGE_SECTION_TYPE_META[sectionType].label
                  }
                  headingLines={[
                    secTitle.trim() || "Section Heading",
                    ...(secTitleHighlight.trim() ? [secTitleHighlight.trim()] : []),
                  ]}
                  description={
                    secDescription.trim() ||
                    secSubtitle.trim() ||
                    PAGE_SECTION_TYPE_META[sectionType].description
                  }
                  stats={secStats.map((st) => ({
                    value: st.value || "100%",
                    label: st.label || "Stat label",
                  }))}
                  imageUrl={
                    secDesktopImageUrl
                      ? resolveDisplayMediaUrl(
                          secDesktopImageUrl,
                          "sections",
                          sectionMediaEntityId,
                        )
                      : undefined
                  }
                  imageAlt={
                    secDesktopImageAlt.trim() || secTitle.trim() || "Section image"
                  }
                  ctaLabel={secButtons[0]?.label || "Explore"}
                  ctaHref={secButtons[0]?.href || "/"}
                  note={secFootnote.trim() || undefined}
                />
              </div>
            }
          >
            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-page">
                Target Page *
              </label>
              <select
                id="sec-page"
                className={s.select}
                value={secPageId || selectedPageFilter || pages[0]?.id || ""}
                onChange={(e) => setSecPageId(e.target.value)}
                required
              >
                <option value="">Select a page…</option>
                {pages.map((pg) => (
                  <option key={pg.id} value={pg.id}>
                    {pg.title} ({pg.pageKey})
                  </option>
                ))}
              </select>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-key">
                Section Key *
              </label>
              <input
                id="sec-key"
                className={s.input}
                value={sectionKey}
                onChange={(e) => setSectionKey(e.target.value)}
                placeholder="hero-carousel / craft-pillars / gifting-split"
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-type">
                Section Block Purpose *
              </label>
              <select
                id="sec-type"
                className={s.select}
                value={sectionType}
                onChange={(e) =>
                  setSectionType(e.target.value as (typeof PAGE_SECTION_TYPES)[number])
                }
              >
                {PAGE_SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {PAGE_SECTION_TYPE_META[t].label}
                  </option>
                ))}
              </select>
              <span className={s.fieldHint}>
                {PAGE_SECTION_TYPE_META[sectionType].description}
              </span>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-sort">
                Sort Order &amp; Max Items
              </label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  id="sec-sort"
                  type="number"
                  className={s.input}
                  value={secSortOrder}
                  onChange={(e) => setSecSortOrder(Number(e.target.value) || 0)}
                  placeholder="Sort"
                  title="Sort Order"
                />
                <input
                  type="number"
                  min={1}
                  className={s.input}
                  value={secMaxItems}
                  onChange={(e) => setSecMaxItems(e.target.value)}
                  placeholder="Max items"
                  title="Max items"
                />
              </div>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-eyebrow">
                Eyebrow
              </label>
              <input
                id="sec-eyebrow"
                className={s.input}
                value={secEyebrow}
                onChange={(e) => setSecEyebrow(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-pill">
                Pill Text
              </label>
              <input
                id="sec-pill"
                className={s.input}
                value={secPillText}
                onChange={(e) => setSecPillText(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-title">
                Section Title
              </label>
              <input
                id="sec-title"
                className={s.input}
                value={secTitle}
                onChange={(e) => setSecTitle(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-highlight">
                Title Gold Highlight
              </label>
              <input
                id="sec-highlight"
                className={s.input}
                value={secTitleHighlight}
                onChange={(e) => setSecTitleHighlight(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-subtitle">
                Subtitle
              </label>
              <input
                id="sec-subtitle"
                className={s.input}
                value={secSubtitle}
                onChange={(e) => setSecSubtitle(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-footnote">
                Footnote
              </label>
              <input
                id="sec-footnote"
                className={s.input}
                value={secFootnote}
                onChange={(e) => setSecFootnote(e.target.value)}
              />
            </div>

            <div className={clsx(s.field, s.fullSpan)}>
              <label className={s.fieldLabel} htmlFor="sec-desc">
                Description
              </label>
              <textarea
                id="sec-desc"
                className={s.textarea}
                value={secDescription}
                onChange={(e) => setSecDescription(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-badge-num">
                Badge Number &amp; Label
              </label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  id="sec-badge-num"
                  className={s.input}
                  value={secBadgeNumber}
                  onChange={(e) => setSecBadgeNumber(e.target.value)}
                  placeholder="100%"
                />
                <input
                  className={s.input}
                  value={secBadgeLabel}
                  onChange={(e) => setSecBadgeLabel(e.target.value)}
                  placeholder="Charcoal Free"
                />
              </div>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-quote-author">
                Featured Quote Author
              </label>
              <input
                id="sec-quote-author"
                className={s.input}
                value={secFeaturedQuoteAuthor}
                onChange={(e) => setSecFeaturedQuoteAuthor(e.target.value)}
              />
            </div>

            <div className={clsx(s.field, s.fullSpan)}>
              <label className={s.fieldLabel} htmlFor="sec-quote">
                Featured Quote
              </label>
              <input
                id="sec-quote"
                className={s.input}
                value={secFeaturedQuote}
                onChange={(e) => setSecFeaturedQuote(e.target.value)}
              />
            </div>

            <AdminChipListInput
              label="Bullet Points"
              values={secBulletPoints}
              onChange={setSecBulletPoints}
              placeholder="Add bullet copy..."
              fullWidth
            />

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-bulk-title">
                Bulk CTA Title
              </label>
              <input
                id="sec-bulk-title"
                className={s.input}
                value={secBulkCtaTitle}
                onChange={(e) => setSecBulkCtaTitle(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-bulk-desc">
                Bulk CTA Description
              </label>
              <input
                id="sec-bulk-desc"
                className={s.input}
                value={secBulkCtaDescription}
                onChange={(e) => setSecBulkCtaDescription(e.target.value)}
              />
            </div>

            <AdminImageUploader
              label="Desktop Image"
              value={secDesktopImageUrl}
              onChange={setSecDesktopImageUrl}
              entity="sections"
              entityId={sectionMediaEntityId}
              recommendedSize="1440 x 800"
            />

            <AdminImageUploader
              label="Mobile Image"
              value={secMobileImageUrl}
              onChange={setSecMobileImageUrl}
              entity="sections"
              entityId={sectionMediaEntityId}
              recommendedSize="750 x 900"
            />

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-desk-alt">
                Desktop Image Alt &amp; Dimensions
              </label>
              <input
                id="sec-desk-alt"
                className={s.input}
                value={secDesktopImageAlt}
                onChange={(e) => setSecDesktopImageAlt(e.target.value)}
                placeholder="Alt text"
              />
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.4rem" }}>
                <input
                  type="number"
                  min={1}
                  className={s.input}
                  value={secDesktopImageWidth}
                  onChange={(e) => setSecDesktopImageWidth(e.target.value)}
                  placeholder="Width (px)"
                />
                <input
                  type="number"
                  min={1}
                  className={s.input}
                  value={secDesktopImageHeight}
                  onChange={(e) => setSecDesktopImageHeight(e.target.value)}
                  placeholder="Height (px)"
                />
              </div>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="sec-mob-alt">
                Mobile Image Alt
              </label>
              <input
                id="sec-mob-alt"
                className={s.input}
                value={secMobileImageAlt}
                onChange={(e) => setSecMobileImageAlt(e.target.value)}
                placeholder="Mobile alt text"
              />
            </div>

            <AdminImageUploader
              label="Background Pattern / Image"
              value={secBackgroundImageUrl}
              onChange={setSecBackgroundImageUrl}
              entity="sections"
              entityId={sectionMediaEntityId}
              fullWidth
            />

            <div className={clsx(s.field, s.fullSpan)}>
              <AdminToggleCheckbox
                label="Section Active on Storefront"
                checked={secIsActive}
                onChange={setSecIsActive}
              />
            </div>

            {/* ── Action Buttons Builder ───────────────────────────────────── */}
            <div className={s.formSection}>
              <div className={s.formSectionHeader}>
                <h4 className={s.formSectionTitle}>
                  Action Buttons ({secButtons.length})
                </h4>
                <button
                  type="button"
                  className={s.btnSecondary}
                  onClick={() =>
                    setSecButtons((prev) => [...prev, createEmptyButton(prev.length)])
                  }
                >
                  <PlusIcon size={14} /> Add Button
                </button>
              </div>
              {secButtons.length > 0 ? (
                <div className={s.builderList}>
                  {secButtons.map((btn, idx) => (
                    <div key={idx} className={s.builderRow}>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Label *</label>
                        <input
                          className={s.input}
                          value={btn.label}
                          onChange={(e) =>
                            setSecButtons((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, label: e.target.value } : row,
                              ),
                            )
                          }
                          placeholder="Shop Collection"
                        />
                      </div>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Href / Route *</label>
                        <input
                          className={s.input}
                          value={btn.href}
                          onChange={(e) =>
                            setSecButtons((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, href: e.target.value } : row,
                              ),
                            )
                          }
                          placeholder="/collections"
                        />
                      </div>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Variant &amp; Action</label>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <select
                            className={s.select}
                            value={btn.variant}
                            onChange={(e) =>
                              setSecButtons((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? {
                                        ...row,
                                        variant: e.target
                                          .value as ActionButtonDraft["variant"],
                                      }
                                    : row,
                                ),
                              )
                            }
                          >
                            {BUTTON_VARIANTS.map((v) => (
                              <option key={v} value={v}>
                                {BUTTON_VARIANT_META[v].label}
                              </option>
                            ))}
                          </select>
                          <select
                            className={s.select}
                            value={btn.actionType}
                            onChange={(e) =>
                              setSecButtons((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? {
                                        ...row,
                                        actionType: e.target
                                          .value as ActionButtonDraft["actionType"],
                                      }
                                    : row,
                                ),
                              )
                            }
                          >
                            {BUTTON_ACTION_TYPES.map((a) => (
                              <option key={a} value={a}>
                                {BUTTON_ACTION_META[a].label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className={s.builderRowActions}>
                        <AdminToggleCheckbox
                          label="New Tab"
                          checked={btn.openInNewTab}
                          onChange={(checked) =>
                            setSecButtons((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, openInNewTab: checked } : row,
                              ),
                            )
                          }
                        />
                        <button
                          type="button"
                          className={clsx(s.btnAction, s.btnDelete)}
                          onClick={() =>
                            setSecButtons((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove button"
                        >
                          <TrashIcon size={13} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={s.fieldHint}>No CTA buttons attached to this section.</p>
              )}
            </div>

            {/* ── Section Stats Builder ────────────────────────────────────── */}
            <div className={s.formSection}>
              <div className={s.formSectionHeader}>
                <h4 className={s.formSectionTitle}>Section Stats ({secStats.length})</h4>
                <button
                  type="button"
                  className={s.btnSecondary}
                  onClick={() =>
                    setSecStats((prev) => [...prev, createEmptyStat(prev.length)])
                  }
                >
                  <PlusIcon size={14} /> Add Stat
                </button>
              </div>
              {secStats.length > 0 ? (
                <div className={s.builderList}>
                  {secStats.map((st, idx) => (
                    <div key={idx} className={s.builderRow}>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Stat Value *</label>
                        <input
                          className={s.input}
                          value={st.value}
                          onChange={(e) =>
                            setSecStats((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, value: e.target.value } : row,
                              ),
                            )
                          }
                          placeholder="50,000+"
                        />
                      </div>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Label *</label>
                        <input
                          className={s.input}
                          value={st.label}
                          onChange={(e) =>
                            setSecStats((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, label: e.target.value } : row,
                              ),
                            )
                          }
                          placeholder="Devotees Served"
                        />
                      </div>
                      <AdminIconPicker
                        label="Highlight Icon"
                        value={st.iconKey ?? ""}
                        onChange={(nextKey) =>
                          setSecStats((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, iconKey: nextKey || null } : row,
                            ),
                          )
                        }
                      />
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Sort Order</label>
                        <input
                          type="number"
                          className={s.input}
                          value={st.sortOrder}
                          onChange={(e) =>
                            setSecStats((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, sortOrder: Number(e.target.value) || 0 }
                                  : row,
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
                            setSecStats((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <TrashIcon size={13} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={s.fieldHint}>No stat callouts attached.</p>
              )}
            </div>

            {/* ── Section Items Builder ────────────────────────────────────── */}
            <div className={s.formSection}>
              <div className={s.formSectionHeader}>
                <h4 className={s.formSectionTitle}>
                  Section Items / Slots ({secItems.length})
                </h4>
                <button
                  type="button"
                  className={s.btnSecondary}
                  onClick={() =>
                    setSecItems((prev) => [...prev, createEmptySectionItem(prev.length)])
                  }
                >
                  <PlusIcon size={14} /> Add Slot Item
                </button>
              </div>
              {secItems.length > 0 ? (
                <div className={s.builderList}>
                  {secItems.map((it, idx) => (
                    <div key={idx} className={s.builderRow}>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Item Type &amp; Slot Role</label>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <select
                            className={s.select}
                            value={it.itemType}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? {
                                        ...row,
                                        itemType: e.target
                                          .value as SectionItemDraft["itemType"],
                                      }
                                    : row,
                                ),
                              )
                            }
                          >
                            {SECTION_ITEM_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {SECTION_ITEM_TYPE_META[t].label}
                              </option>
                            ))}
                          </select>
                          <input
                            className={s.input}
                            value={it.slotRole ?? ""}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, slotRole: e.target.value || null }
                                    : row,
                                ),
                              )
                            }
                            placeholder="Slot role (optional)"
                          />
                        </div>
                      </div>

                      <div className={s.field}>
                        <label className={s.fieldLabel}>
                          Target Product / Category / Collection
                        </label>
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                          <select
                            className={s.select}
                            value={it.productId ?? ""}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, productId: e.target.value || null }
                                    : row,
                                ),
                              )
                            }
                          >
                            <option value="">No product</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                Product: {p.name}
                              </option>
                            ))}
                          </select>
                          <select
                            className={s.select}
                            value={it.categoryId ?? ""}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, categoryId: e.target.value || null }
                                    : row,
                                ),
                              )
                            }
                          >
                            <option value="">No category</option>
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                Cat: {c.name}
                              </option>
                            ))}
                          </select>
                          <select
                            className={s.select}
                            value={it.collectionId ?? ""}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, collectionId: e.target.value || null }
                                    : row,
                                ),
                              )
                            }
                          >
                            <option value="">No collection</option>
                            {collections.map((col) => (
                              <option key={col.id} value={col.id}>
                                Col: {col.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className={s.field}>
                        <label className={s.fieldLabel}>
                          Title / CTA / Href Overrides
                        </label>
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                          <input
                            className={s.input}
                            value={it.titleOverride ?? ""}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, titleOverride: e.target.value || null }
                                    : row,
                                ),
                              )
                            }
                            placeholder="Title override"
                          />
                          <input
                            className={s.input}
                            value={it.ctaLabel ?? ""}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, ctaLabel: e.target.value || null }
                                    : row,
                                ),
                              )
                            }
                            placeholder="CTA label"
                          />
                          <input
                            className={s.input}
                            value={it.hrefOverride ?? ""}
                            onChange={(e) =>
                              setSecItems((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, hrefOverride: e.target.value || null }
                                    : row,
                                ),
                              )
                            }
                            placeholder="/path override"
                          />
                        </div>
                      </div>

                      <div className={s.builderRowActions}>
                        <AdminToggleCheckbox
                          label="Active"
                          checked={it.isActive}
                          onChange={(checked) =>
                            setSecItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, isActive: checked } : row,
                              ),
                            )
                          }
                        />
                        <button
                          type="button"
                          className={clsx(s.btnAction, s.btnDelete)}
                          onClick={() =>
                            setSecItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <TrashIcon size={13} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={s.fieldHint}>No curated items bound to this section.</p>
              )}
            </div>
          </AdminFormCard>
        </>
      )}
    </div>
  );
}

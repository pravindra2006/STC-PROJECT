import {
  NAV_COLUMN_KINDS,
  NAV_LOCATIONS,
  type AdminNavMenuGroup,
  type UpsertNavMenuGroupInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useAdminCollections,
  useAdminNavigation,
  useAdminProducts,
  useNavigationMutations,
} from "../../api";
import { NAV_COLUMN_KIND_META, NAV_LOCATION_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { PlusIcon, TrashIcon } from "../AdminIcons";
import {
  AdminChipListInput,
  AdminEmptyState,
  AdminFormCard,
  AdminImageUploader,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type NavColumnDraft = NonNullable<UpsertNavMenuGroupInput["columns"]>[number];
type NavLinkDraft = NavColumnDraft["links"][number];
type NavFeaturedDraft = NonNullable<UpsertNavMenuGroupInput["featuredProducts"]>[number];

function createEmptyLink(sortOrder: number): NavLinkDraft {
  return {
    label: "",
    href: "",
    imageUrl: null,
    external: false,
    desktopHidden: false,
    productId: null,
    categoryId: null,
    collectionId: null,
    sortOrder,
    isActive: true,
  };
}

function createEmptyColumn(sortOrder: number): NavColumnDraft {
  return {
    kind: "LINK_COLUMN",
    heading: "",
    sortOrder,
    links: [createEmptyLink(0)],
  };
}

function createEmptyFeatured(
  defaultProductId: string,
  sortOrder: number,
): NavFeaturedDraft {
  return {
    productId: defaultProductId,
    variantId: null,
    surface: "DESKTOP",
    customTitle: null,
    customTag: null,
    customMeta: null,
    customPriceLabel: null,
    customImageUrl: null,
    aspectRatio: "1/1",
    sortOrder,
  };
}

export function NavigationTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [locationFilter, setLocationFilter] = useState<string>("");
  const { data, isLoading } = useAdminNavigation(locationFilter || undefined);
  const { data: productsData } = useAdminProducts({ limit: 100 });
  const { data: categoriesData } = useAdminCategories({ limit: 100 });
  const { data: collectionsData } = useAdminCollections({ limit: 100 });
  const { create, update, remove } = useNavigationMutations();

  const groups = useMemo(() => data?.items ?? [], [data?.items]);
  const products = useMemo(() => productsData?.items ?? [], [productsData?.items]);
  const categories = useMemo(() => categoriesData?.items ?? [], [categoriesData?.items]);
  const collections = useMemo(
    () => collectionsData?.items ?? [],
    [collectionsData?.items],
  );

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [groupEntityId, setGroupEntityId] = useState<string>(() => crypto.randomUUID());

  const [location, setLocation] = useState<(typeof NAV_LOCATIONS)[number]>("HEADER");
  const [key, setKey] = useState("");
  const [label, setLabel] = useState("");
  const [hindiLabel, setHindiLabel] = useState("");
  const [href, setHref] = useState("");
  const [eyebrow, setEyebrow] = useState("");
  const [allLinkLabel, setAllLinkLabel] = useState("");
  const [allLinkHref, setAllLinkHref] = useState("");
  const [priceHint, setPriceHint] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [lqipGradient, setLqipGradient] = useState("");
  const [highlights, setHighlights] = useState<string[]>([]);
  const [nudgeTitle, setNudgeTitle] = useState("");
  const [nudgeSubtitle, setNudgeSubtitle] = useState("");
  const [nudgeHref, setNudgeHref] = useState("");
  const [nudgeImageUrl, setNudgeImageUrl] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [columns, setColumns] = useState<NavColumnDraft[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<NavFeaturedDraft[]>([]);

  const resetForm = () => {
    setEditingId(null);
    setGroupEntityId(crypto.randomUUID());
    setLocation("HEADER");
    setKey("");
    setLabel("");
    setHindiLabel("");
    setHref("");
    setEyebrow("");
    setAllLinkLabel("");
    setAllLinkHref("");
    setPriceHint("");
    setBadgeText("");
    setImageUrl("");
    setLqipGradient("");
    setHighlights([]);
    setNudgeTitle("");
    setNudgeSubtitle("");
    setNudgeHref("");
    setNudgeImageUrl("");
    setCategoryId("");
    setCollectionId("");
    setSortOrder(groups.length);
    setIsActive(true);
    setColumns([]);
    setFeaturedProducts([]);
  };

  const handleEdit = (group: AdminNavMenuGroup) => {
    setEditingId(group.id);
    setGroupEntityId(group.id);
    setLocation(group.location);
    setKey(group.key);
    setLabel(group.label);
    setHindiLabel(group.hindiLabel ?? "");
    setHref(group.href ?? "");
    setEyebrow(group.eyebrow ?? "");
    setAllLinkLabel(group.allLinkLabel ?? "");
    setAllLinkHref(group.allLinkHref ?? "");
    setPriceHint(group.priceHint ?? "");
    setBadgeText(group.badgeText ?? "");
    setImageUrl(group.imageUrl ?? "");
    setLqipGradient(group.lqipGradient ?? "");
    setHighlights(group.highlights);
    setNudgeTitle(group.nudgeTitle ?? "");
    setNudgeSubtitle(group.nudgeSubtitle ?? "");
    setNudgeHref(group.nudgeHref ?? "");
    setNudgeImageUrl(group.nudgeImageUrl ?? "");
    setCategoryId(group.categoryId ?? "");
    setCollectionId(group.collectionId ?? "");
    setSortOrder(group.sortOrder);
    setIsActive(group.isActive);
    setColumns(
      group.columns.map((c) => ({
        kind: c.kind,
        heading: c.heading ?? "",
        sortOrder: c.sortOrder,
        links: c.links.map((l) => ({
          label: l.label,
          href: l.href,
          imageUrl: l.imageUrl,
          external: l.external,
          desktopHidden: l.desktopHidden,
          productId: l.productId,
          categoryId: l.categoryId,
          collectionId: l.collectionId,
          sortOrder: l.sortOrder,
          isActive: l.isActive,
        })),
      })),
    );
    setFeaturedProducts(
      group.featuredProducts.map((fp) => ({
        productId: fp.productId,
        variantId: fp.variantId,
        surface: fp.surface,
        customTitle: fp.customTitle,
        customTag: fp.customTag,
        customMeta: fp.customMeta,
        customPriceLabel: fp.customPriceLabel,
        customImageUrl: fp.customImageUrl,
        aspectRatio: fp.aspectRatio,
        sortOrder: fp.sortOrder,
      })),
    );
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!key.trim() || !label.trim()) {
      showAlert("Menu Key and Label are required.");
      return;
    }

    for (const [colIdx, col] of columns.entries()) {
      for (const [lnkIdx, lnk] of col.links.entries()) {
        if (!lnk.label.trim() || !lnk.href.trim()) {
          showAlert(
            `Column #${colIdx + 1}, link #${lnkIdx + 1} requires both a label and href.`,
          );
          return;
        }
      }
    }

    for (const [fpIdx, fp] of featuredProducts.entries()) {
      if (!fp.productId.trim()) {
        showAlert(`Featured product #${fpIdx + 1} requires selecting a product.`);
        return;
      }
    }

    const payload: UpsertNavMenuGroupInput = {
      location,
      key: key.trim(),
      label: label.trim(),
      hindiLabel: hindiLabel.trim() || null,
      href: href.trim() || null,
      eyebrow: eyebrow.trim() || null,
      allLinkLabel: allLinkLabel.trim() || null,
      allLinkHref: allLinkHref.trim() || null,
      priceHint: priceHint.trim() || null,
      badgeText: badgeText.trim() || null,
      imageUrl: imageUrl.trim() || null,
      lqipGradient: lqipGradient.trim() || null,
      highlights,
      nudgeTitle: nudgeTitle.trim() || null,
      nudgeSubtitle: nudgeSubtitle.trim() || null,
      nudgeHref: nudgeHref.trim() || null,
      nudgeImageUrl: nudgeImageUrl.trim() || null,
      categoryId: categoryId || null,
      collectionId: collectionId || null,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      isActive,
      columns: columns.map((col, colIdx) => ({
        kind: col.kind,
        heading: col.heading?.trim() || null,
        sortOrder: Number.isFinite(col.sortOrder) ? col.sortOrder : colIdx,
        links: col.links.map((lnk, lnkIdx) => ({
          ...lnk,
          label: lnk.label.trim(),
          href: lnk.href.trim(),
          imageUrl: lnk.imageUrl?.trim() || null,
          productId: lnk.productId || null,
          categoryId: lnk.categoryId || null,
          collectionId: lnk.collectionId || null,
          sortOrder: Number.isFinite(lnk.sortOrder) ? lnk.sortOrder : lnkIdx,
        })),
      })),
      featuredProducts: featuredProducts.map((fp, fpIdx) => ({
        ...fp,
        productId: fp.productId,
        variantId: fp.variantId || null,
        surface: fp.surface.trim() || "DESKTOP",
        customTitle: fp.customTitle?.trim() || null,
        customTag: fp.customTag?.trim() || null,
        customMeta: fp.customMeta?.trim() || null,
        customPriceLabel: fp.customPriceLabel?.trim() || null,
        customImageUrl: fp.customImageUrl?.trim() || null,
        aspectRatio: fp.aspectRatio.trim() || "1/1",
        sortOrder: Number.isFinite(fp.sortOrder) ? fp.sortOrder : fpIdx,
      })),
    };

    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, body: payload });
      } else {
        await create.mutateAsync(payload);
      }
      resetForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save navigation group");
    }
  };

  const handleDelete = (group: AdminNavMenuGroup) => {
    showConfirm(
      `Delete navigation group "${group.label}" (${group.location}) and all its columns & links?`,
      () => {
        void remove
          .mutateAsync(group.id)
          .then(() => {
            if (editingId === group.id) resetForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Navigation Group",
    );
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Header & Footer Menus"
        description="Manage desktop header mega-menus, mobile navigation shelves, and footer link columns."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <PlusIcon size={15} /> Add Menu Group
          </button>
        }
      />

      <AdminSectionGuide
        title="Where Navigation Groups appear"
        summary="Organize header dropdowns, phone menu shelves, and footer columns by choosing the Menu Placement below."
        steps={[
          "Desktop Top Navigation Bar powers top header tabs and hover mega-menu dropdown panels.",
          "Mobile Menu Drawer controls horizontal scent photo strips and quick ritual chips on phones.",
          "Footer Left & Footer Right control the organized link columns at the bottom of your website.",
        ]}
      />

      <div className={s.controlBar}>
        <select
          className={s.selectFilter}
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          aria-label="Filter navigation by placement"
        >
          <option value="">All Menu Areas ({groups.length})</option>
          {NAV_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {NAV_LOCATION_META[loc].label}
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
                <th>Location</th>
                <th>Label &amp; Key</th>
                <th>Columns / Featured</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <AdminTableSkeleton
                rows={5}
                columns={["thumb", "badge", "title", "text", "number", "badge", "actions"]}
              />
            </tbody>
          </table>
        ) : groups.length === 0 ? (
          <AdminEmptyState
            title="No navigation menu groups found"
            description="Create mega-menu groups for the header, mobile drawer, or storefront footers."
          />
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>Image</th>
                <th>Location</th>
                <th>Label &amp; Key</th>
                <th>Columns / Featured</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((grp) => {
                const linkCount = grp.columns.reduce((sum, c) => sum + c.links.length, 0);
                return (
                  <tr key={grp.id} className={clsx(editingId === grp.id && s.editingRow)}>
                    <td>
                      <AdminThumbnailCell
                        src={grp.imageUrl}
                        alt={grp.label}
                        entity="navigation"
                        entityId={grp.id}
                      />
                    </td>
                    <td>
                      <span className={clsx(s.badge, s.badgeGold)}>
                        {NAV_LOCATION_META[grp.location].label}
                      </span>
                    </td>
                    <td>
                      <strong>{grp.label}</strong>
                      {grp.hindiLabel ? (
                        <span className={s.fieldHint}> ({grp.hindiLabel})</span>
                      ) : null}
                      <div className={s.fieldHint}>key: {grp.key}</div>
                    </td>
                    <td>
                      <span className={s.fieldHint}>
                        {grp.columns.length} col &middot; {linkCount} links &middot;{" "}
                        {grp.featuredProducts.length} featured
                      </span>
                    </td>
                    <td>{grp.sortOrder}</td>
                    <td>
                      <span
                        className={clsx(
                          s.badge,
                          grp.isActive ? s.badgeSuccess : s.badgeDanger,
                        )}
                      >
                        {grp.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <AdminTableActions
                        onEdit={() => handleEdit(grp)}
                        onDelete={() => handleDelete(grp)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <AdminFormCard
        formRef={formRef}
        isEditing={Boolean(editingId)}
        editingLabel={label || key || undefined}
        addTitle="Add Navigation Menu Group"
        editTitle="Edit Navigation Menu Group"
        isSubmitting={create.isPending || update.isPending}
        onCancel={resetForm}
        onSubmit={(e) => void handleSubmit(e)}
      >
        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-loc">
            Menu Placement *
          </label>
          <select
            id="nav-loc"
            className={s.select}
            value={location}
            onChange={(e) =>
              setLocation(e.target.value as (typeof NAV_LOCATIONS)[number])
            }
          >
            {NAV_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {NAV_LOCATION_META[loc].label}
              </option>
            ))}
          </select>
          <span className={s.fieldHint}>{NAV_LOCATION_META[location].description}</span>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-key">
            Unique Key *
          </label>
          <input
            id="nav-key"
            className={s.input}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="incense-sticks"
            required
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-label">
            Menu Label *
          </label>
          <input
            id="nav-label"
            className={s.input}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Incense Sticks"
            required
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-hindi">
            Hindi / Sanskrit Label
          </label>
          <input
            id="nav-hindi"
            className={s.input}
            value={hindiLabel}
            onChange={(e) => setHindiLabel(e.target.value)}
            placeholder="धूप बत्ती"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-href">
            Direct Href (if clickable)
          </label>
          <input
            id="nav-href"
            className={s.input}
            value={href}
            onChange={(e) => setHref(e.target.value)}
            placeholder="/incense-sticks"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-eyebrow">
            Panel Eyebrow
          </label>
          <input
            id="nav-eyebrow"
            className={s.input}
            value={eyebrow}
            onChange={(e) => setEyebrow(e.target.value)}
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-all-label">
            &ldquo;View All&rdquo; Label
          </label>
          <input
            id="nav-all-label"
            className={s.input}
            value={allLinkLabel}
            onChange={(e) => setAllLinkLabel(e.target.value)}
            placeholder="Shop All Incense"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-all-href">
            &ldquo;View All&rdquo; Href
          </label>
          <input
            id="nav-all-href"
            className={s.input}
            value={allLinkHref}
            onChange={(e) => setAllLinkHref(e.target.value)}
            placeholder="/incense-sticks"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-price">
            Price Hint &amp; Badge
          </label>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <input
              id="nav-price"
              className={s.input}
              value={priceHint}
              onChange={(e) => setPriceHint(e.target.value)}
              placeholder="From ₹199"
            />
            <input
              className={s.input}
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="Popular"
            />
          </div>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-sort">
            Sort Order &amp; Status
          </label>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <input
              id="nav-sort"
              type="number"
              className={s.input}
              style={{ maxWidth: 100 }}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
            />
            <AdminToggleCheckbox
              label="Active"
              checked={isActive}
              onChange={setIsActive}
            />
          </div>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-cat">
            Linked Category
          </label>
          <select
            id="nav-cat"
            className={s.select}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-col">
            Linked Collection
          </label>
          <select
            id="nav-col"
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

        <AdminImageUploader
          label="Menu Group Artwork"
          value={imageUrl}
          onChange={setImageUrl}
          entity="navigation"
          entityId={groupEntityId}
        />

        <AdminImageUploader
          label="Nudge Banner Image"
          value={nudgeImageUrl}
          onChange={setNudgeImageUrl}
          entity="navigation"
          entityId={groupEntityId}
        />

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-lqip">
            LQIP Gradient Fallback
          </label>
          <input
            id="nav-lqip"
            className={s.input}
            value={lqipGradient}
            onChange={(e) => setLqipGradient(e.target.value)}
            placeholder="linear-gradient(135deg, #24160d, #5c3a21)"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="nav-nudge-title">
            Nudge Card Copy &amp; Href
          </label>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <input
              id="nav-nudge-title"
              className={s.input}
              value={nudgeTitle}
              onChange={(e) => setNudgeTitle(e.target.value)}
              placeholder="Nudge title"
            />
            <input
              className={s.input}
              value={nudgeSubtitle}
              onChange={(e) => setNudgeSubtitle(e.target.value)}
              placeholder="Subtitle"
            />
            <input
              className={s.input}
              value={nudgeHref}
              onChange={(e) => setNudgeHref(e.target.value)}
              placeholder="/offers"
            />
          </div>
        </div>

        <AdminChipListInput
          label="Mobile Drawer Highlights"
          values={highlights}
          onChange={setHighlights}
          placeholder="Add bullet highlight..."
          fullWidth
        />

        {/* ── Link Columns & Nested Links ──────────────────────────────────── */}
        <div className={s.formSection}>
          <div className={s.formSectionHeader}>
            <h4 className={s.formSectionTitle}>Link Columns ({columns.length})</h4>
            <button
              type="button"
              className={s.btnSecondary}
              onClick={() =>
                setColumns((prev) => [...prev, createEmptyColumn(prev.length)])
              }
            >
              <PlusIcon size={14} /> Add Column
            </button>
          </div>
          {columns.length > 0 ? (
            <div className={s.builderList}>
              {columns.map((col, colIdx) => (
                <div
                  key={colIdx}
                  style={{
                    border: "1px solid var(--admin-border-subtle)",
                    borderRadius: "var(--radius-sm)",
                    padding: "0.85rem",
                    background: "var(--admin-surface-card)",
                    display: "grid",
                    gap: "0.65rem",
                  }}
                >
                  <div className={s.builderRow} style={{ border: "none", padding: 0 }}>
                    <div className={s.field}>
                      <label className={s.fieldLabel}>Column Kind</label>
                      <select
                        className={s.select}
                        value={col.kind}
                        onChange={(e) =>
                          setColumns((prev) =>
                            prev.map((row, i) =>
                              i === colIdx
                                ? {
                                    ...row,
                                    kind: e.target.value as NavColumnDraft["kind"],
                                  }
                                : row,
                            ),
                          )
                        }
                      >
                        {NAV_COLUMN_KINDS.map((k) => (
                          <option key={k} value={k}>
                            {NAV_COLUMN_KIND_META[k].label}
                          </option>
                        ))}
                      </select>
                      <span className={s.fieldHint}>
                        {NAV_COLUMN_KIND_META[col.kind].description}
                      </span>
                    </div>
                    <div className={s.field}>
                      <label className={s.fieldLabel}>Column Heading</label>
                      <input
                        className={s.input}
                        value={col.heading ?? ""}
                        onChange={(e) =>
                          setColumns((prev) =>
                            prev.map((row, i) =>
                              i === colIdx ? { ...row, heading: e.target.value } : row,
                            ),
                          )
                        }
                        placeholder="By Aroma / By Ritual"
                      />
                    </div>
                    <div className={s.builderRowActions}>
                      <button
                        type="button"
                        className={s.btnSecondary}
                        onClick={() =>
                          setColumns((prev) =>
                            prev.map((row, i) =>
                              i === colIdx
                                ? {
                                    ...row,
                                    links: [
                                      ...row.links,
                                      createEmptyLink(row.links.length),
                                    ],
                                  }
                                : row,
                            ),
                          )
                        }
                      >
                        <PlusIcon size={13} /> Link
                      </button>
                      <button
                        type="button"
                        className={clsx(s.btnAction, s.btnDelete)}
                        onClick={() =>
                          setColumns((prev) => prev.filter((_, i) => i !== colIdx))
                        }
                      >
                        <TrashIcon size={13} /> Column
                      </button>
                    </div>
                  </div>

                  {col.links.map((lnk, lnkIdx) => (
                    <div key={lnkIdx} className={s.builderRow}>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Link Label *</label>
                        <input
                          className={s.input}
                          value={lnk.label}
                          onChange={(e) =>
                            setColumns((prev) =>
                              prev.map((row, i) =>
                                i === colIdx
                                  ? {
                                      ...row,
                                      links: row.links.map((item, j) =>
                                        j === lnkIdx
                                          ? { ...item, label: e.target.value }
                                          : item,
                                      ),
                                    }
                                  : row,
                              ),
                            )
                          }
                        />
                      </div>
                      <div className={s.field}>
                        <label className={s.fieldLabel}>Href *</label>
                        <input
                          className={s.input}
                          value={lnk.href}
                          onChange={(e) =>
                            setColumns((prev) =>
                              prev.map((row, i) =>
                                i === colIdx
                                  ? {
                                      ...row,
                                      links: row.links.map((item, j) =>
                                        j === lnkIdx
                                          ? { ...item, href: e.target.value }
                                          : item,
                                      ),
                                    }
                                  : row,
                              ),
                            )
                          }
                        />
                      </div>
                      <div className={s.builderRowActions}>
                        <AdminToggleCheckbox
                          label="External"
                          checked={lnk.external}
                          onChange={(checked) =>
                            setColumns((prev) =>
                              prev.map((row, i) =>
                                i === colIdx
                                  ? {
                                      ...row,
                                      links: row.links.map((item, j) =>
                                        j === lnkIdx
                                          ? { ...item, external: checked }
                                          : item,
                                      ),
                                    }
                                  : row,
                              ),
                            )
                          }
                        />
                        <AdminToggleCheckbox
                          label="Active"
                          checked={lnk.isActive}
                          onChange={(checked) =>
                            setColumns((prev) =>
                              prev.map((row, i) =>
                                i === colIdx
                                  ? {
                                      ...row,
                                      links: row.links.map((item, j) =>
                                        j === lnkIdx
                                          ? { ...item, isActive: checked }
                                          : item,
                                      ),
                                    }
                                  : row,
                              ),
                            )
                          }
                        />
                        <button
                          type="button"
                          className={clsx(s.btnAction, s.btnDelete)}
                          onClick={() =>
                            setColumns((prev) =>
                              prev.map((row, i) =>
                                i === colIdx
                                  ? {
                                      ...row,
                                      links: row.links.filter((_, j) => j !== lnkIdx),
                                    }
                                  : row,
                              ),
                            )
                          }
                        >
                          <TrashIcon size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <p className={s.fieldHint}>No link columns defined yet.</p>
          )}
        </div>

        {/* ── Mega-Menu Featured Products ──────────────────────────────────── */}
        <div className={s.formSection}>
          <div className={s.formSectionHeader}>
            <h4 className={s.formSectionTitle}>
              Featured Products ({featuredProducts.length})
            </h4>
            <button
              type="button"
              className={s.btnSecondary}
              onClick={() =>
                setFeaturedProducts((prev) => [
                  ...prev,
                  createEmptyFeatured(products[0]?.id ?? "", prev.length),
                ])
              }
            >
              <PlusIcon size={14} /> Add Featured Card
            </button>
          </div>
          {featuredProducts.length > 0 ? (
            <div className={s.builderList}>
              {featuredProducts.map((fp, idx) => (
                <div key={idx} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Product *</label>
                    <select
                      className={s.select}
                      value={fp.productId}
                      onChange={(e) =>
                        setFeaturedProducts((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, productId: e.target.value } : row,
                          ),
                        )
                      }
                    >
                      <option value="">Select product…</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Surface &amp; Custom Title</label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <select
                        className={s.select}
                        value={fp.surface}
                        onChange={(e) =>
                          setFeaturedProducts((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, surface: e.target.value } : row,
                            ),
                          )
                        }
                      >
                        <option value="DESKTOP">DESKTOP</option>
                        <option value="MOBILE">MOBILE</option>
                      </select>
                      <input
                        className={s.input}
                        value={fp.customTitle ?? ""}
                        onChange={(e) =>
                          setFeaturedProducts((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, customTitle: e.target.value || null }
                                : row,
                            ),
                          )
                        }
                        placeholder="Custom card title"
                      />
                    </div>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Tag &amp; Price Label</label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <input
                        className={s.input}
                        value={fp.customTag ?? ""}
                        onChange={(e) =>
                          setFeaturedProducts((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, customTag: e.target.value || null }
                                : row,
                            ),
                          )
                        }
                        placeholder="Bestseller"
                      />
                      <input
                        className={s.input}
                        value={fp.customPriceLabel ?? ""}
                        onChange={(e) =>
                          setFeaturedProducts((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, customPriceLabel: e.target.value || null }
                                : row,
                            ),
                          )
                        }
                        placeholder="₹299"
                      />
                    </div>
                  </div>
                  <div className={s.builderRowActions}>
                    <button
                      type="button"
                      className={clsx(s.btnAction, s.btnDelete)}
                      onClick={() =>
                        setFeaturedProducts((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <TrashIcon size={13} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={s.fieldHint}>
              Optional spotlight cards rendered inside desktop/mobile menus.
            </p>
          )}
        </div>
      </AdminFormCard>
    </div>
  );
}

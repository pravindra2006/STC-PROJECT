import {
  formatDateTime,
  MARQUEE_PLACEMENTS,
  type AdminAnnouncement,
  type AdminMarqueeItem,
  type UpsertAnnouncementInput,
  type UpsertMarqueeItemInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { AnnouncementBar } from "@/features/storefront";
import {
  toAdminErrorMessage,
  useAdminAnnouncements,
  useAdminCategories,
  useAdminMarquees,
  useAnnouncementMutations,
  useMarqueeMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { MARQUEE_PLACEMENT_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { PlusIcon } from "../AdminIcons";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type AnnouncementsSubTab = "announcements" | "marquees";

function toDateTimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toIsoOrNull(localVal: string): string | null {
  const trimmed = localVal.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function AnnouncementsTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [subTab, setSubTab] = useState<AnnouncementsSubTab>("announcements");
  const [annSearch, setAnnSearch] = useState("");
  const debouncedAnnSearch = useDebounce(annSearch, 300);
  const [annStatusFilter, setAnnStatusFilter] = useState("");
  const [mqSearch, setMqSearch] = useState("");
  const debouncedMqSearch = useDebounce(mqSearch, 300);
  const [marqueePlacementFilter, setMarqueePlacementFilter] = useState<string>("");

  const { data: annData, isLoading: annLoading } = useAdminAnnouncements({
    search: debouncedAnnSearch || undefined,
    isActive: annStatusFilter ? (annStatusFilter as "true" | "false") : undefined,
  });
  const { data: marqueeData, isLoading: marqueeLoading } = useAdminMarquees({
    placement: marqueePlacementFilter
      ? (marqueePlacementFilter as (typeof MARQUEE_PLACEMENTS)[number])
      : undefined,
    search: debouncedMqSearch || undefined,
  });
  const { data: categoriesData } = useAdminCategories({ limit: 100 });

  const announcements = useMemo(() => annData?.items ?? [], [annData?.items]);
  const marquees = useMemo(() => marqueeData?.items ?? [], [marqueeData?.items]);
  const categories = useMemo(() => categoriesData?.items ?? [], [categoriesData?.items]);

  const annMut = useAnnouncementMutations();
  const marqueeMut = useMarqueeMutations();

  // ── Announcement Form ───────────────────────────────────────────────────────
  const annFormRef = useRef<HTMLDivElement>(null);
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const [annText, setAnnText] = useState("");
  const [annLinkLabel, setAnnLinkLabel] = useState("");
  const [annLinkHref, setAnnLinkHref] = useState("");
  const [annSortOrder, setAnnSortOrder] = useState(0);
  const [annIsActive, setAnnIsActive] = useState(true);
  const [annStartsAt, setAnnStartsAt] = useState("");
  const [annEndsAt, setAnnEndsAt] = useState("");

  const resetAnnForm = () => {
    setEditingAnnId(null);
    setAnnText("");
    setAnnLinkLabel("");
    setAnnLinkHref("");
    setAnnSortOrder(announcements.length);
    setAnnIsActive(true);
    setAnnStartsAt("");
    setAnnEndsAt("");
  };

  const handleEditAnn = (item: AdminAnnouncement) => {
    setEditingAnnId(item.id);
    setAnnText(item.text);
    setAnnLinkLabel(item.linkLabel ?? "");
    setAnnLinkHref(item.linkHref ?? "");
    setAnnSortOrder(item.sortOrder);
    setAnnIsActive(item.isActive);
    setAnnStartsAt(toDateTimeLocalValue(item.startsAt));
    setAnnEndsAt(toDateTimeLocalValue(item.endsAt));
    annFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAnnSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!annText.trim()) {
      showAlert("Announcement copy is required.");
      return;
    }

    const payload: UpsertAnnouncementInput = {
      text: annText.trim(),
      linkLabel: annLinkLabel.trim() || null,
      linkHref: annLinkHref.trim() || null,
      sortOrder: Number.isFinite(annSortOrder) ? annSortOrder : 0,
      isActive: annIsActive,
      startsAt: toIsoOrNull(annStartsAt),
      endsAt: toIsoOrNull(annEndsAt),
    };

    try {
      if (editingAnnId) {
        await annMut.update.mutateAsync({ id: editingAnnId, body: payload });
      } else {
        await annMut.create.mutateAsync(payload);
      }
      resetAnnForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save announcement");
    }
  };

  const handleDeleteAnn = (item: AdminAnnouncement) => {
    showConfirm(
      `Delete announcement "${item.text}"?`,
      () => {
        void annMut.remove
          .mutateAsync(item.id)
          .then(() => {
            if (editingAnnId === item.id) resetAnnForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Announcement",
    );
  };

  // ── Marquee Item Form ───────────────────────────────────────────────────────
  const marqueeFormRef = useRef<HTMLDivElement>(null);
  const [editingMarqueeId, setEditingMarqueeId] = useState<string | null>(null);
  const [mqPlacement, setMqPlacement] =
    useState<(typeof MARQUEE_PLACEMENTS)[number]>("LANDING_RIBBON");
  const [mqCategoryId, setMqCategoryId] = useState("");
  const [mqText, setMqText] = useState("");
  const [mqHref, setMqHref] = useState("");
  const [mqSortOrder, setMqSortOrder] = useState(0);
  const [mqIsActive, setMqIsActive] = useState(true);

  const resetMarqueeForm = () => {
    setEditingMarqueeId(null);
    setMqPlacement("LANDING_RIBBON");
    setMqCategoryId("");
    setMqText("");
    setMqHref("");
    setMqSortOrder(marquees.length);
    setMqIsActive(true);
  };

  const handleEditMarquee = (item: AdminMarqueeItem) => {
    setEditingMarqueeId(item.id);
    setMqPlacement(item.placement);
    setMqCategoryId(item.categoryId ?? "");
    setMqText(item.text);
    setMqHref(item.href ?? "");
    setMqSortOrder(item.sortOrder);
    setMqIsActive(item.isActive);
    marqueeFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleMarqueeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!mqText.trim()) {
      showAlert("Marquee item text is required.");
      return;
    }

    const payload: UpsertMarqueeItemInput = {
      placement: mqPlacement,
      categoryId: mqCategoryId || null,
      text: mqText.trim(),
      href: mqHref.trim() || null,
      sortOrder: Number.isFinite(mqSortOrder) ? mqSortOrder : 0,
      isActive: mqIsActive,
    };

    try {
      if (editingMarqueeId) {
        await marqueeMut.update.mutateAsync({ id: editingMarqueeId, body: payload });
      } else {
        await marqueeMut.create.mutateAsync(payload);
      }
      resetMarqueeForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save marquee item");
    }
  };

  const handleDeleteMarquee = (item: AdminMarqueeItem) => {
    showConfirm(
      `Delete marquee item "${item.text}"?`,
      () => {
        void marqueeMut.remove
          .mutateAsync(item.id)
          .then(() => {
            if (editingMarqueeId === item.id) resetMarqueeForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Marquee Item",
    );
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Top Bar & Scrolling Ribbons"
        description="Control header promo bar announcements, scheduled offers, and scrolling fragrance/craft ribbons."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              if (subTab === "announcements") {
                resetAnnForm();
                annFormRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              } else {
                resetMarqueeForm();
                marqueeFormRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }}
          >
            <PlusIcon size={15} />
            {subTab === "announcements" ? "New Announcement" : "New Marquee Item"}
          </button>
        }
      />

      <AdminSectionGuide
        title="Difference between Top Announcements & Scrolling Marquees"
        summary="Header Announcements sit in the dark top strip above navigation, while Scrolling Marquees glide smoothly between page sections."
        steps={[
          "Header Announcements support clickable CTA links and start/end dates for festive sales.",
          "Scrolling Marquees target Homepage Scent Ribbon, Collections Marquee, or the Bottom Footer Ticker.",
        ]}
      />

      <div className={s.subTabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "announcements"}
          className={clsx(s.subTabBtn, subTab === "announcements" && s.subTabActive)}
          onClick={() => setSubTab("announcements")}
        >
          Header Announcements{" "}
          <span className={s.subTabCount}>{announcements.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "marquees"}
          className={clsx(s.subTabBtn, subTab === "marquees" && s.subTabActive)}
          onClick={() => setSubTab("marquees")}
        >
          Scrolling Marquees <span className={s.subTabCount}>{marquees.length}</span>
        </button>
      </div>

      {subTab === "announcements" ? (
        <>
          <div className={s.controlBar}>
            <input
              type="text"
              className={s.searchInput}
              placeholder="Search announcements by message or link..."
              value={annSearch}
              onChange={(e) => setAnnSearch(e.target.value)}
            />
            <select
              className={s.selectFilter}
              value={annStatusFilter}
              onChange={(e) => setAnnStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Paused Only</option>
            </select>
          </div>

          <div className={s.tableContainer}>
            {annLoading ? (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Announcement Copy</th>
                    <th>CTA Link</th>
                    <th>Schedule Window</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AdminTableSkeleton
                    rows={4}
                    columns={["text", "text", "text", "number", "badge", "actions"]}
                  />
                </tbody>
              </table>
            ) : announcements.length === 0 ? (
              <AdminEmptyState
                title="No announcements yet"
                description="Add promotional header bar messages below."
              />
            ) : (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Announcement Copy</th>
                    <th>CTA Link</th>
                    <th>Schedule Window</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.map((item) => (
                    <tr
                      key={item.id}
                      className={clsx(editingAnnId === item.id && s.editingRow)}
                    >
                      <td>
                        <strong>{item.text}</strong>
                      </td>
                      <td>
                        {item.linkLabel || item.linkHref ? (
                          <span className={s.fieldHint}>
                            {item.linkLabel ?? "Link"} &rarr; {item.linkHref ?? "—"}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <span className={s.fieldHint}>
                          {item.startsAt ? formatDateTime(item.startsAt) : "Always"}{" "}
                          &rarr; {item.endsAt ? formatDateTime(item.endsAt) : "No end"}
                        </span>
                      </td>
                      <td>{item.sortOrder}</td>
                      <td>
                        <button
                          type="button"
                          className={clsx(
                            s.quickToggle,
                            item.isActive && s.quickToggleOn,
                          )}
                          onClick={() =>
                            void annMut.quickPatch
                              .mutateAsync({ id: item.id, isActive: !item.isActive })
                              .catch((err) => showAlert(toAdminErrorMessage(err)))
                          }
                        >
                          {item.isActive ? "Active" : "Paused"}
                        </button>
                      </td>
                      <td>
                        <AdminTableActions
                          onEdit={() => handleEditAnn(item)}
                          onDelete={() => handleDeleteAnn(item)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AdminFormCard
            formRef={annFormRef}
            isEditing={Boolean(editingAnnId)}
            editingLabel={annText || undefined}
            addTitle="Create Header Announcement"
            editTitle="Edit Header Announcement"
            isSubmitting={annMut.create.isPending || annMut.update.isPending}
            onCancel={resetAnnForm}
            onSubmit={(e) => void handleAnnSubmit(e)}
            preview={
              <div className={s.storePreviewFrame}>
                <AnnouncementBar
                  previewMode
                  autoPlay={false}
                  slides={[
                    {
                      text:
                        annText.trim() ||
                        "Free Pan-India Shipping on prepaid orders above ₹499",
                      linkLabel: annLinkLabel.trim() || null,
                      linkHref: annLinkHref.trim() || null,
                    },
                  ]}
                />
              </div>
            }
          >
            <div className={clsx(s.field, s.fullSpan)}>
              <label className={s.fieldLabel} htmlFor="ann-text">
                Announcement Copy *
              </label>
              <input
                id="ann-text"
                className={s.input}
                value={annText}
                onChange={(e) => setAnnText(e.target.value)}
                placeholder="Complimentary Sambrani Cup sample on prepaid orders above ₹599"
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="ann-link-label">
                Link Label
              </label>
              <input
                id="ann-link-label"
                className={s.input}
                value={annLinkLabel}
                onChange={(e) => setAnnLinkLabel(e.target.value)}
                placeholder="Build Your Box"
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="ann-link-href">
                Link Href
              </label>
              <input
                id="ann-link-href"
                className={s.input}
                value={annLinkHref}
                onChange={(e) => setAnnLinkHref(e.target.value)}
                placeholder="/offers"
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="ann-start">
                Starts At (Optional)
              </label>
              <input
                id="ann-start"
                type="datetime-local"
                className={s.input}
                value={annStartsAt}
                onChange={(e) => setAnnStartsAt(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="ann-end">
                Ends At (Optional)
              </label>
              <input
                id="ann-end"
                type="datetime-local"
                className={s.input}
                value={annEndsAt}
                onChange={(e) => setAnnEndsAt(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="ann-sort">
                Sort Order
              </label>
              <input
                id="ann-sort"
                type="number"
                className={s.input}
                value={annSortOrder}
                onChange={(e) => setAnnSortOrder(Number(e.target.value) || 0)}
              />
            </div>

            <div className={s.field} style={{ justifyContent: "flex-end" }}>
              <AdminToggleCheckbox
                label="Active in Ticker"
                checked={annIsActive}
                onChange={setAnnIsActive}
              />
            </div>
          </AdminFormCard>
        </>
      ) : (
        <>
          <div className={s.controlBar}>
            <input
              type="text"
              className={s.searchInput}
              placeholder="Search scrolling ribbon text or href..."
              value={mqSearch}
              onChange={(e) => setMqSearch(e.target.value)}
            />
            <select
              className={s.selectFilter}
              value={marqueePlacementFilter}
              onChange={(e) => setMarqueePlacementFilter(e.target.value)}
            >
              <option value="">All Placements</option>
              {MARQUEE_PLACEMENTS.map((p) => (
                <option key={p} value={p}>
                  {MARQUEE_PLACEMENT_META[p].label}
                </option>
              ))}
            </select>
          </div>

          <div className={s.tableContainer}>
            {marqueeLoading ? (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Where Shown</th>
                    <th>Marquee Text</th>
                    <th>Target</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AdminTableSkeleton
                    rows={4}
                    columns={["badge", "text", "text", "number", "badge", "actions"]}
                  />
                </tbody>
              </table>
            ) : marquees.length === 0 ? (
              <AdminEmptyState
                title="No marquee items yet"
                description="Add scrolling ribbon callouts below."
              />
            ) : (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Where Shown</th>
                    <th>Marquee Text</th>
                    <th>Target</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {marquees.map((item) => {
                    const cat = categories.find((c) => c.id === item.categoryId);
                    return (
                      <tr
                        key={item.id}
                        className={clsx(editingMarqueeId === item.id && s.editingRow)}
                      >
                        <td>
                          <span className={clsx(s.badge, s.badgeGold)}>
                            {MARQUEE_PLACEMENT_META[item.placement].label}
                          </span>
                        </td>
                        <td>
                          <strong>{item.text}</strong>
                        </td>
                        <td>
                          <span className={s.fieldHint}>
                            {cat ? `Category: ${cat.name}` : item.href || "—"}
                          </span>
                        </td>
                        <td>{item.sortOrder}</td>
                        <td>
                          <span
                            className={clsx(
                              s.badge,
                              item.isActive ? s.badgeSuccess : s.badgeDanger,
                            )}
                          >
                            {item.isActive ? "Active" : "Paused"}
                          </span>
                        </td>
                        <td>
                          <AdminTableActions
                            onEdit={() => handleEditMarquee(item)}
                            onDelete={() => handleDeleteMarquee(item)}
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
            formRef={marqueeFormRef}
            isEditing={Boolean(editingMarqueeId)}
            editingLabel={mqText || undefined}
            addTitle="Create Marquee Ribbon Item"
            editTitle="Edit Marquee Ribbon Item"
            isSubmitting={marqueeMut.create.isPending || marqueeMut.update.isPending}
            onCancel={resetMarqueeForm}
            onSubmit={(e) => void handleMarqueeSubmit(e)}
          >
            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="mq-placement">
                Where Shown *
              </label>
              <select
                id="mq-placement"
                className={s.select}
                value={mqPlacement}
                onChange={(e) =>
                  setMqPlacement(e.target.value as (typeof MARQUEE_PLACEMENTS)[number])
                }
              >
                {MARQUEE_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {MARQUEE_PLACEMENT_META[p].label}
                  </option>
                ))}
              </select>
              <span className={s.fieldHint}>
                {MARQUEE_PLACEMENT_META[mqPlacement].description}
              </span>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="mq-cat">
                Category Filter (Optional)
              </label>
              <select
                id="mq-cat"
                className={s.select}
                value={mqCategoryId}
                onChange={(e) => setMqCategoryId(e.target.value)}
              >
                <option value="">Global / Unscoped</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={clsx(s.field, s.fullSpan)}>
              <label className={s.fieldLabel} htmlFor="mq-text">
                Marquee Copy *
              </label>
              <input
                id="mq-text"
                className={s.input}
                value={mqText}
                onChange={(e) => setMqText(e.target.value)}
                placeholder="100% Charcoal-Free Bamboo"
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="mq-href">
                Target Href (Optional)
              </label>
              <input
                id="mq-href"
                className={s.input}
                value={mqHref}
                onChange={(e) => setMqHref(e.target.value)}
                placeholder="/incense-sticks"
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="mq-sort">
                Sort Order &amp; Visibility
              </label>
              <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                <input
                  id="mq-sort"
                  type="number"
                  className={s.input}
                  style={{ maxWidth: 100 }}
                  value={mqSortOrder}
                  onChange={(e) => setMqSortOrder(Number(e.target.value) || 0)}
                />
                <AdminToggleCheckbox
                  label="Active"
                  checked={mqIsActive}
                  onChange={setMqIsActive}
                />
              </div>
            </div>
          </AdminFormCard>
        </>
      )}
    </div>
  );
}

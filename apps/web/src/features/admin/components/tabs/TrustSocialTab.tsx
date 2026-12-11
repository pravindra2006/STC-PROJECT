import {
  SOCIAL_PLATFORMS,
  TRUST_FACT_PLACEMENTS,
  type AdminSocialLink,
  type AdminTrustFact,
  type UpsertSocialLinkInput,
  type UpsertTrustFactInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { CraftPillarCard } from "@/features/landing";
import { StoreIcon } from "@/components/icons";
import {
  toAdminErrorMessage,
  useAdminSocialLinks,
  useAdminTrustFacts,
  useSocialLinkMutations,
  useTrustFactMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { TRUST_FACT_PLACEMENT_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { PlusIcon } from "../AdminIcons";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminIconPicker,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type TrustSocialSubTab = "trust" | "social";

export function TrustSocialTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [subTab, setSubTab] = useState<TrustSocialSubTab>("trust");
  const [trustSearch, setTrustSearch] = useState("");
  const debouncedTrustSearch = useDebounce(trustSearch, 300);
  const [placementFilter, setPlacementFilter] = useState("");

  const { data: trustData, isLoading: trustLoading } = useAdminTrustFacts({
    placement: placementFilter
      ? (placementFilter as (typeof TRUST_FACT_PLACEMENTS)[number])
      : undefined,
    search: debouncedTrustSearch || undefined,
  });
  const { data: socialData, isLoading: socialLoading } = useAdminSocialLinks();
  const trustMut = useTrustFactMutations();
  const socialMut = useSocialLinkMutations();

  const trustFacts = useMemo(() => trustData?.items ?? [], [trustData?.items]);
  const socialLinks = useMemo(() => socialData?.items ?? [], [socialData?.items]);

  // ── Trust Fact Form ─────────────────────────────────────────────────────────
  const trustFormRef = useRef<HTMLDivElement>(null);
  const [editingTrustId, setEditingTrustId] = useState<string | null>(null);
  const [tfPlacement, setTfPlacement] =
    useState<(typeof TRUST_FACT_PLACEMENTS)[number]>("FOOTER");
  const [tfIconKey, setTfIconKey] = useState("");
  const [tfTitle, setTfTitle] = useState("");
  const [tfSubtitle, setTfSubtitle] = useState("");
  const [tfDescription, setTfDescription] = useState("");
  const [tfSortOrder, setTfSortOrder] = useState(0);
  const [tfIsActive, setTfIsActive] = useState(true);

  const resetTrustForm = () => {
    setEditingTrustId(null);
    setTfPlacement("FOOTER");
    setTfIconKey("");
    setTfTitle("");
    setTfSubtitle("");
    setTfDescription("");
    setTfSortOrder(trustFacts.length);
    setTfIsActive(true);
  };

  const handleEditTrust = (item: AdminTrustFact) => {
    setEditingTrustId(item.id);
    setTfPlacement(item.placement);
    setTfIconKey(item.iconKey ?? "");
    setTfTitle(item.title);
    setTfSubtitle(item.subtitle ?? "");
    setTfDescription(item.description ?? "");
    setTfSortOrder(item.sortOrder);
    setTfIsActive(item.isActive);
    trustFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTrustSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tfTitle.trim()) {
      showAlert("Trust Fact title is required.");
      return;
    }

    const payload: UpsertTrustFactInput = {
      placement: tfPlacement,
      iconKey: tfIconKey.trim() || null,
      title: tfTitle.trim(),
      subtitle: tfSubtitle.trim() || null,
      description: tfDescription.trim() || null,
      sortOrder: Number.isFinite(tfSortOrder) ? tfSortOrder : 0,
      isActive: tfIsActive,
    };

    try {
      if (editingTrustId) {
        await trustMut.update.mutateAsync({ id: editingTrustId, body: payload });
      } else {
        await trustMut.create.mutateAsync(payload);
      }
      resetTrustForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save trust fact");
    }
  };

  const handleDeleteTrust = (item: AdminTrustFact) => {
    showConfirm(
      `Delete trust fact "${item.title}"?`,
      () => {
        void trustMut.remove
          .mutateAsync(item.id)
          .then(() => {
            if (editingTrustId === item.id) resetTrustForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Trust Fact",
    );
  };

  // ── Social Link Form ────────────────────────────────────────────────────────
  const socialFormRef = useRef<HTMLDivElement>(null);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [socPlatform, setSocPlatform] =
    useState<(typeof SOCIAL_PLATFORMS)[number]>("INSTAGRAM");
  const [socLabel, setSocLabel] = useState("");
  const [socHref, setSocHref] = useState("");
  const [socSortOrder, setSocSortOrder] = useState(0);
  const [socIsActive, setSocIsActive] = useState(true);

  const resetSocialForm = () => {
    setEditingSocialId(null);
    setSocPlatform("INSTAGRAM");
    setSocLabel("");
    setSocHref("");
    setSocSortOrder(socialLinks.length);
    setSocIsActive(true);
  };

  const handleEditSocial = (item: AdminSocialLink) => {
    setEditingSocialId(item.id);
    setSocPlatform(item.platform);
    setSocLabel(item.label);
    setSocHref(item.href);
    setSocSortOrder(item.sortOrder);
    setSocIsActive(item.isActive);
    socialFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSocialSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!socLabel.trim() || !socHref.trim()) {
      showAlert("Social label and URL are required.");
      return;
    }

    const payload: UpsertSocialLinkInput = {
      platform: socPlatform,
      label: socLabel.trim(),
      href: socHref.trim(),
      sortOrder: Number.isFinite(socSortOrder) ? socSortOrder : 0,
      isActive: socIsActive,
    };

    try {
      if (editingSocialId) {
        await socialMut.update.mutateAsync({ id: editingSocialId, body: payload });
      } else {
        await socialMut.create.mutateAsync(payload);
      }
      resetSocialForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save social link");
    }
  };

  const handleDeleteSocial = (item: AdminSocialLink) => {
    showConfirm(
      `Remove social link "${item.label}" (${item.platform})?`,
      () => {
        void socialMut.remove
          .mutateAsync(item.id)
          .then(() => {
            if (editingSocialId === item.id) resetSocialForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Social Link",
    );
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Trust Badges, Pillars & Social Links"
        description="Configure purity craft pillars, product page trust chips, cart reassurances, and official social handles."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              if (subTab === "trust") {
                resetTrustForm();
                trustFormRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              } else {
                resetSocialForm();
                socialFormRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }}
          >
            <PlusIcon size={15} />
            {subTab === "trust" ? "New Trust Fact" : "New Social Link"}
          </button>
        }
      />

      <AdminSectionGuide
        title="Where Trust Facts appear across STC"
        summary="Trust Facts reuse one clean model for Homepage Craft Pillars, Website Footer promises, Cart Drawer reassurance badges, and 'See Why' policy rows."
        steps={[
          "Pick a clear Placement from the dropdown to see exactly where on the storefront the badge renders.",
          "Choose a matching icon from the Visual Icon Picker instead of guessing icon names.",
          "Review the live Craft Pillar preview below before saving.",
        ]}
      />

      <div className={s.subTabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "trust"}
          className={clsx(s.subTabBtn, subTab === "trust" && s.subTabActive)}
          onClick={() => setSubTab("trust")}
        >
          Trust Facts &amp; Badges{" "}
          <span className={s.subTabCount}>{trustFacts.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "social"}
          className={clsx(s.subTabBtn, subTab === "social" && s.subTabActive)}
          onClick={() => setSubTab("social")}
        >
          Social Channels <span className={s.subTabCount}>{socialLinks.length}</span>
        </button>
      </div>

      {subTab === "trust" ? (
        <>
          <div className={s.controlBar}>
            <input
              type="text"
              className={s.searchInput}
              placeholder="Search trust facts by title, subtitle, or copy..."
              value={trustSearch}
              onChange={(e) => setTrustSearch(e.target.value)}
            />
            <select
              className={s.selectFilter}
              value={placementFilter}
              onChange={(e) => setPlacementFilter(e.target.value)}
            >
              <option value="">All Placements</option>
              {TRUST_FACT_PLACEMENTS.map((p) => (
                <option key={p} value={p}>
                  {TRUST_FACT_PLACEMENT_META[p].label}
                </option>
              ))}
            </select>
          </div>

          <div className={s.tableContainer}>
            {trustLoading ? (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Where Shown</th>
                    <th>Title &amp; Copy</th>
                    <th>Icon</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AdminTableSkeleton
                    rows={4}
                    columns={["badge", "title", "text", "number", "badge", "actions"]}
                  />
                </tbody>
              </table>
            ) : trustFacts.length === 0 ? (
              <AdminEmptyState
                title="No trust facts found"
                description="Add storefront assurance pills and craft pillars below."
              />
            ) : (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Where Shown</th>
                    <th>Title &amp; Copy</th>
                    <th>Icon</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trustFacts.map((item) => (
                    <tr
                      key={item.id}
                      className={clsx(editingTrustId === item.id && s.editingRow)}
                    >
                      <td>
                        <span className={clsx(s.badge, s.badgeGold)}>
                          {TRUST_FACT_PLACEMENT_META[item.placement].label}
                        </span>
                      </td>
                      <td>
                        <strong>{item.title}</strong>
                        {item.subtitle ? (
                          <div className={s.fieldHint}>{item.subtitle}</div>
                        ) : null}
                      </td>
                      <td>
                        {item.iconKey ? (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.35rem",
                            }}
                          >
                            <StoreIcon name={item.iconKey} size={18} />
                            <span className={s.fieldHint}>{item.iconKey}</span>
                          </span>
                        ) : (
                          <span className={s.fieldHint}>—</span>
                        )}
                      </td>
                      <td>{item.sortOrder}</td>
                      <td>
                        <span
                          className={clsx(
                            s.badge,
                            item.isActive ? s.badgeSuccess : s.badgeDanger,
                          )}
                        >
                          {item.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td>
                        <AdminTableActions
                          onEdit={() => handleEditTrust(item)}
                          onDelete={() => handleDeleteTrust(item)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AdminFormCard
            formRef={trustFormRef}
            isEditing={Boolean(editingTrustId)}
            editingLabel={tfTitle || undefined}
            addTitle="Create Store Trust Fact"
            editTitle="Edit Store Trust Fact"
            isSubmitting={trustMut.create.isPending || trustMut.update.isPending}
            onCancel={resetTrustForm}
            onSubmit={(e) => void handleTrustSubmit(e)}
            preview={
              <div className={s.storePreviewFrame}>
                <div className={s.storePreviewPad}>
                  <CraftPillarCard
                    iconKey={tfIconKey || "flame"}
                    title={tfTitle.trim() || "Zero Bamboo & Zero Charcoal"}
                    description={
                      tfDescription.trim() ||
                      tfSubtitle.trim() ||
                      "Hand-rolled from temple botanicals with pure plant resins."
                    }
                  />
                </div>
              </div>
            }
          >
            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="tf-placement">
                Where Shown on Storefront *
              </label>
              <select
                id="tf-placement"
                className={s.select}
                value={tfPlacement}
                onChange={(e) =>
                  setTfPlacement(e.target.value as (typeof TRUST_FACT_PLACEMENTS)[number])
                }
              >
                {TRUST_FACT_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {TRUST_FACT_PLACEMENT_META[p].label}
                  </option>
                ))}
              </select>
              <span className={s.fieldHint}>
                {TRUST_FACT_PLACEMENT_META[tfPlacement].description}
              </span>
            </div>

            <AdminIconPicker
              label="Storefront Icon"
              value={tfIconKey}
              onChange={setTfIconKey}
              hint="Visual SVG icon shown beside this fact or craft pillar."
            />

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="tf-title">
                Title *
              </label>
              <input
                id="tf-title"
                className={s.input}
                value={tfTitle}
                onChange={(e) => setTfTitle(e.target.value)}
                placeholder="Zero Bamboo & Zero Charcoal"
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="tf-subtitle">
                Subtitle
              </label>
              <input
                id="tf-subtitle"
                className={s.input}
                value={tfSubtitle}
                onChange={(e) => setTfSubtitle(e.target.value)}
                placeholder="Short supporting phrase"
              />
            </div>

            <div className={clsx(s.field, s.fullSpan)}>
              <label className={s.fieldLabel} htmlFor="tf-desc">
                Description
              </label>
              <textarea
                id="tf-desc"
                className={s.textarea}
                value={tfDescription}
                onChange={(e) => setTfDescription(e.target.value)}
                placeholder="Detailed explanation for expanded cards or craft sections"
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="tf-sort">
                Sort Order
              </label>
              <input
                id="tf-sort"
                type="number"
                className={s.input}
                value={tfSortOrder}
                onChange={(e) => setTfSortOrder(Number(e.target.value) || 0)}
              />
            </div>

            <div className={s.field} style={{ justifyContent: "flex-end" }}>
              <AdminToggleCheckbox
                label="Visible on Storefront"
                checked={tfIsActive}
                onChange={setTfIsActive}
              />
            </div>
          </AdminFormCard>
        </>
      ) : (
        <>
          <div className={s.tableContainer}>
            {socialLoading ? (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Label</th>
                    <th>URL</th>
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
            ) : socialLinks.length === 0 ? (
              <AdminEmptyState
                title="No social links configured"
                description="Add social channels below to render them in the header drawer and footer."
              />
            ) : (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Label</th>
                    <th>URL</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {socialLinks.map((item) => (
                    <tr
                      key={item.id}
                      className={clsx(editingSocialId === item.id && s.editingRow)}
                    >
                      <td>
                        <span className={clsx(s.badge, s.badgeGold)}>
                          {item.platform}
                        </span>
                      </td>
                      <td>
                        <strong>{item.label}</strong>
                      </td>
                      <td>
                        <span className={s.fieldHint}>{item.href}</span>
                      </td>
                      <td>{item.sortOrder}</td>
                      <td>
                        <span
                          className={clsx(
                            s.badge,
                            item.isActive ? s.badgeSuccess : s.badgeDanger,
                          )}
                        >
                          {item.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td>
                        <AdminTableActions
                          onEdit={() => handleEditSocial(item)}
                          onDelete={() => handleDeleteSocial(item)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AdminFormCard
            formRef={socialFormRef}
            isEditing={Boolean(editingSocialId)}
            editingLabel={socLabel || socPlatform}
            addTitle="Add Social Channel Link"
            editTitle="Edit Social Channel Link"
            isSubmitting={socialMut.create.isPending || socialMut.update.isPending}
            onCancel={resetSocialForm}
            onSubmit={(e) => void handleSocialSubmit(e)}
          >
            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="soc-platform">
                Platform *
              </label>
              <select
                id="soc-platform"
                className={s.select}
                value={socPlatform}
                onChange={(e) =>
                  setSocPlatform(e.target.value as (typeof SOCIAL_PLATFORMS)[number])
                }
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="soc-label">
                Display Label *
              </label>
              <input
                id="soc-label"
                className={s.input}
                value={socLabel}
                onChange={(e) => setSocLabel(e.target.value)}
                placeholder="@stc.store"
                required
              />
            </div>

            <div className={clsx(s.field, s.fullSpan)}>
              <label className={s.fieldLabel} htmlFor="soc-href">
                URL / Deep Link *
              </label>
              <input
                id="soc-href"
                className={s.input}
                value={socHref}
                onChange={(e) => setSocHref(e.target.value)}
                placeholder="https://instagram.com/..."
                required
              />
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="soc-sort">
                Sort Order
              </label>
              <input
                id="soc-sort"
                type="number"
                className={s.input}
                value={socSortOrder}
                onChange={(e) => setSocSortOrder(Number(e.target.value) || 0)}
              />
            </div>

            <div className={s.field} style={{ justifyContent: "flex-end" }}>
              <AdminToggleCheckbox
                label="Active in Footer"
                checked={socIsActive}
                onChange={setSocIsActive}
              />
            </div>
          </AdminFormCard>
        </>
      )}
    </div>
  );
}

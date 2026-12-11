import {
  OPTION_DISPLAY_KINDS,
  type AdminOptionGroup,
  type OptionValueInput,
  type UpsertOptionGroupInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  CatalogFilterBar,
  CatalogFinderSection,
  type CatalogFinderGroup,
} from "@/features/catalog";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { toAdminErrorMessage, useAdminOptions, useOptionMutations } from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { OPTION_DISPLAY_KIND_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { toSlug } from "../../utils/slug";
import { CopyIcon, PlusIcon, TrashIcon } from "../AdminIcons";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminImageUploader,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type OptionDisplayKind = (typeof OPTION_DISPLAY_KINDS)[number];

interface DraftValueRow extends OptionValueInput {
  _localKey: string;
}

function emptyValueRow(idx: number): DraftValueRow {
  return {
    _localKey: crypto.randomUUID(),
    slug: "",
    code: "",
    label: "",
    subtitle: "",
    description: "",
    imageUrl: "",
    accentColor: "#b8860b",
    sortOrder: idx,
  };
}

function normalizeColorValue(raw: string | null | undefined): string {
  const val = (raw ?? "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(val) ? val : "#b8860b";
}

export function OptionsTab({
  showAlert,
  showConfirm,
  onNavigateTab,
}: AdminTabFeedbackProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [kindFilter, setKindFilter] = useState("");

  const { data, isLoading } = useAdminOptions({
    search: debouncedSearch || undefined,
    displayKind: kindFilter ? (kindFilter as OptionDisplayKind) : undefined,
  });
  const { create, update, remove } = useOptionMutations();

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [displayKind, setDisplayKind] = useState<OptionDisplayKind>("PILL");
  const [equalWidthOnDesktop, setEqualWidthOnDesktop] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);
  const [values, setValues] = useState<DraftValueRow[]>([]);
  const [previewFilterKey, setPreviewFilterKey] = useState("");

  const groups = useMemo(() => data?.items ?? [], [data?.items]);

  const resetForm = () => {
    setEditingId(null);
    setSlugTouched(false);
    setName("");
    setSlug("");
    setDisplayKind("PILL");
    setEqualWidthOnDesktop(false);
    setSortOrder(0);
    setValues([]);
    setPreviewFilterKey("");
  };

  const handleEdit = (group: AdminOptionGroup) => {
    setEditingId(group.id);
    setSlugTouched(true);
    setName(group.name);
    setSlug(group.slug);
    setDisplayKind(group.displayKind);
    setEqualWidthOnDesktop(group.equalWidthOnDesktop);
    setSortOrder(group.sortOrder);
    setPreviewFilterKey("");
    setValues(
      group.values.map((v) => ({
        _localKey: v.id,
        id: v.id,
        slug: v.slug,
        code: v.code ?? "",
        label: v.label,
        subtitle: v.subtitle ?? "",
        description: v.description ?? "",
        imageUrl: v.imageUrl ?? "",
        accentColor: v.accentColor ?? "",
        sortOrder: v.sortOrder,
      })),
    );
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (group: AdminOptionGroup) => {
    showConfirm(
      `Delete filter attribute group "${group.name}" and all ${group.values.length} choices?`,
      () => {
        remove.mutate(group.id, {
          onSuccess: () => {
            if (editingId === group.id) resetForm();
            showAlert("Filter group deleted.", "Deleted");
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Delete Failed"),
        });
      },
      "Delete Filter Group",
    );
  };

  const updateValueRow = (index: number, patch: Partial<DraftValueRow>) => {
    setValues((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row)),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      showAlert("Group Name and URL Slug are required.", "Validation Error");
      return;
    }

    const cleanedValues: OptionValueInput[] = values
      .filter((v) => v.label.trim().length > 0)
      .map((v, idx) => ({
        ...(v.id ? { id: v.id } : {}),
        slug: (v.slug.trim() || toSlug(v.label)).toLowerCase(),
        code: v.code?.trim() || null,
        label: v.label.trim(),
        subtitle: v.subtitle?.trim() || null,
        description: v.description?.trim() || null,
        imageUrl: v.imageUrl?.trim() || null,
        accentColor: v.accentColor?.trim() || null,
        sortOrder: Number.isFinite(Number(v.sortOrder)) ? Number(v.sortOrder) : idx,
      }));

    const payload: UpsertOptionGroupInput = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      displayKind,
      equalWidthOnDesktop,
      sortOrder: Number(sortOrder) || 0,
      values: cleanedValues,
    };

    if (editingId) {
      update.mutate(
        { id: editingId, body: payload },
        {
          onSuccess: () => {
            showAlert("Filter attribute group updated.", "Saved");
            resetForm();
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Update Failed"),
        },
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          showAlert("Filter attribute group created.", "Created");
          resetForm();
        },
        onError: (err) => showAlert(toAdminErrorMessage(err), "Create Failed"),
      });
    }
  };

  const previewEntityId = editingId ?? "new";
  const previewOptions = useMemo(() => {
    const active = values.filter((v) => v.label.trim().length > 0);
    if (active.length > 0) {
      return active.map((v) => ({
        key: v.slug.trim() || toSlug(v.label) || v._localKey,
        value: v.code?.trim() || v.slug.trim() || toSlug(v.label) || v._localKey,
        label: v.subtitle?.trim()
          ? `${v.label.trim()} ${v.subtitle.trim()}`
          : v.label.trim(),
        image: v.imageUrl?.trim()
          ? resolveDisplayMediaUrl(v.imageUrl.trim(), "options", previewEntityId)
          : undefined,
      }));
    }
    return [
      { key: "calm", value: "calm", label: "Sandalwood & Calm", image: undefined },
      { key: "temple", value: "temple", label: "Morning Aarti", image: undefined },
      { key: "bold", value: "bold", label: "Warm & Woody", image: undefined },
    ];
  }, [previewEntityId, values]);

  const finderPreviewGroups: CatalogFinderGroup[] = [
    {
      key: "w",
      heading: name.trim() || "Which mood or fragrance do you love?",
      kind: displayKind === "TILE" ? "tiles" : "pills",
      equalWidthOnDesktop,
      visualSize: "cover",
      options: previewOptions.map((o) => ({
        value: o.value,
        label: o.label,
        image: o.image,
      })),
    },
  ];

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Filters & Scent Attributes"
        description="Define shopper-facing scent moods, rituals, strength tags, and category filter bars."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <PlusIcon size={15} />
            <span>New Attribute Group</span>
          </button>
        }
      />

      <AdminSectionGuide
        title="How Filters & Scent Attributes connect to your store"
        summary="Think of an Attribute Group as a question customers can filter by (for example: Scent Mood, Burn Strength, or Occasion)."
        steps={[
          "Create an Attribute Group here and list its choices (e.g. Woody, Floral, Morning Pooja).",
          "Attach the group inside Categories & Layouts under 'Option Group Bindings' to pick where it appears.",
          "Check the matching choices inside each Product's 'Options & Cross-Sells' tab so products show up when filtered.",
        ]}
        actionLabel={onNavigateTab ? "Attach in Categories ->" : undefined}
        onAction={onNavigateTab ? () => onNavigateTab("categories") : undefined}
      />

      <div className={s.controlBar}>
        <input
          type="text"
          className={s.searchInput}
          placeholder="Search attribute groups or choices (e.g. Woody, Morning)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className={s.selectFilter}
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value)}
        >
          <option value="">All Display Styles</option>
          {OPTION_DISPLAY_KINDS.map((k) => (
            <option key={k} value={k}>
              {OPTION_DISPLAY_KIND_META[k].label}
            </option>
          ))}
        </select>
      </div>

      <div className={s.tableContainer}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Attribute Group</th>
              <th>Display Style</th>
              <th>Where Used</th>
              <th>Choices</th>
              <th>Order</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <AdminTableSkeleton
                rows={4}
                columns={["title", "badge", "badge", "badges", "number", "actions"]}
              />
            ) : groups.length > 0 ? (
              groups.map((group) => (
                <tr
                  key={group.id}
                  className={editingId === group.id ? s.editingRow : undefined}
                >
                  <td>
                    <div style={{ fontWeight: 700 }}>{group.name}</div>
                    <div className={s.fieldHint}>
                      /{group.slug} &middot;{" "}
                      {OPTION_DISPLAY_KIND_META[group.displayKind].whereItShows}
                    </div>
                  </td>
                  <td>
                    <span className={clsx(s.badge, s.badgeGold)}>
                      {OPTION_DISPLAY_KIND_META[group.displayKind].label}
                    </span>
                  </td>
                  <td>
                    <span className={clsx(s.badge, s.badgeNeutral)}>
                      {group.categoryCount ?? 0} categories &middot;{" "}
                      {group.productCount ?? 0} products
                    </span>
                  </td>
                  <td>
                    <div className={s.chipList}>
                      {group.values.map((v) => (
                        <span key={v.id} className={s.chip}>
                          {v.accentColor ? (
                            <span
                              style={{
                                display: "inline-block",
                                width: 8,
                                height: 8,
                                borderRadius: "999px",
                                background: v.accentColor,
                                marginRight: 5,
                              }}
                              aria-hidden="true"
                            />
                          ) : null}
                          {v.label}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{group.sortOrder}</td>
                  <td>
                    <AdminTableActions
                      onEdit={() => handleEdit(group)}
                      onDelete={() => handleDelete(group)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6}>
                  <AdminEmptyState
                    title="No attribute groups match your search"
                    description="Create a scent mood, occasion, or filter group below."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdminFormCard
        formRef={formRef}
        isEditing={Boolean(editingId)}
        editingLabel={name}
        addTitle="Create Filter / Attribute Group"
        editTitle="Edit Filter / Attribute Group"
        isSubmitting={create.isPending || update.isPending}
        onCancel={resetForm}
        onSubmit={handleSubmit}
        preview={
          <div className={s.storePreviewFrame}>
            {displayKind === "TILE" || displayKind === "PILL" ? (
              <CatalogFinderSection
                heading="Scent Finder Preview"
                groups={finderPreviewGroups}
                products={[]}
                onJumpToProduct={() => {}}
              />
            ) : (
              <div className={s.storePreviewPad}>
                <div className={s.fieldHint} style={{ marginBottom: "0.5rem" }}>
                  {name.trim() || "Filter Group"} &mdash; Click any tab below to test
                </div>
                <CatalogFilterBar
                  filters={[
                    { key: "", label: "All" },
                    ...previewOptions.map((o) => ({ key: o.key, label: o.label })),
                  ]}
                  activeFilter={previewFilterKey}
                  onSelectFilter={setPreviewFilterKey}
                />
              </div>
            )}
          </div>
        }
      >
        <div className={s.field}>
          <label className={s.fieldLabel}>Customer Question / Heading *</label>
          <input
            type="text"
            className={s.input}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId && !slugTouched) setSlug(toSlug(e.target.value));
            }}
            placeholder="e.g. Which fragrance mood do you love?"
            required
          />
          <span className={s.fieldHint}>
            Shown directly above the filter pills or scent cards.
          </span>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel}>Display Order</label>
          <input
            type="number"
            className={s.input}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />
          <span className={s.fieldHint}>Lower numbers appear first.</span>
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <label className={s.fieldLabel}>
            How should this appear on the storefront?
          </label>
          <div className={s.choiceCardGrid}>
            {OPTION_DISPLAY_KINDS.map((kind) => {
              const meta = OPTION_DISPLAY_KIND_META[kind];
              const active = displayKind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  className={clsx(s.choiceCard, active && s.choiceCardActive)}
                  onClick={() => setDisplayKind(kind)}
                >
                  <span className={s.choiceCardTitle}>{meta.label}</span>
                  <span className={s.choiceCardDesc}>{meta.description}</span>
                </button>
              );
            })}
          </div>
          <span className={s.fieldHint}>
            Best for: {OPTION_DISPLAY_KIND_META[displayKind].whereItShows}
          </span>
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <AdminToggleCheckbox
            label="Stretch pills/tiles to equal widths on desktop"
            checked={equalWidthOnDesktop}
            onChange={setEqualWidthOnDesktop}
          />
        </div>

        <details className={clsx(s.field, s.fullSpan)}>
          <summary className={s.fieldHint} style={{ cursor: "pointer", fontWeight: 600 }}>
            Technical identifier (URL slug): /{slug || "auto-generated"}
          </summary>
          <div className={s.field} style={{ marginTop: "0.5rem" }}>
            <label className={s.fieldLabel}>URL Slug *</label>
            <input
              type="text"
              className={s.input}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="e.g. incense-aroma"
              required
            />
          </div>
        </details>

        <div className={s.formSection}>
          <div className={s.formSectionHeader}>
            <h4 className={s.formSectionTitle}>
              Choices inside this group ({values.length})
            </h4>
            <button
              type="button"
              className={s.btnSecondary}
              onClick={() => setValues((prev) => [...prev, emptyValueRow(prev.length)])}
            >
              <PlusIcon size={14} />
              <span>Add Choice</span>
            </button>
          </div>

          <div className={s.builderList}>
            {values.map((val, idx) => (
              <div key={val._localKey} className={s.builderRow}>
                <div className={s.field}>
                  <label className={s.fieldLabel}>Choice Label *</label>
                  <input
                    type="text"
                    className={s.input}
                    value={val.label}
                    onChange={(e) => {
                      const nextLabel = e.target.value;
                      updateValueRow(idx, {
                        label: nextLabel,
                        ...(val.id ? {} : { slug: toSlug(nextLabel) }),
                      });
                    }}
                    placeholder="e.g. Woody"
                  />
                </div>

                <div className={s.field}>
                  <label className={s.fieldLabel}>Subtitle (optional)</label>
                  <input
                    type="text"
                    className={s.input}
                    value={val.subtitle ?? ""}
                    onChange={(e) => updateValueRow(idx, { subtitle: e.target.value })}
                    placeholder="e.g. & grounding"
                  />
                </div>

                <div className={s.field}>
                  <label className={s.fieldLabel}>Color Swatch</label>
                  <div className={s.colorInputGroup}>
                    <input
                      type="color"
                      aria-label={`Color swatch for ${val.label || `choice ${idx + 1}`}`}
                      className={s.colorSwatchInput}
                      value={normalizeColorValue(val.accentColor)}
                      onChange={(e) =>
                        updateValueRow(idx, { accentColor: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      className={s.input}
                      value={val.accentColor ?? ""}
                      onChange={(e) =>
                        updateValueRow(idx, { accentColor: e.target.value })
                      }
                      placeholder="#C96A14"
                    />
                  </div>
                </div>

                <div className={s.field}>
                  <label className={s.fieldLabel}>Order</label>
                  <input
                    type="number"
                    className={s.input}
                    value={val.sortOrder}
                    onChange={(e) =>
                      updateValueRow(idx, { sortOrder: Number(e.target.value) })
                    }
                  />
                </div>

                <div className={s.fullSpan}>
                  <AdminImageUploader
                    label={
                      displayKind === "TILE"
                        ? "Photo Tile Background (recommended for Photo Tiles)"
                        : "Optional Icon / Thumbnail Image"
                    }
                    value={val.imageUrl ?? ""}
                    onChange={(url) => updateValueRow(idx, { imageUrl: url })}
                    entity="options"
                    entityId={previewEntityId}
                  />
                </div>

                <details className={s.fullSpan}>
                  <summary
                    className={s.fieldHint}
                    style={{ cursor: "pointer", fontWeight: 600 }}
                  >
                    Advanced IDs (Slug: {val.slug || "auto"}
                    {val.code ? ` · Filter Code: ${val.code}` : ""})
                  </summary>
                  <div className={s.formGrid} style={{ marginTop: "0.5rem" }}>
                    <div className={s.field}>
                      <label className={s.fieldLabel}>Slug *</label>
                      <input
                        type="text"
                        className={s.input}
                        value={val.slug}
                        onChange={(e) => updateValueRow(idx, { slug: e.target.value })}
                        placeholder="woody"
                      />
                    </div>
                    <div className={s.field}>
                      <label className={s.fieldLabel}>Short Code (for URL query)</label>
                      <input
                        type="text"
                        className={s.input}
                        value={val.code ?? ""}
                        onChange={(e) => updateValueRow(idx, { code: e.target.value })}
                        placeholder="w"
                      />
                    </div>
                  </div>
                </details>

                <div className={clsx(s.builderRowActions, s.fullSpan)}>
                  <button
                    type="button"
                    className={clsx(s.btnAction, s.btnView)}
                    onClick={() =>
                      setValues((prev) => [
                        ...prev.slice(0, idx + 1),
                        {
                          ...val,
                          _localKey: crypto.randomUUID(),
                          id: undefined,
                          slug: `${val.slug}-copy`,
                          label: `${val.label} Copy`,
                        },
                        ...prev.slice(idx + 1),
                      ])
                    }
                    title="Duplicate choice"
                  >
                    <CopyIcon size={13} />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    className={clsx(s.btnAction, s.btnDelete)}
                    onClick={() => setValues((prev) => prev.filter((_, i) => i !== idx))}
                    title="Remove choice"
                  >
                    <TrashIcon size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </AdminFormCard>
    </div>
  );
}

import {
  BUTTON_ACTION_TYPES,
  BUTTON_VARIANTS,
  type AdminCarouselSlide,
  type UpsertCarouselSlideInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { HeroSection } from "@/features/landing";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  useAdminCarousel,
  useAdminPages,
  useAdminProducts,
  useCarouselMutations,
} from "../../api";
import { BUTTON_ACTION_META, BUTTON_VARIANT_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { PlusIcon, TrashIcon } from "../AdminIcons";
import {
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

type CarouselButtonDraft = NonNullable<UpsertCarouselSlideInput["buttons"]>[number];

function createEmptyButton(sortOrder: number): CarouselButtonDraft {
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

function parsePositiveIntOrNull(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function CarouselTab({
  showAlert,
  showConfirm,
  onNavigateTab,
}: AdminTabFeedbackProps) {
  const { data: carouselData, isLoading } = useAdminCarousel();
  const { data: pagesData } = useAdminPages();
  const { data: productsData } = useAdminProducts({ limit: 100 });
  const { create, update, remove } = useCarouselMutations();

  const heroSections = useMemo(() => {
    const pages = pagesData?.items ?? [];
    const candidates: Array<{ id: string; label: string }> = [];
    for (const pg of pages) {
      for (const sec of pg.sections) {
        if (sec.sectionType === "HERO_CAROUSEL") {
          candidates.push({
            id: sec.id,
            label: `${pg.title} (${pg.pageKey}) — ${sec.sectionKey}`,
          });
        }
      }
    }
    if (candidates.length === 0) {
      for (const pg of pages) {
        for (const sec of pg.sections) {
          candidates.push({
            id: sec.id,
            label: `${pg.title} — ${sec.sectionKey} [${sec.sectionType}]`,
          });
        }
      }
    }
    return candidates;
  }, [pagesData?.items]);

  const slides = useMemo(() => carouselData?.items ?? [], [carouselData?.items]);
  const products = useMemo(() => productsData?.items ?? [], [productsData?.items]);

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slideEntityId, setSlideEntityId] = useState<string>(() => crypto.randomUUID());

  const [sectionId, setSectionId] = useState("");
  const [eyebrow, setEyebrow] = useState("");
  const [pillText, setPillText] = useState("");
  const [title, setTitle] = useState("");
  const [titleHighlight, setTitleHighlight] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [desktopImageUrl, setDesktopImageUrl] = useState("");
  const [desktopImageAlt, setDesktopImageAlt] = useState("");
  const [desktopImageWidth, setDesktopImageWidth] = useState("");
  const [desktopImageHeight, setDesktopImageHeight] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [mobileImageAlt, setMobileImageAlt] = useState("");
  const [mobileImageWidth, setMobileImageWidth] = useState("");
  const [mobileImageHeight, setMobileImageHeight] = useState("");
  const [targetHref, setTargetHref] = useState("");
  const [linkedProductId, setLinkedProductId] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [buttons, setButtons] = useState<CarouselButtonDraft[]>([]);

  const activeSectionId = sectionId || heroSections[0]?.id || "";

  const resetForm = () => {
    setEditingId(null);
    setSlideEntityId(crypto.randomUUID());
    setSectionId(heroSections[0]?.id ?? "");
    setEyebrow("");
    setPillText("");
    setTitle("");
    setTitleHighlight("");
    setSubtitle("");
    setDescription("");
    setDesktopImageUrl("");
    setDesktopImageAlt("");
    setDesktopImageWidth("");
    setDesktopImageHeight("");
    setMobileImageUrl("");
    setMobileImageAlt("");
    setMobileImageWidth("");
    setMobileImageHeight("");
    setTargetHref("");
    setLinkedProductId("");
    setSortOrder(slides.length);
    setIsActive(true);
    setButtons([]);
  };

  const handleEdit = (slide: AdminCarouselSlide) => {
    setEditingId(slide.id);
    setSlideEntityId(slide.id);
    setSectionId(slide.sectionId);
    setEyebrow(slide.eyebrow ?? "");
    setPillText(slide.pillText ?? "");
    setTitle(slide.title);
    setTitleHighlight(slide.titleHighlight ?? "");
    setSubtitle(slide.subtitle ?? "");
    setDescription(slide.description ?? "");
    setDesktopImageUrl(slide.desktopImageUrl);
    setDesktopImageAlt(slide.desktopImageAlt ?? "");
    setDesktopImageWidth(slide.desktopImageWidth ? String(slide.desktopImageWidth) : "");
    setDesktopImageHeight(
      slide.desktopImageHeight ? String(slide.desktopImageHeight) : "",
    );
    setMobileImageUrl(slide.mobileImageUrl ?? "");
    setMobileImageAlt(slide.mobileImageAlt ?? "");
    setMobileImageWidth(slide.mobileImageWidth ? String(slide.mobileImageWidth) : "");
    setMobileImageHeight(slide.mobileImageHeight ? String(slide.mobileImageHeight) : "");
    setTargetHref(slide.targetHref ?? "");
    setLinkedProductId(slide.linkedProductId ?? "");
    setSortOrder(slide.sortOrder);
    setIsActive(slide.isActive);
    setButtons(
      slide.buttons.map((b) => ({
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
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const resolvedSectionId = sectionId || heroSections[0]?.id || "";
    if (!resolvedSectionId) {
      showAlert(
        "Create a HERO_CAROUSEL section in the Pages & Sections tab before adding slides.",
        "No Hero Section Available",
      );
      return;
    }
    if (!title.trim() || !desktopImageUrl.trim()) {
      showAlert("Slide Title and Desktop Hero Image are required.");
      return;
    }
    for (const [idx, btn] of buttons.entries()) {
      if (!btn.label.trim() || !btn.href.trim()) {
        showAlert(`Slide button #${idx + 1} requires both a label and href.`);
        return;
      }
    }

    const payload: UpsertCarouselSlideInput = {
      sectionId: resolvedSectionId,
      eyebrow: eyebrow.trim() || null,
      pillText: pillText.trim() || null,
      title: title.trim(),
      titleHighlight: titleHighlight.trim() || null,
      subtitle: subtitle.trim() || null,
      description: description.trim() || null,
      desktopImageUrl: desktopImageUrl.trim(),
      desktopImageAlt: desktopImageAlt.trim() || null,
      desktopImageWidth: parsePositiveIntOrNull(desktopImageWidth),
      desktopImageHeight: parsePositiveIntOrNull(desktopImageHeight),
      mobileImageUrl: mobileImageUrl.trim() || null,
      mobileImageAlt: mobileImageAlt.trim() || null,
      mobileImageWidth: parsePositiveIntOrNull(mobileImageWidth),
      mobileImageHeight: parsePositiveIntOrNull(mobileImageHeight),
      targetHref: targetHref.trim() || null,
      linkedProductId: linkedProductId || null,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      isActive,
      buttons: buttons.map((b, idx) => ({
        ...b,
        label: b.label.trim(),
        href: b.href.trim(),
        iconKey: b.iconKey?.trim() || null,
        targetProductId: b.targetProductId || null,
        targetVariantId: b.targetVariantId || null,
        sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : idx,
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
      showAlert(toAdminErrorMessage(err), "Failed to save carousel slide");
    }
  };

  const handleDelete = (slide: AdminCarouselSlide) => {
    showConfirm(
      `Delete carousel slide "${slide.title}"?`,
      () => {
        void remove
          .mutateAsync(slide.id)
          .then(() => {
            if (editingId === slide.id) resetForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Hero Slide",
    );
  };

  const previewDesktopSrc = resolveDisplayMediaUrl(
    desktopImageUrl,
    "carousel",
    slideEntityId,
  );
  const previewMobileSrc = mobileImageUrl
    ? resolveDisplayMediaUrl(mobileImageUrl, "carousel", slideEntityId)
    : undefined;

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Hero Slider Banners"
        description="Manage rotating homepage hero slides with desktop/mobile artwork, gold headline highlights, and call-to-action buttons."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <PlusIcon size={15} /> Add Slide
          </button>
        }
      />

      <AdminSectionGuide
        title="How Hero Slides connect to your Homepage"
        summary="Hero Slides appear inside the top slider section of a page (typically 'hero-carousel' on the Homepage)."
        steps={[
          "Pick the Target Hero Section and upload both a wide Desktop photo and portrait Mobile photo.",
          "Split your main headline across lines using separate lines or add a Gold Highlight phrase.",
          "Attach up to two action buttons (solid gold Primary or clean Outline).",
        ]}
        actionLabel={onNavigateTab ? "View Page Sections ->" : undefined}
        onAction={onNavigateTab ? () => onNavigateTab("pages") : undefined}
      />

      <div className={s.tableContainer}>
        {isLoading ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th>Banner</th>
                <th>Slide Copy</th>
                <th>Page Section</th>
                <th>Buttons</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <AdminTableSkeleton
                rows={4}
                columns={["thumb", "title", "text", "badge", "number", "badge", "actions"]}
              />
            </tbody>
          </table>
        ) : slides.length === 0 ? (
          <AdminEmptyState
            title="No carousel slides yet"
            description="Add your first hero slide below with desktop and optional mobile artwork."
          />
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>Banner</th>
                <th>Slide Copy</th>
                <th>Page Section</th>
                <th>Buttons</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {slides.map((slide) => (
                <tr
                  key={slide.id}
                  className={clsx(editingId === slide.id && s.editingRow)}
                >
                  <td>
                    <AdminThumbnailCell
                      src={slide.desktopImageUrl}
                      alt={slide.desktopImageAlt ?? slide.title}
                      entity="carousel"
                      entityId={slide.id}
                    />
                  </td>
                  <td>
                    <strong>
                      {slide.title}
                      {slide.titleHighlight ? (
                        <span style={{ color: "var(--admin-accent)" }}>
                          {" "}
                          {slide.titleHighlight}
                        </span>
                      ) : null}
                    </strong>
                    {slide.eyebrow ? (
                      <div className={s.fieldHint}>{slide.eyebrow}</div>
                    ) : null}
                  </td>
                  <td>
                    <span className={s.fieldHint}>
                      {slide.pageTitle ?? slide.pageKey ?? "Page"} &middot;{" "}
                      {slide.sectionKey ?? slide.sectionId}
                    </span>
                  </td>
                  <td>
                    <span className={clsx(s.badge, s.badgeGold)}>
                      {slide.buttons.length} CTA{slide.buttons.length === 1 ? "" : "s"}
                    </span>
                  </td>
                  <td>{slide.sortOrder}</td>
                  <td>
                    <span
                      className={clsx(
                        s.badge,
                        slide.isActive ? s.badgeSuccess : s.badgeDanger,
                      )}
                    >
                      {slide.isActive ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td>
                    <AdminTableActions
                      onEdit={() => handleEdit(slide)}
                      onDelete={() => handleDelete(slide)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AdminFormCard
        formRef={formRef}
        isEditing={Boolean(editingId)}
        editingLabel={title || undefined}
        addTitle="Add Hero Carousel Slide"
        editTitle="Edit Hero Carousel Slide"
        isSubmitting={create.isPending || update.isPending}
        onCancel={resetForm}
        onSubmit={(e) => void handleSubmit(e)}
        preview={
          <div className={s.storePreviewFrame}>
            {previewDesktopSrc ? (
              <HeroSection
                slide={{
                  eyebrow: eyebrow.trim() || null,
                  pillText: pillText.trim() || null,
                  titleLines: (title.trim() || "Offer only\nwhat is pure.").split("\n"),
                  titleHighlight: titleHighlight.trim() || null,
                  lead: subtitle.trim() || description.trim() || null,
                  desktopImage: previewDesktopSrc,
                  desktopAlt:
                    desktopImageAlt.trim() || title.trim() || "Hero slide preview",
                  mobileImage: previewMobileSrc || undefined,
                  mobileAlt: mobileImageAlt.trim() || undefined,
                  buttons: buttons.map((b, idx) => ({
                    label: b.label.trim() || `CTA ${idx + 1}`,
                    href: b.href.trim() || "/",
                    variant: b.variant,
                  })),
                  previewMode: true,
                }}
              />
            ) : (
              <div className={s.storePreviewPad}>
                <AdminEmptyState
                  title="Upload desktop banner to preview hero"
                  description="Upload a 1920x900 desktop image below to inspect the authentic storefront hero banner."
                />
              </div>
            )}
          </div>
        }
      >
        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-section">
            Target Hero Section *
          </label>
          <select
            id="slide-section"
            className={s.select}
            value={activeSectionId}
            onChange={(e) => setSectionId(e.target.value)}
            required
          >
            <option value="">Select hero section…</option>
            {heroSections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.label}
              </option>
            ))}
          </select>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-sort">
            Sort Order
          </label>
          <input
            id="slide-sort"
            type="number"
            className={s.input}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-eyebrow">
            Eyebrow
          </label>
          <input
            id="slide-eyebrow"
            className={s.input}
            value={eyebrow}
            onChange={(e) => setEyebrow(e.target.value)}
            placeholder="Sacred Daily Craft"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-pill">
            Pill Text
          </label>
          <input
            id="slide-pill"
            className={s.input}
            value={pillText}
            onChange={(e) => setPillText(e.target.value)}
            placeholder="New Temple Collection"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-title">
            Slide Title *
          </label>
          <input
            id="slide-title"
            className={s.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Sacred Sambrani & Pure Resins"
            required
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-highlight">
            Title Gold Highlight
          </label>
          <input
            id="slide-highlight"
            className={s.input}
            value={titleHighlight}
            onChange={(e) => setTitleHighlight(e.target.value)}
            placeholder="Crafted in Varanasi"
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-subtitle">
            Subtitle
          </label>
          <input
            id="slide-subtitle"
            className={s.input}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-href">
            Fallback Slide Target Link
          </label>
          <input
            id="slide-href"
            className={s.input}
            value={targetHref}
            onChange={(e) => setTargetHref(e.target.value)}
            placeholder="/collections"
          />
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <label className={s.fieldLabel} htmlFor="slide-desc">
            Description
          </label>
          <textarea
            id="slide-desc"
            className={s.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-product">
            Linked Product (Optional)
          </label>
          <select
            id="slide-product"
            className={s.select}
            value={linkedProductId}
            onChange={(e) => setLinkedProductId(e.target.value)}
          >
            <option value="">None</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className={s.field} style={{ justifyContent: "flex-end" }}>
          <AdminToggleCheckbox
            label="Slide Visible in Hero Carousel"
            checked={isActive}
            onChange={setIsActive}
          />
        </div>

        <AdminImageUploader
          label="Desktop Banner Image *"
          value={desktopImageUrl}
          onChange={setDesktopImageUrl}
          entity="carousel"
          entityId={slideEntityId}
          recommendedSize="1920 x 900"
          required
        />

        <AdminImageUploader
          label="Mobile Banner Image"
          value={mobileImageUrl}
          onChange={setMobileImageUrl}
          entity="carousel"
          entityId={slideEntityId}
          recommendedSize="750 x 960"
        />

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-desk-alt">
            Desktop Alt Text &amp; Width / Height
          </label>
          <input
            id="slide-desk-alt"
            className={s.input}
            value={desktopImageAlt}
            onChange={(e) => setDesktopImageAlt(e.target.value)}
            placeholder="Desktop hero alt text"
          />
          <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.4rem" }}>
            <input
              type="number"
              min={1}
              className={s.input}
              value={desktopImageWidth}
              onChange={(e) => setDesktopImageWidth(e.target.value)}
              placeholder="Width"
            />
            <input
              type="number"
              min={1}
              className={s.input}
              value={desktopImageHeight}
              onChange={(e) => setDesktopImageHeight(e.target.value)}
              placeholder="Height"
            />
          </div>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="slide-mob-alt">
            Mobile Alt Text &amp; Width / Height
          </label>
          <input
            id="slide-mob-alt"
            className={s.input}
            value={mobileImageAlt}
            onChange={(e) => setMobileImageAlt(e.target.value)}
            placeholder="Mobile hero alt text"
          />
          <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.4rem" }}>
            <input
              type="number"
              min={1}
              className={s.input}
              value={mobileImageWidth}
              onChange={(e) => setMobileImageWidth(e.target.value)}
              placeholder="Width"
            />
            <input
              type="number"
              min={1}
              className={s.input}
              value={mobileImageHeight}
              onChange={(e) => setMobileImageHeight(e.target.value)}
              placeholder="Height"
            />
          </div>
        </div>

        <div className={s.formSection}>
          <div className={s.formSectionHeader}>
            <h4 className={s.formSectionTitle}>Slide CTA Buttons ({buttons.length})</h4>
            <button
              type="button"
              className={s.btnSecondary}
              onClick={() =>
                setButtons((prev) => [...prev, createEmptyButton(prev.length)])
              }
            >
              <PlusIcon size={14} /> Add CTA Button
            </button>
          </div>
          {buttons.length > 0 ? (
            <div className={s.builderList}>
              {buttons.map((btn, idx) => (
                <div key={idx} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Button Label *</label>
                    <input
                      className={s.input}
                      value={btn.label}
                      onChange={(e) =>
                        setButtons((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        )
                      }
                      placeholder="Explore Rituals"
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Href / Route *</label>
                    <input
                      className={s.input}
                      value={btn.href}
                      onChange={(e) =>
                        setButtons((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, href: e.target.value } : row,
                          ),
                        )
                      }
                      placeholder="/incense-sticks"
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Variant &amp; Action Type</label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <select
                        className={s.select}
                        value={btn.variant}
                        onChange={(e) =>
                          setButtons((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? {
                                    ...row,
                                    variant: e.target
                                      .value as CarouselButtonDraft["variant"],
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
                          setButtons((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? {
                                    ...row,
                                    actionType: e.target
                                      .value as CarouselButtonDraft["actionType"],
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
                        setButtons((prev) =>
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
                        setButtons((prev) => prev.filter((_, i) => i !== idx))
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
              Add 1 or 2 CTA buttons rendered inside the hero banner.
            </p>
          )}
        </div>
      </AdminFormCard>
    </div>
  );
}

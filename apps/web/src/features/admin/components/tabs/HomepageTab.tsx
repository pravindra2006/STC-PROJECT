import {
  ADMIN_MARQUEE_PLACEMENTS,
  ADMIN_SOCIAL_PLATFORMS,
  ADMIN_TRUST_PLACEMENTS,
  adminAnnouncementUpsertSchema,
  adminFooterLinkUpsertSchema,
  adminHeroSlideUpsertSchema,
  adminHomeSectionUpdateSchema,
  adminMarqueeItemUpsertSchema,
  adminScentPlaceUpsertSchema,
  adminSocialLinkUpsertSchema,
  adminTrustFactUpsertSchema,
  type AdminHeroSlideRecord,
  type AdminHomeSectionRecord,
  type AdminMarqueePlacement,
  type AdminScentPlaceRecord,
  type AdminSocialPlatform,
  type AdminTrustPlacement,
} from "@repo/shared";
import clsx from "clsx";
import { useRef, useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useAdminHomepage,
  useDeleteAnnouncement,
  useDeleteFooterLink,
  useDeleteHeroSlide,
  useDeleteMarqueeItem,
  useDeleteScentPlace,
  useDeleteSocialLink,
  useDeleteTrustFact,
  useSaveAnnouncement,
  useSaveFooterLink,
  useSaveHeroSlide,
  useSaveMarqueeItem,
  useSaveScentPlace,
  useSaveSocialLink,
  useSaveTrustFact,
  useUpdateHomeSection,
} from "../../api";
import {
  MARQUEE_PLACEMENT_LABELS,
  SOCIAL_PLATFORM_LABELS,
  TRUST_PLACEMENT_LABELS,
} from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import {
  AdminFormCard,
  AdminImageUploader,
  AdminQueryError,
  adminSharedStyles as styles,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminThumbnailCell,
  AdminToggleCheckbox,
} from "../shared";

type HomepageSectionTab = "hero" | "sections" | "banners" | "places" | "pillars-footer";

export function HomepageTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [activeSub, setActiveSub] = useState<HomepageSectionTab>("hero");
  const bundleQuery = useAdminHomepage();
  const categoriesQuery = useAdminCategories();
  const categories = categoriesQuery.data?.items ?? [];

  const saveHero = useSaveHeroSlide();
  const deleteHero = useDeleteHeroSlide();
  const updateSection = useUpdateHomeSection();
  const saveAnnouncement = useSaveAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();
  const saveMarquee = useSaveMarqueeItem();
  const deleteMarquee = useDeleteMarqueeItem();
  const savePlace = useSaveScentPlace();
  const deletePlace = useDeleteScentPlace();
  const saveTrust = useSaveTrustFact();
  const deleteTrust = useDeleteTrustFact();
  const saveSocial = useSaveSocialLink();
  const deleteSocial = useDeleteSocialLink();
  const saveFooter = useSaveFooterLink();
  const deleteFooter = useDeleteFooterLink();

  const bundle = bundleQuery.data;

  // Hero state
  const [heroEditId, setHeroEditId] = useState<string | null>(null);
  const [isHeroFormOpen, setIsHeroFormOpen] = useState(false);
  const heroFormRef = useRef<HTMLDivElement>(null);
  const [heroForm, setHeroForm] = useState({
    eyebrow: "",
    title: "",
    hindiSubtitle: "",
    subtitle: "",
    imageUrl: "",
    ctaLabel: "Shop All Products",
    ctaHref: "/products",
    secondaryCtaLabel: "",
    secondaryCtaHref: "",
    badgeText: "",
    sortOrder: 0,
    isActive: true,
  });

  // Announcements state
  const [annForm, setAnnForm] = useState({ badgeText: "", text: "", href: "/products", sortOrder: 0 });
  // Marquee state
  const [marqForm, setMarqForm] = useState<{
    placement: AdminMarqueePlacement;
    text: string;
    hindiText: string;
  }>({ placement: "LANDING_RIBBON", text: "", hindiText: "" });

  // Scent place state
  const [placeEditId, setPlaceEditId] = useState<string | null>(null);
  const [isPlaceFormOpen, setIsPlaceFormOpen] = useState(false);
  const placeFormRef = useRef<HTMLDivElement>(null);
  const [placeForm, setPlaceForm] = useState({
    title: "",
    hindiTitle: "",
    scentLabel: "",
    description: "",
    imageUrl: "",
    linkHref: "/products?category=daily-pooja",
    sortOrder: 0,
    isActive: true,
  });

  // Trust fact state
  const [trustForm, setTrustForm] = useState<{
    placement: AdminTrustPlacement;
    iconName: string;
    title: string;
    subtitle: string;
  }>({ placement: "CRAFT_PILLAR", iconName: "bambooless", title: "", subtitle: "" });

  // Social & footer link state
  const [socialForm, setSocialForm] = useState<{
    platform: AdminSocialPlatform;
    label: string;
    href: string;
  }>({ platform: "INSTAGRAM", label: "", href: "" });
  const [footerForm, setFooterForm] = useState({
    columnTitle: "Shop",
    label: "",
    href: "/products",
    isExternal: false,
  });

  if (bundleQuery.isLoading) {
    return (
      <div className={styles.tableCard} style={{ padding: 20 }}>
        <table>
          <tbody>
            <AdminTableSkeleton rows={5} columns={["title", "text", "actions"]} />
          </tbody>
        </table>
      </div>
    );
  }

  if (bundleQuery.isError || !bundle) {
    return (
      <AdminQueryError
        title="Could not load homepage settings"
        description={toAdminErrorMessage(bundleQuery.error)}
        isRetrying={bundleQuery.isFetching}
        onRetry={() => void bundleQuery.refetch()}
      />
    );
  }

  const shouldShowHeroForm = isHeroFormOpen || bundle.heroSlides.length === 0;
  const shouldShowPlaceForm = isPlaceFormOpen || bundle.scentPlaces.length === 0;

  const openNewHeroForm = () => {
    setHeroEditId(null);
    setHeroForm({
      eyebrow: "",
      title: "",
      hindiSubtitle: "",
      subtitle: "",
      imageUrl: "",
      ctaLabel: "Shop All Products",
      ctaHref: "/products",
      secondaryCtaLabel: "",
      secondaryCtaHref: "",
      badgeText: "",
      sortOrder: bundle.heroSlides.length,
      isActive: true,
    });
    setIsHeroFormOpen(true);
    requestAnimationFrame(() => {
      heroFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const editHero = (slide: AdminHeroSlideRecord) => {
    setHeroEditId(slide.id);
    setIsHeroFormOpen(true);
    setHeroForm({
      eyebrow: slide.eyebrow ?? "",
      title: slide.title,
      hindiSubtitle: slide.hindiSubtitle ?? "",
      subtitle: slide.subtitle ?? "",
      imageUrl: slide.imageUrl,
      ctaLabel: slide.ctaLabel,
      ctaHref: slide.ctaHref,
      secondaryCtaLabel: slide.secondaryCtaLabel ?? "",
      secondaryCtaHref: slide.secondaryCtaHref ?? "",
      badgeText: slide.badgeText ?? "",
      sortOrder: slide.sortOrder,
      isActive: slide.isActive,
    });
    requestAnimationFrame(() => {
      heroFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const resetHero = () => {
    setHeroEditId(null);
    setIsHeroFormOpen(false);
    setHeroForm({
      eyebrow: "",
      title: "",
      hindiSubtitle: "",
      subtitle: "",
      imageUrl: "",
      ctaLabel: "Shop All Products",
      ctaHref: "/products",
      secondaryCtaLabel: "",
      secondaryCtaHref: "",
      badgeText: "",
      sortOrder: bundle.heroSlides.length,
      isActive: true,
    });
  };

  const submitHero = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = adminHeroSlideUpsertSchema.safeParse({
      ...heroForm,
      eyebrow: heroForm.eyebrow.trim() || null,
      hindiSubtitle: heroForm.hindiSubtitle.trim() || null,
      subtitle: heroForm.subtitle.trim() || null,
      secondaryCtaLabel: heroForm.secondaryCtaLabel.trim() || null,
      secondaryCtaHref: heroForm.secondaryCtaHref.trim() || null,
      badgeText: heroForm.badgeText.trim() || null,
    });
    if (!parsed.success) {
      showAlert("Please check the banner headline, button label, and background photo.", "Check Details");
      return;
    }
    try {
      await saveHero.mutateAsync({ id: heroEditId ?? undefined, input: parsed.data });
      resetHero();
      showAlert("Hero banner saved.", "Saved");
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Save Failed");
    }
  };

  const openNewPlaceForm = () => {
    setPlaceEditId(null);
    setPlaceForm({
      title: "",
      hindiTitle: "",
      scentLabel: "",
      description: "",
      imageUrl: "",
      linkHref: "/products",
      sortOrder: bundle.scentPlaces.length,
      isActive: true,
    });
    setIsPlaceFormOpen(true);
    requestAnimationFrame(() => {
      placeFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const editPlace = (place: AdminScentPlaceRecord) => {
    setPlaceEditId(place.id);
    setIsPlaceFormOpen(true);
    setPlaceForm({
      title: place.title,
      hindiTitle: place.hindiTitle ?? "",
      scentLabel: place.scentLabel ?? "",
      description: place.description,
      imageUrl: place.imageUrl,
      linkHref: place.linkHref,
      sortOrder: place.sortOrder,
      isActive: place.isActive,
    });
    requestAnimationFrame(() => {
      placeFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const resetPlace = () => {
    setPlaceEditId(null);
    setIsPlaceFormOpen(false);
    setPlaceForm({
      title: "",
      hindiTitle: "",
      scentLabel: "",
      description: "",
      imageUrl: "",
      linkHref: "/products",
      sortOrder: bundle.scentPlaces.length,
      isActive: true,
    });
  };

  const submitPlace = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = adminScentPlaceUpsertSchema.safeParse({
      ...placeForm,
      hindiTitle: placeForm.hindiTitle.trim() || null,
      scentLabel: placeForm.scentLabel.trim() || null,
    });
    if (!parsed.success) {
      showAlert("Please enter a place name, short description, and photo.", "Check Details");
      return;
    }
    try {
      await savePlace.mutateAsync({ id: placeEditId ?? undefined, input: parsed.data });
      resetPlace();
      showAlert("Scent place saved.", "Saved");
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Save Failed");
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <AdminTabHeader
        title="Homepage & Banners"
        description="Update your main storefront banner, top announcement bar, section headings, scent rooms, and footer links."
        actions={
          activeSub === "hero" ? (
            <button
              type="button"
              className={
                shouldShowHeroForm && bundle.heroSlides.length > 0
                  ? styles.btnSecondary
                  : styles.btnPrimary
              }
              aria-expanded={shouldShowHeroForm}
              onClick={() => {
                if (shouldShowHeroForm && bundle.heroSlides.length > 0) {
                  resetHero();
                } else {
                  openNewHeroForm();
                }
              }}
            >
              {shouldShowHeroForm && bundle.heroSlides.length > 0
                ? "Close Banner Form"
                : "+ Add Banner Slide"}
            </button>
          ) : activeSub === "places" ? (
            <button
              type="button"
              className={
                shouldShowPlaceForm && bundle.scentPlaces.length > 0
                  ? styles.btnSecondary
                  : styles.btnPrimary
              }
              aria-expanded={shouldShowPlaceForm}
              onClick={() => {
                if (shouldShowPlaceForm && bundle.scentPlaces.length > 0) {
                  resetPlace();
                } else {
                  openNewPlaceForm();
                }
              }}
            >
              {shouldShowPlaceForm && bundle.scentPlaces.length > 0
                ? "Close Space Form"
                : "+ Add Scent Space"}
            </button>
          ) : undefined
        }
      />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {[
          ["hero", "1. Main Banner"],
          ["banners", "2. Top Notice & Highlights"],
          ["sections", "3. Section Headings"],
          ["places", "4. Scent Spaces"],
          ["pillars-footer", "5. Guarantees & Footer"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={activeSub === id ? styles.btnPrimary : styles.btnSecondary}
            onClick={() => setActiveSub(id as HomepageSectionTab)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeSub === "hero" ? (
        <div style={{ display: "grid", gap: "1.25rem" }}>
          <div className={styles.tableCard}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title &amp; CTA</th>
                    <th>Active</th>
                    <th className={styles.thRight}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bundle.heroSlides.map((slide) => (
                    <tr
                      key={slide.id}
                      className={clsx(heroEditId === slide.id && styles.rowEditing)}
                    >
                      <td>
                        <AdminThumbnailCell
                          src={slide.imageUrl}
                          alt={slide.title}
                          entity="hero"
                          entityId={slide.id}
                        />
                      </td>
                      <td>
                        <strong>{slide.title}</strong>
                        <div className={styles.subText}>Button: {slide.ctaLabel}</div>
                      </td>
                      <td>{slide.isActive ? "Active" : "Hidden"}</td>
                      <td className={styles.tdRight}>
                        <AdminTableActions
                          onEdit={() => editHero(slide)}
                          onDelete={() =>
                            showConfirm(
                              "Delete this hero banner slide?",
                              () => {
                                void deleteHero.mutate(slide.id);
                                if (heroEditId === slide.id) resetHero();
                              },
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {shouldShowHeroForm ? (
            <AdminFormCard
              formRef={heroFormRef}
              isEditing={Boolean(heroEditId)}
              editingLabel={heroForm.title}
              addTitle="Add Banner Slide"
              editTitle="Edit Banner Slide"
              isSubmitting={saveHero.isPending}
              onCancel={resetHero}
              onSubmit={(e) => void submitHero(e)}
            >
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Small Top Tagline</label>
              <input
                type="text"
                className={styles.input}
                placeholder="e.g. Hand-Rolled Temple Incense"
                value={heroForm.eyebrow}
                onChange={(e) => setHeroForm({ ...heroForm, eyebrow: e.target.value })}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Main Headline *</label>
              <input
                type="text"
                className={styles.input}
                required
                value={heroForm.title}
                onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Hindi Title Accent</label>
              <input
                type="text"
                className={styles.input}
                value={heroForm.hindiSubtitle}
                onChange={(e) => setHeroForm({ ...heroForm, hindiSubtitle: e.target.value })}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Highlight Note</label>
              <input
                type="text"
                className={styles.input}
                value={heroForm.badgeText}
                onChange={(e) => setHeroForm({ ...heroForm, badgeText: e.target.value })}
              />
            </div>
            <div className={clsx(styles.field, styles.fullSpan)}>
              <label className={styles.fieldLabel}>Subtitle</label>
              <input
                type="text"
                className={styles.input}
                value={heroForm.subtitle}
                onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Button Label *</label>
              <input
                type="text"
                className={styles.input}
                required
                value={heroForm.ctaLabel}
                onChange={(e) => setHeroForm({ ...heroForm, ctaLabel: e.target.value })}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Button Link *</label>
              <input
                type="text"
                className={styles.input}
                required
                placeholder="/products"
                value={heroForm.ctaHref}
                onChange={(e) => setHeroForm({ ...heroForm, ctaHref: e.target.value })}
              />
            </div>
            <AdminImageUploader
              label="Banner Background Photo"
              required
              value={heroForm.imageUrl}
              onChange={(url) => setHeroForm({ ...heroForm, imageUrl: url })}
              entity="hero"
              entityId={heroEditId ?? "main"}
              fullWidth
            />
            <div className={clsx(styles.field, styles.fullSpan)}>
              <AdminToggleCheckbox
                label="Active"
                checked={heroForm.isActive}
                onChange={(checked) => setHeroForm({ ...heroForm, isActive: checked })}
              />
            </div>
          </AdminFormCard>
          ) : null}
        </div>
      ) : null}

      {activeSub === "banners" ? (
        <div style={{ display: "grid", gap: "1.25rem" }}>
          <div className={styles.formCard}>
            <h3 className={styles.formTitle}>Top Announcement Strip</h3>
            <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
              {bundle.announcements.map((ann) => (
                <div
                  key={ann.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 12px",
                    border: "1px solid var(--admin-border)",
                    borderRadius: 8,
                  }}
                >
                  <span>
                    {ann.badgeText ? (
                      <strong style={{ marginRight: 8 }}>[{ann.badgeText}]</strong>
                    ) : null}
                    {ann.text}
                  </span>
                  <AdminTableActions
                    onDelete={() =>
                      showConfirm("Delete announcement?", () =>
                        void deleteAnnouncement.mutate(ann.id),
                      )
                    }
                  />
                </div>
              ))}
            </div>
            <form
              className={styles.formGrid}
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = adminAnnouncementUpsertSchema.safeParse({
                  badgeText: annForm.badgeText.trim() || null,
                  text: annForm.text,
                  href: annForm.href.trim() || null,
                  sortOrder: bundle.announcements.length,
                  isActive: true,
                });
                if (!parsed.success) {
                  showAlert("Please enter notice text to display.", "Check Details");
                  return;
                }
                void saveAnnouncement
                  .mutateAsync({ input: parsed.data })
                  .then(() => setAnnForm({ badgeText: "", text: "", href: "/products", sortOrder: 0 }))
                  .catch((err) => showAlert(toAdminErrorMessage(err)));
              }}
            >
              <input
                type="text"
                className={styles.input}
                placeholder="Badge (optional, e.g. NEW)"
                value={annForm.badgeText}
                onChange={(e) => setAnnForm({ ...annForm, badgeText: e.target.value })}
              />
              <input
                type="text"
                className={styles.input}
                required
                placeholder="Announcement message…"
                value={annForm.text}
                onChange={(e) => setAnnForm({ ...annForm, text: e.target.value })}
              />
              <button type="submit" className={styles.btnPrimary}>
                + Add Announcement
              </button>
            </form>
          </div>

          <div className={styles.formCard}>
            <h3 className={styles.formTitle}>Scrolling Scent Highlight Strip</h3>
            <div style={{ display: "grid", gap: 6, marginBottom: 14 }}>
              {bundle.marqueeItems.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 12px",
                    border: "1px solid var(--admin-border)",
                    borderRadius: 8,
                  }}
                >
                  <span>
                    <span className={styles.badge} style={{ marginRight: 8 }}>
                      {MARQUEE_PLACEMENT_LABELS[m.placement]}
                    </span>
                    {m.text} {m.hindiText ? `(${m.hindiText})` : ""}
                  </span>
                  <AdminTableActions
                    onDelete={() => void deleteMarquee.mutate(m.id)}
                  />
                </div>
              ))}
            </div>
            <form
              className={styles.formGrid}
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = adminMarqueeItemUpsertSchema.safeParse({
                  placement: marqForm.placement,
                  text: marqForm.text,
                  hindiText: marqForm.hindiText.trim() || null,
                  sortOrder: bundle.marqueeItems.length,
                  isActive: true,
                });
                if (!parsed.success) return;
                void saveMarquee
                  .mutateAsync({ input: parsed.data })
                  .then(() =>
                    setMarqForm((p) => ({ ...p, text: "", hindiText: "" })),
                  );
              }}
            >
              <select
                className={styles.select}
                value={marqForm.placement}
                onChange={(e) =>
                  setMarqForm({
                    ...marqForm,
                    placement: e.target.value as AdminMarqueePlacement,
                  })
                }
              >
                {ADMIN_MARQUEE_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {MARQUEE_PLACEMENT_LABELS[p]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className={styles.input}
                required
                placeholder="Highlight text…"
                value={marqForm.text}
                onChange={(e) => setMarqForm({ ...marqForm, text: e.target.value })}
              />
              <button type="submit" className={styles.btnPrimary}>
                + Add Highlight
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {activeSub === "sections" ? (
        <div style={{ display: "grid", gap: 14 }}>
          {bundle.sections.map((section) => (
            <SectionEditorCard
              key={section.key}
              section={section}
              onSave={(input) => {
                const parsed = adminHomeSectionUpdateSchema.safeParse(input);
                if (!parsed.success) {
                  showAlert("Please enter a valid heading.", "Check Details");
                  return;
                }
                void updateSection
                  .mutateAsync({ key: section.key, input: parsed.data })
                  .then(() => showAlert("Section heading updated.", "Saved"))
                  .catch((err) => showAlert(toAdminErrorMessage(err)));
              }}
            />
          ))}
        </div>
      ) : null}

      {activeSub === "places" ? (
        <div style={{ display: "grid", gap: "1.25rem" }}>
          <div className={styles.tableCard}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Room / Space</th>
                    <th>Opens When Clicked</th>
                    <th className={styles.thRight}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bundle.scentPlaces.map((pl) => (
                    <tr
                      key={pl.id}
                      className={clsx(placeEditId === pl.id && styles.rowEditing)}
                    >
                      <td>
                        <AdminThumbnailCell
                          src={pl.imageUrl}
                          alt={pl.title}
                          entity="place"
                          entityId={pl.id}
                        />
                      </td>
                      <td>
                        <strong>{pl.title}</strong>
                        <div className={styles.subText}>{pl.scentLabel ?? pl.description}</div>
                      </td>
                      <td>
                        <code>{pl.linkHref}</code>
                      </td>
                      <td className={styles.tdRight}>
                        <AdminTableActions
                          onEdit={() => editPlace(pl)}
                          onDelete={() =>
                            showConfirm(`Delete "${pl.title}"?`, () => {
                              void deletePlace.mutate(pl.id);
                              if (placeEditId === pl.id) resetPlace();
                            })
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {shouldShowPlaceForm ? (
            <AdminFormCard
              formRef={placeFormRef}
              isEditing={Boolean(placeEditId)}
              editingLabel={placeForm.title}
              addTitle="Add Scent Place Card"
              editTitle="Edit Scent Place Card"
              isSubmitting={savePlace.isPending}
              onCancel={resetPlace}
              onSubmit={(e) => void submitPlace(e)}
            >
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Place Title *</label>
              <input
                type="text"
                className={styles.input}
                required
                value={placeForm.title}
                onChange={(e) => setPlaceForm({ ...placeForm, title: e.target.value })}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Recommended Scents</label>
              <input
                type="text"
                className={styles.input}
                value={placeForm.scentLabel}
                onChange={(e) => setPlaceForm({ ...placeForm, scentLabel: e.target.value })}
              />
            </div>
            <div className={clsx(styles.field, styles.fullSpan)}>
              <label className={styles.fieldLabel}>Description *</label>
              <input
                type="text"
                className={styles.input}
                required
                value={placeForm.description}
                onChange={(e) => setPlaceForm({ ...placeForm, description: e.target.value })}
              />
            </div>
            <div className={clsx(styles.field, styles.fullSpan)}>
              <label className={styles.fieldLabel}>Opens Category or Page *</label>
              <div className={styles.inlineActionRow}>
                <select
                  aria-label="Choose a category or storefront page"
                  className={styles.select}
                  value={
                    placeForm.linkHref === "/products" ||
                    categories.some((cat) => `/products?category=${cat.slug}` === placeForm.linkHref)
                      ? placeForm.linkHref
                      : "__custom__"
                  }
                  onChange={(e) => {
                    if (e.target.value !== "__custom__") {
                      setPlaceForm({ ...placeForm, linkHref: e.target.value });
                    }
                  }}
                >
                  <option value="/products">All Products (/products)</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={`/products?category=${cat.slug}`}>
                      Category: {cat.name}
                    </option>
                  ))}
                  <option value="__custom__">Custom link…</option>
                </select>
                <input
                  type="text"
                  className={styles.input}
                  required
                  placeholder="/products or /products?category=..."
                  value={placeForm.linkHref}
                  onChange={(e) => setPlaceForm({ ...placeForm, linkHref: e.target.value })}
                />
              </div>
              <span className={styles.fieldHint}>
                Pick a category to link straight to its filtered shelf, or enter an internal path.
              </span>
            </div>
            <AdminImageUploader
              label="Place Photograph"
              required
              value={placeForm.imageUrl}
              onChange={(url) => setPlaceForm({ ...placeForm, imageUrl: url })}
              entity="place"
              entityId={placeEditId ?? "shared"}
              fullWidth
            />
          </AdminFormCard>
          ) : null}
        </div>
      ) : null}

      {activeSub === "pillars-footer" ? (
        <div style={{ display: "grid", gap: "1.25rem" }}>
          <div className={styles.formCard}>
            <h3 className={styles.formTitle}>Purity Highlights &amp; Store Guarantees</h3>
            <div style={{ display: "grid", gap: 6, marginBottom: 14 }}>
              {bundle.trustFacts.map((fact) => (
                <div
                  key={fact.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 12px",
                    border: "1px solid var(--admin-border)",
                    borderRadius: 8,
                  }}
                >
                  <span>
                    <span className={styles.badge} style={{ marginRight: 8 }}>
                      {TRUST_PLACEMENT_LABELS[fact.placement]}
                    </span>
                    <strong>{fact.title}</strong>
                    {fact.subtitle ? ` — ${fact.subtitle}` : ""}
                  </span>
                  <AdminTableActions onDelete={() => void deleteTrust.mutate(fact.id)} />
                </div>
              ))}
            </div>
            <form
              className={styles.formGrid}
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = adminTrustFactUpsertSchema.safeParse({
                  ...trustForm,
                  subtitle: trustForm.subtitle.trim() || null,
                  sortOrder: bundle.trustFacts.length,
                  isActive: true,
                });
                if (!parsed.success) return;
                void saveTrust
                  .mutateAsync({ input: parsed.data })
                  .then(() =>
                    setTrustForm((p) => ({ ...p, title: "", subtitle: "" })),
                  );
              }}
            >
              <select
                className={styles.select}
                value={trustForm.placement}
                onChange={(e) =>
                  setTrustForm({
                    ...trustForm,
                    placement: e.target.value as AdminTrustPlacement,
                  })
                }
              >
                {ADMIN_TRUST_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {TRUST_PLACEMENT_LABELS[p]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className={styles.input}
                required
                placeholder="Title (e.g. Zero Charcoal)"
                value={trustForm.title}
                onChange={(e) => setTrustForm({ ...trustForm, title: e.target.value })}
              />
              <input
                type="text"
                className={styles.input}
                placeholder="Short subtitle…"
                value={trustForm.subtitle}
                onChange={(e) => setTrustForm({ ...trustForm, subtitle: e.target.value })}
              />
              <button type="submit" className={styles.btnPrimary}>
                + Add Highlight
              </button>
            </form>
          </div>

          <div className={styles.formCard}>
            <h3 className={styles.formTitle}>Footer Links &amp; Social Profiles</h3>
            <div style={{ display: "grid", gap: 6, marginBottom: 14 }}>
              {bundle.footerLinks.map((lnk) => (
                <div
                  key={lnk.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 12px",
                    border: "1px solid var(--admin-border)",
                    borderRadius: 8,
                  }}
                >
                  <span>
                    <span className={styles.badge} style={{ marginRight: 8 }}>
                      {lnk.columnTitle}
                    </span>
                    {lnk.label} → <code>{lnk.href}</code>
                  </span>
                  <AdminTableActions onDelete={() => void deleteFooter.mutate(lnk.id)} />
                </div>
              ))}
            </div>
            <form
              className={styles.formGrid}
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = adminFooterLinkUpsertSchema.safeParse({
                  ...footerForm,
                  sortOrder: bundle.footerLinks.length,
                  isActive: true,
                });
                if (!parsed.success) return;
                void saveFooter
                  .mutateAsync({ input: parsed.data })
                  .then(() =>
                    setFooterForm((p) => ({ ...p, label: "", href: "/products" })),
                  );
              }}
            >
              <input
                type="text"
                className={styles.input}
                required
                placeholder="Column (Shop / Support)"
                value={footerForm.columnTitle}
                onChange={(e) =>
                  setFooterForm({ ...footerForm, columnTitle: e.target.value })
                }
              />
              <input
                type="text"
                className={styles.input}
                required
                placeholder="Link Label"
                value={footerForm.label}
                onChange={(e) => setFooterForm({ ...footerForm, label: e.target.value })}
              />
              <input
                type="text"
                className={styles.input}
                required
                placeholder="/products?category=floral"
                value={footerForm.href}
                onChange={(e) => setFooterForm({ ...footerForm, href: e.target.value })}
              />
              <button type="submit" className={styles.btnPrimary}>
                + Add Footer Link
              </button>
            </form>

            <hr style={{ margin: "18px 0", borderColor: "var(--admin-border)" }} />

            <div style={{ display: "grid", gap: 6, marginBottom: 14 }}>
              {bundle.socialLinks.map((soc) => (
                <div
                  key={soc.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 12px",
                    border: "1px solid var(--admin-border)",
                    borderRadius: 8,
                  }}
                >
                  <span>
                    <span className={styles.badge} style={{ marginRight: 8 }}>
                      {SOCIAL_PLATFORM_LABELS[soc.platform]}
                    </span>
                    {soc.label} ({soc.href})
                  </span>
                  <AdminTableActions onDelete={() => void deleteSocial.mutate(soc.id)} />
                </div>
              ))}
            </div>
            <form
              className={styles.formGrid}
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = adminSocialLinkUpsertSchema.safeParse({
                  ...socialForm,
                  sortOrder: bundle.socialLinks.length,
                  isActive: true,
                });
                if (!parsed.success) return;
                void saveSocial
                  .mutateAsync({ input: parsed.data })
                  .then(() =>
                    setSocialForm((p) => ({ ...p, label: "", href: "" })),
                  );
              }}
            >
              <select
                className={styles.select}
                value={socialForm.platform}
                onChange={(e) =>
                  setSocialForm({
                    ...socialForm,
                    platform: e.target.value as AdminSocialPlatform,
                  })
                }
              >
                {ADMIN_SOCIAL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {SOCIAL_PLATFORM_LABELS[p]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className={styles.input}
                required
                placeholder="Display Name"
                value={socialForm.label}
                onChange={(e) => setSocialForm({ ...socialForm, label: e.target.value })}
              />
              <input
                type="url"
                className={styles.input}
                required
                placeholder="https://instagram.com/..."
                value={socialForm.href}
                onChange={(e) => setSocialForm({ ...socialForm, href: e.target.value })}
              />
              <button type="submit" className={styles.btnPrimary}>
                + Add Social Link
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const SECTION_FRIENDLY_NAMES: Record<string, string> = {
  bestsellers: "Homepage — Bestsellers Section",
  categories: "Homepage — Shop by Category",
  places: "Homepage — Scent Spaces",
  craft: "Homepage — Pure Craft Story",
  voices: "Homepage — Customer Stories",
  products_catalog: "Products Catalog Page Header",
  cart_empty: "Empty Shopping Bag Message",
};

function SectionEditorCard({
  section,
  onSave,
}: {
  section: AdminHomeSectionRecord;
  onSave: (input: {
    eyebrow: string | null;
    heading: string;
    hindiHeading: string | null;
    subtitle: string | null;
    ctaLabel: string | null;
    ctaHref: string | null;
    isVisible: boolean;
  }) => void;
}) {
  const [draft, setDraft] = useState({
    eyebrow: section.eyebrow ?? "",
    heading: section.heading,
    hindiHeading: section.hindiHeading ?? "",
    subtitle: section.subtitle ?? "",
    ctaLabel: section.ctaLabel ?? "",
    ctaHref: section.ctaHref ?? "",
    isVisible: section.isVisible,
  });

  return (
    <form
      className={styles.formCard}
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          eyebrow: draft.eyebrow.trim() || null,
          heading: draft.heading,
          hindiHeading: draft.hindiHeading.trim() || null,
          subtitle: draft.subtitle.trim() || null,
          ctaLabel: draft.ctaLabel.trim() || null,
          ctaHref: draft.ctaHref.trim() || null,
          isVisible: draft.isVisible,
        });
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <h4 style={{ margin: 0 }}>
          {SECTION_FRIENDLY_NAMES[section.key] ?? `Store Section: ${section.key.replace(/_/g, " ")}`}
        </h4>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <AdminToggleCheckbox
            label="Visible"
            checked={draft.isVisible}
            onChange={(checked) => setDraft({ ...draft, isVisible: checked })}
          />
          <button type="submit" className={styles.btnPrimary}>
            Save
          </button>
        </div>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Top Tagline (Optional)</label>
          <input
            type="text"
            className={styles.input}
            value={draft.eyebrow}
            onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Heading *</label>
          <input
            type="text"
            className={styles.input}
            required
            value={draft.heading}
            onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Hindi Sub-heading</label>
          <input
            type="text"
            className={styles.input}
            value={draft.hindiHeading}
            onChange={(e) => setDraft({ ...draft, hindiHeading: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Subtitle</label>
          <input
            type="text"
            className={styles.input}
            value={draft.subtitle}
            onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Button Label</label>
          <input
            type="text"
            className={styles.input}
            value={draft.ctaLabel}
            onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Button Link</label>
          <input
            type="text"
            className={styles.input}
            value={draft.ctaHref}
            onChange={(e) => setDraft({ ...draft, ctaHref: e.target.value })}
          />
        </div>
      </div>
    </form>
  );
}

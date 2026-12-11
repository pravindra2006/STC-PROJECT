import {
  OFFER_TYPES,
  OPTION_GROUP_PLACEMENTS,
  type AdminOfferDetail,
  type AdminOfferSummary,
  type AdminOptionGroup,
  type AdminProductSummary,
  type OfferFreeGiftInput,
  type OfferOptionGroupInput,
  type OfferProductInput,
  type OfferValueRowInput,
  type UpsertOfferInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { HouseOfferSection } from "@/features/landing";
import { OffersTray } from "@/features/offers";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  useAdminOfferDetail,
  useAdminOffers,
  useAdminOptions,
  useAdminProducts,
  useOfferMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { OFFER_TYPE_META, OPTION_PLACEMENT_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { formatInr, toSlug } from "../../utils/slug";
import { PlusIcon, TrashIcon } from "../AdminIcons";
import {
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

type OfferType = (typeof OFFER_TYPES)[number];
type OptionGroupPlacement = (typeof OPTION_GROUP_PLACEMENTS)[number];
type OfferEditorSubTab = "basics" | "copy" | "items" | "value";

export function OffersTab({
  showAlert,
  showConfirm,
  onNavigateTab,
}: AdminTabFeedbackProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [offerTypeFilter, setOfferTypeFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminOffers({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    offerType: offerTypeFilter || undefined,
    isActive: activeFilter || undefined,
  });
  const { data: productsData } = useAdminProducts({});
  const { data: optionsData } = useAdminOptions();
  const products = useMemo(() => productsData?.items ?? [], [productsData?.items]);
  const optionGroups = useMemo(() => optionsData?.items ?? [], [optionsData?.items]);

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFormSeq, setNewFormSeq] = useState(0);
  const { data: editingDetail } = useAdminOfferDetail(editingId);
  const { quickPatch, remove } = useOfferMutations();

  const resetToNew = () => {
    setEditingId(null);
    setNewFormSeq((n) => n + 1);
  };

  const handleEdit = (offer: AdminOfferSummary) => {
    setEditingId(offer.id);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (offer: AdminOfferSummary) => {
    showConfirm(
      `Delete offer "${offer.name}"?`,
      () => {
        remove.mutate(offer.id, {
          onSuccess: () => {
            if (editingId === offer.id) resetToNew();
            showAlert("Offer deleted.", "Deleted");
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Delete Failed"),
        });
      },
      "Delete Offer",
    );
  };

  const items = data?.items ?? [];
  const total = data?.meta?.total ?? items.length;

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Offers & Build-a-Box Campaigns"
        description="Configure Any-3 box builders, curated combo deals, complimentary gifts, and savings breakdown tables."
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
            <span>New Offer</span>
          </button>
        }
      />

      <AdminSectionGuide
        title="How Offer Campaigns work on the storefront"
        summary="Offers power dedicated combo builders (e.g. 'Pick Any 3 Incense Packs for ₹1,099') and Homepage House Offer sections."
        steps={[
          "1. Pricing & Rules: Choose Build-a-Box vs Curated Combo, set bundle price, and pick how many slots shoppers fill.",
          "2. Products & Gifts: Add the eligible products customers can choose from, plus any automatic Free Gifts.",
          "3. Filters & Savings: Attach scent filters from Filters & Attributes and itemized MRP savings rows.",
        ]}
        actionLabel={onNavigateTab ? "Manage Scent Filters ->" : undefined}
        onAction={onNavigateTab ? () => onNavigateTab("options") : undefined}
      />

      <div className={s.controlBar}>
        <input
          type="text"
          className={s.searchInput}
          placeholder="Search offers by name or URL slug..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={s.selectFilter}
          value={offerTypeFilter}
          onChange={(e) => {
            setOfferTypeFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Campaign Styles</option>
          {OFFER_TYPES.map((t) => (
            <option key={t} value={t}>
              {OFFER_TYPE_META[t].label}
            </option>
          ))}
        </select>
        <select
          className={s.selectFilter}
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Paused Only</option>
        </select>
      </div>

      <div className={s.tableContainer}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Hero</th>
              <th>Offer</th>
              <th>Campaign Style</th>
              <th>Price</th>
              <th>Slots / Picks</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <AdminTableSkeleton
                rows={4}
                columns={["thumb", "title", "badge", "title", "text", "badge", "actions"]}
              />
            ) : items.length > 0 ? (
              items.map((offer) => (
                <tr
                  key={offer.id}
                  className={editingId === offer.id ? s.editingRow : undefined}
                >
                  <td>
                    <AdminThumbnailCell
                      src={offer.heroImageUrl}
                      alt={offer.name}
                      entity="offers"
                      entityId={offer.id}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{offer.name}</div>
                    <div className={s.fieldHint}>/pages/{offer.slug}</div>
                  </td>
                  <td>
                    <span className={clsx(s.badge, s.badgeGold)}>
                      {OFFER_TYPE_META[offer.offerType].label}
                    </span>
                  </td>
                  <td>
                    <strong>{formatInr(offer.offerPrice)}</strong>
                    {offer.compareAtPrice ? (
                      <div
                        className={s.fieldHint}
                        style={{ textDecoration: "line-through" }}
                      >
                        {formatInr(offer.compareAtPrice)}
                      </div>
                    ) : null}
                  </td>
                  <td>
                    {offer.requiredSlots} slots &middot; {offer.productCount ?? 0}{" "}
                    products &middot; {offer.freeGiftCount ?? 0} gifts
                  </td>
                  <td>
                    <button
                      type="button"
                      className={clsx(s.quickToggle, offer.isActive && s.quickToggleOn)}
                      onClick={() =>
                        quickPatch.mutate({ id: offer.id, isActive: !offer.isActive })
                      }
                    >
                      {offer.isActive ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td>
                    <AdminTableActions
                      onEdit={() => handleEdit(offer)}
                      onDelete={() => handleDelete(offer)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7}>
                  <AdminEmptyState title="No offers found" />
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
            <p className={s.fieldHint}>Loading offer campaign details...</p>
          </div>
        ) : (
          <OfferEditorForm
            key={
              editingDetail && editingId
                ? `${editingDetail.id}:${editingDetail.updatedAt}`
                : `new:${newFormSeq}`
            }
            initialDetail={editingId ? editingDetail : undefined}
            products={products}
            optionGroups={optionGroups}
            showAlert={showAlert}
            onReset={resetToNew}
          />
        )}
      </div>
    </div>
  );
}

function OfferEditorForm({
  initialDetail,
  products,
  optionGroups,
  showAlert,
  onReset,
}: {
  initialDetail?: AdminOfferDetail;
  products: AdminProductSummary[];
  optionGroups: AdminOptionGroup[];
  showAlert: AdminTabFeedbackProps["showAlert"];
  onReset: () => void;
}) {
  const editingId = initialDetail?.id ?? null;
  const [formEntityId] = useState<string>(() => initialDetail?.id ?? crypto.randomUUID());
  const [editorSubTab, setEditorSubTab] = useState<OfferEditorSubTab>("basics");
  const { create, update } = useOfferMutations();

  const [slugTouched, setSlugTouched] = useState(() => Boolean(initialDetail));
  const [name, setName] = useState(() => initialDetail?.name ?? "");
  const [slug, setSlug] = useState(() => initialDetail?.slug ?? "");
  const [offerType, setOfferType] = useState<OfferType>(
    () => initialDetail?.offerType ?? "BUILD_A_BOX",
  );
  const [eyebrow, setEyebrow] = useState(() => initialDetail?.eyebrow ?? "");
  const [tagText, setTagText] = useState(() => initialDetail?.tagText ?? "");
  const [headlineEmpty, setHeadlineEmpty] = useState(
    () => initialDetail?.headlineEmpty ?? "",
  );
  const [headlineInProgress, setHeadlineInProgress] = useState(
    () => initialDetail?.headlineInProgress ?? "",
  );
  const [headlineComplete, setHeadlineComplete] = useState(
    () => initialDetail?.headlineComplete ?? "",
  );
  const [emblemTag, setEmblemTag] = useState(() => initialDetail?.emblemTag ?? "");
  const [subtitle, setSubtitle] = useState(() => initialDetail?.subtitle ?? "");
  const [description, setDescription] = useState(() => initialDetail?.description ?? "");
  const [hangingTagTitle, setHangingTagTitle] = useState(
    () => initialDetail?.hangingTagTitle ?? "",
  );
  const [hangingTagSubtitle, setHangingTagSubtitle] = useState(
    () => initialDetail?.hangingTagSubtitle ?? "",
  );
  const [desktopGiftHighlight, setDesktopGiftHighlight] = useState(
    () => initialDetail?.desktopGiftHighlight ?? "",
  );
  const [heroImageUrl, setHeroImageUrl] = useState(
    () => initialDetail?.heroImageUrl ?? "",
  );
  const [heroImageAlt, setHeroImageAlt] = useState(
    () => initialDetail?.heroImageAlt ?? "",
  );
  const [backLinkLabel, setBackLinkLabel] = useState(
    () => initialDetail?.backLinkLabel ?? "",
  );
  const [backLinkHref, setBackLinkHref] = useState(
    () => initialDetail?.backLinkHref ?? "",
  );
  const [requiredSlots, setRequiredSlots] = useState(
    () => initialDetail?.requiredSlots ?? 3,
  );
  const [allowDuplicatePicks, setAllowDuplicatePicks] = useState(
    () => initialDetail?.allowDuplicatePicks ?? true,
  );
  const [offerPrice, setOfferPrice] = useState(() => initialDetail?.offerPrice ?? 1099);
  const [compareAtPrice, setCompareAtPrice] = useState<string>(
    () => initialDetail?.compareAtPrice?.toString() ?? (initialDetail ? "" : "1797"),
  );
  const [prepaidPrice, setPrepaidPrice] = useState<string>(
    () => initialDetail?.prepaidPrice?.toString() ?? "",
  );
  const [unitPriceText, setUnitPriceText] = useState(
    () => initialDetail?.unitPriceText ?? "",
  );
  const [unitSummaryText, setUnitSummaryText] = useState(
    () => initialDetail?.unitSummaryText ?? "",
  );
  const [valueSummaryHeading, setValueSummaryHeading] = useState(
    () => initialDetail?.valueSummaryHeading ?? "",
  );
  const [valueSummaryFootnote, setValueSummaryFootnote] = useState(
    () => initialDetail?.valueSummaryFootnote ?? "",
  );
  const [ctaLabel, setCtaLabel] = useState(() => initialDetail?.ctaLabel ?? "");
  const [seoTitle, setSeoTitle] = useState(() => initialDetail?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    () => initialDetail?.seoDescription ?? "",
  );
  const [isActive, setIsActive] = useState(() => initialDetail?.isActive ?? true);
  const [sortOrder, setSortOrder] = useState(() => initialDetail?.sortOrder ?? 0);

  const [eligibleProducts, setEligibleProducts] = useState<OfferProductInput[]>(() =>
    initialDetail
      ? initialDetail.products.map((p) => ({
          productId: p.productId,
          variantId: p.variantId ?? "",
          badgeOverride: p.badgeOverride ?? "",
          sortOrder: p.sortOrder,
        }))
      : [],
  );
  const [freeGifts, setFreeGifts] = useState<OfferFreeGiftInput[]>(() =>
    initialDetail
      ? initialDetail.freeGifts.map((fg) => ({
          productId: fg.productId ?? "",
          title: fg.title,
          subtitle: fg.subtitle ?? "",
          badgeText: fg.badgeText,
          quantity: fg.quantity,
          imageUrl: fg.imageUrl,
          imageAlt: fg.imageAlt ?? "",
          sortOrder: fg.sortOrder,
        }))
      : [],
  );
  const [valueRows, setValueRows] = useState<OfferValueRowInput[]>(() =>
    initialDetail
      ? initialDetail.valueRows.map((vr) => ({
          label: vr.label,
          value: vr.value,
          isEmphasis: vr.isEmphasis,
          sortOrder: vr.sortOrder,
        }))
      : [],
  );
  const [boundOptionGroups, setBoundOptionGroups] = useState<OfferOptionGroupInput[]>(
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      showAlert("Offer Name and URL Slug are required.", "Validation Error");
      setEditorSubTab("basics");
      return;
    }

    const payload: UpsertOfferInput = {
      slug: slug.trim().toLowerCase(),
      name: name.trim(),
      offerType,
      eyebrow: eyebrow.trim() || null,
      tagText: tagText.trim() || null,
      headlineEmpty: headlineEmpty.trim() || null,
      headlineInProgress: headlineInProgress.trim() || null,
      headlineComplete: headlineComplete.trim() || null,
      emblemTag: emblemTag.trim() || null,
      subtitle: subtitle.trim() || null,
      description: description.trim() || null,
      hangingTagTitle: hangingTagTitle.trim() || null,
      hangingTagSubtitle: hangingTagSubtitle.trim() || null,
      desktopGiftHighlight: desktopGiftHighlight.trim() || null,
      heroImageUrl: heroImageUrl.trim() || null,
      heroImageAlt: heroImageAlt.trim() || null,
      backLinkLabel: backLinkLabel.trim() || null,
      backLinkHref: backLinkHref.trim() || null,
      requiredSlots: Number(requiredSlots) || 1,
      allowDuplicatePicks,
      offerPrice: Number(offerPrice) || 0,
      compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice) : null,
      prepaidPrice: prepaidPrice.trim() ? Number(prepaidPrice) : null,
      unitPriceText: unitPriceText.trim() || null,
      unitSummaryText: unitSummaryText.trim() || null,
      valueSummaryHeading: valueSummaryHeading.trim() || null,
      valueSummaryFootnote: valueSummaryFootnote.trim() || null,
      ctaLabel: ctaLabel.trim() || null,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      isActive,
      sortOrder: Number(sortOrder) || 0,
      products: eligibleProducts.filter((p) => Boolean(p.productId)),
      freeGifts: freeGifts.filter(
        (fg) => fg.title.trim().length > 0 && fg.imageUrl.trim().length > 0,
      ),
      valueRows: valueRows.filter(
        (vr) => vr.label.trim().length > 0 && vr.value.trim().length > 0,
      ),
      optionGroups: boundOptionGroups.filter((og) => Boolean(og.optionGroupId)),
    };

    if (editingId) {
      update.mutate(
        { id: editingId, body: payload },
        {
          onSuccess: () => {
            showAlert("Offer updated successfully.", "Saved");
            onReset();
          },
          onError: (err) => showAlert(toAdminErrorMessage(err), "Update Failed"),
        },
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          showAlert("Offer created successfully.", "Created");
          onReset();
        },
        onError: (err) => showAlert(toAdminErrorMessage(err), "Create Failed"),
      });
    }
  };

  const resolvedHeroImg = heroImageUrl
    ? resolveDisplayMediaUrl(heroImageUrl, "offers", formEntityId)
    : "";
  const resolvedGift1Img = freeGifts[0]?.imageUrl
    ? resolveDisplayMediaUrl(freeGifts[0].imageUrl, "offers", formEntityId)
    : undefined;
  const resolvedGift2Img = freeGifts[1]?.imageUrl
    ? resolveDisplayMediaUrl(freeGifts[1].imageUrl, "offers", formEntityId)
    : undefined;

  return (
    <AdminFormCard
      isEditing={Boolean(editingId)}
      editingLabel={name}
      addTitle="Create Offer Campaign"
      editTitle="Edit Offer Campaign"
      isSubmitting={create.isPending || update.isPending}
      onCancel={onReset}
      onSubmit={handleSubmit}
      preview={
        <div className={s.storePreviewFrame}>
          {offerType === "BUILD_A_BOX" ? (
            <div className={s.storePreviewPad}>
              <div className={s.fieldHint} style={{ marginBottom: "0.55rem" }}>
                Live Sticky Build-a-Box Tray Preview ({requiredSlots || 1} slots &middot;{" "}
                {formatInr(offerPrice || 0)})
              </div>
              <OffersTray
                previewMode
                picks={[]}
                message=""
                onRemoveAt={() => {}}
                onEmptySlotClick={() => {}}
                onPrimaryAction={() => {}}
                config={{
                  requiredSlots: Number(requiredSlots) || 3,
                  freeAttarImage: resolvedGift1Img,
                  freeStandsImage: resolvedGift2Img,
                  freeAttarAlt:
                    freeGifts[0]?.imageAlt ||
                    freeGifts[0]?.title ||
                    "Complimentary gift 1",
                  freeStandsAlt:
                    freeGifts[1]?.imageAlt ||
                    freeGifts[1]?.title ||
                    "Complimentary gift 2",
                  ctaLabel: ctaLabel.trim() || "Review Box in Cart",
                  headlineEmpty: headlineEmpty.trim() || null,
                  headlineComplete: headlineComplete.trim() || null,
                }}
              />
            </div>
          ) : (
            <HouseOfferSection
              previewMode
              pill={tagText.trim() || eyebrow.trim() || OFFER_TYPE_META[offerType].label}
              headingLines={[name.trim() || "Featured House Offer"]}
              description={
                description.trim() ||
                subtitle.trim() ||
                "Bundle pricing & complimentary sacred gifts appear automatically at checkout."
              }
              stats={
                valueRows.length > 0
                  ? valueRows.slice(0, 3).map((r) => ({ value: r.value, label: r.label }))
                  : [
                      { value: formatInr(offerPrice || 0), label: "Offer price" },
                      {
                        value: `${eligibleProducts.length}`,
                        label: "Eligible packs",
                      },
                    ]
              }
              imageUrl={resolvedHeroImg || undefined}
              imageAlt={heroImageAlt.trim() || name.trim() || "Offer preview"}
              ctaLabel={ctaLabel.trim() || "Explore Offer"}
              ctaHref={`/pages/${slug || "offer"}`}
              note={desktopGiftHighlight.trim() || unitSummaryText.trim() || undefined}
            />
          )}
        </div>
      }
    >
      <div className={clsx(s.subTabs, s.fullSpan)} role="tablist">
        {(
          [
            ["basics", "1. Pricing & Style"],
            ["copy", "2. Headlines & Artwork"],
            [
              "items",
              `3. Products & Gifts (${eligibleProducts.length + freeGifts.length})`,
            ],
            [
              "value",
              `4. Savings & Filters (${valueRows.length + boundOptionGroups.length})`,
            ],
          ] as Array<[OfferEditorSubTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={editorSubTab === id}
            className={clsx(s.subTabBtn, editorSubTab === id && s.subTabActive)}
            onClick={() => setEditorSubTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {editorSubTab === "basics" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Campaign Name *</label>
            <input
              type="text"
              className={s.input}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId && !slugTouched) setSlug(toSlug(e.target.value));
              }}
              placeholder="e.g. Any 3 Sacred Scents for ₹1,099"
              required
            />
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>URL Slug *</label>
            <input
              type="text"
              className={s.input}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="any-3-for-1099"
              required
            />
          </div>

          <div className={clsx(s.field, s.fullSpan)}>
            <label className={s.fieldLabel}>Campaign Style</label>
            <div className={s.choiceCardGrid}>
              {OFFER_TYPES.map((t) => {
                const meta = OFFER_TYPE_META[t];
                const active = offerType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    className={clsx(s.choiceCard, active && s.choiceCardActive)}
                    onClick={() => setOfferType(t)}
                  >
                    <span className={s.choiceCardTitle}>{meta.label}</span>
                    <span className={s.choiceCardDesc}>{meta.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Offer Price (₹) *</label>
            <input
              type="number"
              className={s.input}
              value={offerPrice}
              onChange={(e) => setOfferPrice(Number(e.target.value))}
              required
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Original / Compare-At MRP (₹)</label>
            <input
              type="number"
              className={s.input}
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Prepaid Price (₹)</label>
            <input
              type="number"
              className={s.input}
              value={prepaidPrice}
              onChange={(e) => setPrepaidPrice(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Required Box Slots</label>
            <input
              type="number"
              min={1}
              className={s.input}
              value={requiredSlots}
              onChange={(e) => setRequiredSlots(Number(e.target.value))}
            />
            <span className={s.fieldHint}>
              How many items a shopper must pick to unlock this offer.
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

          <div className={clsx(s.checkboxGroup, s.fullSpan)}>
            <AdminToggleCheckbox
              label="Allow choosing the same scent more than once"
              checked={allowDuplicatePicks}
              onChange={setAllowDuplicatePicks}
            />
            <AdminToggleCheckbox
              label="Campaign Active on Storefront"
              checked={isActive}
              onChange={setIsActive}
            />
          </div>
        </>
      ) : null}

      {editorSubTab === "copy" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Tray Prompt (Before First Pick)</label>
            <input
              type="text"
              className={s.input}
              value={headlineEmpty}
              onChange={(e) => setHeadlineEmpty(e.target.value)}
              placeholder="Pick 3 packs to unlock free attar + stands"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Tray Prompt (While Building)</label>
            <input
              type="text"
              className={s.input}
              value={headlineInProgress}
              onChange={(e) => setHeadlineInProgress(e.target.value)}
              placeholder="Almost there — keep adding!"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Tray Message (Box Full)</label>
            <input
              type="text"
              className={s.input}
              value={headlineComplete}
              onChange={(e) => setHeadlineComplete(e.target.value)}
              placeholder="Your free attar spray is in!"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Primary CTA Button Label</label>
            <input
              type="text"
              className={s.input}
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Review in Cart"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Small Eyebrow Label</label>
            <input
              type="text"
              className={s.input}
              value={eyebrow}
              onChange={(e) => setEyebrow(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Highlight Tag</label>
            <input
              type="text"
              className={s.input}
              value={tagText}
              onChange={(e) => setTagText(e.target.value)}
              placeholder="Limited Festive Offer"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Emblem Pill</label>
            <input
              type="text"
              className={s.input}
              value={emblemTag}
              onChange={(e) => setEmblemTag(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Subtitle</label>
            <input
              type="text"
              className={s.input}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>
          <div className={clsx(s.field, s.fullSpan)}>
            <label className={s.fieldLabel}>Full Offer Description</label>
            <textarea
              className={s.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Hanging Tag Title</label>
            <input
              type="text"
              className={s.input}
              value={hangingTagTitle}
              onChange={(e) => setHangingTagTitle(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Hanging Tag Subtitle</label>
            <input
              type="text"
              className={s.input}
              value={hangingTagSubtitle}
              onChange={(e) => setHangingTagSubtitle(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Unit Price Text</label>
            <input
              type="text"
              className={s.input}
              value={unitPriceText}
              onChange={(e) => setUnitPriceText(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Unit Summary Text</label>
            <input
              type="text"
              className={s.input}
              value={unitSummaryText}
              onChange={(e) => setUnitSummaryText(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Back Link Label</label>
            <input
              type="text"
              className={s.input}
              value={backLinkLabel}
              onChange={(e) => setBackLinkLabel(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Back Link Href</label>
            <input
              type="text"
              className={s.input}
              value={backLinkHref}
              onChange={(e) => setBackLinkHref(e.target.value)}
            />
          </div>
          <div className={clsx(s.field, s.fullSpan)}>
            <label className={s.fieldLabel}>Desktop Gift Highlight Banner</label>
            <input
              type="text"
              className={s.input}
              value={desktopGiftHighlight}
              onChange={(e) => setDesktopGiftHighlight(e.target.value)}
            />
          </div>
          <AdminImageUploader
            label="Offer Hero Image"
            value={heroImageUrl}
            onChange={setHeroImageUrl}
            entity="offers"
            entityId={formEntityId}
            fullWidth
          />
          <div className={s.field}>
            <label className={s.fieldLabel}>Hero Image Alt</label>
            <input
              type="text"
              className={s.input}
              value={heroImageAlt}
              onChange={(e) => setHeroImageAlt(e.target.value)}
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
            <input
              type="text"
              className={s.input}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
        </>
      ) : null}

      {editorSubTab === "items" ? (
        <>
          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>
                Eligible Products Customers Can Pick ({eligibleProducts.length})
              </h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setEligibleProducts((prev) => [
                    ...prev,
                    {
                      productId: products[0]?.id ?? "",
                      variantId: "",
                      badgeOverride: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Eligible Product</span>
              </button>
            </div>
            <div className={s.builderList}>
              {eligibleProducts.map((ep, idx) => (
                <div key={`${ep.productId}-${idx}`} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Product</label>
                    <select
                      className={s.select}
                      value={ep.productId}
                      onChange={(e) =>
                        setEligibleProducts((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, productId: e.target.value } : row,
                          ),
                        )
                      }
                    >
                      <option value="">Select product...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Badge Override</label>
                    <input
                      type="text"
                      className={s.input}
                      value={ep.badgeOverride ?? ""}
                      onChange={(e) =>
                        setEligibleProducts((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, badgeOverride: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Sort Order</label>
                    <input
                      type="number"
                      className={s.input}
                      value={ep.sortOrder}
                      onChange={(e) =>
                        setEligibleProducts((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, sortOrder: Number(e.target.value) }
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
                        setEligibleProducts((prev) => prev.filter((_, i) => i !== idx))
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
              <h4 className={s.formSectionTitle}>
                Complimentary Free Gifts ({freeGifts.length})
              </h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setFreeGifts((prev) => [
                    ...prev,
                    {
                      title: "",
                      subtitle: "",
                      badgeText: "Free",
                      quantity: 1,
                      imageUrl: "",
                      imageAlt: "",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Free Gift</span>
              </button>
            </div>
            <div className={s.builderList}>
              {freeGifts.map((fg, idx) => (
                <div key={idx} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Gift Title *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={fg.title}
                      onChange={(e) =>
                        setFreeGifts((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, title: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Badge Text</label>
                    <input
                      type="text"
                      className={s.input}
                      value={fg.badgeText}
                      onChange={(e) =>
                        setFreeGifts((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, badgeText: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Quantity</label>
                    <input
                      type="number"
                      min={1}
                      className={s.input}
                      value={fg.quantity}
                      onChange={(e) =>
                        setFreeGifts((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, quantity: Number(e.target.value) }
                              : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.fullSpan}>
                    <AdminImageUploader
                      label="Gift Image *"
                      value={fg.imageUrl}
                      onChange={(url) =>
                        setFreeGifts((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, imageUrl: url } : row,
                          ),
                        )
                      }
                      entity="offers"
                      entityId={formEntityId}
                    />
                  </div>
                  <div className={clsx(s.builderRowActions, s.fullSpan)}>
                    <button
                      type="button"
                      className={clsx(s.btnAction, s.btnDelete)}
                      onClick={() =>
                        setFreeGifts((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <TrashIcon size={13} />
                      <span>Remove Gift</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {editorSubTab === "value" ? (
        <>
          <div className={s.field}>
            <label className={s.fieldLabel}>Value Summary Heading</label>
            <input
              type="text"
              className={s.input}
              value={valueSummaryHeading}
              onChange={(e) => setValueSummaryHeading(e.target.value)}
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Value Summary Footnote</label>
            <input
              type="text"
              className={s.input}
              value={valueSummaryFootnote}
              onChange={(e) => setValueSummaryFootnote(e.target.value)}
            />
          </div>

          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <h4 className={s.formSectionTitle}>
                Savings Breakdown Rows ({valueRows.length})
              </h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setValueRows((prev) => [
                    ...prev,
                    { label: "", value: "", isEmphasis: false, sortOrder: prev.length },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Add Savings Row</span>
              </button>
            </div>
            <div className={s.builderList}>
              {valueRows.map((vr, idx) => (
                <div key={idx} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Item / Label *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={vr.label}
                      onChange={(e) =>
                        setValueRows((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Price / Savings Value *</label>
                    <input
                      type="text"
                      className={s.input}
                      value={vr.value}
                      onChange={(e) =>
                        setValueRows((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, value: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <AdminToggleCheckbox
                      label="Highlight Total Row"
                      checked={vr.isEmphasis}
                      onChange={(checked) =>
                        setValueRows((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, isEmphasis: checked } : row,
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
                        setValueRows((prev) => prev.filter((_, i) => i !== idx))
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
              <h4 className={s.formSectionTitle}>
                Attached Scent Filter Bars ({boundOptionGroups.length})
              </h4>
              <button
                type="button"
                className={s.btnSecondary}
                onClick={() =>
                  setBoundOptionGroups((prev) => [
                    ...prev,
                    {
                      optionGroupId: optionGroups[0]?.id ?? "",
                      placement: "FILTER_BAR",
                      includeAllOption: false,
                      allOptionLabel: "All",
                      sortOrder: prev.length,
                    },
                  ])
                }
              >
                <PlusIcon size={14} />
                <span>Attach Attribute Group</span>
              </button>
            </div>
            <div className={s.builderList}>
              {boundOptionGroups.map((og, idx) => (
                <div key={idx} className={s.builderRow}>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Attribute Group</label>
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
                      <option value="">Select...</option>
                      {optionGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel}>Where Shown</label>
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
                    <AdminToggleCheckbox
                      label="Include 'All' reset pill"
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
        </>
      ) : null}
    </AdminFormCard>
  );
}

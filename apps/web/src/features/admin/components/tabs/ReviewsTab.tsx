import {
  formatDate,
  REVIEW_PLACEMENTS,
  type AdminReview,
  type UpsertReviewInput,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { TestimonialQuoteCard } from "@/features/landing";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useAdminOffers,
  useAdminProducts,
  useAdminReviews,
  useReviewMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { REVIEW_PLACEMENT_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { PlusIcon } from "../AdminIcons";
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

type PlacementValue = (typeof REVIEW_PLACEMENTS)[number];

export function ReviewsTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [placementFilter, setPlacementFilter] = useState<"" | PlacementValue>("");
  const [approvedFilter, setApprovedFilter] = useState<"" | "true" | "false">("");
  const [featuredFilter, setFeaturedFilter] = useState<"" | "true" | "false">("");
  const [productFilter, setProductFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);

  const [lightboxPhoto, setLightboxPhoto] = useState<{ url: string; alt: string } | null>(
    null,
  );

  const { data, isLoading } = useAdminReviews({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    placement: placementFilter || undefined,
    approved: approvedFilter || undefined,
    featured: featuredFilter || undefined,
    productId: productFilter || undefined,
    categoryId: categoryFilter || undefined,
  });

  const { data: productsData } = useAdminProducts({ limit: 100 });
  const { data: categoriesData } = useAdminCategories({ limit: 100 });
  const { data: offersData } = useAdminOffers({ limit: 100 });

  const reviews = useMemo(() => data?.items ?? [], [data?.items]);
  const meta = data?.meta ?? null;
  const products = useMemo(() => productsData?.items ?? [], [productsData?.items]);
  const categories = useMemo(() => categoriesData?.items ?? [], [categoriesData?.items]);
  const offers = useMemo(() => offersData?.items ?? [], [offersData?.items]);

  const { create, update, quickPatch, remove } = useReviewMutations();

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reviewEntityId, setReviewEntityId] = useState<string>(() => crypto.randomUUID());

  const [productId, setProductId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [offerId, setOfferId] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorInitial, setAuthorInitial] = useState("");
  const [authorRole, setAuthorRole] = useState("Verified buyer");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoAlt, setPhotoAlt] = useState("");
  const [productLabel, setProductLabel] = useState("");
  const [reviewDateLabel, setReviewDateLabel] = useState("");
  const [placements, setPlacements] = useState<PlacementValue[]>(["PRODUCT_REVIEWS"]);
  const [isVerified, setIsVerified] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isApproved, setIsApproved] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  const resetForm = () => {
    setEditingId(null);
    setReviewEntityId(crypto.randomUUID());
    setProductId("");
    setCategoryId("");
    setOfferId("");
    setAuthorName("");
    setAuthorInitial("");
    setAuthorRole("Verified buyer");
    setRating(5);
    setQuote("");
    setPhotoUrl("");
    setPhotoAlt("");
    setProductLabel("");
    setReviewDateLabel("");
    setPlacements(["PRODUCT_REVIEWS"]);
    setIsVerified(true);
    setIsFeatured(false);
    setIsApproved(true);
    setSortOrder(0);
  };

  const handleEdit = (review: AdminReview) => {
    setEditingId(review.id);
    setReviewEntityId(review.id);
    setProductId(review.productId ?? "");
    setCategoryId(review.categoryId ?? "");
    setOfferId(review.offerId ?? "");
    setAuthorName(review.authorName);
    setAuthorInitial(review.authorInitial ?? "");
    setAuthorRole(review.authorRole);
    setRating(review.rating);
    setQuote(review.quote);
    setPhotoUrl(review.photoUrl ?? "");
    setPhotoAlt(review.photoAlt ?? "");
    setProductLabel(review.productLabel ?? "");
    setReviewDateLabel(review.reviewDateLabel ?? "");
    setPlacements(review.placements.length > 0 ? review.placements : ["PRODUCT_REVIEWS"]);
    setIsVerified(review.isVerified);
    setIsFeatured(review.isFeatured);
    setIsApproved(review.isApproved);
    setSortOrder(review.sortOrder);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const togglePlacement = (p: PlacementValue, checked: boolean) => {
    setPlacements((prev) => {
      if (checked) {
        return prev.includes(p) ? prev : [...prev, p];
      }
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item !== p);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !quote.trim()) {
      showAlert("Author Name and Review Quote are required.");
      return;
    }
    if (placements.length === 0) {
      showAlert("Select at least one review placement.");
      return;
    }

    const payload: UpsertReviewInput = {
      productId: productId || null,
      categoryId: categoryId || null,
      offerId: offerId || null,
      authorName: authorName.trim(),
      authorInitial: authorInitial.trim() || null,
      authorRole: authorRole.trim() || "Verified buyer",
      rating,
      quote: quote.trim(),
      photoUrl: photoUrl.trim() || null,
      photoAlt: photoAlt.trim() || null,
      productLabel: productLabel.trim() || null,
      reviewDateLabel: reviewDateLabel.trim() || null,
      placements,
      isVerified,
      isFeatured,
      isApproved,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    };

    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, body: payload });
      } else {
        await create.mutateAsync(payload);
      }
      resetForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save review");
    }
  };

  const handleDelete = (review: AdminReview) => {
    showConfirm(
      `Delete review by "${review.authorName}"?`,
      () => {
        void remove
          .mutateAsync(review.id)
          .then(() => {
            if (editingId === review.id) resetForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete Review",
    );
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Reviews & Customer Stories"
        description="Moderate customer testimonials, verified UGC gallery photos, and homepage voice carousels."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <PlusIcon size={15} /> Add Review
          </button>
        }
      />

      <AdminSectionGuide
        title="Where Reviews appear on the website"
        summary="A single customer quote can appear in one or more areas (for instance: Homepage Voices AND a Product Page)."
        steps={[
          "Pick human-friendly locations like 'Homepage Customer Voices' or 'Product Page Reviews'.",
          "Link the matching Product, Category, or Offer when scoping a review cleanly.",
          "Inspect the real STC quote card live preview below while editing.",
        ]}
      />

      <div className={s.controlBar}>
        <input
          type="search"
          className={s.searchInput}
          placeholder="Search author, quote, or product label..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={s.selectFilter}
          value={placementFilter}
          onChange={(e) => {
            setPlacementFilter(e.target.value as "" | PlacementValue);
            setPage(1);
          }}
        >
          <option value="">All Placements</option>
          {REVIEW_PLACEMENTS.map((p) => (
            <option key={p} value={p}>
              {REVIEW_PLACEMENT_META[p].label}
            </option>
          ))}
        </select>
        <select
          className={s.selectFilter}
          value={approvedFilter}
          onChange={(e) => {
            setApprovedFilter(e.target.value as "" | "true" | "false");
            setPage(1);
          }}
        >
          <option value="">Any Approval</option>
          <option value="true">Approved Only</option>
          <option value="false">Pending Approval</option>
        </select>
        <select
          className={s.selectFilter}
          value={featuredFilter}
          onChange={(e) => {
            setFeaturedFilter(e.target.value as "" | "true" | "false");
            setPage(1);
          }}
        >
          <option value="">Featured: All</option>
          <option value="true">Featured Only</option>
          <option value="false">Standard Only</option>
        </select>
        <select
          className={s.selectFilter}
          value={productFilter}
          onChange={(e) => {
            setProductFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Products</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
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
      </div>

      <div className={s.tableContainer}>
        {isLoading ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Reviewer</th>
                <th>Rating &amp; Quote</th>
                <th>Placements</th>
                <th>Target</th>
                <th>Moderation</th>
                <th>Published</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <AdminTableSkeleton
                rows={5}
                columns={["thumb", "title", "title", "badges", "text", "badges", "text", "actions"]}
              />
            </tbody>
          </table>
        ) : reviews.length === 0 ? (
          <AdminEmptyState
            title="No matching reviews"
            description="Adjust moderation filters or add a curated review below."
          />
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Reviewer</th>
                <th>Rating &amp; Quote</th>
                <th>Placements</th>
                <th>Target</th>
                <th>Moderation</th>
                <th>Published</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((rev) => {
                const resolvedPhoto = resolveDisplayMediaUrl(
                  rev.photoUrl,
                  "reviews",
                  rev.id,
                );
                return (
                  <tr key={rev.id} className={clsx(editingId === rev.id && s.editingRow)}>
                    <td>
                      {resolvedPhoto ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxPhoto({
                              url: resolvedPhoto,
                              alt: rev.photoAlt ?? rev.authorName,
                            })
                          }
                          style={{
                            border: "none",
                            background: "transparent",
                            padding: 0,
                            cursor: "zoom-in",
                          }}
                          title="Preview review photo"
                        >
                          <AdminThumbnailCell
                            src={rev.photoUrl}
                            alt={rev.photoAlt ?? rev.authorName}
                            entity="reviews"
                            entityId={rev.id}
                          />
                        </button>
                      ) : (
                        <AdminThumbnailCell src={null} alt={rev.authorName} />
                      )}
                    </td>
                    <td>
                      <strong>{rev.authorName}</strong>
                      <div className={s.fieldHint}>{rev.authorRole}</div>
                    </td>
                    <td>
                      <div style={{ color: "var(--admin-accent)", fontWeight: 700 }}>
                        {"★".repeat(rev.rating)}
                        {"☆".repeat(Math.max(0, 5 - rev.rating))}
                      </div>
                      <div style={{ maxWidth: 260, fontSize: "0.82rem" }}>
                        {rev.quote}
                      </div>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.25rem",
                          flexWrap: "wrap",
                          maxWidth: 180,
                        }}
                      >
                        {rev.placements.map((pl) => (
                          <span key={pl} className={clsx(s.badge, s.badgeGold)}>
                            {REVIEW_PLACEMENT_META[pl].label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={s.fieldHint}>
                        {rev.productName ||
                          rev.categoryName ||
                          rev.offerName ||
                          rev.productLabel ||
                          "Storewide"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className={clsx(
                            s.quickToggle,
                            rev.isApproved && s.quickToggleOn,
                          )}
                          onClick={() =>
                            void quickPatch
                              .mutateAsync({
                                id: rev.id,
                                body: { isApproved: !rev.isApproved },
                              })
                              .catch((err) => showAlert(toAdminErrorMessage(err)))
                          }
                        >
                          {rev.isApproved ? "Approved" : "Pending"}
                        </button>
                        <button
                          type="button"
                          className={clsx(
                            s.quickToggle,
                            rev.isFeatured && s.quickToggleWarn,
                          )}
                          onClick={() =>
                            void quickPatch
                              .mutateAsync({
                                id: rev.id,
                                body: { isFeatured: !rev.isFeatured },
                              })
                              .catch((err) => showAlert(toAdminErrorMessage(err)))
                          }
                        >
                          {rev.isFeatured ? "Featured" : "Feature"}
                        </button>
                      </div>
                    </td>
                    <td>
                      <span className={s.fieldHint}>{formatDate(rev.publishedAt)}</span>
                    </td>
                    <td>
                      <AdminTableActions
                        onEdit={() => handleEdit(rev)}
                        onDelete={() => handleDelete(rev)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {meta ? (
        <AdminPaginationBar
          total={meta.total}
          page={meta.page}
          limit={meta.limit}
          onChange={setPage}
        />
      ) : null}

      <AdminFormCard
        formRef={formRef}
        isEditing={Boolean(editingId)}
        editingLabel={authorName || undefined}
        addTitle="Add Customer Review / UGC"
        editTitle="Edit Customer Review"
        isSubmitting={create.isPending || update.isPending}
        onCancel={resetForm}
        onSubmit={(e) => void handleSubmit(e)}
        preview={
          <div className={s.storePreviewFrame}>
            <div className={s.storePreviewPad}>
              <TestimonialQuoteCard
                quote={
                  quote.trim() ||
                  "The Chandan sticks leave the whole mandir smelling like quiet temple sanctums without sharp throat smoke."
                }
                author={authorName.trim() || "Meenakshi Iyer"}
                role={authorRole.trim() || "Verified buyer"}
                initial={
                  authorInitial.trim() ||
                  authorName.trim().slice(0, 1).toUpperCase() ||
                  "M"
                }
                rating={rating}
              />
            </div>
          </div>
        }
      >
        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="rev-author">
            Reviewer Name *
          </label>
          <input
            id="rev-author"
            className={s.input}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Meenakshi Iyer"
            required
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="rev-role">
            Author Role &amp; Initial
          </label>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <input
              id="rev-role"
              className={s.input}
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              placeholder="Verified buyer"
            />
            <input
              className={s.input}
              style={{ maxWidth: 80 }}
              maxLength={3}
              value={authorInitial}
              onChange={(e) => setAuthorInitial(e.target.value)}
              placeholder="M"
            />
          </div>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="rev-rating">
            Rating *
          </label>
          <select
            id="rev-rating"
            className={s.select}
            value={rating}
            onChange={(e) => setRating(Number(e.target.value) || 5)}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Star{r === 1 ? "" : "s"}
              </option>
            ))}
          </select>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="rev-sort">
            Display Label &amp; Order
          </label>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <input
              className={s.input}
              value={reviewDateLabel}
              onChange={(e) => setReviewDateLabel(e.target.value)}
              placeholder="2 weeks ago / Oct 2026"
            />
            <input
              id="rev-sort"
              type="number"
              className={s.input}
              style={{ maxWidth: 90 }}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <label className={s.fieldLabel} htmlFor="rev-quote">
            Quote / Testimonial *
          </label>
          <textarea
            id="rev-quote"
            className={s.textarea}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Pure lingering sandalwood aroma without any throat irritation..."
            required
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="rev-product">
            Linked Product
          </label>
          <select
            id="rev-product"
            className={s.select}
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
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
          <label className={s.fieldLabel} htmlFor="rev-category">
            Linked Category
          </label>
          <select
            id="rev-category"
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
          <label className={s.fieldLabel} htmlFor="rev-offer">
            Linked Offer
          </label>
          <select
            id="rev-offer"
            className={s.select}
            value={offerId}
            onChange={(e) => setOfferId(e.target.value)}
          >
            <option value="">None</option>
            {offers.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="rev-prod-label">
            Product Display Tag
          </label>
          <input
            id="rev-prod-label"
            className={s.input}
            value={productLabel}
            onChange={(e) => setProductLabel(e.target.value)}
            placeholder="Mysore Sandalwood Incense"
          />
        </div>

        <AdminImageUploader
          label="Customer / UGC Photo"
          value={photoUrl}
          onChange={setPhotoUrl}
          entity="reviews"
          entityId={reviewEntityId}
        />

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="rev-photo-alt">
            Photo Alt Text
          </label>
          <input
            id="rev-photo-alt"
            className={s.input}
            value={photoAlt}
            onChange={(e) => setPhotoAlt(e.target.value)}
          />
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <label className={s.fieldLabel}>
            Where Shown on Storefront * (pick at least 1)
          </label>
          <div className={s.checkboxGroup}>
            {REVIEW_PLACEMENTS.map((pl) => (
              <AdminToggleCheckbox
                key={pl}
                label={REVIEW_PLACEMENT_META[pl].label}
                hint={REVIEW_PLACEMENT_META[pl].description}
                checked={placements.includes(pl)}
                onChange={(checked) => togglePlacement(pl, checked)}
              />
            ))}
          </div>
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <div className={s.checkboxGroup}>
            <AdminToggleCheckbox
              label="Approved for Storefront"
              checked={isApproved}
              onChange={setIsApproved}
            />
            <AdminToggleCheckbox
              label="Featured"
              checked={isFeatured}
              onChange={setIsFeatured}
            />
            <AdminToggleCheckbox
              label="Verified Buyer"
              checked={isVerified}
              onChange={setIsVerified}
            />
          </div>
        </div>
      </AdminFormCard>

      {lightboxPhoto
        ? createPortal(
            <div
              className={s.modalOverlay}
              onClick={() => setLightboxPhoto(null)}
              role="presentation"
            >
              <div
                className={clsx(s.modalCard, s.modalCardLg)}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Review Photo Preview"
              >
                <div className={s.modalHeader}>
                  <h3 className={s.modalTitle}>{lightboxPhoto.alt}</h3>
                  <button
                    type="button"
                    className={s.modalCloseBtn}
                    onClick={() => setLightboxPhoto(null)}
                    aria-label="Close photo preview"
                  >
                    &times;
                  </button>
                </div>
                <div className={s.modalBody} style={{ textAlign: "center" }}>
                  <img
                    src={lightboxPhoto.url}
                    alt={lightboxPhoto.alt}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "70vh",
                      borderRadius: "var(--radius-sm)",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

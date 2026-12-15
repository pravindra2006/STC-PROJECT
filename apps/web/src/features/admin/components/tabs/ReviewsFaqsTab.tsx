import {
  ADMIN_FAQ_SCOPES,
  adminFaqUpsertSchema,
  type AdminFaqRecord,
  type AdminFaqScope,
  type AdminReviewRecord,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminFaqs,
  useAdminProducts,
  useAdminReviews,
  useDeleteAdminFaq,
  useDeleteAdminReview,
  useSaveAdminFaq,
  useUpdateAdminReview,
} from "../../api";
import { FAQ_SCOPE_LABELS } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminQueryError,
  adminSharedStyles as styles,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminToggleCheckbox,
} from "../shared";

type SubView = "reviews" | "faqs";

interface FaqFormState {
  scope: AdminFaqScope;
  productId: string;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FAQ: FaqFormState = {
  scope: "GLOBAL",
  productId: "",
  question: "",
  answer: "",
  sortOrder: 0,
  isActive: true,
};

export function ReviewsFaqsTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [subView, setSubView] = useState<SubView>("reviews");
  const [reviewFilter, setReviewFilter] = useState<"all" | "home" | "gallery" | "pending">("all");

  const reviewsQuery = useAdminReviews();
  const faqsQuery = useAdminFaqs();
  const productsQuery = useAdminProducts();

  const updateReviewMutation = useUpdateAdminReview();
  const deleteReviewMutation = useDeleteAdminReview();
  const saveFaqMutation = useSaveAdminFaq();
  const deleteFaqMutation = useDeleteAdminFaq();

  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [isFaqFormOpen, setIsFaqFormOpen] = useState(false);
  const [faqForm, setFaqForm] = useState<FaqFormState>(EMPTY_FAQ);
  const faqFormRef = useRef<HTMLDivElement>(null);

  const products = productsQuery.data?.items ?? [];
  const faqs = faqsQuery.data?.items ?? [];
  const shouldShowFaqForm =
    isFaqFormOpen || (!faqsQuery.isLoading && !faqsQuery.isError && faqs.length === 0);

  const reviews = useMemo(() => {
    const all = reviewsQuery.data?.items ?? [];
    if (reviewFilter === "home") return all.filter((r) => r.showOnHome);
    if (reviewFilter === "gallery") return all.filter((r) => r.showInGallery);
    if (reviewFilter === "pending") return all.filter((r) => !r.isApproved);
    return all;
  }, [reviewsQuery.data?.items, reviewFilter]);

  const toggleReviewField = (
    rev: AdminReviewRecord,
    field: "isApproved" | "showOnHome" | "showInGallery",
    nextVal: boolean,
  ) => {
    void updateReviewMutation
      .mutateAsync({ id: rev.id, input: { [field]: nextVal } })
      .catch((err) => showAlert(toAdminErrorMessage(err), "Update Failed"));
  };

  const resetFaqForm = () => {
    setEditingFaqId(null);
    setFaqForm({ ...EMPTY_FAQ, sortOrder: faqs.length });
    setIsFaqFormOpen(false);
  };

  const handleEditFaq = (faq: AdminFaqRecord) => {
    setSubView("faqs");
    setEditingFaqId(faq.id);
    setIsFaqFormOpen(true);
    setFaqForm({
      scope: faq.scope,
      productId: faq.productId ?? "",
      question: faq.question,
      answer: faq.answer,
      sortOrder: faq.sortOrder,
      isActive: faq.isActive,
    });
    requestAnimationFrame(() => {
      faqFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = adminFaqUpsertSchema.safeParse({
      scope: faqForm.scope,
      productId: faqForm.scope === "PRODUCT" ? faqForm.productId || null : null,
      question: faqForm.question,
      answer: faqForm.answer,
      sortOrder: Number(faqForm.sortOrder) || 0,
      isActive: faqForm.isActive,
    });
    if (!parsed.success) {
      showAlert("Please enter both a question and a clear answer.", "Check Details");
      return;
    }

    try {
      await saveFaqMutation.mutateAsync({ id: editingFaqId ?? undefined, input: parsed.data });
      resetFaqForm();
      showAlert(editingFaqId ? "FAQ updated." : "FAQ created.", "Saved");
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Save Failed");
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <AdminTabHeader
        title="Customer Reviews & FAQs"
        description="Choose which reviews appear on your Homepage or Buyer Photo Gallery, and edit storefront questions."
        actions={
          subView === "faqs" ? (
            <button
              type="button"
              className={
                shouldShowFaqForm && faqs.length > 0 ? styles.btnSecondary : styles.btnPrimary
              }
              aria-expanded={shouldShowFaqForm}
              onClick={() => {
                if (shouldShowFaqForm && faqs.length > 0) {
                  resetFaqForm();
                } else {
                  setEditingFaqId(null);
                  setFaqForm({ ...EMPTY_FAQ, sortOrder: faqs.length });
                  setIsFaqFormOpen(true);
                  requestAnimationFrame(() => {
                    faqFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  });
                }
              }}
            >
              {shouldShowFaqForm && faqs.length > 0 ? "Close FAQ Form" : "+ Add FAQ"}
            </button>
          ) : undefined
        }
      />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          className={subView === "reviews" ? styles.btnPrimary : styles.btnSecondary}
          onClick={() => setSubView("reviews")}
        >
          Customer Reviews ({reviewsQuery.data?.items.length ?? 0})
        </button>
        <button
          type="button"
          className={subView === "faqs" ? styles.btnPrimary : styles.btnSecondary}
          onClick={() => setSubView("faqs")}
        >
          Common FAQs ({faqs.length})
        </button>
      </div>

      {subView === "reviews" ? (
        <>
          {reviewsQuery.isError ? (
            <AdminQueryError
              title="Could not load customer reviews"
              description={toAdminErrorMessage(reviewsQuery.error)}
              isRetrying={reviewsQuery.isFetching}
              onRetry={() => void reviewsQuery.refetch()}
            />
          ) : null}

          <div className={styles.toolbar}>
            <select
              className={styles.select}
              style={{ maxWidth: 240 }}
              value={reviewFilter}
              onChange={(e) =>
                setReviewFilter(e.target.value as "all" | "home" | "gallery" | "pending")
              }
            >
              <option value="all">All Reviews</option>
              <option value="home">Featured on Homepage</option>
              <option value="gallery">Shown in Buyer Photos</option>
              <option value="pending">Waiting for Approval</option>
            </select>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Review</th>
                    <th>Product</th>
                    <th>Visibility</th>
                    <th className={styles.thRight}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviewsQuery.isLoading ? (
                    <AdminTableSkeleton
                      rows={5}
                      columns={["title", "text", "badge", "badges", "actions"]}
                    />
                  ) : reviews.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <AdminEmptyState title="No reviews match this filter" />
                      </td>
                    </tr>
                  ) : (
                    reviews.map((rev) => (
                      <tr key={rev.id}>
                        <td>
                          <strong>{rev.authorName}</strong>
                          <div className={styles.subText}>
                            {"★".repeat(rev.rating)} · {rev.authorCity ?? "India"}
                          </div>
                        </td>
                        <td style={{ maxWidth: 360 }}>
                          {rev.title ? <strong>{rev.title}</strong> : null}
                          <div className={styles.subText} style={{ whiteSpace: "normal" }}>
                            {rev.body}
                          </div>
                        </td>
                        <td>
                          <span className={styles.badge}>
                            {rev.productName ?? "General Store"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "grid", gap: 4 }}>
                            <AdminToggleCheckbox
                              label="Approved"
                              checked={rev.isApproved}
                              onChange={(v) => toggleReviewField(rev, "isApproved", v)}
                            />
                            <AdminToggleCheckbox
                              label="Feature on Homepage"
                              checked={rev.showOnHome}
                              onChange={(v) => toggleReviewField(rev, "showOnHome", v)}
                            />
                            <AdminToggleCheckbox
                              label="Show in Buyer Photos"
                              checked={rev.showInGallery}
                              onChange={(v) => toggleReviewField(rev, "showInGallery", v)}
                            />
                          </div>
                        </td>
                        <td className={styles.tdRight}>
                          <AdminTableActions
                            onDelete={() =>
                              showConfirm(
                                `Delete review by ${rev.authorName}?`,
                                () => void deleteReviewMutation.mutate(rev.id),
                                "Delete Review",
                              )
                            }
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {faqsQuery.isError ? (
            <AdminQueryError
              title="Could not load FAQs"
              description={toAdminErrorMessage(faqsQuery.error)}
              isRetrying={faqsQuery.isFetching}
              onRetry={() => void faqsQuery.refetch()}
            />
          ) : null}

          <div className={styles.tableCard}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Question &amp; Answer</th>
                    <th>Where Shown</th>
                    <th>Active</th>
                    <th className={styles.thRight}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {faqsQuery.isLoading ? (
                    <AdminTableSkeleton
                      rows={4}
                      columns={["title", "badge", "badge", "actions"]}
                    />
                  ) : faqs.length === 0 ? (
                    <tr>
                      <td colSpan={4}>
                        <AdminEmptyState title="No FAQs yet" />
                      </td>
                    </tr>
                  ) : (
                    faqs.map((faq) => (
                      <tr
                        key={faq.id}
                        className={clsx(editingFaqId === faq.id && styles.rowEditing)}
                      >
                        <td style={{ maxWidth: 420 }}>
                          <strong>{faq.question}</strong>
                          <div className={styles.subText} style={{ whiteSpace: "normal" }}>
                            {faq.answer}
                          </div>
                        </td>
                        <td>
                          <span className={styles.badge}>
                            {FAQ_SCOPE_LABELS[faq.scope]}
                            {faq.productName ? ` (${faq.productName})` : ""}
                          </span>
                        </td>
                        <td>{faq.isActive ? "Visible" : "Hidden"}</td>
                        <td className={styles.tdRight}>
                          <AdminTableActions
                            onEdit={() => handleEditFaq(faq)}
                            onDelete={() =>
                              showConfirm(
                                `Delete FAQ "${faq.question}"?`,
                                () => {
                                  void deleteFaqMutation.mutate(faq.id);
                                  if (editingFaqId === faq.id) resetFaqForm();
                                },
                                "Delete FAQ",
                              )
                            }
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {shouldShowFaqForm ? (
            <AdminFormCard
              formRef={faqFormRef}
              isEditing={Boolean(editingFaqId)}
              editingLabel={faqForm.question}
              addTitle="Add FAQ"
              editTitle="Edit FAQ"
              isSubmitting={saveFaqMutation.isPending}
              onCancel={resetFaqForm}
              onSubmit={(e) => void handleSaveFaq(e)}
            >
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Where Should This Show?</label>
              <select
                className={styles.select}
                value={faqForm.scope}
                onChange={(e) =>
                  setFaqForm((prev) => ({ ...prev, scope: e.target.value as AdminFaqScope }))
                }
              >
                {ADMIN_FAQ_SCOPES.map((s) => (
                  <option key={s} value={s}>
                    {FAQ_SCOPE_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            {faqForm.scope === "PRODUCT" ? (
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Target Product</label>
                <select
                  className={styles.select}
                  required
                  value={faqForm.productId}
                  onChange={(e) =>
                    setFaqForm((prev) => ({ ...prev, productId: e.target.value }))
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
            ) : (
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Display Order (0 = Top)</label>
                <input
                  type="number"
                  min={0}
                  className={styles.input}
                  value={faqForm.sortOrder}
                  onChange={(e) =>
                    setFaqForm((prev) => ({
                      ...prev,
                      sortOrder: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
            )}

            <div className={clsx(styles.field, styles.fullSpan)}>
              <label className={styles.fieldLabel}>Question *</label>
              <input
                type="text"
                className={styles.input}
                required
                value={faqForm.question}
                onChange={(e) =>
                  setFaqForm((prev) => ({ ...prev, question: e.target.value }))
                }
              />
            </div>

            <div className={clsx(styles.field, styles.fullSpan)}>
              <label className={styles.fieldLabel}>Answer *</label>
              <textarea
                className={styles.textarea}
                rows={3}
                required
                value={faqForm.answer}
                onChange={(e) =>
                  setFaqForm((prev) => ({ ...prev, answer: e.target.value }))
                }
              />
            </div>

            <div className={clsx(styles.field, styles.fullSpan)}>
              <AdminToggleCheckbox
                label="Visible on Storefront"
                checked={faqForm.isActive}
                onChange={(checked) =>
                  setFaqForm((prev) => ({ ...prev, isActive: checked }))
                }
              />
            </div>
          </AdminFormCard>
          ) : null}
        </>
      )}
    </div>
  );
}

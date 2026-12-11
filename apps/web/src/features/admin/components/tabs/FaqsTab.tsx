import { FAQ_SCOPES, type AdminFaq, type UpsertFaqInput } from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { CatalogFaqSection } from "@/features/catalog";
import {
  toAdminErrorMessage,
  useAdminCategories,
  useAdminFaqs,
  useAdminOffers,
  useAdminProducts,
  useFaqMutations,
} from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import { FAQ_SCOPE_META } from "../../labels";
import type { AdminTabFeedbackProps } from "../../types";
import { PlusIcon } from "../AdminIcons";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminPaginationBar,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminToggleCheckbox,
  adminSharedStyles as s,
} from "../shared";

type FaqScopeValue = (typeof FAQ_SCOPES)[number];

export function FaqsTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [scopeFilter, setScopeFilter] = useState<"" | FaqScopeValue>("");
  const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminFaqs({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    scope: scopeFilter || undefined,
    isActive: activeFilter || undefined,
  });

  const { data: productsData } = useAdminProducts({ limit: 100 });
  const { data: categoriesData } = useAdminCategories({ limit: 100 });
  const { data: offersData } = useAdminOffers({ limit: 100 });

  const faqs = useMemo(() => data?.items ?? [], [data?.items]);
  const meta = data?.meta ?? null;
  const products = useMemo(() => productsData?.items ?? [], [productsData?.items]);
  const categories = useMemo(() => categoriesData?.items ?? [], [categoriesData?.items]);
  const offers = useMemo(() => offersData?.items ?? [], [offersData?.items]);

  const { create, update, remove } = useFaqMutations();

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [scope, setScope] = useState<FaqScopeValue>("CATEGORY");
  const [productId, setProductId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [offerId, setOfferId] = useState("");
  const [question, setQuestion] = useState("");
  const [hindiQuestion, setHindiQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [defaultOpen, setDefaultOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const resetForm = () => {
    setEditingId(null);
    setScope("CATEGORY");
    setProductId("");
    setCategoryId("");
    setOfferId("");
    setQuestion("");
    setHindiQuestion("");
    setAnswer("");
    setDefaultOpen(false);
    setSortOrder(0);
    setIsActive(true);
  };

  const handleEdit = (faq: AdminFaq) => {
    setEditingId(faq.id);
    setScope(faq.scope);
    setProductId(faq.productId ?? "");
    setCategoryId(faq.categoryId ?? "");
    setOfferId(faq.offerId ?? "");
    setQuestion(faq.question);
    setHindiQuestion(faq.hindiQuestion ?? "");
    setAnswer(faq.answer);
    setDefaultOpen(faq.defaultOpen);
    setSortOrder(faq.sortOrder);
    setIsActive(faq.isActive);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      showAlert("Question and Answer are required.");
      return;
    }

    const payload: UpsertFaqInput = {
      scope,
      productId: productId || null,
      categoryId: categoryId || null,
      offerId: offerId || null,
      question: question.trim(),
      hindiQuestion: hindiQuestion.trim() || null,
      answer: answer.trim(),
      defaultOpen,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      isActive,
    };

    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, body: payload });
      } else {
        await create.mutateAsync(payload);
      }
      resetForm();
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to save FAQ");
    }
  };

  const handleDelete = (faq: AdminFaq) => {
    showConfirm(
      `Delete FAQ "${faq.question}"?`,
      () => {
        void remove
          .mutateAsync(faq.id)
          .then(() => {
            if (editingId === faq.id) resetForm();
          })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Delete failed"));
      },
      "Delete FAQ",
    );
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="FAQs & Guidance"
        description="Manage bilingual product, category, offer, and general storefront FAQ accordions."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <PlusIcon size={15} /> Add FAQ
          </button>
        }
      />

      <AdminTabHeader
        title="FAQs"
        description="Manage Storewide, Homepage, Category, Product, and Offer question accordions."
        actions={
          <button
            type="button"
            className={s.btnPrimary}
            onClick={() => {
              resetForm();
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <PlusIcon size={15} /> Add FAQ
          </button>
        }
      />

      <AdminSectionGuide
        title="Choosing the right FAQ Scope"
        summary="Scopes keep product questions separated from storewide shipping FAQs."
        steps={[
          "Select 'Category-Specific FAQ' and choose a Category Target to answer questions on Incense or Perfumes pages.",
          "Select 'Homepage FAQs' or 'Storewide' for general purity, shipping & COD policies.",
          "Preview the real accordion open below before saving.",
        ]}
      />

      <div className={s.controlBar}>
        <input
          type="search"
          className={s.searchInput}
          placeholder="Search question, Hindi prompt, or answer..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={s.selectFilter}
          value={scopeFilter}
          onChange={(e) => {
            setScopeFilter(e.target.value as "" | FaqScopeValue);
            setPage(1);
          }}
        >
          <option value="">All Scopes</option>
          {FAQ_SCOPES.map((sc) => (
            <option key={sc} value={sc}>
              {FAQ_SCOPE_META[sc].label}
            </option>
          ))}
        </select>
        <select
          className={s.selectFilter}
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value as "" | "true" | "false");
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
      </div>

      <div className={s.tableContainer}>
        {isLoading ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th>Scope</th>
                <th>Question &amp; Hindi Variant</th>
                <th>Linked Entity</th>
                <th>State</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <AdminTableSkeleton
                rows={5}
                columns={["badge", "title", "text", "badges", "number", "actions"]}
              />
            </tbody>
          </table>
        ) : faqs.length === 0 ? (
          <AdminEmptyState
            title="No FAQs match your filters"
            description="Create a new FAQ entry below."
          />
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>Scope</th>
                <th>Question &amp; Hindi Variant</th>
                <th>Linked Entity</th>
                <th>State</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {faqs.map((faq) => (
                <tr key={faq.id} className={clsx(editingId === faq.id && s.editingRow)}>
                  <td>
                    <span className={clsx(s.badge, s.badgeGold)}>
                      {FAQ_SCOPE_META[faq.scope].label}
                    </span>
                  </td>
                  <td>
                    <strong>{faq.question}</strong>
                    {faq.hindiQuestion ? (
                      <div className={s.fieldHint}>{faq.hindiQuestion}</div>
                    ) : null}
                  </td>
                  <td>
                    <span className={s.fieldHint}>
                      {faq.productName || faq.categoryName || faq.offerName || "Global"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                      <span
                        className={clsx(
                          s.badge,
                          faq.isActive ? s.badgeSuccess : s.badgeDanger,
                        )}
                      >
                        {faq.isActive ? "Active" : "Hidden"}
                      </span>
                      {faq.defaultOpen ? (
                        <span className={clsx(s.badge, s.badgeWarning)}>
                          Default Open
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td>{faq.sortOrder}</td>
                  <td>
                    <AdminTableActions
                      onEdit={() => handleEdit(faq)}
                      onDelete={() => handleDelete(faq)}
                    />
                  </td>
                </tr>
              ))}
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
        editingLabel={question || undefined}
        addTitle="Add Storefront FAQ"
        editTitle="Edit Storefront FAQ"
        isSubmitting={create.isPending || update.isPending}
        onCancel={resetForm}
        onSubmit={(e) => void handleSubmit(e)}
        preview={
          <div className={s.storePreviewFrame}>
            <div className={s.storePreviewPad}>
              <CatalogFaqSection
                heading="Live FAQ Preview"
                items={[
                  {
                    question:
                      question.trim() ||
                      "Are STC incense sticks free from bamboo & black charcoal?",
                    answer:
                      answer.trim() ||
                      "Yes. Every stick is hand-rolled from temple botanicals and natural wood resins with zero bamboo core and zero black charcoal.",
                    defaultOpen: true,
                  },
                ]}
              />
            </div>
          </div>
        }
      >
        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="faq-scope">
            Where FAQ Appears *
          </label>
          <select
            id="faq-scope"
            className={s.select}
            value={scope}
            onChange={(e) => setScope(e.target.value as FaqScopeValue)}
          >
            {FAQ_SCOPES.map((sc) => (
              <option key={sc} value={sc}>
                {FAQ_SCOPE_META[sc].label}
              </option>
            ))}
          </select>
          <span className={s.fieldHint}>{FAQ_SCOPE_META[scope].description}</span>
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="faq-sort">
            Sort Order
          </label>
          <input
            id="faq-sort"
            type="number"
            className={s.input}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
          />
        </div>

        <div className={s.field}>
          <label className={s.fieldLabel} htmlFor="faq-product">
            Product Target
          </label>
          <select
            id="faq-product"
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
          <label className={s.fieldLabel} htmlFor="faq-category">
            Category Target
          </label>
          <select
            id="faq-category"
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
          <label className={s.fieldLabel} htmlFor="faq-offer">
            Offer Target
          </label>
          <select
            id="faq-offer"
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

        <div className={s.field} style={{ justifyContent: "flex-end" }}>
          <div className={s.checkboxGroup}>
            <AdminToggleCheckbox
              label="Active"
              checked={isActive}
              onChange={setIsActive}
            />
            <AdminToggleCheckbox
              label="Expanded by Default"
              checked={defaultOpen}
              onChange={setDefaultOpen}
            />
          </div>
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <label className={s.fieldLabel} htmlFor="faq-question">
            Question (English) *
          </label>
          <input
            id="faq-question"
            className={s.input}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Are STC incense sticks free from bamboo & black charcoal?"
            required
          />
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <label className={s.fieldLabel} htmlFor="faq-hindi">
            Hindi / Regional Question (Optional)
          </label>
          <input
            id="faq-hindi"
            className={s.input}
            value={hindiQuestion}
            onChange={(e) => setHindiQuestion(e.target.value)}
            placeholder="क्या साधना धूप बत्ती बांस और चारकोल से मुक्त है?"
          />
        </div>

        <div className={clsx(s.field, s.fullSpan)}>
          <label className={s.fieldLabel} htmlFor="faq-answer">
            Answer *
          </label>
          <textarea
            id="faq-answer"
            className={s.textarea}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Yes. Every stick is hand-rolled from temple botanicals and wood powder..."
            required
          />
        </div>
      </AdminFormCard>
    </div>
  );
}

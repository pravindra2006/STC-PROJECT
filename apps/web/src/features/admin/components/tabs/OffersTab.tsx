import {
  adminOfferUpsertSchema,
  evaluateCartOffers,
  formatOfferRewardLabel,
  type AdminOfferRecord,
  type OfferConditionType,
  type OfferDiscountType,
} from "@repo/shared";
import clsx from "clsx";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminOffers,
  useDeleteAdminOffer,
  useSaveAdminOffer,
  useToggleAdminOffer,
} from "../../api";
import type { AdminTabFeedbackProps } from "../../types";
import { formatInr } from "../../utils/slug";
import {
  AdminEmptyState,
  AdminFormCard,
  AdminQueryError,
  AdminSectionGuide,
  adminSharedStyles as styles,
  AdminTabHeader,
  AdminTableActions,
  AdminTableSkeleton,
  AdminToggleCheckbox,
} from "../shared";

interface OfferFormState {
  title: string;
  subtitle: string;
  badgeText: string;
  conditionType: OfferConditionType;
  minProductCount: number;
  minCartAmount: number;
  discountType: OfferDiscountType;
  discountValue: number;
  maxDiscountAmount: string;
  priority: number;
  isActive: boolean;
}

const EMPTY_OFFER: OfferFormState = {
  title: "",
  subtitle: "",
  badgeText: "",
  conditionType: "PRODUCT_COUNT",
  minProductCount: 3,
  minCartAmount: 1000,
  discountType: "PERCENTAGE",
  discountValue: 15,
  maxDiscountAmount: "",
  priority: 10,
  isActive: true,
};

export function OffersTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminOffers();
  const saveMutation = useSaveAdminOffer();
  const toggleMutation = useToggleAdminOffer();
  const deleteMutation = useDeleteAdminOffer();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [form, setForm] = useState<OfferFormState>(EMPTY_OFFER);
  const [simPackCount, setSimPackCount] = useState(2);
  const [simPackPrice, setSimPackPrice] = useState(599);

  const formRef = useRef<HTMLDivElement>(null);
  const offers = useMemo(() => data?.items ?? [], [data?.items]);
  const shouldShowForm = isFormOpen || (!isLoading && !isError && offers.length === 0);

  const simulation = useMemo(() => {
    const activeRules = offers.filter((o) => o.isActive);
    const simulatedItems = Array.from({ length: Math.max(0, simPackCount) }, () => ({
      price: simPackPrice,
      quantity: 1,
    }));
    return evaluateCartOffers(simulatedItems, activeRules);
  }, [offers, simPackCount, simPackPrice]);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_OFFER);
    setIsFormOpen(false);
  };

  const handleEdit = (offer: AdminOfferRecord) => {
    setEditingId(offer.id);
    setIsFormOpen(true);
    setForm({
      title: offer.title,
      subtitle: offer.subtitle ?? "",
      badgeText: offer.badgeText ?? "",
      conditionType: offer.conditionType,
      minProductCount: offer.minProductCount ?? 3,
      minCartAmount: offer.minCartAmount ?? 1000,
      discountType: offer.discountType,
      discountValue: offer.discountValue,
      maxDiscountAmount:
        offer.maxDiscountAmount != null ? String(offer.maxDiscountAmount) : "",
      priority: offer.priority,
      isActive: offer.isActive,
    });
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = adminOfferUpsertSchema.safeParse({
      title: form.title,
      subtitle: form.subtitle.trim() || null,
      badgeText: form.badgeText.trim() || null,
      conditionType: form.conditionType,
      minProductCount:
        form.conditionType === "PRODUCT_COUNT" ? Number(form.minProductCount) : null,
      minCartAmount:
        form.conditionType === "CART_TOTAL" ? Number(form.minCartAmount) : null,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      maxDiscountAmount:
        form.discountType === "PERCENTAGE" && form.maxDiscountAmount.trim()
          ? Number(form.maxDiscountAmount)
          : null,
      priority: Number(form.priority) || 0,
      isActive: form.isActive,
      startsAt: null,
      endsAt: null,
    });

        if (!parsed.success) {
          showAlert("Please check the offer name, minimum threshold, and discount value.", "Check Details");
          return;
        }

    try {
      await saveMutation.mutateAsync({ id: editingId ?? undefined, input: parsed.data });
      resetForm();
      showAlert(
        editingId ? "Cart offer updated." : "Cart offer created.",
        "Saved",
      );
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Save Failed");
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <AdminTabHeader
        title="Cart Offers & Discounts"
        description="Reward customers automatically inside their shopping bag when they add more packs or cross an order amount."
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className={styles.btnSecondary}
              aria-expanded={showSimulator}
              onClick={() => setShowSimulator((prev) => !prev)}
            >
              {showSimulator ? "Hide Bag Simulator" : "Test Bag Discounts"}
            </button>
            <button
              type="button"
              className={
                shouldShowForm && offers.length > 0 ? styles.btnSecondary : styles.btnPrimary
              }
              aria-expanded={shouldShowForm}
              onClick={() => {
                if (shouldShowForm && offers.length > 0) {
                  resetForm();
                } else {
                  setEditingId(null);
                  setForm(EMPTY_OFFER);
                  setIsFormOpen(true);
                  requestAnimationFrame(() => {
                    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  });
                }
              }}
            >
              {shouldShowForm && offers.length > 0 ? "Close Offer Form" : "+ Add Offer Rule"}
            </button>
          </div>
        }
      />

      <AdminSectionGuide
        title="How Cart Discounts Work"
        summary="Whenever a customer opens their shopping bag, the store picks the single best discount they qualify for and suggests nearby deals if they are just short."
      />

      {isError ? (
        <AdminQueryError
          title="Could not load cart offers"
          description={toAdminErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      ) : null}

      {/* Live Cart Simulator */}
      {showSimulator ? (
        <div
          className={styles.formCard}
          style={{ background: "var(--admin-surface-soft)", marginBottom: 0 }}
        >
          <h3 className={styles.formTitle} style={{ marginBottom: 8 }}>
            Test How Offers Apply in the Bag
          </h3>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
              <label style={{ fontSize: 13.5, fontWeight: 600 }}>
                Simulated Packs in Bag:{" "}
                <input
                  type="number"
                  min={0}
                  max={20}
                  className={styles.input}
                  style={{ width: 72, display: "inline-block", marginLeft: 6 }}
                  value={simPackCount}
                  onChange={(e) => setSimPackCount(Math.max(0, Number(e.target.value) || 0))}
                />
              </label>
              <label style={{ fontSize: 13.5, fontWeight: 600 }}>
                Price / Pack (₹):{" "}
                <input
                  type="number"
                  min={50}
                  max={5000}
                  className={styles.input}
                  style={{ width: 92, display: "inline-block", marginLeft: 6 }}
                  value={simPackPrice}
                  onChange={(e) => setSimPackPrice(Math.max(0, Number(e.target.value) || 0))}
                />
              </label>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, color: "var(--admin-ink-muted)" }}>
                Subtotal: {formatInr(simulation.subtotal)} → Final:{" "}
                <strong style={{ color: "var(--admin-ink)", fontSize: 16 }}>
                  {formatInr(simulation.finalTotal)}
                </strong>
              </div>
              {simulation.appliedOffer ? (
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--admin-success-ink)" }}>
                  ✓ Auto-applied: {simulation.appliedOffer.offer.title} (−
                  {formatInr(simulation.discountAmount)})
                </div>
              ) : (
                <div style={{ fontSize: 13, color: "var(--admin-ink-muted)" }}>
                  No offer triggered yet
                </div>
              )}
              {simulation.suggestions[0] ? (
                <div style={{ fontSize: 12.5, color: "var(--admin-accent)" }}>
                  Cart Suggestion: “{simulation.suggestions[0].headline}”
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <div className={styles.tableCard}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Offer Title</th>
                <th>Trigger Condition</th>
                <th>Discount</th>
                <th>Active</th>
                <th className={styles.thRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <AdminTableSkeleton
                  rows={4}
                  columns={["title", "badge", "text", "badge", "actions"]}
                />
              ) : offers.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <AdminEmptyState
                      title="No cart offers configured"
                      description="Create an item-count or cart-total rule below."
                    />
                  </td>
                </tr>
              ) : (
                offers.map((offer) => (
                  <tr
                    key={offer.id}
                    className={clsx(editingId === offer.id && styles.rowEditing)}
                  >
                    <td>
                      <strong>{offer.title}</strong>
                      {offer.subtitle ? (
                        <div className={styles.subText}>{offer.subtitle}</div>
                      ) : null}
                    </td>
                    <td>
                      {offer.conditionType === "PRODUCT_COUNT" ? (
                        <span className={styles.badge}>
                          {offer.minProductCount ?? 1}+ Items in Cart
                        </span>
                      ) : (
                        <span className={styles.badge}>
                          Cart Total ≥ {formatInr(offer.minCartAmount)}
                        </span>
                      )}
                    </td>
                    <td>
                      <strong>{formatOfferRewardLabel(offer)}</strong>
                      {offer.maxDiscountAmount ? (
                        <div className={styles.subText}>
                          Max cap: {formatInr(offer.maxDiscountAmount)}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <AdminToggleCheckbox
                        label={offer.isActive ? "Active" : "Paused"}
                        checked={offer.isActive}
                        onChange={(checked) =>
                          void toggleMutation.mutate({ id: offer.id, isActive: checked })
                        }
                      />
                    </td>
                    <td className={styles.tdRight}>
                      <AdminTableActions
                        onEdit={() => handleEdit(offer)}
                        onDelete={() =>
                          showConfirm(
                            `Delete cart offer "${offer.title}"?`,
                            () => {
                              void deleteMutation.mutate(offer.id);
                              if (editingId === offer.id) resetForm();
                            },
                            "Delete Offer",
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

      {shouldShowForm ? (
        <AdminFormCard
          formRef={formRef}
          isEditing={Boolean(editingId)}
          editingLabel={form.title}
          addTitle="Create Cart Offer Rule"
          editTitle="Edit Cart Offer Rule"
          isSubmitting={saveMutation.isPending}
          onCancel={resetForm}
          onSubmit={(e) => void handleSubmit(e)}
        >
        <div className={styles.field}>
          <label className={styles.fieldLabel}>
            Offer Name <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <input
            type="text"
            className={styles.input}
            required
            placeholder="e.g. Buy 3+ Packs, Get 15% Off"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Short Tag Label</label>
          <input
            type="text"
            className={styles.input}
            placeholder="e.g. 15% OFF · 3+ PACKS"
            value={form.badgeText}
            onChange={(e) => setForm((prev) => ({ ...prev, badgeText: e.target.value }))}
          />
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <label className={styles.fieldLabel}>Helpful Bag Message (Optional)</label>
          <input
            type="text"
            className={styles.input}
            placeholder="Shown in the customer's shopping bag progress tip"
            value={form.subtitle}
            onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>How Shopper Qualifies</label>
          <select
            className={styles.select}
            value={form.conditionType}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                conditionType: e.target.value as OfferConditionType,
              }))
            }
          >
            <option value="PRODUCT_COUNT">Pack Count in Bag (e.g. 3+ packs)</option>
            <option value="CART_TOTAL">Total Bag Value (e.g. ₹1,000+)</option>
          </select>
        </div>

        {form.conditionType === "PRODUCT_COUNT" ? (
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Minimum Packs Needed</label>
            <input
              type="number"
              min={1}
              max={999}
              className={styles.input}
              required
              value={form.minProductCount}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  minProductCount: Math.max(1, Number(e.target.value) || 1),
                }))
              }
            />
          </div>
        ) : (
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Minimum Order Amount (₹)</label>
            <input
              type="number"
              min={1}
              className={styles.input}
              required
              value={form.minCartAmount}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  minCartAmount: Math.max(1, Number(e.target.value) || 1),
                }))
              }
            />
          </div>
        )}

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Discount Type</label>
          <select
            className={styles.select}
            value={form.discountType}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                discountType: e.target.value as OfferDiscountType,
              }))
            }
          >
            <option value="PERCENTAGE">Percentage Discount (% Off)</option>
            <option value="FIXED_AMOUNT">Flat Discount (₹ Off)</option>
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>
            {form.discountType === "PERCENTAGE"
              ? "Percentage Off (%)"
              : "Discount Amount (₹)"}
          </label>
          <input
            type="number"
            min={1}
            max={form.discountType === "PERCENTAGE" ? 90 : 100000}
            className={styles.input}
            required
            value={form.discountValue}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                discountValue: Math.max(1, Number(e.target.value) || 1),
              }))
            }
          />
        </div>

        {form.discountType === "PERCENTAGE" ? (
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Maximum Savings Cap ₹ (Optional)</label>
            <input
              type="number"
              min={1}
              className={styles.input}
              placeholder="Leave blank for no maximum cap"
              value={form.maxDiscountAmount}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, maxDiscountAmount: e.target.value }))
              }
            />
          </div>
        ) : null}

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Rule Order (if two give the exact same savings)</label>
          <input
            type="number"
            min={0}
            className={styles.input}
            value={form.priority}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, priority: Number(e.target.value) || 0 }))
            }
          />
        </div>

        <div className={clsx(styles.field, styles.fullSpan)}>
          <AdminToggleCheckbox
            label="Turn On Offer Rule (active automatically inside Shopping Bag)"
            checked={form.isActive}
            onChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
          />
        </div>
      </AdminFormCard>
      ) : null}
    </div>
  );
}

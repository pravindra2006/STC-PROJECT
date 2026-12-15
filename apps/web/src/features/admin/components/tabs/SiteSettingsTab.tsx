import {
  adminSiteSettingsUpdateSchema,
  type AdminSiteSettingsUpdateInput,
  type StorefrontSiteSettings,
} from "@repo/shared";
import clsx from "clsx";
import { useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminSiteSettings,
  useUpdateAdminSiteSettings,
} from "../../api";
import type { AdminTabFeedbackProps } from "../../types";
import {
  AdminChipListInput,
  AdminImageUploader,
  AdminQueryError,
  adminSharedStyles as styles,
  AdminTabHeader,
  AdminTableSkeleton,
} from "../shared";

function toFormState(data: StorefrontSiteSettings): AdminSiteSettingsUpdateInput {
  return {
    ...data,
    llpin: data.llpin ?? "",
    gstin: data.gstin ?? "",
    headerLogoUrl: data.headerLogoUrl ?? "",
    footerLogoUrl: data.footerLogoUrl ?? "",
    sanskritMotto: data.sanskritMotto ?? "",
    mottoTranslation: data.mottoTranslation ?? "",
    mantraText: data.mantraText ?? "",
    antiCounterfeitHeading: data.antiCounterfeitHeading ?? "",
    antiCounterfeitBody: data.antiCounterfeitBody ?? "",
    supportPhone: data.supportPhone ?? "",
    supportEmail: data.supportEmail ?? "",
    supportHours: data.supportHours ?? "",
    whatsappUrl: data.whatsappUrl ?? "",
    whatsappTrackUrl: data.whatsappTrackUrl ?? "",
    wholesaleInquiryUrl: data.wholesaleInquiryUrl ?? "",
    happyCustomersLabel: data.happyCustomersLabel ?? "",
    repeatCustomersLabel: data.repeatCustomersLabel ?? "",
    searchPlaceholder: data.searchPlaceholder ?? "",
    footerAboutHeading: data.footerAboutHeading ?? "",
    footerAboutBody: data.footerAboutBody ?? "",
    footerContactEyebrow: data.footerContactEyebrow ?? "",
  };
}

export function SiteSettingsTab({ showAlert }: AdminTabFeedbackProps) {
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminSiteSettings();

  if (isLoading) {
    return (
      <div className={styles.tableCard} style={{ padding: 20 }}>
        <table>
          <tbody>
            <AdminTableSkeleton rows={5} columns={["title", "text"]} />
          </tbody>
        </table>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <AdminQueryError
        title="Could not load store settings"
        description={toAdminErrorMessage(error)}
        isRetrying={isFetching}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <SiteSettingsForm
      key={`${data.brandName}-${data.supportPhone ?? "default"}-${data.freeShippingThreshold}`}
      initialData={data}
      showAlert={showAlert}
    />
  );
}

function SiteSettingsForm({
  initialData,
  showAlert,
}: {
  initialData: StorefrontSiteSettings;
  showAlert: AdminTabFeedbackProps["showAlert"];
}) {
  const updateMutation = useUpdateAdminSiteSettings();
  const [form, setForm] = useState<AdminSiteSettingsUpdateInput>(() =>
    toFormState(initialData),
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = adminSiteSettingsUpdateSchema.safeParse({
      ...form,
      llpin: form.llpin?.trim() || null,
      gstin: form.gstin?.trim() || null,
      headerLogoUrl: form.headerLogoUrl?.trim() || null,
      footerLogoUrl: form.footerLogoUrl?.trim() || null,
      sanskritMotto: form.sanskritMotto?.trim() || null,
      mottoTranslation: form.mottoTranslation?.trim() || null,
      mantraText: form.mantraText?.trim() || null,
      antiCounterfeitHeading: form.antiCounterfeitHeading?.trim() || null,
      antiCounterfeitBody: form.antiCounterfeitBody?.trim() || null,
      supportPhone: form.supportPhone?.trim() || null,
      supportEmail: form.supportEmail?.trim() || null,
      supportHours: form.supportHours?.trim() || null,
      whatsappUrl: form.whatsappUrl?.trim() || null,
      whatsappTrackUrl: form.whatsappTrackUrl?.trim() || null,
      wholesaleInquiryUrl: form.wholesaleInquiryUrl?.trim() || null,
      happyCustomersLabel: form.happyCustomersLabel?.trim() || null,
      repeatCustomersLabel: form.repeatCustomersLabel?.trim() || null,
      searchPlaceholder: form.searchPlaceholder?.trim() || null,
      footerAboutHeading: form.footerAboutHeading?.trim() || null,
      footerAboutBody: form.footerAboutBody?.trim() || null,
      footerContactEyebrow: form.footerContactEyebrow?.trim() || null,
    });

    if (!parsed.success) {
      showAlert("Please fill in your brand name, address, and shipping labels.", "Check Details");
      return;
    }

    try {
      await updateMutation.mutateAsync(parsed.data);
      showAlert("Store settings saved.", "Saved");
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Save Failed");
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} style={{ display: "grid", gap: "1.25rem" }}>
      <AdminTabHeader
        title="Store Settings"
        description="Your store branding, logos, customer support contact, and delivery rules."
        actions={
          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? "Saving…" : "Save Settings"}
          </button>
        }
      />

      <div className={styles.formCard}>
        <h3 className={styles.formTitle}>1. Brand Identity &amp; Logos</h3>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Brand Name *</label>
            <input
              type="text"
              className={styles.input}
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Legal Business Name *</label>
            <input
              type="text"
              className={styles.input}
              required
              value={form.legalEntityName}
              onChange={(e) => setForm({ ...form, legalEntityName: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Copyright Line *</label>
            <input
              type="text"
              className={styles.input}
              required
              value={form.copyrightText}
              onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>GST Number (Optional)</label>
            <input
              type="text"
              className={styles.input}
              value={form.gstin ?? ""}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
            />
          </div>
          <div className={clsx(styles.field, styles.fullSpan)}>
            <label className={styles.fieldLabel}>Registered Address *</label>
            <input
              type="text"
              className={styles.input}
              required
              value={form.registeredAddress}
              onChange={(e) => setForm({ ...form, registeredAddress: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Sanskrit Motto</label>
            <input
              type="text"
              className={styles.input}
              value={form.sanskritMotto ?? ""}
              onChange={(e) => setForm({ ...form, sanskritMotto: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Motto Translation</label>
            <input
              type="text"
              className={styles.input}
              value={form.mottoTranslation ?? ""}
              onChange={(e) => setForm({ ...form, mottoTranslation: e.target.value })}
            />
          </div>
          <AdminImageUploader
            label="Header Logo"
            value={form.headerLogoUrl ?? ""}
            onChange={(url) => setForm({ ...form, headerLogoUrl: url })}
            entity="brand"
            entityId="default"
          />
          <AdminImageUploader
            label="Footer Logo"
            value={form.footerLogoUrl ?? ""}
            onChange={(url) => setForm({ ...form, footerLogoUrl: url })}
            entity="brand"
            entityId="default"
          />
        </div>
      </div>

      <div className={styles.formCard}>
        <h3 className={styles.formTitle}>2. WhatsApp, Customer Support &amp; Shipping</h3>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Support Phone</label>
            <input
              type="text"
              className={styles.input}
              value={form.supportPhone ?? ""}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Support Email</label>
            <input
              type="email"
              className={styles.input}
              value={form.supportEmail ?? ""}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Support Hours</label>
            <input
              type="text"
              className={styles.input}
              value={form.supportHours ?? ""}
              onChange={(e) => setForm({ ...form, supportHours: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>WhatsApp Chat Link</label>
            <input
              type="text"
              className={styles.input}
              value={form.whatsappUrl ?? ""}
              onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Order Tracking Link</label>
            <input
              type="text"
              className={styles.input}
              value={form.whatsappTrackUrl ?? ""}
              onChange={(e) => setForm({ ...form, whatsappTrackUrl: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Free Shipping Note *</label>
            <input
              type="text"
              className={styles.input}
              required
              value={form.prepaidShippingLabel}
              onChange={(e) => setForm({ ...form, prepaidShippingLabel: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Cash on Delivery Fee (₹)</label>
            <input
              type="number"
              min={0}
              className={styles.input}
              value={form.codFee}
              onChange={(e) => setForm({ ...form, codFee: Number(e.target.value) || 0 })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Free Delivery Over (₹)</label>
            <input
              type="number"
              min={0}
              className={styles.input}
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) || 0 })
              }
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Dispatch Speed Note *</label>
            <input
              type="text"
              className={styles.input}
              required
              value={form.shipsInLabel}
              onChange={(e) => setForm({ ...form, shipsInLabel: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Estimated Delivery Time *</label>
            <input
              type="text"
              className={styles.input}
              required
              value={form.deliveryWindowLabel}
              onChange={(e) => setForm({ ...form, deliveryWindowLabel: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className={styles.formCard}>
        <h3 className={styles.formTitle}>3. Search Bar &amp; Store Stats</h3>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Search Placeholder</label>
            <input
              type="text"
              className={styles.input}
              value={form.searchPlaceholder ?? ""}
              onChange={(e) => setForm({ ...form, searchPlaceholder: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Happy Customers Stat</label>
            <input
              type="text"
              className={styles.input}
              value={form.happyCustomersLabel ?? ""}
              onChange={(e) => setForm({ ...form, happyCustomersLabel: e.target.value })}
            />
          </div>
          <AdminChipListInput
            label="Popular Search Chips"
            values={form.popularSearchTerms}
            onChange={(next) => setForm({ ...form, popularSearchTerms: next })}
            placeholder="e.g. Chandan"
            fullWidth
          />
        </div>
      </div>
    </form>
  );
}

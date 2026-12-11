import {
  formatDateTime,
  type AdminSiteSettings,
  type UpdateSiteSettingsInput,
} from "@repo/shared";
import clsx from "clsx";
import { useState, type FormEvent } from "react";
import {
  toAdminErrorMessage,
  useAdminSiteSettings,
  useSiteSettingsMutation,
} from "../../api";
import type { AdminTabFeedbackProps } from "../../types";
import {
  AdminChipListInput,
  AdminImageUploader,
  AdminSectionGuide,
  AdminTabHeader,
  adminSharedStyles as s,
} from "../shared";

type SettingsSubTab = "brand" | "motto" | "support" | "shipping" | "search";

function toFormDraft(settings: AdminSiteSettings): UpdateSiteSettingsInput {
  return {
    brandName: settings.brandName,
    legalEntityName: settings.legalEntityName,
    copyrightText: settings.copyrightText,
    registeredAddress: settings.registeredAddress,
    llpin: settings.llpin ?? "",
    gstin: settings.gstin ?? "",
    headerLogoUrl: settings.headerLogoUrl ?? "",
    footerLogoUrl: settings.footerLogoUrl ?? "",
    sanskritMotto: settings.sanskritMotto ?? "",
    mottoTranslation: settings.mottoTranslation ?? "",
    mantraText: settings.mantraText ?? "",
    antiCounterfeitHeading: settings.antiCounterfeitHeading ?? "",
    antiCounterfeitBody: settings.antiCounterfeitBody ?? "",
    supportPhone: settings.supportPhone ?? "",
    supportEmail: settings.supportEmail ?? "",
    supportHours: settings.supportHours ?? "",
    whatsappUrl: settings.whatsappUrl ?? "",
    whatsappTrackUrl: settings.whatsappTrackUrl ?? "",
    bulkGiftingWhatsappUrl: settings.bulkGiftingWhatsappUrl ?? "",
    newsletterSignupUrl: settings.newsletterSignupUrl ?? "",
    wholesaleInquiryUrl: settings.wholesaleInquiryUrl ?? "",
    accountUrl: settings.accountUrl ?? "",
    primaryOfferUrl: settings.primaryOfferUrl ?? "",
    megaMenuOfferLabel: settings.megaMenuOfferLabel ?? "",
    megaMenuOfferHref: settings.megaMenuOfferHref ?? "",
    shipsInLabel: settings.shipsInLabel,
    deliveryWindowLabel: settings.deliveryWindowLabel,
    minDispatchDays: settings.minDispatchDays,
    maxDispatchDays: settings.maxDispatchDays,
    codFee: settings.codFee,
    prepaidShippingLabel: settings.prepaidShippingLabel,
    codShippingLabel: settings.codShippingLabel,
    exchangeWindowHours: settings.exchangeWindowHours,
    happyCustomersLabel: settings.happyCustomersLabel ?? "",
    repeatCustomersLabel: settings.repeatCustomersLabel ?? "",
    popularSearchTerms: settings.popularSearchTerms,
    searchPlaceholder: settings.searchPlaceholder ?? "",
    footerContactEyebrow: settings.footerContactEyebrow ?? "",
    footerContactHeading: settings.footerContactHeading ?? "",
    footerBandHeading: settings.footerBandHeading ?? "",
    collectionsFooterHeading: settings.collectionsFooterHeading ?? "",
  };
}

function cleanNullable(v: string | null | undefined): string | null {
  const trimmed = (v ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function SiteSettingsForm({
  data,
  showAlert,
}: {
  data: AdminSiteSettings;
  showAlert: AdminTabFeedbackProps["showAlert"];
}) {
  const saveMutation = useSiteSettingsMutation();
  const [subTab, setSubTab] = useState<SettingsSubTab>("brand");
  const [form, setForm] = useState<UpdateSiteSettingsInput>(() => toFormDraft(data));
  const [savedNotice, setSavedNotice] = useState(false);

  const updateField = <K extends keyof UpdateSiteSettingsInput>(
    field: K,
    value: UpdateSiteSettingsInput[K],
  ) => {
    setSavedNotice(false);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !form.brandName.trim() ||
      !form.legalEntityName.trim() ||
      !form.copyrightText.trim() ||
      !form.registeredAddress.trim() ||
      !form.shipsInLabel.trim() ||
      !form.deliveryWindowLabel.trim() ||
      !form.prepaidShippingLabel.trim() ||
      !form.codShippingLabel.trim()
    ) {
      showAlert("All required brand, legal, and shipping policy fields must be filled.");
      return;
    }

    const payload: UpdateSiteSettingsInput = {
      ...form,
      brandName: form.brandName.trim(),
      legalEntityName: form.legalEntityName.trim(),
      copyrightText: form.copyrightText.trim(),
      registeredAddress: form.registeredAddress.trim(),
      llpin: cleanNullable(form.llpin),
      gstin: cleanNullable(form.gstin),
      headerLogoUrl: cleanNullable(form.headerLogoUrl),
      footerLogoUrl: cleanNullable(form.footerLogoUrl),
      sanskritMotto: cleanNullable(form.sanskritMotto),
      mottoTranslation: cleanNullable(form.mottoTranslation),
      mantraText: cleanNullable(form.mantraText),
      antiCounterfeitHeading: cleanNullable(form.antiCounterfeitHeading),
      antiCounterfeitBody: cleanNullable(form.antiCounterfeitBody),
      supportPhone: cleanNullable(form.supportPhone),
      supportEmail: cleanNullable(form.supportEmail),
      supportHours: cleanNullable(form.supportHours),
      whatsappUrl: cleanNullable(form.whatsappUrl),
      whatsappTrackUrl: cleanNullable(form.whatsappTrackUrl),
      bulkGiftingWhatsappUrl: cleanNullable(form.bulkGiftingWhatsappUrl),
      newsletterSignupUrl: cleanNullable(form.newsletterSignupUrl),
      wholesaleInquiryUrl: cleanNullable(form.wholesaleInquiryUrl),
      accountUrl: cleanNullable(form.accountUrl),
      primaryOfferUrl: cleanNullable(form.primaryOfferUrl),
      megaMenuOfferLabel: cleanNullable(form.megaMenuOfferLabel),
      megaMenuOfferHref: cleanNullable(form.megaMenuOfferHref),
      shipsInLabel: form.shipsInLabel.trim(),
      deliveryWindowLabel: form.deliveryWindowLabel.trim(),
      prepaidShippingLabel: form.prepaidShippingLabel.trim(),
      codShippingLabel: form.codShippingLabel.trim(),
      happyCustomersLabel: cleanNullable(form.happyCustomersLabel),
      repeatCustomersLabel: cleanNullable(form.repeatCustomersLabel),
      searchPlaceholder: cleanNullable(form.searchPlaceholder),
      footerContactEyebrow: cleanNullable(form.footerContactEyebrow),
      footerContactHeading: cleanNullable(form.footerContactHeading),
      footerBandHeading: cleanNullable(form.footerBandHeading),
      collectionsFooterHeading: cleanNullable(form.collectionsFooterHeading),
    };

    try {
      await saveMutation.mutateAsync(payload);
      setSavedNotice(true);
    } catch (err) {
      showAlert(toAdminErrorMessage(err), "Failed to update site settings");
    }
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Global Site Settings"
        description="Storefront configuration organized cleanly by topic: brand logos, sacred motto, WhatsApp/support links, dispatch SLAs, and search."
        actions={
          <span className={clsx(s.badge, savedNotice ? s.badgeSuccess : s.badgeGold)}>
            {savedNotice
              ? "Saved just now"
              : `Updated: ${formatDateTime(data.updatedAt)}`}
          </span>
        }
      />

      <AdminSectionGuide
        title="Organized Settings — One Save Button"
        summary="Switch across the 5 sub-tabs below to find any setting without endless scrolling. Your changes across all tabs stay staged until you click Save Site Settings."
      />

      <div className={s.formCard}>
        <form
          onSubmit={(e) => void handleSubmit(e)}
          style={{ width: "100%", minWidth: 0 }}
        >
          <div className={s.subTabs} role="tablist" style={{ marginBottom: "1rem" }}>
            {(
              [
                ["brand", "1. Brand & Logos"],
                ["motto", "2. Motto & Notice"],
                ["support", "3. Support & Links"],
                ["shipping", "4. Dispatch & COD"],
                ["search", "5. Search & Footers"],
              ] as Array<[SettingsSubTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={subTab === id}
                className={clsx(s.subTabBtn, subTab === id && s.subTabActive)}
                onClick={() => setSubTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={s.formGrid}>
            {/* ── Brand & Legal Identity ──────────────────────────────── */}
            {subTab === "brand" ? (
              <div className={s.formSection}>
                <div className={s.formSectionHeader}>
                  <h4 className={s.formSectionTitle}>Brand &amp; Legal Compliance</h4>
                </div>
                <div className={s.formGrid}>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-brand">
                      Brand Name *
                    </label>
                    <input
                      id="set-brand"
                      className={s.input}
                      value={form.brandName}
                      onChange={(e) => updateField("brandName", e.target.value)}
                      required
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-legal">
                      Legal Entity Name *
                    </label>
                    <input
                      id="set-legal"
                      className={s.input}
                      value={form.legalEntityName}
                      onChange={(e) => updateField("legalEntityName", e.target.value)}
                      required
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-copyright">
                      Copyright Text *
                    </label>
                    <input
                      id="set-copyright"
                      className={s.input}
                      value={form.copyrightText}
                      onChange={(e) => updateField("copyrightText", e.target.value)}
                      required
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-llpin">
                      LLPIN &amp; GSTIN
                    </label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <input
                        id="set-llpin"
                        className={s.input}
                        value={form.llpin ?? ""}
                        onChange={(e) => updateField("llpin", e.target.value)}
                        placeholder="LLPIN"
                      />
                      <input
                        className={s.input}
                        value={form.gstin ?? ""}
                        onChange={(e) => updateField("gstin", e.target.value)}
                        placeholder="GSTIN"
                      />
                    </div>
                  </div>
                  <div className={clsx(s.field, s.fullSpan)}>
                    <label className={s.fieldLabel} htmlFor="set-addr">
                      Registered Address *
                    </label>
                    <textarea
                      id="set-addr"
                      className={s.textarea}
                      value={form.registeredAddress}
                      onChange={(e) => updateField("registeredAddress", e.target.value)}
                      required
                    />
                  </div>
                  <AdminImageUploader
                    label="Header Logo"
                    value={form.headerLogoUrl ?? ""}
                    onChange={(url) => updateField("headerLogoUrl", url)}
                    entity="settings"
                    entityId="default"
                  />
                  <AdminImageUploader
                    label="Footer Logo"
                    value={form.footerLogoUrl ?? ""}
                    onChange={(url) => updateField("footerLogoUrl", url)}
                    entity="settings"
                    entityId="default"
                  />
                </div>
              </div>
            ) : null}

            {/* ── Mantra & Authenticity ───────────────────────────────── */}
            {subTab === "motto" ? (
              <div className={s.formSection}>
                <div className={s.formSectionHeader}>
                  <h4 className={s.formSectionTitle}>
                    Sacred Motto &amp; Anti-Counterfeit Notice
                  </h4>
                </div>
                <div className={s.formGrid}>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-motto">
                      Sanskrit Motto
                    </label>
                    <input
                      id="set-motto"
                      className={s.input}
                      value={form.sanskritMotto ?? ""}
                      onChange={(e) => updateField("sanskritMotto", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-motto-trans">
                      Motto Translation
                    </label>
                    <input
                      id="set-motto-trans"
                      className={s.input}
                      value={form.mottoTranslation ?? ""}
                      onChange={(e) => updateField("mottoTranslation", e.target.value)}
                    />
                  </div>
                  <div className={clsx(s.field, s.fullSpan)}>
                    <label className={s.fieldLabel} htmlFor="set-mantra">
                      Footer Mantra Text
                    </label>
                    <input
                      id="set-mantra"
                      className={s.input}
                      value={form.mantraText ?? ""}
                      onChange={(e) => updateField("mantraText", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-anti-h">
                      Anti-Counterfeit Heading
                    </label>
                    <input
                      id="set-anti-h"
                      className={s.input}
                      value={form.antiCounterfeitHeading ?? ""}
                      onChange={(e) =>
                        updateField("antiCounterfeitHeading", e.target.value)
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-anti-b">
                      Anti-Counterfeit Body
                    </label>
                    <input
                      id="set-anti-b"
                      className={s.input}
                      value={form.antiCounterfeitBody ?? ""}
                      onChange={(e) => updateField("antiCounterfeitBody", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {/* ── Support & Action URLs ───────────────────────────────── */}
            {subTab === "support" ? (
              <div className={s.formSection}>
                <div className={s.formSectionHeader}>
                  <h4 className={s.formSectionTitle}>Customer Care &amp; Deep Links</h4>
                </div>
                <div className={s.formGrid}>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-phone">
                      Support Phone
                    </label>
                    <input
                      id="set-phone"
                      className={s.input}
                      value={form.supportPhone ?? ""}
                      onChange={(e) => updateField("supportPhone", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-email">
                      Support Email
                    </label>
                    <input
                      id="set-email"
                      type="email"
                      className={s.input}
                      value={form.supportEmail ?? ""}
                      onChange={(e) => updateField("supportEmail", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-hours">
                      Support Hours
                    </label>
                    <input
                      id="set-hours"
                      className={s.input}
                      value={form.supportHours ?? ""}
                      onChange={(e) => updateField("supportHours", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-wa">
                      WhatsApp Concierge URL
                    </label>
                    <input
                      id="set-wa"
                      className={s.input}
                      value={form.whatsappUrl ?? ""}
                      onChange={(e) => updateField("whatsappUrl", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-wa-track">
                      Order Tracking WhatsApp URL
                    </label>
                    <input
                      id="set-wa-track"
                      className={s.input}
                      value={form.whatsappTrackUrl ?? ""}
                      onChange={(e) => updateField("whatsappTrackUrl", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-wa-bulk">
                      Bulk Gifting WhatsApp URL
                    </label>
                    <input
                      id="set-wa-bulk"
                      className={s.input}
                      value={form.bulkGiftingWhatsappUrl ?? ""}
                      onChange={(e) =>
                        updateField("bulkGiftingWhatsappUrl", e.target.value)
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-news">
                      Newsletter &amp; Wholesale URLs
                    </label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <input
                        id="set-news"
                        className={s.input}
                        value={form.newsletterSignupUrl ?? ""}
                        onChange={(e) =>
                          updateField("newsletterSignupUrl", e.target.value)
                        }
                        placeholder="Newsletter URL"
                      />
                      <input
                        className={s.input}
                        value={form.wholesaleInquiryUrl ?? ""}
                        onChange={(e) =>
                          updateField("wholesaleInquiryUrl", e.target.value)
                        }
                        placeholder="Wholesale URL"
                      />
                    </div>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-offer-url">
                      Primary Offer &amp; Account URLs
                    </label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <input
                        id="set-offer-url"
                        className={s.input}
                        value={form.primaryOfferUrl ?? ""}
                        onChange={(e) => updateField("primaryOfferUrl", e.target.value)}
                        placeholder="Primary offer URL"
                      />
                      <input
                        className={s.input}
                        value={form.accountUrl ?? ""}
                        onChange={(e) => updateField("accountUrl", e.target.value)}
                        placeholder="Account URL"
                      />
                    </div>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-mm-offer-l">
                      Mega-Menu Offer Label
                    </label>
                    <input
                      id="set-mm-offer-l"
                      className={s.input}
                      value={form.megaMenuOfferLabel ?? ""}
                      onChange={(e) => updateField("megaMenuOfferLabel", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-mm-offer-h">
                      Mega-Menu Offer Href
                    </label>
                    <input
                      id="set-mm-offer-h"
                      className={s.input}
                      value={form.megaMenuOfferHref ?? ""}
                      onChange={(e) => updateField("megaMenuOfferHref", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {/* ── Shipping, Dispatch & COD ────────────────────────────── */}
            {subTab === "shipping" ? (
              <div className={s.formSection}>
                <div className={s.formSectionHeader}>
                  <h4 className={s.formSectionTitle}>
                    Shipping, Dispatch SLA &amp; COD Policy
                  </h4>
                </div>
                <div className={s.formGrid}>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-ships">
                      Ships-In Label *
                    </label>
                    <input
                      id="set-ships"
                      className={s.input}
                      value={form.shipsInLabel}
                      onChange={(e) => updateField("shipsInLabel", e.target.value)}
                      required
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-delivery">
                      Delivery Window Label *
                    </label>
                    <input
                      id="set-delivery"
                      className={s.input}
                      value={form.deliveryWindowLabel}
                      onChange={(e) => updateField("deliveryWindowLabel", e.target.value)}
                      required
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-min-days">
                      Dispatch Days (Min – Max)
                    </label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <input
                        id="set-min-days"
                        type="number"
                        min={0}
                        className={s.input}
                        value={form.minDispatchDays}
                        onChange={(e) =>
                          updateField(
                            "minDispatchDays",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                      <input
                        type="number"
                        min={0}
                        className={s.input}
                        value={form.maxDispatchDays}
                        onChange={(e) =>
                          updateField(
                            "maxDispatchDays",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                    </div>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-cod-fee">
                      COD Fee (INR) &amp; Exchange Window (hrs)
                    </label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <input
                        id="set-cod-fee"
                        type="number"
                        min={0}
                        className={s.input}
                        value={form.codFee}
                        onChange={(e) =>
                          updateField("codFee", Math.max(0, Number(e.target.value) || 0))
                        }
                      />
                      <input
                        type="number"
                        min={0}
                        className={s.input}
                        value={form.exchangeWindowHours}
                        onChange={(e) =>
                          updateField(
                            "exchangeWindowHours",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                    </div>
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-prepaid">
                      Prepaid Shipping Label *
                    </label>
                    <input
                      id="set-prepaid"
                      className={s.input}
                      value={form.prepaidShippingLabel}
                      onChange={(e) =>
                        updateField("prepaidShippingLabel", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-cod-label">
                      COD Shipping Label *
                    </label>
                    <input
                      id="set-cod-label"
                      className={s.input}
                      value={form.codShippingLabel}
                      onChange={(e) => updateField("codShippingLabel", e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {/* ── Social Proof, Search & Footer Headings ──────────────── */}
            {subTab === "search" ? (
              <div className={s.formSection}>
                <div className={s.formSectionHeader}>
                  <h4 className={s.formSectionTitle}>
                    Search Overlay, Proof &amp; Footer Headings
                  </h4>
                </div>
                <div className={s.formGrid}>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-happy">
                      Happy Customers Label
                    </label>
                    <input
                      id="set-happy"
                      className={s.input}
                      value={form.happyCustomersLabel ?? ""}
                      onChange={(e) => updateField("happyCustomersLabel", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-repeat">
                      Repeat Customers Label
                    </label>
                    <input
                      id="set-repeat"
                      className={s.input}
                      value={form.repeatCustomersLabel ?? ""}
                      onChange={(e) =>
                        updateField("repeatCustomersLabel", e.target.value)
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-search-ph">
                      Search Input Placeholder
                    </label>
                    <input
                      id="set-search-ph"
                      className={s.input}
                      value={form.searchPlaceholder ?? ""}
                      onChange={(e) => updateField("searchPlaceholder", e.target.value)}
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-fc-eye">
                      Footer Contact Eyebrow
                    </label>
                    <input
                      id="set-fc-eye"
                      className={s.input}
                      value={form.footerContactEyebrow ?? ""}
                      onChange={(e) =>
                        updateField("footerContactEyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-fc-head">
                      Footer Contact Heading
                    </label>
                    <input
                      id="set-fc-head"
                      className={s.input}
                      value={form.footerContactHeading ?? ""}
                      onChange={(e) =>
                        updateField("footerContactHeading", e.target.value)
                      }
                    />
                  </div>
                  <div className={s.field}>
                    <label className={s.fieldLabel} htmlFor="set-f-band">
                      Footer Band Heading &amp; Collections Footer Heading
                    </label>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <input
                        id="set-f-band"
                        className={s.input}
                        value={form.footerBandHeading ?? ""}
                        onChange={(e) => updateField("footerBandHeading", e.target.value)}
                        placeholder="Footer band heading"
                      />
                      <input
                        className={s.input}
                        value={form.collectionsFooterHeading ?? ""}
                        onChange={(e) =>
                          updateField("collectionsFooterHeading", e.target.value)
                        }
                        placeholder="Collections footer heading"
                      />
                    </div>
                  </div>
                  <AdminChipListInput
                    label="Popular Search Terms"
                    values={form.popularSearchTerms ?? []}
                    onChange={(next) => updateField("popularSearchTerms", next)}
                    placeholder="Add suggested search query..."
                    fullWidth
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className={s.formFooter}>
            <div className={s.formSubmitGroup}>
              <button
                type="submit"
                className={s.btnPrimary}
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? "Saving Settings…" : "Save Site Settings"}
              </button>
              <button
                type="button"
                className={s.btnCancel}
                disabled={saveMutation.isPending}
                onClick={() => {
                  setForm(toFormDraft(data));
                  setSavedNotice(false);
                }}
              >
                Reset Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function SiteSettingsSkeleton() {
  return (
    <div className={s.tabContainer} aria-busy="true" aria-label="Loading site settings">
      <AdminTabHeader
        title="Global Site Settings"
        description="Storefront configuration organized cleanly by topic: brand logos, sacred motto, WhatsApp/support links, dispatch SLAs, and search."
        actions={
          <div
            className={clsx(s.skeleton, s.skeletonPill)}
            style={{ width: 156, height: 24 }}
            aria-hidden="true"
          />
        }
      />

      <AdminSectionGuide
        title="Organized Settings — One Save Button"
        summary="Switch across the 5 sub-tabs below to find any setting without endless scrolling. Your changes across all tabs stay staged until you click Save Site Settings."
      />

      <div className={s.formCard}>
        <div className={s.subTabs} style={{ marginBottom: "1rem" }} aria-hidden="true">
          {[122, 134, 128, 136, 138].map((w, idx) => (
            <div
              key={idx}
              className={s.skeleton}
              style={{ width: w, height: 34, borderRadius: "var(--radius-sm)" }}
            />
          ))}
        </div>

        <div className={s.formGrid} aria-hidden="true">
          <div className={s.formSection}>
            <div className={s.formSectionHeader}>
              <div className={s.skeleton} style={{ width: 210, height: 18 }} />
            </div>
            <div className={s.formGrid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={s.field}>
                  <div className={s.skeleton} style={{ width: "44%", height: 13 }} />
                  <div className={s.skeleton} style={{ width: "100%", height: 40 }} />
                </div>
              ))}
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={`up-${i}`} className={s.field}>
                  <div className={s.skeleton} style={{ width: "48%", height: 13 }} />
                  <div className={s.uploaderRow}>
                    <div className={s.skeleton} style={{ width: 88, height: 88 }} />
                    <div style={{ flex: "1 1 200px", display: "grid", gap: 8 }}>
                      <div className={s.skeleton} style={{ width: 136, height: 36 }} />
                      <div className={s.skeleton} style={{ width: "100%", height: 40 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={clsx(s.fullSpan, s.formFooter)}>
            <div className={s.formSubmitGroup}>
              <div className={s.skeleton} style={{ width: 158, height: 40 }} />
              <div className={s.skeleton} style={{ width: 128, height: 40 }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SiteSettingsTab({ showAlert }: AdminTabFeedbackProps) {
  const { data, isLoading } = useAdminSiteSettings();

  if (isLoading || !data) {
    return <SiteSettingsSkeleton />;
  }

  return <SiteSettingsForm key={data.updatedAt} data={data} showAlert={showAlert} />;
}

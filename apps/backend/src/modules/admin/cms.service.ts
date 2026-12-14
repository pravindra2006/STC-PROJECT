import type { Database } from "@repo/db";
import type {
  AdminAnnouncementRecord,
  AdminAnnouncementUpsertInput,
  AdminFooterLinkRecord,
  AdminFooterLinkUpsertInput,
  AdminHeroSlideRecord,
  AdminHeroSlideUpsertInput,
  AdminHomeSectionRecord,
  AdminHomeSectionUpdateInput,
  AdminHomepageBundle,
  AdminMarqueeItemRecord,
  AdminMarqueeItemUpsertInput,
  AdminScentPlaceRecord,
  AdminScentPlaceUpsertInput,
  AdminSiteSettingsUpdateInput,
  AdminSocialLinkRecord,
  AdminSocialLinkUpsertInput,
  AdminTrustFactRecord,
  AdminTrustFactUpsertInput,
  StorefrontSiteSettings,
} from "@repo/shared";
import { NotFoundError } from "../../errors/app-error.ts";
import { rethrowPrismaError, toIso } from "./admin-utils.ts";

// ============================================================================
// SITE SETTINGS
// ============================================================================

export async function getSiteSettings(db: Database): Promise<StorefrontSiteSettings> {
  const row = await db.siteSettings.findUnique({ where: { id: "default" } });
  if (!row) throw new NotFoundError("Site settings not found");
  return {
    brandName: row.brandName,
    legalEntityName: row.legalEntityName,
    copyrightText: row.copyrightText,
    registeredAddress: row.registeredAddress,
    llpin: row.llpin,
    gstin: row.gstin,
    headerLogoUrl: row.headerLogoUrl,
    footerLogoUrl: row.footerLogoUrl,
    sanskritMotto: row.sanskritMotto,
    mottoTranslation: row.mottoTranslation,
    mantraText: row.mantraText,
    antiCounterfeitHeading: row.antiCounterfeitHeading,
    antiCounterfeitBody: row.antiCounterfeitBody,
    supportPhone: row.supportPhone,
    supportEmail: row.supportEmail,
    supportHours: row.supportHours,
    whatsappUrl: row.whatsappUrl,
    whatsappTrackUrl: row.whatsappTrackUrl,
    wholesaleInquiryUrl: row.wholesaleInquiryUrl,
    shipsInLabel: row.shipsInLabel,
    deliveryWindowLabel: row.deliveryWindowLabel,
    minDispatchDays: row.minDispatchDays,
    maxDispatchDays: row.maxDispatchDays,
    codFee: row.codFee,
    freeShippingThreshold: row.freeShippingThreshold,
    prepaidShippingLabel: row.prepaidShippingLabel,
    codShippingLabel: row.codShippingLabel,
    exchangeWindowHours: row.exchangeWindowHours,
    happyCustomersLabel: row.happyCustomersLabel,
    repeatCustomersLabel: row.repeatCustomersLabel,
    popularSearchTerms: row.popularSearchTerms,
    searchPlaceholder: row.searchPlaceholder,
    footerAboutHeading: row.footerAboutHeading,
    footerAboutBody: row.footerAboutBody,
    footerContactEyebrow: row.footerContactEyebrow,
  };
}

export async function updateSiteSettings(
  db: Database,
  input: AdminSiteSettingsUpdateInput,
): Promise<StorefrontSiteSettings> {
  try {
    await db.siteSettings.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        brandName: input.brandName,
        legalEntityName: input.legalEntityName,
        copyrightText: input.copyrightText,
        registeredAddress: input.registeredAddress,
        llpin: input.llpin ?? null,
        gstin: input.gstin ?? null,
        headerLogoUrl: input.headerLogoUrl ?? null,
        footerLogoUrl: input.footerLogoUrl ?? null,
        sanskritMotto: input.sanskritMotto ?? null,
        mottoTranslation: input.mottoTranslation ?? null,
        mantraText: input.mantraText ?? null,
        antiCounterfeitHeading: input.antiCounterfeitHeading ?? null,
        antiCounterfeitBody: input.antiCounterfeitBody ?? null,
        supportPhone: input.supportPhone ?? null,
        supportEmail: input.supportEmail ?? null,
        supportHours: input.supportHours ?? null,
        whatsappUrl: input.whatsappUrl ?? null,
        whatsappTrackUrl: input.whatsappTrackUrl ?? null,
        wholesaleInquiryUrl: input.wholesaleInquiryUrl ?? null,
        shipsInLabel: input.shipsInLabel,
        deliveryWindowLabel: input.deliveryWindowLabel,
        minDispatchDays: input.minDispatchDays,
        maxDispatchDays: input.maxDispatchDays,
        codFee: input.codFee,
        freeShippingThreshold: input.freeShippingThreshold,
        prepaidShippingLabel: input.prepaidShippingLabel,
        codShippingLabel: input.codShippingLabel,
        exchangeWindowHours: input.exchangeWindowHours,
        happyCustomersLabel: input.happyCustomersLabel ?? null,
        repeatCustomersLabel: input.repeatCustomersLabel ?? null,
        popularSearchTerms: input.popularSearchTerms,
        searchPlaceholder: input.searchPlaceholder ?? null,
        footerAboutHeading: input.footerAboutHeading ?? null,
        footerAboutBody: input.footerAboutBody ?? null,
        footerContactEyebrow: input.footerContactEyebrow ?? null,
      },
      update: {
        brandName: input.brandName,
        legalEntityName: input.legalEntityName,
        copyrightText: input.copyrightText,
        registeredAddress: input.registeredAddress,
        llpin: input.llpin ?? null,
        gstin: input.gstin ?? null,
        headerLogoUrl: input.headerLogoUrl ?? null,
        footerLogoUrl: input.footerLogoUrl ?? null,
        sanskritMotto: input.sanskritMotto ?? null,
        mottoTranslation: input.mottoTranslation ?? null,
        mantraText: input.mantraText ?? null,
        antiCounterfeitHeading: input.antiCounterfeitHeading ?? null,
        antiCounterfeitBody: input.antiCounterfeitBody ?? null,
        supportPhone: input.supportPhone ?? null,
        supportEmail: input.supportEmail ?? null,
        supportHours: input.supportHours ?? null,
        whatsappUrl: input.whatsappUrl ?? null,
        whatsappTrackUrl: input.whatsappTrackUrl ?? null,
        wholesaleInquiryUrl: input.wholesaleInquiryUrl ?? null,
        shipsInLabel: input.shipsInLabel,
        deliveryWindowLabel: input.deliveryWindowLabel,
        minDispatchDays: input.minDispatchDays,
        maxDispatchDays: input.maxDispatchDays,
        codFee: input.codFee,
        freeShippingThreshold: input.freeShippingThreshold,
        prepaidShippingLabel: input.prepaidShippingLabel,
        codShippingLabel: input.codShippingLabel,
        exchangeWindowHours: input.exchangeWindowHours,
        happyCustomersLabel: input.happyCustomersLabel ?? null,
        repeatCustomersLabel: input.repeatCustomersLabel ?? null,
        popularSearchTerms: input.popularSearchTerms,
        searchPlaceholder: input.searchPlaceholder ?? null,
        footerAboutHeading: input.footerAboutHeading ?? null,
        footerAboutBody: input.footerAboutBody ?? null,
        footerContactEyebrow: input.footerContactEyebrow ?? null,
      },
    });
    return await getSiteSettings(db);
  } catch (err) {
    rethrowPrismaError(err, "settings");
  }
}

// ============================================================================
// HOMEPAGE BUNDLE & INDIVIDUAL ENTITIES
// ============================================================================

export async function getHomepageBundle(db: Database): Promise<AdminHomepageBundle> {
  const [
    heroRows,
    sectionRows,
    announcementRows,
    placeRows,
    marqueeRows,
    trustRows,
    socialRows,
    footerRows,
  ] = await Promise.all([
    db.heroSlide.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    db.homeSectionConfig.findMany({ orderBy: [{ key: "asc" }] }),
    db.announcement.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    db.scentPlace.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    db.marqueeItem.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }, { id: "asc" }] }),
    db.trustFact.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }, { id: "asc" }] }),
    db.socialLink.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    db.footerLink.findMany({ orderBy: [{ columnTitle: "asc" }, { sortOrder: "asc" }, { id: "asc" }] }),
  ]);

  return {
    heroSlides: heroRows.map((s) => ({
      id: s.id,
      eyebrow: s.eyebrow,
      title: s.title,
      hindiSubtitle: s.hindiSubtitle,
      subtitle: s.subtitle,
      imageUrl: s.imageUrl,
      ctaLabel: s.ctaLabel,
      ctaHref: s.ctaHref,
      secondaryCtaLabel: s.secondaryCtaLabel,
      secondaryCtaHref: s.secondaryCtaHref,
      badgeText: s.badgeText,
      sortOrder: s.sortOrder,
      isActive: s.isActive,
      createdAt: toIso(s.createdAt),
      updatedAt: toIso(s.updatedAt),
    })),
    sections: sectionRows.map((sec) => ({
      id: sec.id,
      key: sec.key,
      eyebrow: sec.eyebrow,
      heading: sec.heading,
      hindiHeading: sec.hindiHeading,
      subtitle: sec.subtitle,
      ctaLabel: sec.ctaLabel,
      ctaHref: sec.ctaHref,
      isVisible: sec.isVisible,
      updatedAt: toIso(sec.updatedAt),
    })),
    announcements: announcementRows.map((a) => ({
      id: a.id,
      badgeText: a.badgeText,
      text: a.text,
      href: a.href,
      sortOrder: a.sortOrder,
      isActive: a.isActive,
    })),
    scentPlaces: placeRows.map((p) => ({
      id: p.id,
      title: p.title,
      hindiTitle: p.hindiTitle,
      scentLabel: p.scentLabel,
      description: p.description,
      imageUrl: p.imageUrl,
      linkHref: p.linkHref,
      sortOrder: p.sortOrder,
      isActive: p.isActive,
    })),
    marqueeItems: marqueeRows.map((m) => ({
      id: m.id,
      placement: m.placement,
      text: m.text,
      hindiText: m.hindiText,
      sortOrder: m.sortOrder,
      isActive: m.isActive,
    })),
    trustFacts: trustRows.map((t) => ({
      id: t.id,
      placement: t.placement,
      iconName: t.iconName,
      badgeText: t.badgeText,
      title: t.title,
      subtitle: t.subtitle,
      sortOrder: t.sortOrder,
      isActive: t.isActive,
    })),
    socialLinks: socialRows.map((s) => ({
      id: s.id,
      platform: s.platform,
      label: s.label,
      href: s.href,
      sortOrder: s.sortOrder,
      isActive: s.isActive,
    })),
    footerLinks: footerRows.map((f) => ({
      id: f.id,
      columnTitle: f.columnTitle,
      label: f.label,
      href: f.href,
      isExternal: f.isExternal,
      sortOrder: f.sortOrder,
      isActive: f.isActive,
    })),
  };
}

// ── Hero Slides ──
export async function createHeroSlide(
  db: Database,
  input: AdminHeroSlideUpsertInput,
): Promise<AdminHeroSlideRecord> {
  try {
    const row = await db.heroSlide.create({
      data: {
        eyebrow: input.eyebrow ?? null,
        title: input.title,
        hindiSubtitle: input.hindiSubtitle ?? null,
        subtitle: input.subtitle ?? null,
        imageUrl: input.imageUrl,
        ctaLabel: input.ctaLabel,
        ctaHref: input.ctaHref,
        secondaryCtaLabel: input.secondaryCtaLabel ?? null,
        secondaryCtaHref: input.secondaryCtaHref ?? null,
        badgeText: input.badgeText ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return { ...row, createdAt: toIso(row.createdAt), updatedAt: toIso(row.updatedAt) };
  } catch (err) {
    rethrowPrismaError(err, "hero slide");
  }
}

export async function updateHeroSlide(
  db: Database,
  id: string,
  input: AdminHeroSlideUpsertInput,
): Promise<AdminHeroSlideRecord> {
  try {
    const row = await db.heroSlide.update({
      where: { id },
      data: {
        eyebrow: input.eyebrow ?? null,
        title: input.title,
        hindiSubtitle: input.hindiSubtitle ?? null,
        subtitle: input.subtitle ?? null,
        imageUrl: input.imageUrl,
        ctaLabel: input.ctaLabel,
        ctaHref: input.ctaHref,
        secondaryCtaLabel: input.secondaryCtaLabel ?? null,
        secondaryCtaHref: input.secondaryCtaHref ?? null,
        badgeText: input.badgeText ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return { ...row, createdAt: toIso(row.createdAt), updatedAt: toIso(row.updatedAt) };
  } catch (err) {
    rethrowPrismaError(err, "hero slide");
  }
}

export async function deleteHeroSlide(db: Database, id: string): Promise<{ deleted: true; id: string }> {
  try {
    await db.heroSlide.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "hero slide");
  }
}

// ── Home Section Copy ──
export async function updateHomeSection(
  db: Database,
  key: string,
  input: AdminHomeSectionUpdateInput,
): Promise<AdminHomeSectionRecord> {
  try {
    const row = await db.homeSectionConfig.upsert({
      where: { key },
      create: {
        key,
        eyebrow: input.eyebrow ?? null,
        heading: input.heading,
        hindiHeading: input.hindiHeading ?? null,
        subtitle: input.subtitle ?? null,
        ctaLabel: input.ctaLabel ?? null,
        ctaHref: input.ctaHref ?? null,
        isVisible: input.isVisible,
      },
      update: {
        eyebrow: input.eyebrow ?? null,
        heading: input.heading,
        hindiHeading: input.hindiHeading ?? null,
        subtitle: input.subtitle ?? null,
        ctaLabel: input.ctaLabel ?? null,
        ctaHref: input.ctaHref ?? null,
        isVisible: input.isVisible,
      },
    });
    return { ...row, updatedAt: toIso(row.updatedAt) };
  } catch (err) {
    rethrowPrismaError(err, "home section");
  }
}

// ── Announcements ──
export async function createAnnouncement(
  db: Database,
  input: AdminAnnouncementUpsertInput,
): Promise<AdminAnnouncementRecord> {
  try {
    const row = await db.announcement.create({
      data: {
        badgeText: input.badgeText ?? null,
        text: input.text,
        href: input.href ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      badgeText: row.badgeText,
      text: row.text,
      href: row.href,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "announcement");
  }
}

export async function updateAnnouncement(
  db: Database,
  id: string,
  input: AdminAnnouncementUpsertInput,
): Promise<AdminAnnouncementRecord> {
  try {
    const row = await db.announcement.update({
      where: { id },
      data: {
        badgeText: input.badgeText ?? null,
        text: input.text,
        href: input.href ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      badgeText: row.badgeText,
      text: row.text,
      href: row.href,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "announcement");
  }
}

export async function deleteAnnouncement(
  db: Database,
  id: string,
): Promise<{ deleted: true; id: string }> {
  try {
    await db.announcement.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "announcement");
  }
}

// ── Scent Places ──
export async function createScentPlace(
  db: Database,
  input: AdminScentPlaceUpsertInput,
): Promise<AdminScentPlaceRecord> {
  try {
    const row = await db.scentPlace.create({
      data: {
        title: input.title,
        hindiTitle: input.hindiTitle ?? null,
        scentLabel: input.scentLabel ?? null,
        description: input.description,
        imageUrl: input.imageUrl,
        linkHref: input.linkHref,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      title: row.title,
      hindiTitle: row.hindiTitle,
      scentLabel: row.scentLabel,
      description: row.description,
      imageUrl: row.imageUrl,
      linkHref: row.linkHref,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "scent place");
  }
}

export async function updateScentPlace(
  db: Database,
  id: string,
  input: AdminScentPlaceUpsertInput,
): Promise<AdminScentPlaceRecord> {
  try {
    const row = await db.scentPlace.update({
      where: { id },
      data: {
        title: input.title,
        hindiTitle: input.hindiTitle ?? null,
        scentLabel: input.scentLabel ?? null,
        description: input.description,
        imageUrl: input.imageUrl,
        linkHref: input.linkHref,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      title: row.title,
      hindiTitle: row.hindiTitle,
      scentLabel: row.scentLabel,
      description: row.description,
      imageUrl: row.imageUrl,
      linkHref: row.linkHref,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "scent place");
  }
}

export async function deleteScentPlace(
  db: Database,
  id: string,
): Promise<{ deleted: true; id: string }> {
  try {
    await db.scentPlace.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "scent place");
  }
}

// ── Marquee Items ──
export async function createMarqueeItem(
  db: Database,
  input: AdminMarqueeItemUpsertInput,
): Promise<AdminMarqueeItemRecord> {
  try {
    const row = await db.marqueeItem.create({
      data: {
        placement: input.placement,
        text: input.text,
        hindiText: input.hindiText ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      placement: row.placement,
      text: row.text,
      hindiText: row.hindiText,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "marquee item");
  }
}

export async function updateMarqueeItem(
  db: Database,
  id: string,
  input: AdminMarqueeItemUpsertInput,
): Promise<AdminMarqueeItemRecord> {
  try {
    const row = await db.marqueeItem.update({
      where: { id },
      data: {
        placement: input.placement,
        text: input.text,
        hindiText: input.hindiText ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      placement: row.placement,
      text: row.text,
      hindiText: row.hindiText,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "marquee item");
  }
}

export async function deleteMarqueeItem(
  db: Database,
  id: string,
): Promise<{ deleted: true; id: string }> {
  try {
    await db.marqueeItem.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "marquee item");
  }
}

// ── Trust Facts / Craft Pillars ──
export async function createTrustFact(
  db: Database,
  input: AdminTrustFactUpsertInput,
): Promise<AdminTrustFactRecord> {
  try {
    const row = await db.trustFact.create({
      data: {
        placement: input.placement,
        iconName: input.iconName ?? null,
        badgeText: input.badgeText ?? null,
        title: input.title,
        subtitle: input.subtitle ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      placement: row.placement,
      iconName: row.iconName,
      badgeText: row.badgeText,
      title: row.title,
      subtitle: row.subtitle,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "trust fact");
  }
}

export async function updateTrustFact(
  db: Database,
  id: string,
  input: AdminTrustFactUpsertInput,
): Promise<AdminTrustFactRecord> {
  try {
    const row = await db.trustFact.update({
      where: { id },
      data: {
        placement: input.placement,
        iconName: input.iconName ?? null,
        badgeText: input.badgeText ?? null,
        title: input.title,
        subtitle: input.subtitle ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return {
      id: row.id,
      placement: row.placement,
      iconName: row.iconName,
      badgeText: row.badgeText,
      title: row.title,
      subtitle: row.subtitle,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "trust fact");
  }
}

export async function deleteTrustFact(
  db: Database,
  id: string,
): Promise<{ deleted: true; id: string }> {
  try {
    await db.trustFact.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "trust fact");
  }
}

// ── Social Links ──
export async function createSocialLink(
  db: Database,
  input: AdminSocialLinkUpsertInput,
): Promise<AdminSocialLinkRecord> {
  try {
    const row = await db.socialLink.create({ data: input });
    return {
      id: row.id,
      platform: row.platform,
      label: row.label,
      href: row.href,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "social link");
  }
}

export async function updateSocialLink(
  db: Database,
  id: string,
  input: AdminSocialLinkUpsertInput,
): Promise<AdminSocialLinkRecord> {
  try {
    const row = await db.socialLink.update({ where: { id }, data: input });
    return {
      id: row.id,
      platform: row.platform,
      label: row.label,
      href: row.href,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "social link");
  }
}

export async function deleteSocialLink(
  db: Database,
  id: string,
): Promise<{ deleted: true; id: string }> {
  try {
    await db.socialLink.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "social link");
  }
}

// ── Footer Links ──
export async function createFooterLink(
  db: Database,
  input: AdminFooterLinkUpsertInput,
): Promise<AdminFooterLinkRecord> {
  try {
    const row = await db.footerLink.create({ data: input });
    return {
      id: row.id,
      columnTitle: row.columnTitle,
      label: row.label,
      href: row.href,
      isExternal: row.isExternal,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "footer link");
  }
}

export async function updateFooterLink(
  db: Database,
  id: string,
  input: AdminFooterLinkUpsertInput,
): Promise<AdminFooterLinkRecord> {
  try {
    const row = await db.footerLink.update({ where: { id }, data: input });
    return {
      id: row.id,
      columnTitle: row.columnTitle,
      label: row.label,
      href: row.href,
      isExternal: row.isExternal,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  } catch (err) {
    rethrowPrismaError(err, "footer link");
  }
}

export async function deleteFooterLink(
  db: Database,
  id: string,
): Promise<{ deleted: true; id: string }> {
  try {
    await db.footerLink.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    rethrowPrismaError(err, "footer link");
  }
}

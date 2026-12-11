import type { Database } from "@repo/db";
import type {
  AdminAnnouncement,
  AdminCarouselSlide,
  AdminMarqueeItem,
  AdminNavMenuGroup,
  AdminPageConfig,
  AdminPageSection,
  AdminSiteSettings,
  AdminSocialLink,
  AdminTrustFact,
  UpdateSiteSettingsInput,
  UpsertAnnouncementInput,
  UpsertCarouselSlideInput,
  UpsertMarqueeItemInput,
  UpsertNavMenuGroupInput,
  UpsertPageConfigInput,
  UpsertPageSectionInput,
  UpsertSocialLinkInput,
  UpsertTrustFactInput,
} from "@repo/shared";
import { NotFoundError } from "../../errors/app-error.ts";
import {
  parseOptionalDate,
  rethrowPrismaError,
  toIso,
  toNullableIso,
} from "./admin-utils.ts";

// ── Site Settings ────────────────────────────────────────────────────────────

function mapSiteSettings(row: {
  id: string;
  brandName: string;
  legalEntityName: string;
  copyrightText: string;
  registeredAddress: string;
  llpin: string | null;
  gstin: string | null;
  headerLogoUrl: string | null;
  footerLogoUrl: string | null;
  sanskritMotto: string | null;
  mottoTranslation: string | null;
  mantraText: string | null;
  antiCounterfeitHeading: string | null;
  antiCounterfeitBody: string | null;
  supportPhone: string | null;
  supportEmail: string | null;
  supportHours: string | null;
  whatsappUrl: string | null;
  whatsappTrackUrl: string | null;
  bulkGiftingWhatsappUrl: string | null;
  newsletterSignupUrl: string | null;
  wholesaleInquiryUrl: string | null;
  accountUrl: string | null;
  primaryOfferUrl: string | null;
  megaMenuOfferLabel: string | null;
  megaMenuOfferHref: string | null;
  shipsInLabel: string;
  deliveryWindowLabel: string;
  minDispatchDays: number;
  maxDispatchDays: number;
  codFee: number;
  prepaidShippingLabel: string;
  codShippingLabel: string;
  exchangeWindowHours: number;
  happyCustomersLabel: string | null;
  repeatCustomersLabel: string | null;
  popularSearchTerms: string[];
  searchPlaceholder: string | null;
  footerContactEyebrow: string | null;
  footerContactHeading: string | null;
  footerBandHeading: string | null;
  collectionsFooterHeading: string | null;
  updatedAt: Date;
}): AdminSiteSettings {
  return {
    id: row.id,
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
    bulkGiftingWhatsappUrl: row.bulkGiftingWhatsappUrl,
    newsletterSignupUrl: row.newsletterSignupUrl,
    wholesaleInquiryUrl: row.wholesaleInquiryUrl,
    accountUrl: row.accountUrl,
    primaryOfferUrl: row.primaryOfferUrl,
    megaMenuOfferLabel: row.megaMenuOfferLabel,
    megaMenuOfferHref: row.megaMenuOfferHref,
    shipsInLabel: row.shipsInLabel,
    deliveryWindowLabel: row.deliveryWindowLabel,
    minDispatchDays: row.minDispatchDays,
    maxDispatchDays: row.maxDispatchDays,
    codFee: row.codFee,
    prepaidShippingLabel: row.prepaidShippingLabel,
    codShippingLabel: row.codShippingLabel,
    exchangeWindowHours: row.exchangeWindowHours,
    happyCustomersLabel: row.happyCustomersLabel,
    repeatCustomersLabel: row.repeatCustomersLabel,
    popularSearchTerms: row.popularSearchTerms,
    searchPlaceholder: row.searchPlaceholder,
    footerContactEyebrow: row.footerContactEyebrow,
    footerContactHeading: row.footerContactHeading,
    footerBandHeading: row.footerBandHeading,
    collectionsFooterHeading: row.collectionsFooterHeading,
    updatedAt: toIso(row.updatedAt),
  };
}

export async function getSiteSettings(db: Database): Promise<AdminSiteSettings> {
  let row = await db.siteSettings.findUnique({ where: { id: "default" } });
  if (!row) {
    row = await db.siteSettings.create({
      data: {
        id: "default",
        brandName: "Sadhna.co",
        legalEntityName: "Ashtaveda Wellness LLP (Sadhna.co)",
        copyrightText: "© 2026 Ashtaveda Wellness LLP (Sadhna.co)",
        registeredAddress: "India",
        shipsInLabel: "Ships in 24 hours",
        deliveryWindowLabel: "Delivered in 3–4 days",
        prepaidShippingLabel: "Pay online: free delivery",
        codShippingLabel: "Cash on delivery: ₹50 extra",
      },
    });
  }

  return mapSiteSettings(row);
}

export async function updateSiteSettings(
  db: Database,
  input: UpdateSiteSettingsInput,
): Promise<AdminSiteSettings> {
  const payload = {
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
    bulkGiftingWhatsappUrl: input.bulkGiftingWhatsappUrl ?? null,
    newsletterSignupUrl: input.newsletterSignupUrl ?? null,
    wholesaleInquiryUrl: input.wholesaleInquiryUrl ?? null,
    accountUrl: input.accountUrl ?? null,
    primaryOfferUrl: input.primaryOfferUrl ?? null,
    megaMenuOfferLabel: input.megaMenuOfferLabel ?? null,
    megaMenuOfferHref: input.megaMenuOfferHref ?? null,
    shipsInLabel: input.shipsInLabel,
    deliveryWindowLabel: input.deliveryWindowLabel,
    minDispatchDays: input.minDispatchDays,
    maxDispatchDays: input.maxDispatchDays,
    codFee: input.codFee,
    prepaidShippingLabel: input.prepaidShippingLabel,
    codShippingLabel: input.codShippingLabel,
    exchangeWindowHours: input.exchangeWindowHours,
    happyCustomersLabel: input.happyCustomersLabel ?? null,
    repeatCustomersLabel: input.repeatCustomersLabel ?? null,
    popularSearchTerms: input.popularSearchTerms,
    searchPlaceholder: input.searchPlaceholder ?? null,
    footerContactEyebrow: input.footerContactEyebrow ?? null,
    footerContactHeading: input.footerContactHeading ?? null,
    footerBandHeading: input.footerBandHeading ?? null,
    collectionsFooterHeading: input.collectionsFooterHeading ?? null,
  };

  const upserted = await db.siteSettings.upsert({
    where: { id: "default" },
    create: { id: "default", ...payload },
    update: payload,
  });

  return mapSiteSettings(upserted);
}

// ── Announcements ────────────────────────────────────────────────────────────

function mapAnnouncement(a: {
  id: string;
  text: string;
  linkLabel: string | null;
  linkHref: string | null;
  sortOrder: number;
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): AdminAnnouncement {
  return {
    id: a.id,
    text: a.text,
    linkLabel: a.linkLabel,
    linkHref: a.linkHref,
    sortOrder: a.sortOrder,
    isActive: a.isActive,
    startsAt: toNullableIso(a.startsAt),
    endsAt: toNullableIso(a.endsAt),
    createdAt: toIso(a.createdAt),
    updatedAt: toIso(a.updatedAt),
  };
}

export async function listAnnouncements(
  db: Database,
  query: { search?: string; isActive?: "true" | "false" } = {},
): Promise<AdminAnnouncement[]> {
  const search = query.search?.trim();
  const rows = await db.announcement.findMany({
    where: {
      ...(search
        ? {
            OR: [
              { text: { contains: search, mode: "insensitive" as const } },
              { linkLabel: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive === "true" } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return rows.map(mapAnnouncement);
}

export async function createAnnouncement(
  db: Database,
  input: UpsertAnnouncementInput,
): Promise<AdminAnnouncement> {
  const created = await db.announcement.create({
    data: {
      text: input.text,
      linkLabel: input.linkLabel ?? null,
      linkHref: input.linkHref ?? null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
      startsAt: parseOptionalDate(input.startsAt),
      endsAt: parseOptionalDate(input.endsAt),
    },
  });
  return mapAnnouncement(created);
}

export async function updateAnnouncement(
  db: Database,
  id: string,
  input: UpsertAnnouncementInput,
): Promise<AdminAnnouncement> {
  try {
    const updated = await db.announcement.update({
      where: { id },
      data: {
        text: input.text,
        linkLabel: input.linkLabel ?? null,
        linkHref: input.linkHref ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
        startsAt: parseOptionalDate(input.startsAt),
        endsAt: parseOptionalDate(input.endsAt),
      },
    });
    return mapAnnouncement(updated);
  } catch (err) {
    return rethrowPrismaError(err, "announcement");
  }
}

export async function patchAnnouncementQuick(
  db: Database,
  id: string,
  isActive: boolean,
): Promise<AdminAnnouncement> {
  try {
    const updated = await db.announcement.update({
      where: { id },
      data: { isActive },
    });
    return mapAnnouncement(updated);
  } catch (err) {
    return rethrowPrismaError(err, "announcement");
  }
}

export async function deleteAnnouncement(db: Database, id: string) {
  try {
    await db.announcement.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "announcement");
  }
}

// ── Marquee Items ────────────────────────────────────────────────────────────

function mapMarquee(m: {
  id: string;
  placement: AdminMarqueeItem["placement"];
  categoryId: string | null;
  text: string;
  href: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): AdminMarqueeItem {
  return {
    id: m.id,
    placement: m.placement,
    categoryId: m.categoryId,
    text: m.text,
    href: m.href,
    sortOrder: m.sortOrder,
    isActive: m.isActive,
    createdAt: toIso(m.createdAt),
    updatedAt: toIso(m.updatedAt),
  };
}

export async function listMarqueeItems(
  db: Database,
  query: {
    placement?: AdminMarqueeItem["placement"];
    search?: string;
    isActive?: "true" | "false";
  } = {},
): Promise<AdminMarqueeItem[]> {
  const search = query.search?.trim();
  const rows = await db.marqueeItem.findMany({
    where: {
      ...(query.placement ? { placement: query.placement } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive === "true" } : {}),
      ...(search ? { text: { contains: search, mode: "insensitive" as const } } : {}),
    },
    orderBy: [{ placement: "asc" }, { sortOrder: "asc" }],
  });
  return rows.map(mapMarquee);
}

export async function createMarqueeItem(
  db: Database,
  input: UpsertMarqueeItemInput,
): Promise<AdminMarqueeItem> {
  try {
    const created = await db.marqueeItem.create({
      data: {
        placement: input.placement,
        categoryId: input.categoryId ?? null,
        text: input.text,
        href: input.href ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return mapMarquee(created);
  } catch (err) {
    return rethrowPrismaError(err, "marquee item");
  }
}

export async function updateMarqueeItem(
  db: Database,
  id: string,
  input: UpsertMarqueeItemInput,
): Promise<AdminMarqueeItem> {
  try {
    const updated = await db.marqueeItem.update({
      where: { id },
      data: {
        placement: input.placement,
        categoryId: input.categoryId ?? null,
        text: input.text,
        href: input.href ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return mapMarquee(updated);
  } catch (err) {
    return rethrowPrismaError(err, "marquee item");
  }
}

export async function deleteMarqueeItem(db: Database, id: string) {
  try {
    await db.marqueeItem.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "marquee item");
  }
}

// ── Trust Facts & Social Links ───────────────────────────────────────────────

function mapTrustFact(f: {
  id: string;
  placement: AdminTrustFact["placement"];
  iconKey: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): AdminTrustFact {
  return {
    id: f.id,
    placement: f.placement,
    iconKey: f.iconKey,
    title: f.title,
    subtitle: f.subtitle,
    description: f.description,
    sortOrder: f.sortOrder,
    isActive: f.isActive,
    createdAt: toIso(f.createdAt),
    updatedAt: toIso(f.updatedAt),
  };
}

export async function listTrustFacts(
  db: Database,
  query: {
    placement?: AdminTrustFact["placement"];
    search?: string;
    isActive?: "true" | "false";
  } = {},
): Promise<AdminTrustFact[]> {
  const search = query.search?.trim();
  const rows = await db.storeTrustFact.findMany({
    where: {
      ...(query.placement ? { placement: query.placement } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive === "true" } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { subtitle: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    orderBy: [{ placement: "asc" }, { sortOrder: "asc" }],
  });
  return rows.map(mapTrustFact);
}

export async function createTrustFact(
  db: Database,
  input: UpsertTrustFactInput,
): Promise<AdminTrustFact> {
  const created = await db.storeTrustFact.create({
    data: {
      placement: input.placement,
      iconKey: input.iconKey ?? null,
      title: input.title,
      subtitle: input.subtitle ?? null,
      description: input.description ?? null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });
  return mapTrustFact(created);
}

export async function updateTrustFact(
  db: Database,
  id: string,
  input: UpsertTrustFactInput,
): Promise<AdminTrustFact> {
  try {
    const updated = await db.storeTrustFact.update({
      where: { id },
      data: {
        placement: input.placement,
        iconKey: input.iconKey ?? null,
        title: input.title,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return mapTrustFact(updated);
  } catch (err) {
    return rethrowPrismaError(err, "trust fact");
  }
}

export async function deleteTrustFact(db: Database, id: string) {
  try {
    await db.storeTrustFact.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "trust fact");
  }
}

function mapSocialLink(s: {
  id: string;
  platform: AdminSocialLink["platform"];
  label: string;
  href: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): AdminSocialLink {
  return {
    id: s.id,
    platform: s.platform,
    label: s.label,
    href: s.href,
    sortOrder: s.sortOrder,
    isActive: s.isActive,
    createdAt: toIso(s.createdAt),
    updatedAt: toIso(s.updatedAt),
  };
}

export async function listSocialLinks(db: Database): Promise<AdminSocialLink[]> {
  const rows = await db.socialLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
  return rows.map(mapSocialLink);
}

export async function createSocialLink(
  db: Database,
  input: UpsertSocialLinkInput,
): Promise<AdminSocialLink> {
  const created = await db.socialLink.create({
    data: {
      platform: input.platform,
      label: input.label,
      href: input.href,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });
  return mapSocialLink(created);
}

export async function updateSocialLink(
  db: Database,
  id: string,
  input: UpsertSocialLinkInput,
): Promise<AdminSocialLink> {
  try {
    const updated = await db.socialLink.update({
      where: { id },
      data: {
        platform: input.platform,
        label: input.label,
        href: input.href,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    return mapSocialLink(updated);
  } catch (err) {
    return rethrowPrismaError(err, "social link");
  }
}

export async function deleteSocialLink(db: Database, id: string) {
  try {
    await db.socialLink.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "social link");
  }
}

// ── Pages, Sections & Carousel Slides ────────────────────────────────────────

const PAGE_CONFIG_INCLUDE = {
  sections: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      buttons: { orderBy: { sortOrder: "asc" as const } },
      stats: { orderBy: { sortOrder: "asc" as const } },
      items: { orderBy: { sortOrder: "asc" as const } },
      _count: { select: { slides: true } },
    },
  },
};

export async function listPages(db: Database): Promise<AdminPageConfig[]> {
  const pages = await db.pageConfig.findMany({
    orderBy: { pageKey: "asc" },
    include: PAGE_CONFIG_INCLUDE,
  });

  return pages.map(mapPageConfigRow);
}

function mapPageConfigRow(page: {
  id: string;
  pageKey: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  exactTitle: boolean;
  heading: string | null;
  subtitle: string | null;
  itemsPerPage: number | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  sections: {
    id: string;
    pageId: string;
    sectionKey: string;
    sectionType: AdminPageSection["sectionType"];
    eyebrow: string | null;
    pillText: string | null;
    title: string | null;
    titleHighlight: string | null;
    subtitle: string | null;
    description: string | null;
    footnote: string | null;
    badgeNumber: string | null;
    badgeLabel: string | null;
    featuredQuote: string | null;
    featuredQuoteAuthor: string | null;
    desktopImageUrl: string | null;
    desktopImageAlt: string | null;
    desktopImageWidth: number | null;
    desktopImageHeight: number | null;
    mobileImageUrl: string | null;
    mobileImageAlt: string | null;
    backgroundImageUrl: string | null;
    bulletPoints: string[];
    bulkCtaTitle: string | null;
    bulkCtaDescription: string | null;
    maxItems: number | null;
    sortOrder: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    _count: { slides: number };
    buttons: AdminPageSection["buttons"];
    stats: AdminPageSection["stats"];
    items: AdminPageSection["items"];
  }[];
}): AdminPageConfig {
  return {
    id: page.id,
    pageKey: page.pageKey,
    title: page.title,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    exactTitle: page.exactTitle,
    heading: page.heading,
    subtitle: page.subtitle,
    itemsPerPage: page.itemsPerPage,
    isActive: page.isActive,
    createdAt: toIso(page.createdAt),
    updatedAt: toIso(page.updatedAt),
    sections: page.sections.map((sec) => ({
      id: sec.id,
      pageId: sec.pageId,
      sectionKey: sec.sectionKey,
      sectionType: sec.sectionType,
      eyebrow: sec.eyebrow,
      pillText: sec.pillText,
      title: sec.title,
      titleHighlight: sec.titleHighlight,
      subtitle: sec.subtitle,
      description: sec.description,
      footnote: sec.footnote,
      badgeNumber: sec.badgeNumber,
      badgeLabel: sec.badgeLabel,
      featuredQuote: sec.featuredQuote,
      featuredQuoteAuthor: sec.featuredQuoteAuthor,
      desktopImageUrl: sec.desktopImageUrl,
      desktopImageAlt: sec.desktopImageAlt,
      desktopImageWidth: sec.desktopImageWidth,
      desktopImageHeight: sec.desktopImageHeight,
      mobileImageUrl: sec.mobileImageUrl,
      mobileImageAlt: sec.mobileImageAlt,
      backgroundImageUrl: sec.backgroundImageUrl,
      bulletPoints: sec.bulletPoints,
      bulkCtaTitle: sec.bulkCtaTitle,
      bulkCtaDescription: sec.bulkCtaDescription,
      maxItems: sec.maxItems,
      sortOrder: sec.sortOrder,
      isActive: sec.isActive,
      slideCount: sec._count.slides,
      buttons: sec.buttons,
      stats: sec.stats,
      items: sec.items,
      createdAt: toIso(sec.createdAt),
      updatedAt: toIso(sec.updatedAt),
    })),
  };
}

export async function getPageById(db: Database, id: string): Promise<AdminPageConfig> {
  const found = await db.pageConfig.findUnique({
    where: { id },
    include: PAGE_CONFIG_INCLUDE,
  });
  if (!found) throw new NotFoundError("Page configuration not found");
  return mapPageConfigRow(found);
}

export async function createPageConfig(
  db: Database,
  input: UpsertPageConfigInput,
): Promise<AdminPageConfig> {
  try {
    const created = await db.pageConfig.create({
      data: {
        pageKey: input.pageKey,
        title: input.title,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
        exactTitle: input.exactTitle,
        heading: input.heading ?? null,
        subtitle: input.subtitle ?? null,
        itemsPerPage: input.itemsPerPage ?? null,
        isActive: input.isActive,
      },
    });
    return getPageById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "page config");
  }
}

export async function updatePageConfig(
  db: Database,
  id: string,
  input: UpsertPageConfigInput,
): Promise<AdminPageConfig> {
  try {
    await db.pageConfig.update({
      where: { id },
      data: {
        pageKey: input.pageKey,
        title: input.title,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
        exactTitle: input.exactTitle,
        heading: input.heading ?? null,
        subtitle: input.subtitle ?? null,
        itemsPerPage: input.itemsPerPage ?? null,
        isActive: input.isActive,
      },
    });
    return getPageById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "page config");
  }
}

export async function deletePageConfig(db: Database, id: string) {
  try {
    await db.pageConfig.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "page config");
  }
}

async function getSectionById(db: Database, id: string): Promise<AdminPageSection> {
  const sec = await db.pageSection.findUnique({
    where: { id },
    include: {
      buttons: { orderBy: { sortOrder: "asc" } },
      stats: { orderBy: { sortOrder: "asc" } },
      items: { orderBy: { sortOrder: "asc" } },
      _count: { select: { slides: true } },
    },
  });
  if (!sec) throw new NotFoundError("Page section not found");

  return {
    id: sec.id,
    pageId: sec.pageId,
    sectionKey: sec.sectionKey,
    sectionType: sec.sectionType,
    eyebrow: sec.eyebrow,
    pillText: sec.pillText,
    title: sec.title,
    titleHighlight: sec.titleHighlight,
    subtitle: sec.subtitle,
    description: sec.description,
    footnote: sec.footnote,
    badgeNumber: sec.badgeNumber,
    badgeLabel: sec.badgeLabel,
    featuredQuote: sec.featuredQuote,
    featuredQuoteAuthor: sec.featuredQuoteAuthor,
    desktopImageUrl: sec.desktopImageUrl,
    desktopImageAlt: sec.desktopImageAlt,
    desktopImageWidth: sec.desktopImageWidth,
    desktopImageHeight: sec.desktopImageHeight,
    mobileImageUrl: sec.mobileImageUrl,
    mobileImageAlt: sec.mobileImageAlt,
    backgroundImageUrl: sec.backgroundImageUrl,
    bulletPoints: sec.bulletPoints,
    bulkCtaTitle: sec.bulkCtaTitle,
    bulkCtaDescription: sec.bulkCtaDescription,
    maxItems: sec.maxItems,
    sortOrder: sec.sortOrder,
    isActive: sec.isActive,
    slideCount: sec._count.slides,
    buttons: sec.buttons.map((b) => ({
      id: b.id,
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
    stats: sec.stats.map((st) => ({
      id: st.id,
      value: st.value,
      label: st.label,
      iconKey: st.iconKey,
      sortOrder: st.sortOrder,
    })),
    items: sec.items.map((it) => ({
      id: it.id,
      itemType: it.itemType,
      slotRole: it.slotRole,
      productId: it.productId,
      variantId: it.variantId,
      categoryId: it.categoryId,
      collectionId: it.collectionId,
      titleOverride: it.titleOverride,
      subtitleOverride: it.subtitleOverride,
      descriptionOverride: it.descriptionOverride,
      badgeOverride: it.badgeOverride,
      ctaLabel: it.ctaLabel,
      hrefOverride: it.hrefOverride,
      imageOverrideUrl: it.imageOverrideUrl,
      imageAlt: it.imageAlt,
      sortOrder: it.sortOrder,
      isActive: it.isActive,
    })),
    createdAt: toIso(sec.createdAt),
    updatedAt: toIso(sec.updatedAt),
  };
}

async function syncSectionChildren(
  db: Database,
  sectionId: string,
  input: UpsertPageSectionInput,
) {
  const ops: Promise<unknown>[] = [];

  if (input.buttons !== undefined) {
    const buttons = input.buttons;
    ops.push(
      (async () => {
        await db.actionButton.deleteMany({ where: { sectionId } });
        if (buttons.length > 0) {
          await db.actionButton.createMany({
            data: buttons.map((b, i) => ({
              sectionId,
              label: b.label,
              href: b.href,
              variant: b.variant,
              actionType: b.actionType,
              iconKey: b.iconKey ?? null,
              openInNewTab: b.openInNewTab,
              targetProductId: b.targetProductId ?? null,
              targetVariantId: b.targetVariantId ?? null,
              sortOrder: b.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.stats !== undefined) {
    const stats = input.stats;
    ops.push(
      (async () => {
        await db.sectionStat.deleteMany({ where: { sectionId } });
        if (stats.length > 0) {
          await db.sectionStat.createMany({
            data: stats.map((st, i) => ({
              sectionId,
              value: st.value,
              label: st.label,
              iconKey: st.iconKey ?? null,
              sortOrder: st.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  if (input.items !== undefined) {
    const items = input.items;
    ops.push(
      (async () => {
        await db.sectionItem.deleteMany({ where: { sectionId } });
        if (items.length > 0) {
          await db.sectionItem.createMany({
            data: items.map((it, i) => ({
              sectionId,
              itemType: it.itemType,
              slotRole: it.slotRole ?? null,
              productId: it.productId ?? null,
              variantId: it.variantId ?? null,
              categoryId: it.categoryId ?? null,
              collectionId: it.collectionId ?? null,
              titleOverride: it.titleOverride ?? null,
              subtitleOverride: it.subtitleOverride ?? null,
              descriptionOverride: it.descriptionOverride ?? null,
              badgeOverride: it.badgeOverride ?? null,
              ctaLabel: it.ctaLabel ?? null,
              hrefOverride: it.hrefOverride ?? null,
              imageOverrideUrl: it.imageOverrideUrl ?? null,
              imageAlt: it.imageAlt ?? null,
              sortOrder: it.sortOrder ?? i,
              isActive: it.isActive,
            })),
          });
        }
      })(),
    );
  }

  await Promise.all(ops);
}

export async function createPageSection(
  db: Database,
  input: UpsertPageSectionInput,
): Promise<AdminPageSection> {
  try {
    const created = await db.pageSection.create({
      data: {
        pageId: input.pageId,
        sectionKey: input.sectionKey,
        sectionType: input.sectionType,
        eyebrow: input.eyebrow ?? null,
        pillText: input.pillText ?? null,
        title: input.title ?? null,
        titleHighlight: input.titleHighlight ?? null,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        footnote: input.footnote ?? null,
        badgeNumber: input.badgeNumber ?? null,
        badgeLabel: input.badgeLabel ?? null,
        featuredQuote: input.featuredQuote ?? null,
        featuredQuoteAuthor: input.featuredQuoteAuthor ?? null,
        desktopImageUrl: input.desktopImageUrl ?? null,
        desktopImageAlt: input.desktopImageAlt ?? null,
        desktopImageWidth: input.desktopImageWidth ?? null,
        desktopImageHeight: input.desktopImageHeight ?? null,
        mobileImageUrl: input.mobileImageUrl ?? null,
        mobileImageAlt: input.mobileImageAlt ?? null,
        backgroundImageUrl: input.backgroundImageUrl ?? null,
        bulletPoints: input.bulletPoints,
        bulkCtaTitle: input.bulkCtaTitle ?? null,
        bulkCtaDescription: input.bulkCtaDescription ?? null,
        maxItems: input.maxItems ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncSectionChildren(db, created.id, input);
    return getSectionById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "page section");
  }
}

export async function updatePageSection(
  db: Database,
  id: string,
  input: UpsertPageSectionInput,
): Promise<AdminPageSection> {
  try {
    const existing = await db.pageSection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Page section not found");

    await db.pageSection.update({
      where: { id },
      data: {
        pageId: input.pageId,
        sectionKey: input.sectionKey,
        sectionType: input.sectionType,
        eyebrow: input.eyebrow ?? null,
        pillText: input.pillText ?? null,
        title: input.title ?? null,
        titleHighlight: input.titleHighlight ?? null,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        footnote: input.footnote ?? null,
        badgeNumber: input.badgeNumber ?? null,
        badgeLabel: input.badgeLabel ?? null,
        featuredQuote: input.featuredQuote ?? null,
        featuredQuoteAuthor: input.featuredQuoteAuthor ?? null,
        desktopImageUrl: input.desktopImageUrl ?? null,
        desktopImageAlt: input.desktopImageAlt ?? null,
        desktopImageWidth: input.desktopImageWidth ?? null,
        desktopImageHeight: input.desktopImageHeight ?? null,
        mobileImageUrl: input.mobileImageUrl ?? null,
        mobileImageAlt: input.mobileImageAlt ?? null,
        backgroundImageUrl: input.backgroundImageUrl ?? null,
        bulletPoints: input.bulletPoints,
        bulkCtaTitle: input.bulkCtaTitle ?? null,
        bulkCtaDescription: input.bulkCtaDescription ?? null,
        maxItems: input.maxItems ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncSectionChildren(db, id, input);
    return getSectionById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "page section");
  }
}

export async function deletePageSection(db: Database, id: string) {
  try {
    await db.pageSection.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "page section");
  }
}

// ── Carousel Slides ──────────────────────────────────────────────────────────

export async function listCarouselSlides(db: Database) {
  const slides = await db.carouselSlide.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      buttons: { orderBy: { sortOrder: "asc" } },
      section: {
        select: {
          sectionKey: true,
          page: { select: { pageKey: true, title: true } },
        },
      },
    },
  });

  return slides.map((s) => ({
    id: s.id,
    sectionId: s.sectionId,
    eyebrow: s.eyebrow,
    pillText: s.pillText,
    title: s.title,
    titleHighlight: s.titleHighlight,
    subtitle: s.subtitle,
    description: s.description,
    desktopImageUrl: s.desktopImageUrl,
    desktopImageAlt: s.desktopImageAlt,
    desktopImageWidth: s.desktopImageWidth,
    desktopImageHeight: s.desktopImageHeight,
    mobileImageUrl: s.mobileImageUrl,
    mobileImageAlt: s.mobileImageAlt,
    mobileImageWidth: s.mobileImageWidth,
    mobileImageHeight: s.mobileImageHeight,
    targetHref: s.targetHref,
    linkedProductId: s.linkedProductId,
    sortOrder: s.sortOrder,
    isActive: s.isActive,
    sectionKey: s.section.sectionKey,
    pageKey: s.section.page.pageKey,
    pageTitle: s.section.page.title,
    buttons: s.buttons.map((b) => ({
      id: b.id,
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
    createdAt: toIso(s.createdAt),
    updatedAt: toIso(s.updatedAt),
  }));
}

async function getCarouselSlideById(
  db: Database,
  id: string,
): Promise<AdminCarouselSlide> {
  const s = await db.carouselSlide.findUnique({
    where: { id },
    include: { buttons: { orderBy: { sortOrder: "asc" } } },
  });
  if (!s) throw new NotFoundError("Carousel slide not found");

  return {
    id: s.id,
    sectionId: s.sectionId,
    eyebrow: s.eyebrow,
    pillText: s.pillText,
    title: s.title,
    titleHighlight: s.titleHighlight,
    subtitle: s.subtitle,
    description: s.description,
    desktopImageUrl: s.desktopImageUrl,
    desktopImageAlt: s.desktopImageAlt,
    desktopImageWidth: s.desktopImageWidth,
    desktopImageHeight: s.desktopImageHeight,
    mobileImageUrl: s.mobileImageUrl,
    mobileImageAlt: s.mobileImageAlt,
    mobileImageWidth: s.mobileImageWidth,
    mobileImageHeight: s.mobileImageHeight,
    targetHref: s.targetHref,
    linkedProductId: s.linkedProductId,
    sortOrder: s.sortOrder,
    isActive: s.isActive,
    buttons: s.buttons.map((b) => ({
      id: b.id,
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
    createdAt: toIso(s.createdAt),
    updatedAt: toIso(s.updatedAt),
  };
}

async function syncSlideButtons(
  db: Database,
  slideId: string,
  buttons: UpsertCarouselSlideInput["buttons"],
) {
  if (buttons === undefined) return;
  await db.actionButton.deleteMany({ where: { slideId } });
  if (buttons.length > 0) {
    await db.actionButton.createMany({
      data: buttons.map((b, i) => ({
        slideId,
        label: b.label,
        href: b.href,
        variant: b.variant,
        actionType: b.actionType,
        iconKey: b.iconKey ?? null,
        openInNewTab: b.openInNewTab,
        targetProductId: b.targetProductId ?? null,
        targetVariantId: b.targetVariantId ?? null,
        sortOrder: b.sortOrder ?? i,
      })),
    });
  }
}

export async function createCarouselSlide(
  db: Database,
  input: UpsertCarouselSlideInput,
): Promise<AdminCarouselSlide> {
  try {
    const created = await db.carouselSlide.create({
      data: {
        sectionId: input.sectionId,
        eyebrow: input.eyebrow ?? null,
        pillText: input.pillText ?? null,
        title: input.title,
        titleHighlight: input.titleHighlight ?? null,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        desktopImageUrl: input.desktopImageUrl,
        desktopImageAlt: input.desktopImageAlt ?? null,
        desktopImageWidth: input.desktopImageWidth ?? null,
        desktopImageHeight: input.desktopImageHeight ?? null,
        mobileImageUrl: input.mobileImageUrl ?? null,
        mobileImageAlt: input.mobileImageAlt ?? null,
        mobileImageWidth: input.mobileImageWidth ?? null,
        mobileImageHeight: input.mobileImageHeight ?? null,
        targetHref: input.targetHref ?? null,
        linkedProductId: input.linkedProductId ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncSlideButtons(db, created.id, input.buttons);
    return getCarouselSlideById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "carousel slide");
  }
}

export async function updateCarouselSlide(
  db: Database,
  id: string,
  input: UpsertCarouselSlideInput,
): Promise<AdminCarouselSlide> {
  try {
    const existing = await db.carouselSlide.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Carousel slide not found");

    await db.carouselSlide.update({
      where: { id },
      data: {
        sectionId: input.sectionId,
        eyebrow: input.eyebrow ?? null,
        pillText: input.pillText ?? null,
        title: input.title,
        titleHighlight: input.titleHighlight ?? null,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        desktopImageUrl: input.desktopImageUrl,
        desktopImageAlt: input.desktopImageAlt ?? null,
        desktopImageWidth: input.desktopImageWidth ?? null,
        desktopImageHeight: input.desktopImageHeight ?? null,
        mobileImageUrl: input.mobileImageUrl ?? null,
        mobileImageAlt: input.mobileImageAlt ?? null,
        mobileImageWidth: input.mobileImageWidth ?? null,
        mobileImageHeight: input.mobileImageHeight ?? null,
        targetHref: input.targetHref ?? null,
        linkedProductId: input.linkedProductId ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncSlideButtons(db, id, input.buttons);
    return getCarouselSlideById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "carousel slide");
  }
}

export async function deleteCarouselSlide(db: Database, id: string) {
  try {
    await db.carouselSlide.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "carousel slide");
  }
}

// ── Navigation Menu Groups ───────────────────────────────────────────────────

const NAV_MENU_GROUP_INCLUDE = {
  columns: {
    orderBy: { sortOrder: "asc" as const },
    include: { links: { orderBy: { sortOrder: "asc" as const } } },
  },
  featuredProducts: { orderBy: { sortOrder: "asc" as const } },
};

function mapNavMenuGroupRow(g: {
  id: string;
  location: AdminNavMenuGroup["location"];
  key: string;
  label: string;
  hindiLabel: string | null;
  href: string | null;
  eyebrow: string | null;
  allLinkLabel: string | null;
  allLinkHref: string | null;
  priceHint: string | null;
  badgeText: string | null;
  imageUrl: string | null;
  lqipGradient: string | null;
  highlights: string[];
  nudgeTitle: string | null;
  nudgeSubtitle: string | null;
  nudgeHref: string | null;
  nudgeImageUrl: string | null;
  categoryId: string | null;
  collectionId: string | null;
  sortOrder: number;
  isActive: boolean;
  columns: AdminNavMenuGroup["columns"];
  featuredProducts: AdminNavMenuGroup["featuredProducts"];
  createdAt: Date;
  updatedAt: Date;
}): AdminNavMenuGroup {
  return {
    id: g.id,
    location: g.location,
    key: g.key,
    label: g.label,
    hindiLabel: g.hindiLabel,
    href: g.href,
    eyebrow: g.eyebrow,
    allLinkLabel: g.allLinkLabel,
    allLinkHref: g.allLinkHref,
    priceHint: g.priceHint,
    badgeText: g.badgeText,
    imageUrl: g.imageUrl,
    lqipGradient: g.lqipGradient,
    highlights: g.highlights,
    nudgeTitle: g.nudgeTitle,
    nudgeSubtitle: g.nudgeSubtitle,
    nudgeHref: g.nudgeHref,
    nudgeImageUrl: g.nudgeImageUrl,
    categoryId: g.categoryId,
    collectionId: g.collectionId,
    sortOrder: g.sortOrder,
    isActive: g.isActive,
    columns: g.columns,
    featuredProducts: g.featuredProducts,
    createdAt: toIso(g.createdAt),
    updatedAt: toIso(g.updatedAt),
  };
}

export async function listNavMenuGroups(
  db: Database,
  location?: AdminNavMenuGroup["location"],
): Promise<AdminNavMenuGroup[]> {
  const groups = await db.navMenuGroup.findMany({
    where: location ? { location } : {},
    orderBy: [{ location: "asc" }, { sortOrder: "asc" }],
    include: NAV_MENU_GROUP_INCLUDE,
  });

  return groups.map(mapNavMenuGroupRow);
}

async function getNavMenuGroupById(db: Database, id: string): Promise<AdminNavMenuGroup> {
  const found = await db.navMenuGroup.findUnique({
    where: { id },
    include: NAV_MENU_GROUP_INCLUDE,
  });
  if (!found) throw new NotFoundError("Navigation menu group not found");
  return mapNavMenuGroupRow(found);
}

async function syncNavMenuGroupChildren(
  db: Database,
  menuGroupId: string,
  input: UpsertNavMenuGroupInput,
) {
  const ops: Promise<unknown>[] = [];

  if (input.columns !== undefined) {
    const columns = input.columns;
    ops.push(
      (async () => {
        await db.navLinkColumn.deleteMany({ where: { menuGroupId } });
        await Promise.all(
          columns.map(async (col, ci) => {
            if (!col) return;
            const createdCol = await db.navLinkColumn.create({
              data: {
                menuGroupId,
                kind: col.kind,
                heading: col.heading ?? null,
                sortOrder: col.sortOrder ?? ci,
              },
            });
            if (col.links.length > 0) {
              await db.navLinkItem.createMany({
                data: col.links.map((lk, li) => ({
                  columnId: createdCol.id,
                  label: lk.label,
                  href: lk.href,
                  imageUrl: lk.imageUrl ?? null,
                  external: lk.external,
                  desktopHidden: lk.desktopHidden,
                  productId: lk.productId ?? null,
                  categoryId: lk.categoryId ?? null,
                  collectionId: lk.collectionId ?? null,
                  sortOrder: lk.sortOrder ?? li,
                  isActive: lk.isActive,
                })),
              });
            }
          }),
        );
      })(),
    );
  }

  if (input.featuredProducts !== undefined) {
    const featured = input.featuredProducts;
    ops.push(
      (async () => {
        await db.navFeaturedProduct.deleteMany({ where: { menuGroupId } });
        if (featured.length > 0) {
          await db.navFeaturedProduct.createMany({
            data: featured.map((fp, i) => ({
              menuGroupId,
              productId: fp.productId,
              variantId: fp.variantId ?? null,
              surface: fp.surface,
              customTitle: fp.customTitle ?? null,
              customTag: fp.customTag ?? null,
              customMeta: fp.customMeta ?? null,
              customPriceLabel: fp.customPriceLabel ?? null,
              customImageUrl: fp.customImageUrl ?? null,
              aspectRatio: fp.aspectRatio,
              sortOrder: fp.sortOrder ?? i,
            })),
          });
        }
      })(),
    );
  }

  await Promise.all(ops);
}

export async function createNavMenuGroup(
  db: Database,
  input: UpsertNavMenuGroupInput,
): Promise<AdminNavMenuGroup> {
  try {
    const created = await db.navMenuGroup.create({
      data: {
        location: input.location,
        key: input.key,
        label: input.label,
        hindiLabel: input.hindiLabel ?? null,
        href: input.href ?? null,
        eyebrow: input.eyebrow ?? null,
        allLinkLabel: input.allLinkLabel ?? null,
        allLinkHref: input.allLinkHref ?? null,
        priceHint: input.priceHint ?? null,
        badgeText: input.badgeText ?? null,
        imageUrl: input.imageUrl ?? null,
        lqipGradient: input.lqipGradient ?? null,
        highlights: input.highlights,
        nudgeTitle: input.nudgeTitle ?? null,
        nudgeSubtitle: input.nudgeSubtitle ?? null,
        nudgeHref: input.nudgeHref ?? null,
        nudgeImageUrl: input.nudgeImageUrl ?? null,
        categoryId: input.categoryId ?? null,
        collectionId: input.collectionId ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncNavMenuGroupChildren(db, created.id, input);
    return getNavMenuGroupById(db, created.id);
  } catch (err) {
    return rethrowPrismaError(err, "navigation group");
  }
}

export async function updateNavMenuGroup(
  db: Database,
  id: string,
  input: UpsertNavMenuGroupInput,
): Promise<AdminNavMenuGroup> {
  try {
    const existing = await db.navMenuGroup.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Navigation menu group not found");

    await db.navMenuGroup.update({
      where: { id },
      data: {
        location: input.location,
        key: input.key,
        label: input.label,
        hindiLabel: input.hindiLabel ?? null,
        href: input.href ?? null,
        eyebrow: input.eyebrow ?? null,
        allLinkLabel: input.allLinkLabel ?? null,
        allLinkHref: input.allLinkHref ?? null,
        priceHint: input.priceHint ?? null,
        badgeText: input.badgeText ?? null,
        imageUrl: input.imageUrl ?? null,
        lqipGradient: input.lqipGradient ?? null,
        highlights: input.highlights,
        nudgeTitle: input.nudgeTitle ?? null,
        nudgeSubtitle: input.nudgeSubtitle ?? null,
        nudgeHref: input.nudgeHref ?? null,
        nudgeImageUrl: input.nudgeImageUrl ?? null,
        categoryId: input.categoryId ?? null,
        collectionId: input.collectionId ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await syncNavMenuGroupChildren(db, id, input);
    return getNavMenuGroupById(db, id);
  } catch (err) {
    return rethrowPrismaError(err, "navigation group");
  }
}

export async function deleteNavMenuGroup(db: Database, id: string) {
  try {
    await db.navMenuGroup.delete({ where: { id } });
    return { deleted: true, id };
  } catch (err) {
    return rethrowPrismaError(err, "navigation group");
  }
}

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ButtonVariant" AS ENUM ('PRIMARY', 'SECONDARY', 'OUTLINE', 'GHOST', 'LINK');

-- CreateEnum
CREATE TYPE "ButtonActionType" AS ENUM ('NAVIGATE', 'OPEN_BOX_BUILDER', 'ADD_TO_CART', 'OPEN_CART', 'WHATSAPP', 'SCROLL_TO');

-- CreateEnum
CREATE TYPE "PageSectionType" AS ENUM ('HERO_CAROUSEL', 'SCENT_RIBBON', 'CATEGORY_GRID', 'OFFER_SPLIT', 'PRODUCT_GRID', 'SCENT_PLACES', 'FEATURE_SPLIT', 'PERFUME_SHOWCASE', 'CRAFT_PILLARS', 'TESTIMONIALS', 'GIFTING_SHOWCASE', 'COMPARISON', 'VALUE_BREAKDOWN', 'TRUST_BADGES', 'CART_EMPTY', 'CART_CROSS_SELL', 'CUSTOM');

-- CreateEnum
CREATE TYPE "SectionItemType" AS ENUM ('PRODUCT', 'VARIANT', 'CATEGORY', 'COLLECTION', 'PLACE_CARD', 'GIFT_ITEM', 'FEATURED_HIGHLIGHT');

-- CreateEnum
CREATE TYPE "TrustFactPlacement" AS ENUM ('FOOTER', 'CRAFT_PILLAR', 'PERFUME_FACT', 'PERFUME_TRUST_CHIP', 'MOBILE_QUALITY', 'SEE_WHY_POLICY', 'CART_BADGE', 'PDP_CHIP');

-- CreateEnum
CREATE TYPE "SocialPlatform" AS ENUM ('INSTAGRAM', 'FACEBOOK', 'YOUTUBE', 'LINKEDIN', 'PINTEREST', 'WHATSAPP', 'OTHER');

-- CreateEnum
CREATE TYPE "MarqueePlacement" AS ENUM ('LANDING_RIBBON', 'COLLECTION_MARQUEE', 'COLLECTIONS_FOOTER');

-- CreateEnum
CREATE TYPE "NavLocation" AS ENUM ('HEADER', 'MOBILE_DRAWER', 'FOOTER_STOREFRONT', 'FOOTER_COLLECTIONS');

-- CreateEnum
CREATE TYPE "NavColumnKind" AS ENUM ('BIG_LINK', 'LINK_COLUMN', 'MOBILE_SCENT_STRIP', 'MOBILE_POOJA_CHIPS');

-- CreateEnum
CREATE TYPE "CategoryLayoutType" AS ENUM ('STANDARD_GRID', 'INCENSE_BOX', 'PERFUME_DISCOVERY');

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ProductMediaRole" AS ENUM ('PRIMARY', 'GALLERY', 'THUMBNAIL', 'CARD', 'POP', 'NICHE', 'NOTES_BG', 'SECOND_SLIDE', 'BUYER_HIGHLIGHT');

-- CreateEnum
CREATE TYPE "ProductSpecKind" AS ENUM ('HIGHLIGHT_ICON', 'TRAIT_METER', 'DETAIL_ROW');

-- CreateEnum
CREATE TYPE "ProductRelationType" AS ENUM ('CROSS_SELL', 'UPSELL_BUNDLE', 'COMPLEMENTARY');

-- CreateEnum
CREATE TYPE "OptionDisplayKind" AS ENUM ('TILE', 'PILL', 'CHIP', 'FILTER_TAB');

-- CreateEnum
CREATE TYPE "OptionGroupPlacement" AS ENUM ('FILTER_BAR', 'FINDER', 'PERSONA_DISCOVERY', 'EDITORIAL_TAB', 'CARD_SPEC');

-- CreateEnum
CREATE TYPE "OfferType" AS ENUM ('BUILD_A_BOX', 'TIERED_BUNDLE', 'FIXED_COMBO', 'FREE_GIFT_WITH_ORDER');

-- CreateEnum
CREATE TYPE "ReviewPlacement" AS ENUM ('PRODUCT_REVIEWS', 'CATEGORY_REVIEWS', 'UGC_GALLERY', 'LANDING_VOICES', 'WHY_PRICE', 'WHY_FAMILY', 'BUYER_HIGHLIGHT');

-- CreateEnum
CREATE TYPE "FaqScope" AS ENUM ('GLOBAL', 'PRODUCT', 'CATEGORY', 'OFFER', 'LANDING');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verifications" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "brandName" TEXT NOT NULL,
    "legalEntityName" TEXT NOT NULL,
    "copyrightText" TEXT NOT NULL,
    "registeredAddress" TEXT NOT NULL,
    "llpin" TEXT,
    "gstin" TEXT,
    "headerLogoUrl" TEXT,
    "footerLogoUrl" TEXT,
    "sanskritMotto" TEXT,
    "mottoTranslation" TEXT,
    "mantraText" TEXT,
    "antiCounterfeitHeading" TEXT,
    "antiCounterfeitBody" TEXT,
    "supportPhone" TEXT,
    "supportEmail" TEXT,
    "supportHours" TEXT,
    "whatsappUrl" TEXT,
    "whatsappTrackUrl" TEXT,
    "bulkGiftingWhatsappUrl" TEXT,
    "newsletterSignupUrl" TEXT,
    "wholesaleInquiryUrl" TEXT,
    "accountUrl" TEXT,
    "primaryOfferUrl" TEXT,
    "megaMenuOfferLabel" TEXT,
    "megaMenuOfferHref" TEXT,
    "shipsInLabel" TEXT NOT NULL,
    "deliveryWindowLabel" TEXT NOT NULL,
    "minDispatchDays" INTEGER NOT NULL DEFAULT 3,
    "maxDispatchDays" INTEGER NOT NULL DEFAULT 4,
    "codFee" INTEGER NOT NULL DEFAULT 50,
    "prepaidShippingLabel" TEXT NOT NULL,
    "codShippingLabel" TEXT NOT NULL,
    "exchangeWindowHours" INTEGER NOT NULL DEFAULT 24,
    "happyCustomersLabel" TEXT,
    "repeatCustomersLabel" TEXT,
    "popularSearchTerms" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "searchPlaceholder" TEXT,
    "footerContactEyebrow" TEXT,
    "footerContactHeading" TEXT,
    "footerBandHeading" TEXT,
    "collectionsFooterHeading" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcements" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "linkLabel" TEXT,
    "linkHref" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_trust_facts" (
    "id" TEXT NOT NULL,
    "placement" "TrustFactPlacement" NOT NULL,
    "iconKey" TEXT,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_trust_facts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "social_links" (
    "id" TEXT NOT NULL,
    "platform" "SocialPlatform" NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "social_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marquee_items" (
    "id" TEXT NOT NULL,
    "placement" "MarqueePlacement" NOT NULL,
    "categoryId" TEXT,
    "text" TEXT NOT NULL,
    "href" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marquee_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_configs" (
    "id" TEXT NOT NULL,
    "pageKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "seoTitle" TEXT NOT NULL,
    "seoDescription" TEXT NOT NULL,
    "exactTitle" BOOLEAN NOT NULL DEFAULT false,
    "heading" TEXT,
    "subtitle" TEXT,
    "itemsPerPage" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "page_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_sections" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "sectionKey" TEXT NOT NULL,
    "sectionType" "PageSectionType" NOT NULL,
    "eyebrow" TEXT,
    "pillText" TEXT,
    "title" TEXT,
    "titleHighlight" TEXT,
    "subtitle" TEXT,
    "description" TEXT,
    "footnote" TEXT,
    "badgeNumber" TEXT,
    "badgeLabel" TEXT,
    "featuredQuote" TEXT,
    "featuredQuoteAuthor" TEXT,
    "desktopImageUrl" TEXT,
    "desktopImageAlt" TEXT,
    "desktopImageWidth" INTEGER,
    "desktopImageHeight" INTEGER,
    "mobileImageUrl" TEXT,
    "mobileImageAlt" TEXT,
    "backgroundImageUrl" TEXT,
    "bulletPoints" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bulkCtaTitle" TEXT,
    "bulkCtaDescription" TEXT,
    "maxItems" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "page_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "carousel_slides" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "eyebrow" TEXT,
    "pillText" TEXT,
    "title" TEXT NOT NULL,
    "titleHighlight" TEXT,
    "subtitle" TEXT,
    "description" TEXT,
    "desktopImageUrl" TEXT NOT NULL,
    "desktopImageAlt" TEXT,
    "desktopImageWidth" INTEGER,
    "desktopImageHeight" INTEGER,
    "mobileImageUrl" TEXT,
    "mobileImageAlt" TEXT,
    "mobileImageWidth" INTEGER,
    "mobileImageHeight" INTEGER,
    "targetHref" TEXT,
    "linkedProductId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "carousel_slides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "action_buttons" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT,
    "slideId" TEXT,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "variant" "ButtonVariant" NOT NULL DEFAULT 'PRIMARY',
    "actionType" "ButtonActionType" NOT NULL DEFAULT 'NAVIGATE',
    "iconKey" TEXT,
    "openInNewTab" BOOLEAN NOT NULL DEFAULT false,
    "targetProductId" TEXT,
    "targetVariantId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "action_buttons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "section_stats" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "iconKey" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "section_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "section_items" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "itemType" "SectionItemType" NOT NULL,
    "slotRole" TEXT,
    "productId" TEXT,
    "variantId" TEXT,
    "categoryId" TEXT,
    "collectionId" TEXT,
    "titleOverride" TEXT,
    "subtitleOverride" TEXT,
    "descriptionOverride" TEXT,
    "badgeOverride" TEXT,
    "ctaLabel" TEXT,
    "hrefOverride" TEXT,
    "imageOverrideUrl" TEXT,
    "imageAlt" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "section_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nav_menu_groups" (
    "id" TEXT NOT NULL,
    "location" "NavLocation" NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "hindiLabel" TEXT,
    "href" TEXT,
    "eyebrow" TEXT,
    "allLinkLabel" TEXT,
    "allLinkHref" TEXT,
    "priceHint" TEXT,
    "badgeText" TEXT,
    "imageUrl" TEXT,
    "lqipGradient" TEXT,
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "nudgeTitle" TEXT,
    "nudgeSubtitle" TEXT,
    "nudgeHref" TEXT,
    "nudgeImageUrl" TEXT,
    "categoryId" TEXT,
    "collectionId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nav_menu_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nav_link_columns" (
    "id" TEXT NOT NULL,
    "menuGroupId" TEXT NOT NULL,
    "kind" "NavColumnKind" NOT NULL DEFAULT 'LINK_COLUMN',
    "heading" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "nav_link_columns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nav_link_items" (
    "id" TEXT NOT NULL,
    "columnId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "imageUrl" TEXT,
    "external" BOOLEAN NOT NULL DEFAULT false,
    "desktopHidden" BOOLEAN NOT NULL DEFAULT false,
    "productId" TEXT,
    "categoryId" TEXT,
    "collectionId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "nav_link_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nav_featured_products" (
    "id" TEXT NOT NULL,
    "menuGroupId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "variantId" TEXT,
    "surface" TEXT NOT NULL DEFAULT 'DESKTOP',
    "customTitle" TEXT,
    "customTag" TEXT,
    "customMeta" TEXT,
    "customPriceLabel" TEXT,
    "customImageUrl" TEXT,
    "aspectRatio" TEXT NOT NULL DEFAULT '1/1',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "nav_featured_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collections" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "href" TEXT,
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "imageWidth" INTEGER,
    "imageHeight" INTEGER,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "showInDirectory" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hindiName" TEXT,
    "metaLabel" TEXT,
    "priceHint" TEXT,
    "description" TEXT,
    "badgeText" TEXT,
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "lqipGradient" TEXT,
    "collectionId" TEXT,
    "parentId" TEXT,
    "showInHeader" BOOLEAN NOT NULL DEFAULT true,
    "showInRituals" BOOLEAN NOT NULL DEFAULT true,
    "showInSearch" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "layoutType" "CategoryLayoutType" NOT NULL DEFAULT 'STANDARD_GRID',
    "heroEyebrow" TEXT,
    "heroTitleMain" TEXT,
    "heroTitleEm" TEXT,
    "heroSubtitle" TEXT,
    "heroBannerImageUrl" TEXT,
    "heroBannerImageAlt" TEXT,
    "wideLayoutOnDesktop" BOOLEAN NOT NULL DEFAULT false,
    "threeColumnOnDesktop" BOOLEAN NOT NULL DEFAULT false,
    "preserveGridFlow" BOOLEAN NOT NULL DEFAULT false,
    "marqueeAfterIndex" INTEGER,
    "bannerAfterIndex" INTEGER,
    "finderAfterIndex" INTEGER,
    "bannerTitle" TEXT,
    "bannerDescription" TEXT,
    "bannerPriceText" TEXT,
    "bannerCompareAtText" TEXT,
    "bannerUnitPriceText" TEXT,
    "bannerCtaLabel" TEXT,
    "bannerHref" TEXT,
    "bannerImageUrl" TEXT,
    "bannerImageAlt" TEXT,
    "bannerTargetProductId" TEXT,
    "bannerTargetVariantId" TEXT,
    "finderHeading" TEXT,
    "galleryHeading" TEXT,
    "comparisonHeading" TEXT,
    "comparisonLeftPrice" TEXT,
    "comparisonLeftLines" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "comparisonRightPrice" TEXT,
    "comparisonRightLines" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "reviewsHeading" TEXT,
    "faqsHeading" TEXT,
    "stickyIdleTitle" TEXT,
    "stickyIdleSubtitle" TEXT,
    "stickyIdleCtaLabel" TEXT,
    "stickyTargetProductId" TEXT,
    "stickyTargetVariantId" TEXT,
    "upsellCtaLabel" TEXT,
    "upsellTargetProductId" TEXT,
    "upsellTargetVariantId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "hindiName" TEXT,
    "hindiLine" TEXT,
    "meaning" TEXT,
    "tagline" TEXT,
    "shortDescription" TEXT NOT NULL,
    "fullDescription" TEXT,
    "wearPrompt" TEXT,
    "categoryId" TEXT NOT NULL,
    "status" "ProductStatus" NOT NULL DEFAULT 'ACTIVE',
    "primaryImageUrl" TEXT NOT NULL,
    "primaryImageAlt" TEXT,
    "secondSlideImageUrl" TEXT,
    "secondSlideAlt" TEXT,
    "secondSlideLabel" TEXT,
    "notesImageUrl" TEXT,
    "notesTagline" TEXT,
    "accentColor" TEXT,
    "mistColor" TEXT,
    "badgeTag" TEXT,
    "badgeIsTop" BOOLEAN NOT NULL DEFAULT false,
    "badgeDesktopHidden" BOOLEAN NOT NULL DEFAULT false,
    "isWideCard" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isBestseller" BOOLEAN NOT NULL DEFAULT false,
    "isNew" BOOLEAN NOT NULL DEFAULT false,
    "showInCartCrossSell" BOOLEAN NOT NULL DEFAULT false,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "reviewsLabel" TEXT,
    "ratingAriaLabel" TEXT,
    "smellNoteLabel" TEXT,
    "smellNoteTitle" TEXT,
    "smellStrengthPercent" INTEGER,
    "smellStrengthLabel" TEXT,
    "feelsLike" TEXT,
    "notInsideText" TEXT,
    "packSummaryLabel" TEXT,
    "packSummaryStrike" INTEGER,
    "boxNudgeTitle" TEXT,
    "boxNudgeSubtitle" TEXT,
    "boxNudgeHref" TEXT,
    "ugcSummaryLabel" TEXT,
    "trustBadgesImageUrl" TEXT,
    "trustBadgesAlt" TEXT,
    "trustBadgeLabels" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "whatsappUrl" TEXT,
    "searchKeywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_products" (
    "id" TEXT NOT NULL,
    "collectionId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "collection_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_variants" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "externalVariantId" TEXT,
    "sku" TEXT,
    "label" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitName" TEXT,
    "price" INTEGER NOT NULL,
    "compareAtPrice" INTEGER,
    "prepaidPrice" INTEGER,
    "pricePerUnitLabel" TEXT,
    "unitWord" TEXT,
    "description" TEXT,
    "freeNote" TEXT,
    "badge" TEXT,
    "tooltipTitle" TEXT,
    "whySummary" TEXT,
    "imageUrl" TEXT,
    "href" TEXT,
    "isRefillPack" BOOLEAN NOT NULL DEFAULT false,
    "refillScentName" TEXT,
    "isPerfume" BOOLEAN NOT NULL DEFAULT false,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "stockCount" INTEGER NOT NULL DEFAULT 100,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_variants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_media" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "role" "ProductMediaRole" NOT NULL,
    "url" TEXT NOT NULL,
    "thumbUrl" TEXT,
    "alt" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_notes" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "timeLabel" TEXT,
    "value" TEXT NOT NULL,
    "cutoutImageUrl" TEXT,
    "topPercent" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_specs" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "kind" "ProductSpecKind" NOT NULL,
    "iconKey" TEXT,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "scoreOutOfFive" DOUBLE PRECISION,
    "ariaLabel" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_specs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_ingredients" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_ingredients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_craft_notes" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_craft_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_usage_steps" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "iconKey" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_usage_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "see_why_configs" (
    "id" TEXT NOT NULL,
    "productId" TEXT,
    "categoryId" TEXT,
    "title" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "subline" TEXT NOT NULL,
    "checks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "benefitsHeading" TEXT,
    "benefits" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "materialsImageUrl" TEXT,
    "materialsImageAlt" TEXT,
    "ingredients" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bullets" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "noMaterialsNote" TEXT,
    "upsellNote" TEXT,
    "upsellCtaLabel" TEXT,
    "upsellTargetProductId" TEXT,
    "upsellTargetVariantId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "see_why_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "see_why_craft_notes" (
    "id" TEXT NOT NULL,
    "seeWhyConfigId" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "see_why_craft_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_relations" (
    "id" TEXT NOT NULL,
    "sourceProductId" TEXT NOT NULL,
    "targetProductId" TEXT NOT NULL,
    "targetVariantId" TEXT,
    "relationType" "ProductRelationType" NOT NULL,
    "customHeading" TEXT,
    "customDescription" TEXT,
    "customPrice" INTEGER,
    "customCompareAtPrice" INTEGER,
    "customCtaLabel" TEXT,
    "customImageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_relations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "option_groups" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "displayKind" "OptionDisplayKind" NOT NULL DEFAULT 'PILL',
    "equalWidthOnDesktop" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "option_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "option_values" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "code" TEXT,
    "label" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "imageUrl" TEXT,
    "accentColor" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "option_values_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_options" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "optionValueId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "category_option_groups" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "optionGroupId" TEXT NOT NULL,
    "placement" "OptionGroupPlacement" NOT NULL,
    "headingOverride" TEXT,
    "includeAllOption" BOOLEAN NOT NULL DEFAULT false,
    "allOptionLabel" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "category_option_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offers" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "offerType" "OfferType" NOT NULL,
    "eyebrow" TEXT,
    "tagText" TEXT,
    "headlineEmpty" TEXT,
    "headlineInProgress" TEXT,
    "headlineComplete" TEXT,
    "emblemTag" TEXT,
    "subtitle" TEXT,
    "description" TEXT,
    "hangingTagTitle" TEXT,
    "hangingTagSubtitle" TEXT,
    "desktopGiftHighlight" TEXT,
    "heroImageUrl" TEXT,
    "heroImageAlt" TEXT,
    "backLinkLabel" TEXT,
    "backLinkHref" TEXT,
    "requiredSlots" INTEGER NOT NULL DEFAULT 3,
    "allowDuplicatePicks" BOOLEAN NOT NULL DEFAULT true,
    "offerPrice" INTEGER NOT NULL,
    "compareAtPrice" INTEGER,
    "prepaidPrice" INTEGER,
    "unitPriceText" TEXT,
    "unitSummaryText" TEXT,
    "valueSummaryHeading" TEXT,
    "valueSummaryFootnote" TEXT,
    "ctaLabel" TEXT,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer_products" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "variantId" TEXT,
    "badgeOverride" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "offer_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer_option_groups" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "optionGroupId" TEXT NOT NULL,
    "placement" "OptionGroupPlacement" NOT NULL,
    "headingOverride" TEXT,
    "includeAllOption" BOOLEAN NOT NULL DEFAULT false,
    "allOptionLabel" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "offer_option_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer_free_gifts" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "productId" TEXT,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "badgeText" TEXT NOT NULL DEFAULT 'Free',
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "imageUrl" TEXT NOT NULL,
    "imageAlt" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "offer_free_gifts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer_value_rows" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "isEmphasis" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "offer_value_rows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "productId" TEXT,
    "categoryId" TEXT,
    "offerId" TEXT,
    "authorName" TEXT NOT NULL,
    "authorInitial" TEXT,
    "authorRole" TEXT NOT NULL DEFAULT 'Verified buyer',
    "rating" INTEGER NOT NULL DEFAULT 5,
    "quote" TEXT NOT NULL,
    "photoUrl" TEXT,
    "photoAlt" TEXT,
    "productLabel" TEXT,
    "reviewDateLabel" TEXT,
    "placements" "ReviewPlacement"[] DEFAULT ARRAY['PRODUCT_REVIEWS']::"ReviewPlacement"[],
    "isVerified" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isApproved" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faqs" (
    "id" TEXT NOT NULL,
    "scope" "FaqScope" NOT NULL DEFAULT 'CATEGORY',
    "productId" TEXT,
    "categoryId" TEXT,
    "offerId" TEXT,
    "question" TEXT NOT NULL,
    "hindiQuestion" TEXT,
    "answer" TEXT NOT NULL,
    "defaultOpen" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_key" ON "sessions"("token");

-- CreateIndex
CREATE INDEX "sessions_userId_idx" ON "sessions"("userId");

-- CreateIndex
CREATE INDEX "accounts_userId_idx" ON "accounts"("userId");

-- CreateIndex
CREATE INDEX "verifications_identifier_idx" ON "verifications"("identifier");

-- CreateIndex
CREATE INDEX "announcements_isActive_sortOrder_idx" ON "announcements"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "store_trust_facts_placement_isActive_sortOrder_idx" ON "store_trust_facts"("placement", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "social_links_isActive_sortOrder_idx" ON "social_links"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "marquee_items_placement_categoryId_isActive_sortOrder_idx" ON "marquee_items"("placement", "categoryId", "isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "page_configs_pageKey_key" ON "page_configs"("pageKey");

-- CreateIndex
CREATE INDEX "page_sections_pageId_isActive_sortOrder_idx" ON "page_sections"("pageId", "isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "page_sections_pageId_sectionKey_key" ON "page_sections"("pageId", "sectionKey");

-- CreateIndex
CREATE INDEX "carousel_slides_sectionId_isActive_sortOrder_idx" ON "carousel_slides"("sectionId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "action_buttons_sectionId_sortOrder_idx" ON "action_buttons"("sectionId", "sortOrder");

-- CreateIndex
CREATE INDEX "action_buttons_slideId_sortOrder_idx" ON "action_buttons"("slideId", "sortOrder");

-- CreateIndex
CREATE INDEX "section_stats_sectionId_sortOrder_idx" ON "section_stats"("sectionId", "sortOrder");

-- CreateIndex
CREATE INDEX "section_items_sectionId_isActive_sortOrder_idx" ON "section_items"("sectionId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "nav_menu_groups_location_isActive_sortOrder_idx" ON "nav_menu_groups"("location", "isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "nav_menu_groups_location_key_key" ON "nav_menu_groups"("location", "key");

-- CreateIndex
CREATE INDEX "nav_link_columns_menuGroupId_sortOrder_idx" ON "nav_link_columns"("menuGroupId", "sortOrder");

-- CreateIndex
CREATE INDEX "nav_link_items_columnId_isActive_sortOrder_idx" ON "nav_link_items"("columnId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "nav_featured_products_menuGroupId_surface_sortOrder_idx" ON "nav_featured_products"("menuGroupId", "surface", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "collections_slug_key" ON "collections"("slug");

-- CreateIndex
CREATE INDEX "collections_showInDirectory_isActive_sortOrder_idx" ON "collections"("showInDirectory", "isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE INDEX "categories_collectionId_isActive_sortOrder_idx" ON "categories"("collectionId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "categories_parentId_idx" ON "categories"("parentId");

-- CreateIndex
CREATE INDEX "categories_showInHeader_isActive_sortOrder_idx" ON "categories"("showInHeader", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "categories_showInRituals_isActive_sortOrder_idx" ON "categories"("showInRituals", "isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_categoryId_status_sortOrder_idx" ON "products"("categoryId", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "products_isFeatured_status_sortOrder_idx" ON "products"("isFeatured", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "products_isBestseller_status_sortOrder_idx" ON "products"("isBestseller", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "collection_products_collectionId_sortOrder_idx" ON "collection_products"("collectionId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "collection_products_collectionId_productId_key" ON "collection_products"("collectionId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_slug_key" ON "product_variants"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_externalVariantId_key" ON "product_variants"("externalVariantId");

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_sku_key" ON "product_variants"("sku");

-- CreateIndex
CREATE INDEX "product_variants_productId_isActive_sortOrder_idx" ON "product_variants"("productId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "product_variants_isRefillPack_isActive_idx" ON "product_variants"("isRefillPack", "isActive");

-- CreateIndex
CREATE INDEX "product_media_productId_role_sortOrder_idx" ON "product_media"("productId", "role", "sortOrder");

-- CreateIndex
CREATE INDEX "product_notes_productId_sortOrder_idx" ON "product_notes"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_specs_productId_kind_sortOrder_idx" ON "product_specs"("productId", "kind", "sortOrder");

-- CreateIndex
CREATE INDEX "product_ingredients_productId_sortOrder_idx" ON "product_ingredients"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_craft_notes_productId_sortOrder_idx" ON "product_craft_notes"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_usage_steps_productId_sortOrder_idx" ON "product_usage_steps"("productId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "see_why_configs_productId_key" ON "see_why_configs"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "see_why_configs_categoryId_key" ON "see_why_configs"("categoryId");

-- CreateIndex
CREATE INDEX "see_why_craft_notes_seeWhyConfigId_sortOrder_idx" ON "see_why_craft_notes"("seeWhyConfigId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_relations_sourceProductId_relationType_sortOrder_idx" ON "product_relations"("sourceProductId", "relationType", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "product_relations_sourceProductId_targetProductId_relationT_key" ON "product_relations"("sourceProductId", "targetProductId", "relationType");

-- CreateIndex
CREATE UNIQUE INDEX "option_groups_slug_key" ON "option_groups"("slug");

-- CreateIndex
CREATE INDEX "option_values_groupId_sortOrder_idx" ON "option_values"("groupId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "option_values_groupId_slug_key" ON "option_values"("groupId", "slug");

-- CreateIndex
CREATE INDEX "product_options_optionValueId_productId_idx" ON "product_options"("optionValueId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "product_options_productId_optionValueId_key" ON "product_options"("productId", "optionValueId");

-- CreateIndex
CREATE INDEX "category_option_groups_categoryId_placement_sortOrder_idx" ON "category_option_groups"("categoryId", "placement", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "category_option_groups_categoryId_optionGroupId_placement_key" ON "category_option_groups"("categoryId", "optionGroupId", "placement");

-- CreateIndex
CREATE UNIQUE INDEX "offers_slug_key" ON "offers"("slug");

-- CreateIndex
CREATE INDEX "offers_isActive_sortOrder_idx" ON "offers"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "offer_products_offerId_sortOrder_idx" ON "offer_products"("offerId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "offer_products_offerId_productId_key" ON "offer_products"("offerId", "productId");

-- CreateIndex
CREATE INDEX "offer_option_groups_offerId_placement_sortOrder_idx" ON "offer_option_groups"("offerId", "placement", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "offer_option_groups_offerId_optionGroupId_placement_key" ON "offer_option_groups"("offerId", "optionGroupId", "placement");

-- CreateIndex
CREATE INDEX "offer_free_gifts_offerId_sortOrder_idx" ON "offer_free_gifts"("offerId", "sortOrder");

-- CreateIndex
CREATE INDEX "offer_value_rows_offerId_sortOrder_idx" ON "offer_value_rows"("offerId", "sortOrder");

-- CreateIndex
CREATE INDEX "reviews_productId_isApproved_sortOrder_idx" ON "reviews"("productId", "isApproved", "sortOrder");

-- CreateIndex
CREATE INDEX "reviews_categoryId_isApproved_sortOrder_idx" ON "reviews"("categoryId", "isApproved", "sortOrder");

-- CreateIndex
CREATE INDEX "reviews_offerId_isApproved_sortOrder_idx" ON "reviews"("offerId", "isApproved", "sortOrder");

-- CreateIndex
CREATE INDEX "reviews_isFeatured_isApproved_sortOrder_idx" ON "reviews"("isFeatured", "isApproved", "sortOrder");

-- CreateIndex
CREATE INDEX "faqs_scope_isActive_sortOrder_idx" ON "faqs"("scope", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "faqs_categoryId_isActive_sortOrder_idx" ON "faqs"("categoryId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "faqs_productId_isActive_sortOrder_idx" ON "faqs"("productId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "faqs_offerId_isActive_sortOrder_idx" ON "faqs"("offerId", "isActive", "sortOrder");

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marquee_items" ADD CONSTRAINT "marquee_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "page_sections" ADD CONSTRAINT "page_sections_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "page_configs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "carousel_slides" ADD CONSTRAINT "carousel_slides_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "page_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "carousel_slides" ADD CONSTRAINT "carousel_slides_linkedProductId_fkey" FOREIGN KEY ("linkedProductId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_buttons" ADD CONSTRAINT "action_buttons_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "page_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_buttons" ADD CONSTRAINT "action_buttons_slideId_fkey" FOREIGN KEY ("slideId") REFERENCES "carousel_slides"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_buttons" ADD CONSTRAINT "action_buttons_targetProductId_fkey" FOREIGN KEY ("targetProductId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_buttons" ADD CONSTRAINT "action_buttons_targetVariantId_fkey" FOREIGN KEY ("targetVariantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_stats" ADD CONSTRAINT "section_stats_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "page_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_items" ADD CONSTRAINT "section_items_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "page_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_items" ADD CONSTRAINT "section_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_items" ADD CONSTRAINT "section_items_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_items" ADD CONSTRAINT "section_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_items" ADD CONSTRAINT "section_items_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_menu_groups" ADD CONSTRAINT "nav_menu_groups_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_menu_groups" ADD CONSTRAINT "nav_menu_groups_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_link_columns" ADD CONSTRAINT "nav_link_columns_menuGroupId_fkey" FOREIGN KEY ("menuGroupId") REFERENCES "nav_menu_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_link_items" ADD CONSTRAINT "nav_link_items_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES "nav_link_columns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_link_items" ADD CONSTRAINT "nav_link_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_link_items" ADD CONSTRAINT "nav_link_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_link_items" ADD CONSTRAINT "nav_link_items_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_featured_products" ADD CONSTRAINT "nav_featured_products_menuGroupId_fkey" FOREIGN KEY ("menuGroupId") REFERENCES "nav_menu_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_featured_products" ADD CONSTRAINT "nav_featured_products_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nav_featured_products" ADD CONSTRAINT "nav_featured_products_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_bannerTargetProductId_fkey" FOREIGN KEY ("bannerTargetProductId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_bannerTargetVariantId_fkey" FOREIGN KEY ("bannerTargetVariantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_stickyTargetProductId_fkey" FOREIGN KEY ("stickyTargetProductId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_stickyTargetVariantId_fkey" FOREIGN KEY ("stickyTargetVariantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_upsellTargetProductId_fkey" FOREIGN KEY ("upsellTargetProductId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_upsellTargetVariantId_fkey" FOREIGN KEY ("upsellTargetVariantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_products" ADD CONSTRAINT "collection_products_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_products" ADD CONSTRAINT "collection_products_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_media" ADD CONSTRAINT "product_media_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_notes" ADD CONSTRAINT "product_notes_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_specs" ADD CONSTRAINT "product_specs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_ingredients" ADD CONSTRAINT "product_ingredients_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_craft_notes" ADD CONSTRAINT "product_craft_notes_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_usage_steps" ADD CONSTRAINT "product_usage_steps_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "see_why_configs" ADD CONSTRAINT "see_why_configs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "see_why_configs" ADD CONSTRAINT "see_why_configs_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "see_why_configs" ADD CONSTRAINT "see_why_configs_upsellTargetProductId_fkey" FOREIGN KEY ("upsellTargetProductId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "see_why_configs" ADD CONSTRAINT "see_why_configs_upsellTargetVariantId_fkey" FOREIGN KEY ("upsellTargetVariantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "see_why_craft_notes" ADD CONSTRAINT "see_why_craft_notes_seeWhyConfigId_fkey" FOREIGN KEY ("seeWhyConfigId") REFERENCES "see_why_configs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_relations" ADD CONSTRAINT "product_relations_sourceProductId_fkey" FOREIGN KEY ("sourceProductId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_relations" ADD CONSTRAINT "product_relations_targetProductId_fkey" FOREIGN KEY ("targetProductId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_relations" ADD CONSTRAINT "product_relations_targetVariantId_fkey" FOREIGN KEY ("targetVariantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "option_values" ADD CONSTRAINT "option_values_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "option_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_options" ADD CONSTRAINT "product_options_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_options" ADD CONSTRAINT "product_options_optionValueId_fkey" FOREIGN KEY ("optionValueId") REFERENCES "option_values"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "category_option_groups" ADD CONSTRAINT "category_option_groups_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "category_option_groups" ADD CONSTRAINT "category_option_groups_optionGroupId_fkey" FOREIGN KEY ("optionGroupId") REFERENCES "option_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_products" ADD CONSTRAINT "offer_products_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_products" ADD CONSTRAINT "offer_products_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_products" ADD CONSTRAINT "offer_products_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_option_groups" ADD CONSTRAINT "offer_option_groups_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_option_groups" ADD CONSTRAINT "offer_option_groups_optionGroupId_fkey" FOREIGN KEY ("optionGroupId") REFERENCES "option_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_free_gifts" ADD CONSTRAINT "offer_free_gifts_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_free_gifts" ADD CONSTRAINT "offer_free_gifts_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_value_rows" ADD CONSTRAINT "offer_value_rows_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

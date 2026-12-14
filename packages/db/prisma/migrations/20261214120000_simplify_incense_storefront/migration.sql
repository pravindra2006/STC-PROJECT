-- Clear obsolete catalog/CMS rows before reshaping enums & tables (auth tables preserved)
TRUNCATE TABLE "reviews", "faqs", "offers", "product_craft_notes", "product_ingredients", "product_notes", "product_specs", "product_usage_steps", "product_variants", "product_media", "products", "categories", "marquee_items", "announcements", "social_links", "site_settings" CASCADE;
DROP TABLE IF EXISTS "store_trust_facts" CASCADE;

-- CreateEnum
CREATE TYPE "OfferConditionType" AS ENUM ('PRODUCT_COUNT', 'CART_TOTAL');

-- CreateEnum
CREATE TYPE "OfferDiscountType" AS ENUM ('PERCENTAGE', 'FIXED_AMOUNT');

-- AlterEnum
BEGIN;
CREATE TYPE "FaqScope_new" AS ENUM ('GLOBAL', 'PRODUCTS', 'PRODUCT');
ALTER TABLE "public"."faqs" ALTER COLUMN "scope" DROP DEFAULT;
ALTER TABLE "faqs" ALTER COLUMN "scope" TYPE "FaqScope_new" USING ("scope"::text::"FaqScope_new");
ALTER TYPE "FaqScope" RENAME TO "FaqScope_old";
ALTER TYPE "FaqScope_new" RENAME TO "FaqScope";
DROP TYPE "public"."FaqScope_old";
ALTER TABLE "faqs" ALTER COLUMN "scope" SET DEFAULT 'GLOBAL';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "MarqueePlacement_new" AS ENUM ('LANDING_RIBBON', 'PRODUCTS_MARQUEE');
ALTER TABLE "marquee_items" ALTER COLUMN "placement" TYPE "MarqueePlacement_new" USING ("placement"::text::"MarqueePlacement_new");
ALTER TYPE "MarqueePlacement" RENAME TO "MarqueePlacement_old";
ALTER TYPE "MarqueePlacement_new" RENAME TO "MarqueePlacement";
DROP TYPE "public"."MarqueePlacement_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ProductMediaRole_new" AS ENUM ('PRIMARY', 'CARD', 'GALLERY');
ALTER TABLE "product_media" ALTER COLUMN "role" TYPE "ProductMediaRole_new" USING ("role"::text::"ProductMediaRole_new");
ALTER TYPE "ProductMediaRole" RENAME TO "ProductMediaRole_old";
ALTER TYPE "ProductMediaRole_new" RENAME TO "ProductMediaRole";
DROP TYPE "public"."ProductMediaRole_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ProductSpecKind_new" AS ENUM ('HIGHLIGHT_CHIP', 'TRAIT_METER');
ALTER TABLE "product_specs" ALTER COLUMN "kind" TYPE "ProductSpecKind_new" USING ("kind"::text::"ProductSpecKind_new");
ALTER TYPE "ProductSpecKind" RENAME TO "ProductSpecKind_old";
ALTER TYPE "ProductSpecKind_new" RENAME TO "ProductSpecKind";
DROP TYPE "public"."ProductSpecKind_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "SocialPlatform_new" AS ENUM ('INSTAGRAM', 'FACEBOOK', 'YOUTUBE', 'PINTEREST', 'WHATSAPP', 'OTHER');
ALTER TABLE "social_links" ALTER COLUMN "platform" TYPE "SocialPlatform_new" USING ("platform"::text::"SocialPlatform_new");
ALTER TYPE "SocialPlatform" RENAME TO "SocialPlatform_old";
ALTER TYPE "SocialPlatform_new" RENAME TO "SocialPlatform";
DROP TYPE "public"."SocialPlatform_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "TrustFactPlacement_new" AS ENUM ('CRAFT_PILLAR', 'FOOTER', 'PDP_CHIP', 'SEE_WHY_POLICY');
ALTER TYPE "TrustFactPlacement" RENAME TO "TrustFactPlacement_old";
ALTER TYPE "TrustFactPlacement_new" RENAME TO "TrustFactPlacement";
DROP TYPE "public"."TrustFactPlacement_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "action_buttons" DROP CONSTRAINT "action_buttons_sectionId_fkey";

-- DropForeignKey
ALTER TABLE "action_buttons" DROP CONSTRAINT "action_buttons_slideId_fkey";

-- DropForeignKey
ALTER TABLE "action_buttons" DROP CONSTRAINT "action_buttons_targetProductId_fkey";

-- DropForeignKey
ALTER TABLE "action_buttons" DROP CONSTRAINT "action_buttons_targetVariantId_fkey";

-- DropForeignKey
ALTER TABLE "carousel_slides" DROP CONSTRAINT "carousel_slides_linkedProductId_fkey";

-- DropForeignKey
ALTER TABLE "carousel_slides" DROP CONSTRAINT "carousel_slides_sectionId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_bannerTargetProductId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_bannerTargetVariantId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_collectionId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_parentId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_stickyTargetProductId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_stickyTargetVariantId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_upsellTargetProductId_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_upsellTargetVariantId_fkey";

-- DropForeignKey
ALTER TABLE "category_option_groups" DROP CONSTRAINT "category_option_groups_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "category_option_groups" DROP CONSTRAINT "category_option_groups_optionGroupId_fkey";

-- DropForeignKey
ALTER TABLE "collection_products" DROP CONSTRAINT "collection_products_collectionId_fkey";

-- DropForeignKey
ALTER TABLE "collection_products" DROP CONSTRAINT "collection_products_productId_fkey";

-- DropForeignKey
ALTER TABLE "faqs" DROP CONSTRAINT "faqs_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "faqs" DROP CONSTRAINT "faqs_offerId_fkey";

-- DropForeignKey
ALTER TABLE "marquee_items" DROP CONSTRAINT "marquee_items_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "nav_featured_products" DROP CONSTRAINT "nav_featured_products_menuGroupId_fkey";

-- DropForeignKey
ALTER TABLE "nav_featured_products" DROP CONSTRAINT "nav_featured_products_productId_fkey";

-- DropForeignKey
ALTER TABLE "nav_featured_products" DROP CONSTRAINT "nav_featured_products_variantId_fkey";

-- DropForeignKey
ALTER TABLE "nav_link_columns" DROP CONSTRAINT "nav_link_columns_menuGroupId_fkey";

-- DropForeignKey
ALTER TABLE "nav_link_items" DROP CONSTRAINT "nav_link_items_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "nav_link_items" DROP CONSTRAINT "nav_link_items_collectionId_fkey";

-- DropForeignKey
ALTER TABLE "nav_link_items" DROP CONSTRAINT "nav_link_items_columnId_fkey";

-- DropForeignKey
ALTER TABLE "nav_link_items" DROP CONSTRAINT "nav_link_items_productId_fkey";

-- DropForeignKey
ALTER TABLE "nav_menu_groups" DROP CONSTRAINT "nav_menu_groups_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "nav_menu_groups" DROP CONSTRAINT "nav_menu_groups_collectionId_fkey";

-- DropForeignKey
ALTER TABLE "offer_free_gifts" DROP CONSTRAINT "offer_free_gifts_offerId_fkey";

-- DropForeignKey
ALTER TABLE "offer_free_gifts" DROP CONSTRAINT "offer_free_gifts_productId_fkey";

-- DropForeignKey
ALTER TABLE "offer_option_groups" DROP CONSTRAINT "offer_option_groups_offerId_fkey";

-- DropForeignKey
ALTER TABLE "offer_option_groups" DROP CONSTRAINT "offer_option_groups_optionGroupId_fkey";

-- DropForeignKey
ALTER TABLE "offer_products" DROP CONSTRAINT "offer_products_offerId_fkey";

-- DropForeignKey
ALTER TABLE "offer_products" DROP CONSTRAINT "offer_products_productId_fkey";

-- DropForeignKey
ALTER TABLE "offer_products" DROP CONSTRAINT "offer_products_variantId_fkey";

-- DropForeignKey
ALTER TABLE "offer_value_rows" DROP CONSTRAINT "offer_value_rows_offerId_fkey";

-- DropForeignKey
ALTER TABLE "option_values" DROP CONSTRAINT "option_values_groupId_fkey";

-- DropForeignKey
ALTER TABLE "page_sections" DROP CONSTRAINT "page_sections_pageId_fkey";

-- DropForeignKey
ALTER TABLE "product_options" DROP CONSTRAINT "product_options_optionValueId_fkey";

-- DropForeignKey
ALTER TABLE "product_options" DROP CONSTRAINT "product_options_productId_fkey";

-- DropForeignKey
ALTER TABLE "product_relations" DROP CONSTRAINT "product_relations_sourceProductId_fkey";

-- DropForeignKey
ALTER TABLE "product_relations" DROP CONSTRAINT "product_relations_targetProductId_fkey";

-- DropForeignKey
ALTER TABLE "product_relations" DROP CONSTRAINT "product_relations_targetVariantId_fkey";

-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "reviews" DROP CONSTRAINT "reviews_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "reviews" DROP CONSTRAINT "reviews_offerId_fkey";

-- DropForeignKey
ALTER TABLE "section_items" DROP CONSTRAINT "section_items_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "section_items" DROP CONSTRAINT "section_items_collectionId_fkey";

-- DropForeignKey
ALTER TABLE "section_items" DROP CONSTRAINT "section_items_productId_fkey";

-- DropForeignKey
ALTER TABLE "section_items" DROP CONSTRAINT "section_items_sectionId_fkey";

-- DropForeignKey
ALTER TABLE "section_items" DROP CONSTRAINT "section_items_variantId_fkey";

-- DropForeignKey
ALTER TABLE "section_stats" DROP CONSTRAINT "section_stats_sectionId_fkey";

-- DropForeignKey
ALTER TABLE "see_why_configs" DROP CONSTRAINT "see_why_configs_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "see_why_configs" DROP CONSTRAINT "see_why_configs_productId_fkey";

-- DropForeignKey
ALTER TABLE "see_why_configs" DROP CONSTRAINT "see_why_configs_upsellTargetProductId_fkey";

-- DropForeignKey
ALTER TABLE "see_why_configs" DROP CONSTRAINT "see_why_configs_upsellTargetVariantId_fkey";

-- DropForeignKey
ALTER TABLE "see_why_craft_notes" DROP CONSTRAINT "see_why_craft_notes_seeWhyConfigId_fkey";

-- DropIndex
DROP INDEX "announcements_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "announcements_sortOrder_createdAt_idx";

-- DropIndex
DROP INDEX "categories_collectionId_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "categories_createdAt_idx";

-- DropIndex
DROP INDEX "categories_layoutType_sortOrder_name_idx";

-- DropIndex
DROP INDEX "categories_name_idx";

-- DropIndex
DROP INDEX "categories_parentId_idx";

-- DropIndex
DROP INDEX "categories_showInHeader_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "categories_showInRituals_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "categories_sortOrder_name_idx";

-- DropIndex
DROP INDEX "faqs_categoryId_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "faqs_isActive_scope_sortOrder_createdAt_idx";

-- DropIndex
DROP INDEX "faqs_offerId_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "faqs_productId_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "faqs_scope_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "faqs_scope_sortOrder_createdAt_idx";

-- DropIndex
DROP INDEX "marquee_items_placement_categoryId_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "marquee_items_placement_sortOrder_idx";

-- DropIndex
DROP INDEX "offers_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "offers_offerType_sortOrder_createdAt_idx";

-- DropIndex
DROP INDEX "offers_slug_key";

-- DropIndex
DROP INDEX "offers_sortOrder_createdAt_idx";

-- DropIndex
DROP INDEX "product_craft_notes_productId_sortOrder_idx";

-- DropIndex
DROP INDEX "product_ingredients_productId_sortOrder_idx";

-- DropIndex
DROP INDEX "product_media_productId_role_sortOrder_idx";

-- DropIndex
DROP INDEX "product_media_productId_sortOrder_idx";

-- DropIndex
DROP INDEX "product_notes_productId_sortOrder_idx";

-- DropIndex
DROP INDEX "product_specs_productId_kind_sortOrder_idx";

-- DropIndex
DROP INDEX "product_specs_productId_sortOrder_idx";

-- DropIndex
DROP INDEX "product_usage_steps_productId_sortOrder_idx";

-- DropIndex
DROP INDEX "product_variants_externalVariantId_key";

-- DropIndex
DROP INDEX "product_variants_isActive_stockCount_productId_idx";

-- DropIndex
DROP INDEX "product_variants_isRefillPack_isActive_idx";

-- DropIndex
DROP INDEX "product_variants_productId_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "product_variants_productId_sortOrder_idx";

-- DropIndex
DROP INDEX "product_variants_slug_key";

-- DropIndex
DROP INDEX "products_categoryId_status_sortOrder_idx";

-- DropIndex
DROP INDEX "products_createdAt_idx";

-- DropIndex
DROP INDEX "products_isBestseller_status_sortOrder_idx";

-- DropIndex
DROP INDEX "products_isFeatured_status_sortOrder_idx";

-- DropIndex
DROP INDEX "products_isNew_status_sortOrder_idx";

-- DropIndex
DROP INDEX "products_name_idx";

-- DropIndex
DROP INDEX "products_rating_idx";

-- DropIndex
DROP INDEX "products_showInCartCrossSell_status_sortOrder_idx";

-- DropIndex
DROP INDEX "products_sortOrder_name_idx";

-- DropIndex
DROP INDEX "products_status_sortOrder_idx";

-- DropIndex
DROP INDEX "reviews_categoryId_isApproved_sortOrder_idx";

-- DropIndex
DROP INDEX "reviews_categoryId_sortOrder_publishedAt_idx";

-- DropIndex
DROP INDEX "reviews_isApproved_sortOrder_publishedAt_idx";

-- DropIndex
DROP INDEX "reviews_isFeatured_isApproved_sortOrder_idx";

-- DropIndex
DROP INDEX "reviews_offerId_isApproved_sortOrder_idx";

-- DropIndex
DROP INDEX "reviews_placements_idx";

-- DropIndex
DROP INDEX "reviews_productId_isApproved_sortOrder_idx";

-- DropIndex
DROP INDEX "reviews_productId_sortOrder_publishedAt_idx";

-- DropIndex
DROP INDEX "reviews_sortOrder_publishedAt_idx";

-- DropIndex
DROP INDEX "social_links_isActive_sortOrder_idx";

-- DropIndex
DROP INDEX "social_links_sortOrder_label_idx";

-- DropIndex
DROP INDEX "users_role_createdAt_idx";

-- DropIndex
DROP INDEX "verifications_identifier_idx";

-- AlterTable
ALTER TABLE "announcements" DROP COLUMN "endsAt",
DROP COLUMN "linkHref",
DROP COLUMN "linkLabel",
DROP COLUMN "startsAt",
ADD COLUMN     "badgeText" TEXT,
ADD COLUMN     "href" TEXT;

-- AlterTable
ALTER TABLE "categories" DROP COLUMN "badgeText",
DROP COLUMN "bannerAfterIndex",
DROP COLUMN "bannerCompareAtText",
DROP COLUMN "bannerCtaLabel",
DROP COLUMN "bannerDescription",
DROP COLUMN "bannerHref",
DROP COLUMN "bannerImageAlt",
DROP COLUMN "bannerImageUrl",
DROP COLUMN "bannerPriceText",
DROP COLUMN "bannerTargetProductId",
DROP COLUMN "bannerTargetVariantId",
DROP COLUMN "bannerTitle",
DROP COLUMN "bannerUnitPriceText",
DROP COLUMN "collectionId",
DROP COLUMN "comparisonHeading",
DROP COLUMN "comparisonLeftLines",
DROP COLUMN "comparisonLeftPrice",
DROP COLUMN "comparisonRightLines",
DROP COLUMN "comparisonRightPrice",
DROP COLUMN "faqsHeading",
DROP COLUMN "finderAfterIndex",
DROP COLUMN "finderHeading",
DROP COLUMN "galleryHeading",
DROP COLUMN "heroBannerImageAlt",
DROP COLUMN "heroBannerImageUrl",
DROP COLUMN "heroEyebrow",
DROP COLUMN "heroSubtitle",
DROP COLUMN "heroTitleEm",
DROP COLUMN "heroTitleMain",
DROP COLUMN "imageAlt",
DROP COLUMN "layoutType",
DROP COLUMN "lqipGradient",
DROP COLUMN "marqueeAfterIndex",
DROP COLUMN "metaLabel",
DROP COLUMN "parentId",
DROP COLUMN "preserveGridFlow",
DROP COLUMN "priceHint",
DROP COLUMN "reviewsHeading",
DROP COLUMN "seoDescription",
DROP COLUMN "seoTitle",
DROP COLUMN "showInRituals",
DROP COLUMN "showInSearch",
DROP COLUMN "stickyIdleCtaLabel",
DROP COLUMN "stickyIdleSubtitle",
DROP COLUMN "stickyIdleTitle",
DROP COLUMN "stickyTargetProductId",
DROP COLUMN "stickyTargetVariantId",
DROP COLUMN "threeColumnOnDesktop",
DROP COLUMN "upsellCtaLabel",
DROP COLUMN "upsellTargetProductId",
DROP COLUMN "upsellTargetVariantId",
DROP COLUMN "wideLayoutOnDesktop",
ADD COLUMN     "showOnHome" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "faqs" DROP COLUMN "categoryId",
DROP COLUMN "defaultOpen",
DROP COLUMN "hindiQuestion",
DROP COLUMN "offerId",
ALTER COLUMN "scope" SET DEFAULT 'GLOBAL';

-- AlterTable
ALTER TABLE "marquee_items" DROP COLUMN "categoryId",
DROP COLUMN "href",
ADD COLUMN     "hindiText" TEXT;

-- AlterTable
ALTER TABLE "offers" DROP COLUMN "allowDuplicatePicks",
DROP COLUMN "backLinkHref",
DROP COLUMN "backLinkLabel",
DROP COLUMN "compareAtPrice",
DROP COLUMN "ctaLabel",
DROP COLUMN "description",
DROP COLUMN "desktopGiftHighlight",
DROP COLUMN "emblemTag",
DROP COLUMN "eyebrow",
DROP COLUMN "hangingTagSubtitle",
DROP COLUMN "hangingTagTitle",
DROP COLUMN "headlineComplete",
DROP COLUMN "headlineEmpty",
DROP COLUMN "headlineInProgress",
DROP COLUMN "heroImageAlt",
DROP COLUMN "heroImageUrl",
DROP COLUMN "name",
DROP COLUMN "offerPrice",
DROP COLUMN "offerType",
DROP COLUMN "prepaidPrice",
DROP COLUMN "requiredSlots",
DROP COLUMN "seoDescription",
DROP COLUMN "seoTitle",
DROP COLUMN "slug",
DROP COLUMN "sortOrder",
DROP COLUMN "tagText",
DROP COLUMN "unitPriceText",
DROP COLUMN "unitSummaryText",
DROP COLUMN "valueSummaryFootnote",
DROP COLUMN "valueSummaryHeading",
ADD COLUMN     "badgeText" TEXT,
ADD COLUMN     "conditionType" "OfferConditionType" NOT NULL,
ADD COLUMN     "discountType" "OfferDiscountType" NOT NULL,
ADD COLUMN     "discountValue" INTEGER NOT NULL,
ADD COLUMN     "maxDiscountAmount" INTEGER,
ADD COLUMN     "minCartAmount" INTEGER,
ADD COLUMN     "minProductCount" INTEGER,
ADD COLUMN     "priority" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "title" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "product_craft_notes" DROP COLUMN "detail",
DROP COLUMN "term",
ADD COLUMN     "body" TEXT NOT NULL,
ADD COLUMN     "iconName" TEXT,
ADD COLUMN     "title" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "product_ingredients" ADD COLUMN     "description" TEXT,
ADD COLUMN     "origin" TEXT,
ADD COLUMN     "role" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "product_media" DROP COLUMN "alt",
DROP COLUMN "height",
DROP COLUMN "thumbUrl",
DROP COLUMN "width",
ADD COLUMN     "altText" TEXT,
ALTER COLUMN "role" SET DEFAULT 'GALLERY';

-- AlterTable
ALTER TABLE "product_notes" DROP COLUMN "cutoutImageUrl",
DROP COLUMN "label",
DROP COLUMN "timeLabel",
DROP COLUMN "topPercent",
DROP COLUMN "value",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "stage" TEXT NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "product_specs" DROP COLUMN "ariaLabel",
DROP COLUMN "iconKey",
DROP COLUMN "scoreOutOfFive",
ADD COLUMN     "iconName" TEXT,
ADD COLUMN     "score" INTEGER,
ALTER COLUMN "value" DROP NOT NULL;

-- AlterTable
ALTER TABLE "product_usage_steps" DROP COLUMN "description",
DROP COLUMN "iconKey",
DROP COLUMN "label",
DROP COLUMN "sortOrder",
ADD COLUMN     "instruction" TEXT NOT NULL,
ADD COLUMN     "stepNumber" INTEGER NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "product_variants" DROP COLUMN "badge",
DROP COLUMN "description",
DROP COLUMN "externalVariantId",
DROP COLUMN "freeNote",
DROP COLUMN "href",
DROP COLUMN "imageUrl",
DROP COLUMN "isPerfume",
DROP COLUMN "isRefillPack",
DROP COLUMN "label",
DROP COLUMN "prepaidPrice",
DROP COLUMN "pricePerUnitLabel",
DROP COLUMN "quantity",
DROP COLUMN "refillScentName",
DROP COLUMN "slug",
DROP COLUMN "tooltipTitle",
DROP COLUMN "unitName",
DROP COLUMN "unitWord",
DROP COLUMN "whySummary",
ADD COLUMN     "stickCount" INTEGER,
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "weightGrams" INTEGER,
ALTER COLUMN "sku" SET NOT NULL;

-- AlterTable
ALTER TABLE "products" DROP COLUMN "accentColor",
DROP COLUMN "badgeDesktopHidden",
DROP COLUMN "badgeIsTop",
DROP COLUMN "badgeTag",
DROP COLUMN "boxNudgeHref",
DROP COLUMN "boxNudgeSubtitle",
DROP COLUMN "boxNudgeTitle",
DROP COLUMN "categoryId",
DROP COLUMN "feelsLike",
DROP COLUMN "fullDescription",
DROP COLUMN "fullName",
DROP COLUMN "hindiLine",
DROP COLUMN "isFeatured",
DROP COLUMN "isNew",
DROP COLUMN "isWideCard",
DROP COLUMN "meaning",
DROP COLUMN "mistColor",
DROP COLUMN "notInsideText",
DROP COLUMN "notesImageUrl",
DROP COLUMN "notesTagline",
DROP COLUMN "packSummaryLabel",
DROP COLUMN "packSummaryStrike",
DROP COLUMN "primaryImageAlt",
DROP COLUMN "primaryImageUrl",
DROP COLUMN "rating",
DROP COLUMN "ratingAriaLabel",
DROP COLUMN "reviewCount",
DROP COLUMN "reviewsLabel",
DROP COLUMN "searchKeywords",
DROP COLUMN "secondSlideAlt",
DROP COLUMN "secondSlideImageUrl",
DROP COLUMN "secondSlideLabel",
DROP COLUMN "seoDescription",
DROP COLUMN "seoTitle",
DROP COLUMN "shortDescription",
DROP COLUMN "showInCartCrossSell",
DROP COLUMN "smellNoteLabel",
DROP COLUMN "smellNoteTitle",
DROP COLUMN "smellStrengthLabel",
DROP COLUMN "smellStrengthPercent",
DROP COLUMN "tagline",
DROP COLUMN "trustBadgeLabels",
DROP COLUMN "trustBadgesAlt",
DROP COLUMN "trustBadgesImageUrl",
DROP COLUMN "ugcSummaryLabel",
DROP COLUMN "wearPrompt",
DROP COLUMN "whatsappUrl",
ADD COLUMN     "badge" TEXT,
ADD COLUMN     "burnTime" TEXT,
ADD COLUMN     "cardBgColor" TEXT,
ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "netWeight" TEXT,
ADD COLUMN     "quote" TEXT,
ADD COLUMN     "ratingAvg" DOUBLE PRECISION NOT NULL DEFAULT 4.9,
ADD COLUMN     "ratingCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "scentGroup" TEXT,
ADD COLUMN     "shortTitle" TEXT,
ADD COLUMN     "showOnHome" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "stickLength" TEXT,
ADD COLUMN     "subtitle" TEXT;

-- AlterTable
ALTER TABLE "reviews" DROP COLUMN "authorInitial",
DROP COLUMN "authorRole",
DROP COLUMN "categoryId",
DROP COLUMN "isFeatured",
DROP COLUMN "isVerified",
DROP COLUMN "offerId",
DROP COLUMN "photoAlt",
DROP COLUMN "photoUrl",
DROP COLUMN "placements",
DROP COLUMN "productLabel",
DROP COLUMN "publishedAt",
DROP COLUMN "quote",
DROP COLUMN "reviewDateLabel",
ADD COLUMN     "authorCity" TEXT,
ADD COLUMN     "body" TEXT NOT NULL,
ADD COLUMN     "isVerifiedPurchase" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mediaUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "showInGallery" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showOnHome" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "title" TEXT,
ADD COLUMN     "variantLabel" TEXT,
ALTER COLUMN "rating" DROP DEFAULT;

-- AlterTable
ALTER TABLE "site_settings" DROP COLUMN "accountUrl",
DROP COLUMN "bulkGiftingWhatsappUrl",
DROP COLUMN "collectionsFooterHeading",
DROP COLUMN "footerBandHeading",
DROP COLUMN "footerContactHeading",
DROP COLUMN "megaMenuOfferHref",
DROP COLUMN "megaMenuOfferLabel",
DROP COLUMN "newsletterSignupUrl",
DROP COLUMN "primaryOfferUrl",
ADD COLUMN     "footerAboutBody" TEXT,
ADD COLUMN     "footerAboutHeading" TEXT,
ADD COLUMN     "freeShippingThreshold" INTEGER NOT NULL DEFAULT 599,
ALTER COLUMN "minDispatchDays" SET DEFAULT 2;

-- DropTable
DROP TABLE "action_buttons";

-- DropTable
DROP TABLE "carousel_slides";

-- DropTable
DROP TABLE "category_option_groups";

-- DropTable
DROP TABLE "collection_products";

-- DropTable
DROP TABLE "collections";

-- DropTable
DROP TABLE "nav_featured_products";

-- DropTable
DROP TABLE "nav_link_columns";

-- DropTable
DROP TABLE "nav_link_items";

-- DropTable
DROP TABLE "nav_menu_groups";

-- DropTable
DROP TABLE "offer_free_gifts";

-- DropTable
DROP TABLE "offer_option_groups";

-- DropTable
DROP TABLE "offer_products";

-- DropTable
DROP TABLE "offer_value_rows";

-- DropTable
DROP TABLE "option_groups";

-- DropTable
DROP TABLE "option_values";

-- DropTable
DROP TABLE "page_configs";

-- DropTable
DROP TABLE "page_sections";

-- DropTable
DROP TABLE "product_options";

-- DropTable
DROP TABLE "product_relations";

-- DropTable
DROP TABLE "section_items";

-- DropTable
DROP TABLE "section_stats";

-- DropTable
DROP TABLE "see_why_configs";

-- DropTable
DROP TABLE "see_why_craft_notes";

-- DropTable

-- DropEnum
DROP TYPE "ButtonActionType";

-- DropEnum
DROP TYPE "ButtonVariant";

-- DropEnum
DROP TYPE "CategoryLayoutType";

-- DropEnum
DROP TYPE "NavColumnKind";

-- DropEnum
DROP TYPE "NavLocation";

-- DropEnum
DROP TYPE "OfferType";

-- DropEnum
DROP TYPE "OptionDisplayKind";

-- DropEnum
DROP TYPE "OptionGroupPlacement";

-- DropEnum
DROP TYPE "PageSectionType";

-- DropEnum
DROP TYPE "ProductRelationType";

-- DropEnum
DROP TYPE "ReviewPlacement";

-- DropEnum
DROP TYPE "SectionItemType";

-- CreateTable
CREATE TABLE "hero_slides" (
    "id" TEXT NOT NULL,
    "eyebrow" TEXT,
    "title" TEXT NOT NULL,
    "hindiSubtitle" TEXT,
    "subtitle" TEXT,
    "imageUrl" TEXT NOT NULL,
    "ctaLabel" TEXT NOT NULL,
    "ctaHref" TEXT NOT NULL,
    "secondaryCtaLabel" TEXT,
    "secondaryCtaHref" TEXT,
    "badgeText" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hero_slides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "home_section_configs" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "eyebrow" TEXT,
    "heading" TEXT NOT NULL,
    "hindiHeading" TEXT,
    "subtitle" TEXT,
    "ctaLabel" TEXT,
    "ctaHref" TEXT,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "home_section_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scent_places" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "hindiTitle" TEXT,
    "scentLabel" TEXT,
    "description" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "linkHref" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scent_places_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trust_facts" (
    "id" TEXT NOT NULL,
    "placement" "TrustFactPlacement" NOT NULL,
    "iconName" TEXT,
    "badgeText" TEXT,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trust_facts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "footer_links" (
    "id" TEXT NOT NULL,
    "columnTitle" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "isExternal" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "footer_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_categories" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hero_slides_isActive_sortOrder_id_idx" ON "hero_slides"("isActive", "sortOrder", "id");

-- CreateIndex
CREATE UNIQUE INDEX "home_section_configs_key_key" ON "home_section_configs"("key");

-- CreateIndex
CREATE INDEX "scent_places_isActive_sortOrder_id_idx" ON "scent_places"("isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "trust_facts_placement_isActive_sortOrder_id_idx" ON "trust_facts"("placement", "isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "footer_links_isActive_sortOrder_id_idx" ON "footer_links"("isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "product_categories_categoryId_sortOrder_id_idx" ON "product_categories"("categoryId", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "product_categories_productId_sortOrder_id_idx" ON "product_categories"("productId", "sortOrder", "id");

-- CreateIndex
CREATE UNIQUE INDEX "product_categories_productId_categoryId_key" ON "product_categories"("productId", "categoryId");

-- CreateIndex
CREATE INDEX "announcements_isActive_sortOrder_id_idx" ON "announcements"("isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "categories_isActive_sortOrder_id_idx" ON "categories"("isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "faqs_scope_isActive_sortOrder_id_idx" ON "faqs"("scope", "isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "faqs_productId_isActive_sortOrder_id_idx" ON "faqs"("productId", "isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "marquee_items_placement_isActive_sortOrder_id_idx" ON "marquee_items"("placement", "isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "offers_isActive_priority_id_idx" ON "offers"("isActive", "priority", "id");

-- CreateIndex
CREATE INDEX "product_craft_notes_productId_sortOrder_id_idx" ON "product_craft_notes"("productId", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "product_ingredients_productId_sortOrder_id_idx" ON "product_ingredients"("productId", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "product_media_productId_role_sortOrder_id_idx" ON "product_media"("productId", "role", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "product_notes_productId_sortOrder_id_idx" ON "product_notes"("productId", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "product_specs_productId_kind_sortOrder_id_idx" ON "product_specs"("productId", "kind", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "product_usage_steps_productId_stepNumber_id_idx" ON "product_usage_steps"("productId", "stepNumber", "id");

-- CreateIndex
CREATE INDEX "product_variants_productId_isActive_sortOrder_id_idx" ON "product_variants"("productId", "isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "products_status_sortOrder_id_idx" ON "products"("status", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "products_isBestseller_status_sortOrder_id_idx" ON "products"("isBestseller", "status", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "reviews_isApproved_showOnHome_sortOrder_id_idx" ON "reviews"("isApproved", "showOnHome", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "reviews_isApproved_showInGallery_sortOrder_id_idx" ON "reviews"("isApproved", "showInGallery", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "reviews_productId_isApproved_sortOrder_id_idx" ON "reviews"("productId", "isApproved", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "social_links_isActive_sortOrder_id_idx" ON "social_links"("isActive", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "users_role_createdAt_id_idx" ON "users"("role", "createdAt", "id");

-- AddForeignKey
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- CreateIndex
CREATE INDEX "announcements_sortOrder_createdAt_idx" ON "announcements"("sortOrder", "createdAt");

-- CreateIndex
CREATE INDEX "carousel_slides_sectionId_sortOrder_idx" ON "carousel_slides"("sectionId", "sortOrder");

-- CreateIndex
CREATE INDEX "carousel_slides_sortOrder_createdAt_idx" ON "carousel_slides"("sortOrder", "createdAt");

-- CreateIndex
CREATE INDEX "carousel_slides_linkedProductId_idx" ON "carousel_slides"("linkedProductId");

-- CreateIndex
CREATE INDEX "categories_layoutType_sortOrder_name_idx" ON "categories"("layoutType", "sortOrder", "name");

-- CreateIndex
CREATE INDEX "categories_sortOrder_name_idx" ON "categories"("sortOrder", "name");

-- CreateIndex
CREATE INDEX "categories_name_idx" ON "categories"("name");

-- CreateIndex
CREATE INDEX "categories_createdAt_idx" ON "categories"("createdAt");

-- CreateIndex
CREATE INDEX "category_option_groups_categoryId_sortOrder_idx" ON "category_option_groups"("categoryId", "sortOrder");

-- CreateIndex
CREATE INDEX "collection_products_productId_sortOrder_idx" ON "collection_products"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "collections_sortOrder_title_idx" ON "collections"("sortOrder", "title");

-- CreateIndex
CREATE INDEX "collections_title_idx" ON "collections"("title");

-- CreateIndex
CREATE INDEX "collections_createdAt_idx" ON "collections"("createdAt");

-- CreateIndex
CREATE INDEX "faqs_scope_sortOrder_createdAt_idx" ON "faqs"("scope", "sortOrder", "createdAt");

-- CreateIndex
CREATE INDEX "faqs_isActive_scope_sortOrder_createdAt_idx" ON "faqs"("isActive", "scope", "sortOrder", "createdAt");

-- CreateIndex
CREATE INDEX "marquee_items_placement_sortOrder_idx" ON "marquee_items"("placement", "sortOrder");

-- CreateIndex
CREATE INDEX "nav_featured_products_menuGroupId_sortOrder_idx" ON "nav_featured_products"("menuGroupId", "sortOrder");

-- CreateIndex
CREATE INDEX "nav_link_items_columnId_sortOrder_idx" ON "nav_link_items"("columnId", "sortOrder");

-- CreateIndex
CREATE INDEX "nav_menu_groups_location_sortOrder_idx" ON "nav_menu_groups"("location", "sortOrder");

-- CreateIndex
CREATE INDEX "offer_option_groups_offerId_sortOrder_idx" ON "offer_option_groups"("offerId", "sortOrder");

-- CreateIndex
CREATE INDEX "offers_offerType_sortOrder_createdAt_idx" ON "offers"("offerType", "sortOrder", "createdAt");

-- CreateIndex
CREATE INDEX "offers_sortOrder_createdAt_idx" ON "offers"("sortOrder", "createdAt");

-- CreateIndex
CREATE INDEX "option_groups_sortOrder_name_idx" ON "option_groups"("sortOrder", "name");

-- CreateIndex
CREATE INDEX "option_groups_displayKind_sortOrder_name_idx" ON "option_groups"("displayKind", "sortOrder", "name");

-- CreateIndex
CREATE INDEX "page_sections_pageId_sortOrder_idx" ON "page_sections"("pageId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_media_productId_sortOrder_idx" ON "product_media"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_relations_sourceProductId_sortOrder_idx" ON "product_relations"("sourceProductId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_specs_productId_sortOrder_idx" ON "product_specs"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_variants_productId_sortOrder_idx" ON "product_variants"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_variants_isActive_stockCount_productId_idx" ON "product_variants"("isActive", "stockCount", "productId");

-- CreateIndex
CREATE INDEX "products_status_sortOrder_idx" ON "products"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "products_isNew_status_sortOrder_idx" ON "products"("isNew", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "products_showInCartCrossSell_status_sortOrder_idx" ON "products"("showInCartCrossSell", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "products_sortOrder_name_idx" ON "products"("sortOrder", "name");

-- CreateIndex
CREATE INDEX "products_name_idx" ON "products"("name");

-- CreateIndex
CREATE INDEX "products_rating_idx" ON "products"("rating");

-- CreateIndex
CREATE INDEX "products_createdAt_idx" ON "products"("createdAt");

-- CreateIndex
CREATE INDEX "reviews_isApproved_sortOrder_publishedAt_idx" ON "reviews"("isApproved", "sortOrder", "publishedAt");

-- CreateIndex
CREATE INDEX "reviews_sortOrder_publishedAt_idx" ON "reviews"("sortOrder", "publishedAt");

-- CreateIndex
CREATE INDEX "reviews_placements_idx" ON "reviews" USING GIN ("placements");

-- CreateIndex
CREATE INDEX "reviews_productId_sortOrder_publishedAt_idx" ON "reviews"("productId", "sortOrder", "publishedAt");

-- CreateIndex
CREATE INDEX "reviews_categoryId_sortOrder_publishedAt_idx" ON "reviews"("categoryId", "sortOrder", "publishedAt");

-- CreateIndex
CREATE INDEX "section_items_sectionId_sortOrder_idx" ON "section_items"("sectionId", "sortOrder");

-- CreateIndex
CREATE INDEX "social_links_sortOrder_label_idx" ON "social_links"("sortOrder", "label");

-- CreateIndex
CREATE INDEX "store_trust_facts_placement_sortOrder_idx" ON "store_trust_facts"("placement", "sortOrder");

-- CreateIndex
CREATE INDEX "users_role_createdAt_idx" ON "users"("role", "createdAt");

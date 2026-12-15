-- AlterTable: add nullable first so existing rows can be backfilled safely
ALTER TABLE "products" ADD COLUMN "primaryCategoryId" TEXT;

-- Backfill from existing product_categories (preferring a non-bestsellers category, then first link, then first category)
UPDATE "products" p
SET "primaryCategoryId" = COALESCE(
  (
    SELECT pc."categoryId"
    FROM "product_categories" pc
    INNER JOIN "categories" c ON c."id" = pc."categoryId"
    WHERE pc."productId" = p."id" AND c."slug" <> 'bestsellers'
    ORDER BY pc."sortOrder" ASC, pc."id" ASC
    LIMIT 1
  ),
  (
    SELECT pc."categoryId"
    FROM "product_categories" pc
    WHERE pc."productId" = p."id"
    ORDER BY pc."sortOrder" ASC, pc."id" ASC
    LIMIT 1
  ),
  (
    SELECT c."id"
    FROM "categories" c
    ORDER BY c."sortOrder" ASC, c."id" ASC
    LIMIT 1
  )
)
WHERE p."primaryCategoryId" IS NULL;

-- Enforce NOT NULL once backfilled
ALTER TABLE "products" ALTER COLUMN "primaryCategoryId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "products_primaryCategoryId_status_sortOrder_id_idx" ON "products"("primaryCategoryId", "status", "sortOrder", "id");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_primaryCategoryId_fkey" FOREIGN KEY ("primaryCategoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

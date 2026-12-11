export const loadCatalogGallerySection = () =>
  import("./components/CatalogGallerySection/CatalogGallerySection");

export const loadCatalogComparisonSection = () =>
  import("./components/CatalogComparisonSection/CatalogComparisonSection");

export const loadCatalogReviewsSection = () =>
  import("./components/CatalogReviewsSection/CatalogReviewsSection");

export const loadCatalogFaqSection = () =>
  import("./components/CatalogFaqSection/CatalogFaqSection");

export function preloadCatalogSecondaryChunks(): void {
  void Promise.all([
    loadCatalogGallerySection(),
    loadCatalogComparisonSection(),
    loadCatalogReviewsSection(),
    loadCatalogFaqSection(),
  ]);
}

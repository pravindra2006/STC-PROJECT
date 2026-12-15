import type { AdminCategoryRecord } from "@repo/shared";
import { useEffect, useRef, useState } from "react";
import { useAdminCategories, useAdminProducts } from "../../../api";
import type { AdminTabFeedbackProps } from "../../../types";
import {
  CategoriesSection,
  type CategoriesSectionHandle,
} from "./CategoriesSection";
import {
  ProductsSection,
  type ProductsSectionHandle,
} from "./ProductsSection";

interface CatalogTabProps extends AdminTabFeedbackProps {
  focusSection?: "categories" | "products" | null;
  focusNonce?: number;
}

export function CatalogTab({
  showAlert,
  showConfirm,
  focusSection,
  focusNonce = 0,
}: CatalogTabProps) {
  const categoriesQuery = useAdminCategories();
  const productsQuery = useAdminProducts();

  const [filterCategoryId, setFilterCategoryId] = useState("all");

  const categoriesRef = useRef<CategoriesSectionHandle>(null);
  const productsRef = useRef<ProductsSectionHandle>(null);

  const categories = categoriesQuery.data?.items ?? [];
  const products = productsQuery.data?.items ?? [];

  useEffect(() => {
    if (!focusSection) return;
    const targetId =
      focusSection === "categories" ? "admin-categories" : "admin-products";
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusSection, focusNonce]);

  const handleFilterProductsFromCategory = (categoryId: string) => {
    setFilterCategoryId(categoryId);
    if (categoryId !== "all") {
      document
        .getElementById("admin-products")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCategoryCreated = (
    category: AdminCategoryRecord,
    returnToProductForm: boolean,
  ) => {
    if (returnToProductForm) {
      productsRef.current?.selectCategoryInOpenForm(category.id);
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <CategoriesSection
        ref={categoriesRef}
        categories={categories}
        isLoading={categoriesQuery.isLoading}
        isError={categoriesQuery.isError}
        error={categoriesQuery.error}
        onRetry={() => void categoriesQuery.refetch()}
        activeFilterCategoryId={filterCategoryId}
        onFilterProductsByCategory={handleFilterProductsFromCategory}
        onCategoryCreated={handleCategoryCreated}
        onUseCategoryInNewProduct={(categoryId) =>
          productsRef.current?.openCreateWithCategory(categoryId)
        }
        showAlert={showAlert}
        showConfirm={showConfirm}
      />

      <ProductsSection
        ref={productsRef}
        products={products}
        categories={categories}
        isLoading={productsQuery.isLoading}
        isError={productsQuery.isError}
        error={productsQuery.error}
        onRetry={() => void productsQuery.refetch()}
        filterCategoryId={filterCategoryId}
        onFilterCategoryChange={setFilterCategoryId}
        onRequestCreateCategory={() => categoriesRef.current?.openCreate(true)}
        showAlert={showAlert}
        showConfirm={showConfirm}
      />
    </div>
  );
}

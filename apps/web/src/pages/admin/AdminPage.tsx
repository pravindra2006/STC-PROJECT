import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import workspaceStyles from "@/features/admin/AdminWorkspace.module.css";
import { useAdminTabCounts } from "@/features/admin/api";
import { AdminHeaderBar } from "@/features/admin/components/AdminHeaderBar/AdminHeaderBar";
import { AdminLayout } from "@/features/admin/components/AdminLayout/AdminLayout";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar/AdminSidebar";
import { AdminStatsBar } from "@/features/admin/components/AdminStatsBar/AdminStatsBar";
import { AdminTopNav } from "@/features/admin/components/AdminTopNav/AdminTopNav";
import { AdminDialog, type AdminDialogState } from "@/features/admin/components/shared";
import {
  AnnouncementsTab,
  CarouselTab,
  CategoriesTab,
  CollectionsTab,
  FaqsTab,
  NavigationTab,
  OffersTab,
  OptionsTab,
  PagesTab,
  ProductsTab,
  ReviewsTab,
  SiteSettingsTab,
  TrustSocialTab,
  UsersTab,
} from "@/features/admin/components/tabs";
import {
  DEFAULT_ADMIN_TAB,
  isValidAdminTab,
  type AdminTabId,
} from "@/features/admin/navigation";
import type { AdminTabFeedbackProps } from "@/features/admin/types";
import { useAdminUiStore } from "@/stores/admin-ui.store";

const INITIAL_DIALOG_STATE: AdminDialogState = {
  isOpen: false,
  type: "alert",
  message: "",
  onConfirm: () => {},
};

export default function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTabParam = searchParams.get("tab");
  const activeTab: AdminTabId = isValidAdminTab(rawTabParam)
    ? rawTabParam
    : DEFAULT_ADMIN_TAB;

  const {
    navLayoutMode,
    isSidebarCollapsed,
    isMobileNavOpen,
    toggleLayout,
    toggleSidebar,
    setMobileNavOpen,
  } = useAdminUiStore();

  const { data: tabCountsData } = useAdminTabCounts();
  const tabCounts = tabCountsData ?? {};

  const [dialog, setDialog] = useState<AdminDialogState>(INITIAL_DIALOG_STATE);

  const closeDialog = useCallback(() => {
    setDialog((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showAlert = useCallback((message: string, title?: string) => {
    setDialog({
      isOpen: true,
      type: "alert",
      title,
      message,
      onConfirm: () => {},
    });
  }, []);

  const showConfirm = useCallback(
    (message: string, onConfirm: () => void, title?: string) => {
      setDialog({
        isOpen: true,
        type: "confirm",
        title,
        message,
        onConfirm: () => onConfirm(),
      });
    },
    [],
  );

  const handleSelectTab = useCallback(
    (nextTab: AdminTabId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("tab", nextTab);
          return next;
        },
        { replace: false },
      );
      setMobileNavOpen(false);
    },
    [setMobileNavOpen, setSearchParams],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target !== null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape" && isMobileNavOpen) {
        setMobileNavOpen(false);
        return;
      }

      if (isEditable || navLayoutMode !== "sidebar") return;

      if (e.key === "[" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b")) {
        e.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileNavOpen, navLayoutMode, setMobileNavOpen, toggleSidebar]);

  const feedbackProps: AdminTabFeedbackProps = {
    showAlert,
    showConfirm,
    onNavigateTab: handleSelectTab,
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case "products":
        return <ProductsTab {...feedbackProps} />;
      case "categories":
        return <CategoriesTab {...feedbackProps} />;
      case "collections":
        return <CollectionsTab {...feedbackProps} />;
      case "options":
        return <OptionsTab {...feedbackProps} />;
      case "offers":
        return <OffersTab {...feedbackProps} />;
      case "pages":
        return <PagesTab {...feedbackProps} />;
      case "carousel":
        return <CarouselTab {...feedbackProps} />;
      case "navigation":
        return <NavigationTab {...feedbackProps} />;
      case "announcements":
        return <AnnouncementsTab {...feedbackProps} />;
      case "trust-social":
        return <TrustSocialTab {...feedbackProps} />;
      case "reviews":
        return <ReviewsTab {...feedbackProps} />;
      case "faqs":
        return <FaqsTab {...feedbackProps} />;
      case "settings":
        return <SiteSettingsTab {...feedbackProps} />;
      case "users":
        return <UsersTab {...feedbackProps} />;
    }
  };

  return (
    <AdminLayout>
      <div className={workspaceStyles.dashboard}>
        {navLayoutMode === "sidebar" ? (
          <AdminSidebar
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            tabCounts={tabCounts}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={toggleSidebar}
            onSwitchLayout={toggleLayout}
            isMobileOpen={isMobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />
        ) : null}

        <div className={workspaceStyles.mainViewport}>
          <AdminHeaderBar
            activeTab={activeTab}
            tabCounts={tabCounts}
            navLayoutMode={navLayoutMode}
            onToggleLayout={toggleLayout}
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebar={toggleSidebar}
            onOpenMobileNav={() => setMobileNavOpen(true)}
          />

          {navLayoutMode === "topbar" ? (
            <AdminTopNav
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              tabCounts={tabCounts}
            />
          ) : null}

          <AdminStatsBar onSelectTab={handleSelectTab} />

          <section
            className={workspaceStyles.activeTabContent}
            aria-label="Workspace Content"
          >
            {renderActiveTab()}
          </section>
        </div>
      </div>

      <AdminDialog config={dialog} onClose={closeDialog} />
    </AdminLayout>
  );
}

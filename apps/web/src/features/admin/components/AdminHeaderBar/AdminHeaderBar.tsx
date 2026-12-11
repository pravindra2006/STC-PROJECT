import type { AdminTabCounts } from "@repo/shared";
import { useMemo } from "react";
import {
  findCategoryForTab,
  findItemConfig,
  type AdminNavLayoutMode,
  type AdminTabId,
} from "../../navigation";
import {
  AnglesLeftIcon,
  AnglesRightIcon,
  LayoutSwitchIcon,
  MenuBarsIcon,
} from "../AdminIcons";
import styles from "./AdminHeaderBar.module.css";

interface AdminHeaderBarProps {
  activeTab: AdminTabId;
  tabCounts: Partial<AdminTabCounts>;
  navLayoutMode: AdminNavLayoutMode;
  onToggleLayout: () => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileNav: () => void;
}

export function AdminHeaderBar({
  activeTab,
  tabCounts,
  navLayoutMode,
  onToggleLayout,
  isSidebarCollapsed,
  onToggleSidebar,
  onOpenMobileNav,
}: AdminHeaderBarProps) {
  const category = useMemo(() => findCategoryForTab(activeTab), [activeTab]);
  const item = useMemo(() => findItemConfig(activeTab), [activeTab]);
  const count = item?.countKey ? tabCounts[item.countKey] : undefined;

  return (
    <div className={styles.bar}>
      <div className={styles.left}>
        {navLayoutMode === "sidebar" ? (
          <button
            type="button"
            className={styles.mobileTrigger}
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
          >
            <MenuBarsIcon size={18} />
          </button>
        ) : null}

        {navLayoutMode === "sidebar" ? (
          <button
            type="button"
            className={styles.collapseToggle}
            onClick={onToggleSidebar}
            title={isSidebarCollapsed ? "Expand sidebar ([)" : "Collapse sidebar ([)"}
          >
            {isSidebarCollapsed ? (
              <AnglesRightIcon size={14} />
            ) : (
              <AnglesLeftIcon size={14} />
            )}
            <span>{isSidebarCollapsed ? "Expand" : "Collapse"}</span>
          </button>
        ) : null}

        <div className={styles.breadcrumbs}>
          <span className={styles.rootCrumb}>Admin</span>
          <span className={styles.sep}>/</span>
          {category ? (
            <>
              <span>{category.shortLabel}</span>
              <span className={styles.sep}>/</span>
            </>
          ) : null}
          <h1 className={styles.currentTitle}>
            <span>{item?.label ?? activeTab}</span>
            {typeof count === "number" && count > 0 ? (
              <span className={styles.countBadge}>{count}</span>
            ) : null}
          </h1>
        </div>
      </div>

      <button
        type="button"
        className={styles.switchBtn}
        onClick={onToggleLayout}
        title={
          navLayoutMode === "sidebar"
            ? "Switch to Top Categorized Bar"
            : "Switch to Left Sidebar"
        }
      >
        <LayoutSwitchIcon toTopBar={navLayoutMode === "sidebar"} size={15} />
        <span>
          {navLayoutMode === "sidebar" ? "Switch to Top Bar" : "Switch to Sidebar"}
        </span>
      </button>
    </div>
  );
}

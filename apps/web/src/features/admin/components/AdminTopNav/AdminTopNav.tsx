import type { AdminTabCounts } from "@repo/shared";
import clsx from "clsx";
import { useMemo } from "react";
import {
  ADMIN_NAV_CATEGORIES,
  computeCategoryCount,
  findCategoryForTab,
  type AdminTabId,
} from "../../navigation";
import { AdminNavIcon } from "../AdminIcons";
import styles from "./AdminTopNav.module.css";

interface AdminTopNavProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  tabCounts: Partial<AdminTabCounts>;
}

export function AdminTopNav({ activeTab, onSelectTab, tabCounts }: AdminTopNavProps) {
  const activeCategory = useMemo(
    () => findCategoryForTab(activeTab) ?? ADMIN_NAV_CATEGORIES[0]!,
    [activeTab],
  );

  return (
    <nav className={styles.container} aria-label="Admin Top Navigation">
      <div className={styles.categories} role="tablist">
        {ADMIN_NAV_CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCategory.id;
          const catCount = computeCategoryCount(cat, tabCounts);

          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={clsx(styles.catBtn, isActive && styles.catBtnActive)}
              onClick={() => {
                if (!isActive && cat.items[0]) onSelectTab(cat.items[0].id);
              }}
            >
              <AdminNavIcon name={cat.icon} size={15} />
              <span>{cat.shortLabel}</span>
              {catCount > 0 ? <span className={styles.catBadge}>{catCount}</span> : null}
            </button>
          );
        })}
      </div>

      <div className={styles.subTabs} role="tablist">
        {activeCategory.items.map((item) => {
          const isActive = item.id === activeTab;
          const count = item.countKey ? tabCounts[item.countKey] : undefined;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={clsx(styles.subTabBtn, isActive && styles.subTabBtnActive)}
              onClick={() => onSelectTab(item.id)}
              title={item.description}
            >
              <AdminNavIcon name={item.icon} size={14} />
              <span>{item.label}</span>
              {typeof count === "number" && count > 0 ? (
                <span className={styles.subTabBadge}>{count}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

import type { AdminTabCounts } from "@repo/shared";
import clsx from "clsx";
import { useMemo, useState } from "react";
import {
  ADMIN_NAV_CATEGORIES,
  computeCategoryCount,
  findCategoryForTab,
  type AdminTabId,
} from "../../navigation";
import {
  AdminNavIcon,
  AnglesLeftIcon,
  AnglesRightIcon,
  ChevronDownIcon,
  LayoutSwitchIcon,
  SearchGlassIcon,
} from "../AdminIcons";
import styles from "./AdminSidebar.module.css";

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  tabCounts: Partial<AdminTabCounts>;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onSwitchLayout: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  tabCounts,
  isCollapsed,
  onToggleCollapse,
  onSwitchLayout,
  isMobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredFlyout, setHoveredFlyout] = useState<{
    label: string;
    top: number;
    count?: number;
    isActive: boolean;
  } | null>(null);

  const activeCategory = useMemo(() => findCategoryForTab(activeTab), [activeTab]);

  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const cat of ADMIN_NAV_CATEGORIES) initial[cat.id] = true;
    return initial;
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return ADMIN_NAV_CATEGORIES;
    return ADMIN_NAV_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.shortLabel.toLowerCase().includes(normalizedQuery) ||
          item.description.toLowerCase().includes(normalizedQuery) ||
          item.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery)),
      ),
    })).filter((cat) => cat.items.length > 0);
  }, [normalizedQuery]);

  const totalTabsCount = useMemo(
    () => ADMIN_NAV_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0),
    [],
  );

  const handleSelect = (tabId: AdminTabId) => {
    setHoveredFlyout(null);
    onSelectTab(tabId);
    onCloseMobile();
  };

  return (
    <>
      <div
        className={clsx(styles.backdrop, isMobileOpen && styles.backdropOpen)}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={clsx(
          styles.sidebar,
          isCollapsed && !isMobileOpen && styles.collapsed,
          isMobileOpen && styles.mobileOpen,
        )}
        aria-label="Admin Navigation Sidebar"
      >
        <div className={styles.header}>
          {!(isCollapsed && !isMobileOpen) ? (
            <div className={styles.brand}>
              <AdminNavIcon name="navigation" size={16} />
              <span>Navigation</span>
            </div>
          ) : null}

          <button
            type="button"
            className={styles.toggleBtn}
            onClick={() => {
              setHoveredFlyout(null);
              if (isMobileOpen) {
                onCloseMobile();
              } else {
                onToggleCollapse();
              }
            }}
            title={
              isMobileOpen
                ? "Close navigation drawer"
                : isCollapsed
                  ? "Expand sidebar ([)"
                  : "Collapse sidebar ([)"
            }
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed && !isMobileOpen ? (
              <AnglesRightIcon size={15} />
            ) : (
              <AnglesLeftIcon size={15} />
            )}
          </button>
        </div>

        <div className={styles.searchBox}>
          {isCollapsed && !isMobileOpen ? (
            <button
              type="button"
              className={styles.searchTrigger}
              onClick={onToggleCollapse}
              title="Expand sidebar to filter tabs"
              aria-label="Search navigation tabs"
            >
              <SearchGlassIcon size={15} />
            </button>
          ) : (
            <div className={styles.searchWrapper}>
              <SearchGlassIcon size={14} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder={`Filter ${totalTabsCount} sections…`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchQuery("");
                  if (e.key === "Enter" && filteredCategories.length > 0) {
                    const first = filteredCategories[0]?.items[0];
                    if (first) handleSelect(first.id);
                  }
                }}
              />
              {searchQuery ? (
                <button
                  type="button"
                  className={styles.searchClear}
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear filter"
                >
                  &times;
                </button>
              ) : null}
            </div>
          )}
        </div>

        <nav
          className={styles.nav}
          role="tablist"
          onScroll={() => {
            if (hoveredFlyout) setHoveredFlyout(null);
          }}
        >
          {filteredCategories.length === 0 ? (
            <div className={styles.emptySearch}>
              <span>No matching tabs</span>
              <button
                type="button"
                className={styles.layoutBtn}
                onClick={() => setSearchQuery("")}
              >
                Clear Filter
              </button>
            </div>
          ) : (
            filteredCategories.map((category) => {
              const isOpen =
                openCategories[category.id] !== false ||
                activeCategory?.id === category.id ||
                Boolean(normalizedQuery);
              const categoryCount = computeCategoryCount(category, tabCounts);
              const railOnly = isCollapsed && !isMobileOpen;

              return (
                <div
                  key={category.id}
                  className={clsx(styles.group, isOpen && styles.groupOpen)}
                >
                  {!railOnly ? (
                    <button
                      type="button"
                      className={styles.groupHeader}
                      onClick={() =>
                        setOpenCategories((prev) => ({
                          ...prev,
                          [category.id]: !prev[category.id],
                        }))
                      }
                      aria-expanded={isOpen}
                    >
                      <span className={styles.groupTitle}>
                        <AdminNavIcon name={category.icon} size={14} />
                        <span>{category.label}</span>
                      </span>
                      <span className={styles.groupMeta}>
                        {categoryCount > 0 ? (
                          <span className={styles.groupBadge}>{categoryCount}</span>
                        ) : null}
                        <span className={styles.groupChevron}>
                          <ChevronDownIcon size={13} />
                        </span>
                      </span>
                    </button>
                  ) : null}

                  {isOpen || railOnly ? (
                    <div className={styles.items}>
                      {category.items.map((item) => {
                        const isActive = activeTab === item.id;
                        const count = item.countKey
                          ? tabCounts[item.countKey]
                          : undefined;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={clsx(styles.item, isActive && styles.itemActive)}
                            onClick={() => handleSelect(item.id)}
                            onMouseEnter={(e) => {
                              if (!railOnly) return;
                              const rect = e.currentTarget.getBoundingClientRect();
                              setHoveredFlyout({
                                label: item.label,
                                top: rect.top + rect.height / 2,
                                count: typeof count === "number" ? count : undefined,
                                isActive,
                              });
                            }}
                            onMouseLeave={() => {
                              if (railOnly) setHoveredFlyout(null);
                            }}
                            title={item.description}
                          >
                            <span className={styles.itemLeft}>
                              <span className={styles.iconWrap}>
                                <AdminNavIcon
                                  name={item.icon}
                                  size={railOnly ? 19 : 16}
                                />
                                {railOnly && typeof count === "number" && count > 0 ? (
                                  <span
                                    className={clsx(
                                      styles.itemBadge,
                                      styles.collapsedRailBadge,
                                    )}
                                  >
                                    {count}
                                  </span>
                                ) : null}
                              </span>
                              {!railOnly ? (
                                <span className={styles.itemLabel}>{item.label}</span>
                              ) : null}
                            </span>

                            {!railOnly && typeof count === "number" && count > 0 ? (
                              <span className={styles.itemBadge}>{count}</span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </nav>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.layoutBtn}
            onClick={() => {
              setHoveredFlyout(null);
              onSwitchLayout();
            }}
            onMouseEnter={(e) => {
              if (!(isCollapsed && !isMobileOpen)) return;
              const rect = e.currentTarget.getBoundingClientRect();
              setHoveredFlyout({
                label: "Switch to Top Bar Mode",
                top: rect.top + rect.height / 2,
                isActive: false,
              });
            }}
            onMouseLeave={() => setHoveredFlyout(null)}
            title="Switch to Top Categorized Navigation"
          >
            <LayoutSwitchIcon toTopBar size={15} />
            <span>Top Bar Mode</span>
          </button>
          {!(isCollapsed && !isMobileOpen) ? (
            <div className={styles.hint}>
              Press <strong>[</strong> to collapse
            </div>
          ) : null}
        </div>

        {isCollapsed && !isMobileOpen && hoveredFlyout ? (
          <div
            className={styles.flyout}
            style={{ top: `${hoveredFlyout.top}px` }}
            role="tooltip"
          >
            <span>{hoveredFlyout.label}</span>
            {typeof hoveredFlyout.count === "number" && hoveredFlyout.count > 0 ? (
              <span className={styles.itemBadge}>{hoveredFlyout.count}</span>
            ) : null}
          </div>
        ) : null}
      </aside>
    </>
  );
}

import { create } from "zustand";
import type { AdminNavLayoutMode } from "@/features/admin/navigation";

const LAYOUT_STORAGE_KEY = "stc_admin_nav_layout";
const COLLAPSE_STORAGE_KEY = "stc_admin_sidebar_collapsed";

function readInitialLayout(): AdminNavLayoutMode {
  if (typeof window === "undefined") return "sidebar";
  const saved = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
  return saved === "topbar" || saved === "sidebar" ? saved : "sidebar";
}

function readInitialCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === "true";
}

type AdminUiState = {
  navLayoutMode: AdminNavLayoutMode;
  isSidebarCollapsed: boolean;
  isMobileNavOpen: boolean;
  toggleLayout: () => void;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
};

export const useAdminUiStore = create<AdminUiState>()((set) => ({
  navLayoutMode: readInitialLayout(),
  isSidebarCollapsed: readInitialCollapsed(),
  isMobileNavOpen: false,

  toggleLayout: () =>
    set((state) => {
      const next: AdminNavLayoutMode =
        state.navLayoutMode === "sidebar" ? "topbar" : "sidebar";
      if (typeof window !== "undefined") {
        window.localStorage.setItem(LAYOUT_STORAGE_KEY, next);
      }
      return { navLayoutMode: next, isMobileNavOpen: false };
    }),

  toggleSidebar: () =>
    set((state) => {
      const next = !state.isSidebarCollapsed;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
      }
      return { isSidebarCollapsed: next };
    }),

  setMobileNavOpen: (open) => set({ isMobileNavOpen: open }),
}));

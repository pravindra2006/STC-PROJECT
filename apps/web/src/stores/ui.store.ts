import { create } from "zustand";

/** Global UI state (not server data — that belongs in TanStack Query). */
type UiState = {
  isNavOpen: boolean;
  toggleNav: () => void;
  closeNav: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  isNavOpen: false,
  toggleNav: () => set((s) => ({ isNavOpen: !s.isNavOpen })),
  closeNav: () => set({ isNavOpen: false }),
}));

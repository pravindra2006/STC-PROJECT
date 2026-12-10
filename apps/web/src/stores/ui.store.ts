import { create } from "zustand";
import type { CartLineItem } from "@/features/storefront";

/** Global UI & storefront overlay state (server data belongs in TanStack Query). */
type UiState = {
  isNavOpen: boolean;
  hasOpenedNav: boolean;
  isSearchOpen: boolean;
  isCartOpen: boolean;
  activeMegaMenu: string | null;
  cartItems: CartLineItem[];
  lastAddedId: string | null;
  cartPopTick: number;
  selectedBoxScents: string[];
  openNav: () => void;
  closeNav: () => void;
  toggleNav: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openCart: () => void;
  closeCart: () => void;
  setActiveMegaMenu: (key: string | null) => void;
  addToCart: (item: Omit<CartLineItem, "quantity">) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  removeCartItem: (id: string) => void;
  toggleBoxScent: (scent: string, maxNeeded: number) => void;
  clearLastAdded: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  isNavOpen: false,
  hasOpenedNav: false,
  isSearchOpen: false,
  isCartOpen: false,
  activeMegaMenu: null,
  cartItems: [],
  lastAddedId: null,
  cartPopTick: 0,
  selectedBoxScents: [],

  openNav: () =>
    set({
      isNavOpen: true,
      hasOpenedNav: true,
      isSearchOpen: false,
      isCartOpen: false,
      activeMegaMenu: null,
    }),
  closeNav: () => set({ isNavOpen: false }),
  toggleNav: () =>
    set((s) => ({
      isNavOpen: !s.isNavOpen,
      hasOpenedNav: s.hasOpenedNav || !s.isNavOpen,
    })),

  openSearch: () =>
    set({
      isSearchOpen: true,
      isNavOpen: false,
      isCartOpen: false,
      activeMegaMenu: null,
    }),
  closeSearch: () => set({ isSearchOpen: false }),

  openCart: () =>
    set({
      isCartOpen: true,
      isNavOpen: false,
      isSearchOpen: false,
      activeMegaMenu: null,
    }),
  closeCart: () => set({ isCartOpen: false }),

  setActiveMegaMenu: (key) => set({ activeMegaMenu: key }),

  addToCart: (item) =>
    set((s) => {
      const existing = s.cartItems.find((entry) => entry.id === item.id);
      const nextItems = existing
        ? s.cartItems.map((entry) =>
            entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry,
          )
        : [...s.cartItems, { ...item, quantity: 1 }];

      return {
        cartItems: nextItems,
        lastAddedId: item.id,
        cartPopTick: s.cartPopTick + 1,
        isCartOpen: true,
        isNavOpen: false,
        isSearchOpen: false,
        activeMegaMenu: null,
      };
    }),

  updateCartQuantity: (id, quantity) =>
    set((s) => ({
      cartItems:
        quantity <= 0
          ? s.cartItems.filter((item) => item.id !== id)
          : s.cartItems.map((item) => (item.id === id ? { ...item, quantity } : item)),
    })),

  removeCartItem: (id) =>
    set((s) => ({
      cartItems: s.cartItems.filter((item) => item.id !== id),
    })),

  toggleBoxScent: (scent, maxNeeded) =>
    set((s) => {
      if (s.selectedBoxScents.includes(scent)) {
        return {
          selectedBoxScents: s.selectedBoxScents.filter((n) => n !== scent),
        };
      }
      const trimmed =
        s.selectedBoxScents.length >= maxNeeded
          ? s.selectedBoxScents.slice(0, Math.max(0, maxNeeded - 1))
          : s.selectedBoxScents;
      return { selectedBoxScents: [...trimmed, scent] };
    }),

  clearLastAdded: () => set({ lastAddedId: null }),
}));

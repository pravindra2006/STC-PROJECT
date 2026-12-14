import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartLineItem {
  id: string;
  productId?: string;
  slug?: string;
  title: string;
  variantTitle?: string;
  price: number;
  image: string;
  qty: number;
}

type UiState = {
  isNavOpen: boolean;
  hasOpenedNav: boolean;
  isSearchOpen: boolean;
  isCartOpen: boolean;
  isProductsMenuOpen: boolean;
  cartItems: CartLineItem[];
  lastAddedId: string | null;
  cartPopTick: number;
  openNav: () => void;
  closeNav: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openCart: () => void;
  closeCart: () => void;
  setProductsMenuOpen: (open: boolean) => void;
  closeAllOverlays: () => void;
  addToCart: (item: Omit<CartLineItem, "qty">, qty?: number) => void;
  setCartQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      isNavOpen: false,
      hasOpenedNav: false,
      isSearchOpen: false,
      isCartOpen: false,
      isProductsMenuOpen: false,
      cartItems: [],
      lastAddedId: null,
      cartPopTick: 0,

      openNav: () =>
        set({
          isNavOpen: true,
          hasOpenedNav: true,
          isSearchOpen: false,
          isCartOpen: false,
          isProductsMenuOpen: false,
        }),
      closeNav: () => set({ isNavOpen: false }),

      openSearch: () =>
        set({
          isSearchOpen: true,
          isNavOpen: false,
          isCartOpen: false,
          isProductsMenuOpen: false,
        }),
      closeSearch: () => set({ isSearchOpen: false }),

      openCart: () =>
        set({
          isCartOpen: true,
          isNavOpen: false,
          isSearchOpen: false,
          isProductsMenuOpen: false,
        }),
      closeCart: () => set({ isCartOpen: false }),

      setProductsMenuOpen: (open) => set({ isProductsMenuOpen: open }),

      closeAllOverlays: () =>
        set({
          isNavOpen: false,
          isSearchOpen: false,
          isCartOpen: false,
          isProductsMenuOpen: false,
        }),

      addToCart: (item, qty = 1) =>
        set((state) => {
          const quantityToAdd = Math.max(1, Math.floor(qty));
          const existing = state.cartItems.find((line) => line.id === item.id);
          const nextItems = existing
            ? state.cartItems.map((line) =>
                line.id === item.id ? { ...line, qty: line.qty + quantityToAdd } : line,
              )
            : [...state.cartItems, { ...item, qty: quantityToAdd }];
          return {
            cartItems: nextItems,
            isCartOpen: true,
            isNavOpen: false,
            isSearchOpen: false,
            isProductsMenuOpen: false,
            lastAddedId: item.id,
            cartPopTick: state.cartPopTick + 1,
          };
        }),

      setCartQty: (id, delta) =>
        set((state) => ({
          cartItems: state.cartItems
            .map((line) => (line.id === id ? { ...line, qty: line.qty + delta } : line))
            .filter((line) => line.qty > 0),
        })),

      removeFromCart: (id) =>
        set((state) => ({
          cartItems: state.cartItems.filter((line) => line.id !== id),
        })),

      clearCart: () => set({ cartItems: [], lastAddedId: null }),
    }),
    {
      name: "stc-ui-cart-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ cartItems: state.cartItems }),
    },
  ),
);

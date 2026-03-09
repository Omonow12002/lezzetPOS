import { create } from 'zustand';
import type { CartItem, SelectedModifier, Table, Order, Category, MenuItem } from '@/types';
import { generateTempId } from '@/lib/utils';

interface POSState {
  selectedTable: Table | null;
  currentOrder: Order | null;
  cart: CartItem[];
  categories: Category[];
  menuItems: MenuItem[];
  selectedCategory: string | null;

  setSelectedTable: (table: Table | null) => void;
  setCurrentOrder: (order: Order | null) => void;
  setCategories: (categories: Category[]) => void;
  setMenuItems: (items: MenuItem[]) => void;
  setSelectedCategory: (categoryId: string | null) => void;

  addToCart: (item: {
    menu_item_id: string;
    menu_item_name: string;
    unit_price: number;
    quantity: number;
    notes: string;
    modifiers: SelectedModifier[];
  }) => void;
  removeFromCart: (tempId: string) => void;
  updateCartItemQuantity: (tempId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

export const usePOSStore = create<POSState>((set, get) => ({
  selectedTable: null,
  currentOrder: null,
  cart: [],
  categories: [],
  menuItems: [],
  selectedCategory: null,

  setSelectedTable: (table) => set({ selectedTable: table }),
  setCurrentOrder: (order) => set({ currentOrder: order }),
  setCategories: (categories) => set({ categories }),
  setMenuItems: (items) => set({ menuItems: items }),
  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),

  addToCart: (item) => {
    const cartItem: CartItem = {
      temp_id: generateTempId(),
      ...item,
    };
    set((state) => ({ cart: [...state.cart, cartItem] }));
  },

  removeFromCart: (tempId) => {
    set((state) => ({ cart: state.cart.filter((i) => i.temp_id !== tempId) }));
  },

  updateCartItemQuantity: (tempId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(tempId);
      return;
    }
    set((state) => ({
      cart: state.cart.map((i) =>
        i.temp_id === tempId ? { ...i, quantity } : i
      ),
    }));
  },

  clearCart: () => set({ cart: [] }),

  getCartTotal: () => {
    const { cart } = get();
    return cart.reduce((sum, item) => {
      const modifierTotal = item.modifiers.reduce((ms, m) => ms + m.price_adjustment, 0);
      return sum + (item.unit_price + modifierTotal) * item.quantity;
    }, 0);
  },
}));

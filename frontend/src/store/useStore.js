import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false })
    }),
    {
      name: 'auth-storage',
      getStorage: () => localStorage
    }
  )
);

export const useCartStore = create((set, get) => ({
  items: [],
  discount: { type: 'percentage', value: 0 },
  
  addItem: (product) => {
    const items = get().items;
    const existingItem = items.find(item => item.id === product.id);
    
    if (existingItem) {
      set({
        items: items.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      });
    } else {
      set({
        items: [...items, { ...product, quantity: 1 }]
      });
    }
  },
  
  removeItem: (productId) => {
    set({ items: get().items.filter(item => item.id !== productId) });
  },
  
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
    } else {
      set({
        items: get().items.map(item =>
          item.id === productId ? { ...item, quantity } : item
        )
      });
    }
  },
  
  setDiscount: (discount) => set({ discount }),
  
  clearCart: () => set({ items: [], discount: { type: 'percentage', value: 0 } }),
  
  getSubtotal: () => {
    return get().items.reduce((total, item) => {
      return total + (item.unit_price * item.quantity);
    }, 0);
  },
  
  getTax: () => {
    return get().items.reduce((total, item) => {
      const itemSubtotal = item.unit_price * item.quantity;
      return total + (itemSubtotal * (item.tax_rate || 0) / 100);
    }, 0);
  },
  
  getDiscount: () => {
    const subtotal = get().getSubtotal();
    const discount = get().discount;
    
    if (discount.type === 'percentage') {
      return (subtotal * discount.value) / 100;
    }
    return discount.value;
  },
  
  getTotal: () => {
    const subtotal = get().getSubtotal();
    const tax = get().getTax();
    const discount = get().getDiscount();
    return subtotal + tax - discount;
  }
}));

export const useNotificationStore = create((set) => ({
  notifications: [],
  addNotification: (notification) => {
    const id = Date.now();
    set((state) => ({
      notifications: [...state.notifications, { id, ...notification }]
    }));
    setTimeout(() => {
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id)
      }));
    }, 5000);
  },
  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id)
    }));
  }
}));

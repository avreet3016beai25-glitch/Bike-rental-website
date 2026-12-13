import { createSlice } from '@reduxjs/toolkit';

function loadCart() {
  try {
    const raw = localStorage.getItem('rydo_redux_cart');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem('rydo_redux_cart', JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

const initialState = {
  items: loadCart(),
  appliedCoupon: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const incoming = action.payload;
      const existingIndex = state.items.findIndex(
        item => item.bikeId === incoming.bikeId && item.city === incoming.city
      );
      if (existingIndex >= 0) {
        state.items[existingIndex] = { ...state.items[existingIndex], ...incoming };
      } else {
        state.items.push({
          ...incoming,
          cartItemId: incoming.cartItemId || `${incoming.bikeId}-${Date.now()}`
        });
      }
      saveCart(state.items);
    },
    updateCartItem(state, action) {
      const { cartItemId, changes } = action.payload;
      state.items = state.items.map(item =>
        item.cartItemId === cartItemId ? { ...item, ...changes } : item
      );
      saveCart(state.items);
    },
    removeFromCart(state, action) {
      state.items = state.items.filter(item => item.cartItemId !== action.payload);
      saveCart(state.items);
    },
    setCartCoupon(state, action) {
      state.appliedCoupon = action.payload;
    },
    clearCart(state) {
      state.items = [];
      state.appliedCoupon = null;
      saveCart([]);
    }
  }
});

export const {
  addToCart,
  updateCartItem,
  removeFromCart,
  setCartCoupon,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;

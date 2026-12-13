import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';
import bookingFlowReducer from './bookingFlowSlice';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    bookingFlow: bookingFlowReducer
  }
});

export default store;

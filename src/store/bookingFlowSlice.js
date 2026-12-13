import { createSlice } from '@reduxjs/toolkit';
import { getLocalDateString } from '../utils/dateUtils';

const initialState = {
  step: 1,
  selectedBikeId: null,
  city: 'bengaluru',
  pickup: getLocalDateString(new Date()),
  pickupTime: '09:00',
  dropoff: getLocalDateString(new Date(Date.now() + 86400000)),
  dropoffTime: '18:00',
  addons: {
    helmet: true,
    insurance: true,
    jacket: false,
    gloves: false
  },
  couponCode: '',
  paymentMethod: 'card',
  paymentStatus: 'idle',
  paymentIntentId: null,
  completedBookings: []
};

const bookingFlowSlice = createSlice({
  name: 'bookingFlow',
  initialState,
  reducers: {
    setBookingStep(state, action) {
      state.step = action.payload;
    },
    setSelectedBikeId(state, action) {
      state.selectedBikeId = action.payload;
    },
    updateBookingDetails(state, action) {
      Object.assign(state, action.payload);
    },
    setPaymentState(state, action) {
      const { status, intentId, method } = action.payload;
      if (status) state.paymentStatus = status;
      if (intentId !== undefined) state.paymentIntentId = intentId;
      if (method) state.paymentMethod = method;
    },
    completeCheckoutFlow(state, action) {
      state.completedBookings = action.payload;
      state.paymentStatus = 'succeeded';
      state.step = 4;
    },
    resetBookingFlow(state) {
      state.step = 1;
      state.paymentStatus = 'idle';
      state.paymentIntentId = null;
      state.completedBookings = [];
    }
  }
});

export const {
  setBookingStep,
  setSelectedBikeId,
  updateBookingDetails,
  setPaymentState,
  completeCheckoutFlow,
  resetBookingFlow
} = bookingFlowSlice.actions;

export default bookingFlowSlice.reducer;

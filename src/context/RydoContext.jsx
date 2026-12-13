import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { BIKES_DATA, INITIAL_REVIEWS } from '../data/rydoData';
import { findBookingConflict } from '../utils/bookingUtils';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { postBooking } from '../services/api';
import { realtimeSocket } from '../services/realtimeSocket';

const RydoContext = createContext(null);

const DEFAULT_KYC = { verified: false, dlNumber: '', name: '', aadhaarLast4: '', verifiedDate: null };
const DEFAULT_LOYALTY = {
  xp: 1450,
  tier: 'Silver Explorer',
  kmsRidden: 920,
  ridesCompleted: 4,
  badges: ['first-ride', 'ghats-carver', 'night-owl'],
  claimedVouchers: []
};
const DEFAULT_TICKETS = [
  {
    id: 'TKT-2026-1042',
    date: '2026-10-22',
    category: 'KYC Verification',
    status: 'Resolved',
    subject: 'Driving license instant scan completed',
    city: 'Bengaluru'
  }
];

function buildInitialMaintenance() {
  const map = {};
  BIKES_DATA.forEach((bike, index) => {
    map[bike.id] = {
      status: index === 7 ? 'Due Soon' : 'Operational',
      odometerKm: 4200 + index * 1150,
      nextServiceKm: 7000 + index * 1150,
      lastServiceDate: '2026-11-18',
      assignedTechnician: index % 2 === 0 ? 'Arjun M. (Indiranagar Bay)' : 'Vikram S. (Hub Tech)',
      notes: index === 7 ? 'Brake pad & chain tension inspection scheduled' : '21-point safety check passed'
    };
  });
  return map;
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function RydoProvider({ children }) {
  const [theme, setThemeState] = useState(() => localStorage.getItem('rydo_theme') || 'light');
  const [user, setUserState] = useLocalStorage('rydo_user', null);
  const [bookings, setBookings] = useLocalStorage('rydo_bookings', []);
  const [favorites, setFavorites] = useLocalStorage('rydo_favorites', ['re-classic-350']);
  const [bikes, setBikes] = useLocalStorage('rydo_bikes', BIKES_DATA);
  const [reviews, setReviews] = useLocalStorage('rydo_reviews', INITIAL_REVIEWS);
  const [kyc, setKycState] = useLocalStorage('rydo_kyc', DEFAULT_KYC);
  const [loyalty, setLoyaltyState] = useLocalStorage('rydo_loyalty', DEFAULT_LOYALTY);
  const [tickets, setTickets] = useLocalStorage('rydo_support_tickets', DEFAULT_TICKETS);
  const [maintenance, setMaintenance] = useLocalStorage('rydo_maintenance', buildInitialMaintenance);
  const [toasts, setToasts] = useState([]);
  const [showBookingsModal, setShowBookingsModal] = useState(false);

  const [fleetFilter, setFleetFilter] = useState({
    city: '',
    search: '',
    dates: null
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('theme-dark');
    } else {
      document.body.classList.remove('theme-dark');
    }
    localStorage.setItem('rydo_theme', theme);
  }, [theme]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(`Switched to ${next} theme`);
      return next;
    });
  }, [showToast]);

  const signInUser = useCallback((userData) => {
    const normalized = {
      role: 'rider',
      preferredCity: 'bengaluru',
      phone: '+91 98765 43210',
      ...userData
    };
    setUserState(normalized);
  }, [setUserState]);

  const updateUserProfile = useCallback((changes) => {
    setUserState(prev => (prev ? { ...prev, ...changes } : prev));
  }, [setUserState]);

  const signOutUser = useCallback(() => {
    setUserState(null);
    showToast('You have been signed out.');
  }, [setUserState, showToast]);

  const addBooking = useCallback((booking) => {
    const stored = readStorage('rydo_bookings', bookings);
    const storedBookings = Array.isArray(stored) ? stored : bookings;
    if (findBookingConflict(storedBookings, booking)) {
      setBookings(storedBookings);
      return false;
    }

    const enrichedBooking = {
      ...booking,
      pickupStage: booking.pickupStage ?? 2,
      pickupPin: booking.pickupPin || String(Math.floor(1000 + Math.random() * 9000))
    };

    const updated = [enrichedBooking, ...storedBookings];
    setBookings(updated);
    postBooking(enrichedBooking);
    realtimeSocket.emitReservation(enrichedBooking);
    return true;
  }, [bookings, setBookings]);

  const advancePickupStage = useCallback((bookingId, nextStage) => {
    setBookings(prev =>
      prev.map(b => (b.id === bookingId ? { ...b, pickupStage: nextStage } : b))
    );
  }, [setBookings]);

  const addBike = useCallback((bike) => {
    setBikes(prev => [bike, ...prev]);
    setMaintenance(prev => ({
      ...prev,
      [bike.id]: {
        status: 'Operational',
        odometerKm: 0,
        nextServiceKm: 3000,
        lastServiceDate: new Date().toISOString().slice(0, 10),
        assignedTechnician: 'Hub Tech Team',
        notes: 'New fleet addition inspected'
      }
    }));
  }, [setBikes, setMaintenance]);

  const updateBike = useCallback((bikeId, changes) => {
    setBikes(prev => prev.map(bike => (bike.id === bikeId ? { ...bike, ...changes } : bike)));
  }, [setBikes]);

  const deleteBike = useCallback((bikeId) => {
    setBikes(prev => prev.filter(bike => bike.id !== bikeId));
    setFavorites(prev => prev.filter(id => id !== bikeId));
  }, [setBikes, setFavorites]);

  const updateMaintenance = useCallback((bikeId, changes) => {
    setMaintenance(prev => ({
      ...prev,
      [bikeId]: {
        ...(prev[bikeId] || {
          status: 'Operational',
          odometerKm: 2500,
          nextServiceKm: 5500,
          lastServiceDate: new Date().toISOString().slice(0, 10),
          assignedTechnician: 'Hub Tech Team',
          notes: ''
        }),
        ...changes
      }
    }));
  }, [setMaintenance]);

  const cancelBooking = useCallback((bookingId) => {
    setBookings(prev => {
      const target = prev.find(b => b.id === bookingId);
      if (target) realtimeSocket.emitCancellation(target);
      return prev.filter(b => b.id !== bookingId);
    });
    showToast('Reservation canceled.');
  }, [setBookings, showToast]);

  const toggleFavorite = useCallback((bikeId) => {
    setFavorites(prev =>
      prev.includes(bikeId)
        ? prev.filter(id => id !== bikeId)
        : [...prev, bikeId]
    );
  }, [setFavorites]);

  const addReview = useCallback((review) => {
    setReviews(prev => [review, ...prev]);
  }, [setReviews]);

  const setKyc = useCallback((kycData) => {
    setKycState(kycData);
  }, [setKycState]);

  const claimLoyaltyVoucher = useCallback((code, xpCost) => {
    if (loyalty.xp < xpCost) {
      return { success: false, message: 'Insufficient XP points' };
    }
    if (loyalty.claimedVouchers.includes(code)) {
      return { success: false, message: 'Voucher already claimed' };
    }
    const updated = {
      ...loyalty,
      xp: loyalty.xp - xpCost,
      claimedVouchers: [...loyalty.claimedVouchers, code]
    };
    setLoyaltyState(updated);
    return { success: true, message: `Voucher ${code} unlocked successfully!` };
  }, [loyalty, setLoyaltyState]);

  const addSupportTicket = useCallback((ticket) => {
    setTickets(prev => [ticket, ...prev]);
  }, [setTickets]);

  const value = {
    theme,
    toggleTheme,
    user,
    signInUser,
    updateUserProfile,
    signOutUser,
    bookings,
    addBooking,
    advancePickupStage,
    cancelBooking,
    bikes,
    addBike,
    updateBike,
    deleteBike,
    maintenance,
    updateMaintenance,
    favorites,
    toggleFavorite,
    reviews,
    addReview,
    kyc,
    setKyc,
    loyalty,
    claimLoyaltyVoucher,
    tickets,
    addSupportTicket,
    toasts,
    showToast,
    showBookingsModal,
    setShowBookingsModal,
    fleetFilter,
    setFleetFilter
  };

  return <RydoContext.Provider value={value}>{children}</RydoContext.Provider>;
}

export function useRydo() {
  const ctx = useContext(RydoContext);
  if (!ctx) throw new Error('useRydo must be used inside RydoProvider');
  return ctx;
}

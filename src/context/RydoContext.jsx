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
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage('rydo_recently_viewed', ['re-classic-350', 'ktm-duke-390']);
  const [bikes, setBikes] = useLocalStorage('rydo_bikes', BIKES_DATA);
  const [reviews, setReviews] = useLocalStorage('rydo_reviews', INITIAL_REVIEWS);
  const [kyc, setKycState] = useLocalStorage('rydo_kyc', DEFAULT_KYC);
  const [loyalty, setLoyaltyState] = useLocalStorage('rydo_loyalty', DEFAULT_LOYALTY);
  const [tickets, setTickets] = useLocalStorage('rydo_support_tickets', DEFAULT_TICKETS);
  const [maintenance, setMaintenance] = useLocalStorage('rydo_maintenance', buildInitialMaintenance);
  const [preferences, setPreferences] = useLocalStorage('rydo_preferences', {
    budget: 1500,
    category: 'all',
    ridingStyle: 'touring'
  });
  const [selectedHub, setSelectedHub] = useLocalStorage('rydo_selected_hub', {
    cityId: 'bengaluru',
    station: 'Indiranagar 100ft Road'
  });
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

  const addRecentlyViewed = useCallback((bikeId) => {
    if (!bikeId) return;
    setRecentlyViewed(prev => [bikeId, ...prev.filter(id => id !== bikeId)].slice(0, 6));
  }, [setRecentlyViewed]);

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

    // Reward loyalty XP on booking
    const earnedXp = Math.max(50, Math.round((Number(enrichedBooking.total) || 500) / 10));
    setLoyaltyState(prev => ({
      ...prev,
      xp: prev.xp + earnedXp,
      ridesCompleted: prev.ridesCompleted + 1,
      kmsRidden: prev.kmsRidden + (enrichedBooking.days || 1) * 85
    }));

    postBooking(enrichedBooking);
    realtimeSocket.emitReservation(enrichedBooking);
    return true;
  }, [bookings, setBookings, setLoyaltyState]);

  const advancePickupStage = useCallback((bookingId, nextStage) => {
    setBookings(prev =>
      prev.map(b => (b.id === bookingId ? { ...b, pickupStage: nextStage } : b))
    );
  }, [setBookings]);

  const updateBookingStatus = useCallback((bookingId, nextStatus) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id !== bookingId) return b;
        if (nextStatus === 'Cancelled' && b.status !== 'Cancelled') {
          realtimeSocket.emitCancellation(b);
        }
        return {
          ...b,
          status: nextStatus,
          cancelledAt: nextStatus === 'Cancelled' ? new Date().toISOString() : b.cancelledAt
        };
      })
    );
  }, [setBookings]);

  const cancelBooking = useCallback((bookingId) => {
    updateBookingStatus(bookingId, 'Cancelled');
    showToast('Reservation cancelled. Moved to Cancelled Bookings.');
  }, [updateBookingStatus, showToast]);

  const addBike = useCallback((bike) => {
    setBikes(prev => [{ available: true, ...bike }, ...prev]);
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

  const toggleBikeAvailability = useCallback((bikeId) => {
    setBikes(prev =>
      prev.map(bike => {
        if (bike.id !== bikeId) return bike;
        const nextAvail = bike.available === false;
        return { ...bike, available: nextAvail };
      })
    );
  }, [setBikes]);

  const deleteBike = useCallback((bikeId) => {
    setBikes(prev => prev.filter(bike => bike.id !== bikeId));
    setFavorites(prev => prev.filter(id => id !== bikeId));
    setRecentlyViewed(prev => prev.filter(id => id !== bikeId));
  }, [setBikes, setFavorites, setRecentlyViewed]);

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

  const getBikeAverageRating = useCallback((bike) => {
    if (!bike) return 4.8;
    const userReviews = reviews.filter(
      r => r.bikeId === bike.id || r.bike === bike.name
    );
    if (!userReviews.length) return bike.rating;
    const baseWeight = 3;
    const sum = bike.rating * baseWeight + userReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0);
    return Number((sum / (baseWeight + userReviews.length)).toFixed(1));
  }, [reviews]);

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
    updateBookingStatus,
    cancelBooking,
    bikes,
    addBike,
    updateBike,
    toggleBikeAvailability,
    deleteBike,
    maintenance,
    updateMaintenance,
    preferences,
    setPreferences,
    selectedHub,
    setSelectedHub,
    favorites,
    toggleFavorite,
    recentlyViewed,
    addRecentlyViewed,
    reviews,
    addReview,
    getBikeAverageRating,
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

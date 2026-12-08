import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { BIKES_DATA, INITIAL_REVIEWS } from '../data/rydoData';
import { findBookingConflict } from '../utils/bookingUtils';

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
  const [user, setUserState] = useState(() => readStorage('rydo_user', null));
  const [bookings, setBookings] = useState(() => readStorage('rydo_bookings', []));
  const [favorites, setFavorites] = useState(() => readStorage('rydo_favorites', ['re-classic-350']));
  const [bikes, setBikes] = useState(() => readStorage('rydo_bikes', BIKES_DATA));
  const [reviews, setReviews] = useState(() => readStorage('rydo_reviews', INITIAL_REVIEWS));
  const [kyc, setKycState] = useState(() => readStorage('rydo_kyc', DEFAULT_KYC));
  const [loyalty, setLoyaltyState] = useState(() => readStorage('rydo_loyalty', DEFAULT_LOYALTY));
  const [tickets, setTickets] = useState(() => readStorage('rydo_support_tickets', DEFAULT_TICKETS));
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
    localStorage.setItem('rydo_user', JSON.stringify(userData));
    setUserState(userData);
  }, []);

  const signOutUser = useCallback(() => {
    localStorage.removeItem('rydo_user');
    setUserState(null);
    showToast('You have been signed out.');
  }, [showToast]);

  const addBooking = useCallback((booking) => {
    const stored = readStorage('rydo_bookings', bookings);
    const storedBookings = Array.isArray(stored) ? stored : bookings;
    if (findBookingConflict(storedBookings, booking)) {
      setBookings(storedBookings);
      return false;
    }

    const updated = [booking, ...storedBookings];
    localStorage.setItem('rydo_bookings', JSON.stringify(updated));
    setBookings(updated);
    return true;
  }, [bookings]);

  const addBike = useCallback((bike) => {
    setBikes(prev => {
      const updated = [bike, ...prev];
      localStorage.setItem('rydo_bikes', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateBike = useCallback((bikeId, changes) => {
    setBikes(prev => {
      const updated = prev.map(bike => bike.id === bikeId ? { ...bike, ...changes } : bike);
      localStorage.setItem('rydo_bikes', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteBike = useCallback((bikeId) => {
    setBikes(prev => {
      const updated = prev.filter(bike => bike.id !== bikeId);
      localStorage.setItem('rydo_bikes', JSON.stringify(updated));
      return updated;
    });
    setFavorites(prev => {
      const updated = prev.filter(id => id !== bikeId);
      localStorage.setItem('rydo_favorites', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const cancelBooking = useCallback((bookingId) => {
    setBookings(prev => {
      const updated = prev.filter(b => b.id !== bookingId);
      localStorage.setItem('rydo_bookings', JSON.stringify(updated));
      return updated;
    });
    showToast('Reservation canceled.');
  }, [showToast]);

  const toggleFavorite = useCallback((bikeId) => {
    setFavorites(prev => {
      const updated = prev.includes(bikeId)
        ? prev.filter(id => id !== bikeId)
        : [...prev, bikeId];
      localStorage.setItem('rydo_favorites', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addReview = useCallback((review) => {
    setReviews(prev => {
      const updated = [review, ...prev];
      localStorage.setItem('rydo_reviews', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const setKyc = useCallback((kycData) => {
    localStorage.setItem('rydo_kyc', JSON.stringify(kycData));
    setKycState(kycData);
  }, []);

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
    localStorage.setItem('rydo_loyalty', JSON.stringify(updated));
    setLoyaltyState(updated);
    return { success: true, message: `Voucher ${code} unlocked successfully!` };
  }, [loyalty]);

  const addSupportTicket = useCallback((ticket) => {
    setTickets(prev => {
      const updated = [ticket, ...prev];
      localStorage.setItem('rydo_support_tickets', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = {
    theme,
    toggleTheme,
    user,
    signInUser,
    signOutUser,
    bookings,
    addBooking,
    cancelBooking,
    bikes,
    addBike,
    updateBike,
    deleteBike,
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

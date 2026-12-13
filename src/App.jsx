import React, { useEffect } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation
} from 'react-router-dom';
import { RydoProvider } from './context/RydoContext';
import Header from './components/Header';
import Footer from './components/Footer';
import RydoAssistant from './components/RydoAssistant';
import BackToTop from './components/BackToTop';
import ToastContainer from './components/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';

import LoadingPage from './pages/LoadingPage';
import HomePage from './pages/HomePage';
import BrowseBikesPage from './pages/BrowseBikesPage';
import BikeDetailsPage from './pages/BikeDetailsPage';
import BookingPage from './pages/BookingPage';
import DealsPage from './pages/DealsPage';
import CitiesPage from './pages/CitiesPage';
import RoutesPage from './pages/RoutesPage';
import LoyaltyPage from './pages/LoyaltyPage';
import SafetyPage from './pages/SafetyPage';
import KycPage from './pages/KycPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import DashboardPage, {
  DashboardBookings,
  DashboardProfile,
  DashboardWishlist
} from './pages/DashboardPage';
import WishlistPage from './pages/WishlistPage';
import AdminPage from './pages/AdminPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function AppLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
      <BackToTop />
      <RydoAssistant />
    </>
  );
}

export default function App() {
  return (
    <RydoProvider>
      <HashRouter>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<LoadingPage />} />
          <Route path="/loading" element={<LoadingPage />} />
          <Route path="/loading.html" element={<Navigate to="/loading" replace />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/login.html" element={<Navigate to="/login" replace />} />

          <Route element={<AppLayout />}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/home.html" element={<Navigate to="/home" replace />} />

            <Route path="/bikes" element={<BrowseBikesPage />} />
            <Route path="/bikes/:id" element={<BikeDetailsPage />} />
            <Route path="/booking" element={<BookingPage />} />

            <Route path="/deals" element={<DealsPage />} />
            <Route path="/deals.html" element={<Navigate to="/deals" replace />} />

            <Route path="/cities" element={<CitiesPage />} />
            <Route path="/cities.html" element={<Navigate to="/cities" replace />} />

            <Route path="/routes" element={<RoutesPage />} />
            <Route path="/routes.html" element={<Navigate to="/routes" replace />} />

            <Route path="/loyalty" element={<LoyaltyPage />} />
            <Route path="/loyalty.html" element={<Navigate to="/loyalty" replace />} />

            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/safety.html" element={<Navigate to="/safety" replace />} />

            <Route path="/kyc" element={<KycPage />} />
            <Route path="/kyc.html" element={<Navigate to="/kyc" replace />} />

            <Route path="/contact" element={<ContactPage />} />
            <Route path="/contact.html" element={<Navigate to="/contact" replace />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="bookings" replace />} />
              <Route path="bookings" element={<DashboardBookings />} />
              <Route path="profile" element={<DashboardProfile />} />
              <Route path="wishlist" element={<DashboardWishlist />} />
            </Route>

            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
        <ToastContainer />
      </HashRouter>
    </RydoProvider>
  );
}

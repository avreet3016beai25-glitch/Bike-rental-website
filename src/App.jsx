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
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RydoAssistant from './components/RydoAssistant';
import ToastContainer from './components/ToastContainer';

import LoadingPage from './pages/LoadingPage';
import HomePage from './pages/HomePage';
import DealsPage from './pages/DealsPage';
import CitiesPage from './pages/CitiesPage';
import RoutesPage from './pages/RoutesPage';
import LoyaltyPage from './pages/LoyaltyPage';
import SafetyPage from './pages/SafetyPage';
import KycPage from './pages/KycPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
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
      <Navbar />
      <Outlet />
      <Footer />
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

            <Route path="/dashboard" element={<DashboardPage />} />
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

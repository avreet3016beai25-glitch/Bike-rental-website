import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useRydo } from '../context/RydoContext';

/**
 * Route guard protecting authenticated routes (e.g. /dashboard/*).
 * Preserves destination URL in router state so LoginPage can redirect back via useNavigate.
 */
export default function ProtectedRoute({ children }) {
  const { user } = useRydo();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          reason: 'Sign in to access your Rydo Rider Dashboard, profile, and saved rides.'
        }}
      />
    );
  }

  return children;
}

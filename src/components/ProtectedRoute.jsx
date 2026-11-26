import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp, ROLE_ROUTES } from '../context/AppContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, role, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div style={{ padding: '48px 20px', textAlign: 'center', color: '#ffd700', fontWeight: 700 }}>
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated) {
    const path = location.pathname;
    const loginTarget = path.startsWith('/admin')
      ? '/login/super-admin'
      : path.startsWith('/franchise')
      ? '/login/franchise'
      : path.startsWith('/business')
      ? '/login/business'
      : '/login/user';
    return <Navigate to={loginTarget} state={{ from: path }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallback = ROLE_ROUTES[role] || '/home';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

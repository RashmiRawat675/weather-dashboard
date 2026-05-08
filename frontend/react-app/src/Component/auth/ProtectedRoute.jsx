import React     from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth }               from '../../Context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location                     = useLocation();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <span className="text-4xl animate-float">🌤️</span>
        <div className="spinner spinner-light w-6 h-6" />
      </div>
    </div>
  );

  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;

  return children;
};

export default ProtectedRoute;
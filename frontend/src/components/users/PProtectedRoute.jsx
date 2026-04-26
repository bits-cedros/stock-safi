// Componente para rutas protegidas
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredFeature }) => {
  const { hasAccess } = useAuth();

  if (!hasAccess(requiredFeature)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};

export default ProtectedRoute;

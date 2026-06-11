import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthService from '../services/auth.service';

const ProtectedRoute = ({ allowedRoles }) => {
    const user = AuthService.getCurrentUser();

    if (!user) {
        // Not logged in, redirect to login page
        return <Navigate to="/" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Role not authorized, redirect to their home dashboard or a generic unauthorized page
        if (user.role === 'ROLE_ADMIN') return <Navigate to="/admin" replace />;
        if (user.role === 'ROLE_MANAGER') return <Navigate to="/manager" replace />;
        return <Navigate to="/user" replace />;
    }

    // Authorized, render child routes
    return <Outlet />;
};

export default ProtectedRoute;

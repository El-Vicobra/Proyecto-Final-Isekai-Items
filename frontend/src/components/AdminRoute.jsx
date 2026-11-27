import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FullScreenLoader } from './ProtectedRoute';

export default function AdminRoute({ children }) {
    const { user, token, loading, isAdmin } = useAuth();
    const toast = useToast();
    const location = useLocation();
    const notifiedRef = useRef(false);

    useEffect(() => {
        if (!loading && token && user && !isAdmin && !notifiedRef.current) {
            notifiedRef.current = true;
            toast.warning(
                'El panel administrativo es exclusivo para usuarios con rol ADMIN.',
                'Acceso restringido'
            );
        }
    }, [loading, token, user, isAdmin, toast]);

    if (loading) {
        return <FullScreenLoader message="Validando privilegios de administrador..." />;
    }

    if (!token || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

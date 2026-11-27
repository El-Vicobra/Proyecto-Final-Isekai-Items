import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

export function FullScreenLoader({ message = 'Verificando sesión arcana...' }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-slate-200">
            <BrandLogo size="lg" className="animate-pulse" />
            <p className="mt-4 text-sm font-medium text-slate-400">{message}</p>
        </div>
    );
}

export default function ProtectedRoute({ children }) {
    const { user, token, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <FullScreenLoader />;
    }

    if (!token || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}

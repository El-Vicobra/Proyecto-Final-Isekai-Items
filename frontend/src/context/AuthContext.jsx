import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
    authApi,
    clearStoredToken,
    getStoredToken,
    setStoredToken,
    UNAUTHORIZED_EVENT
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => getStoredToken());
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

    const verifySession = useCallback(async () => {
        const currentToken = getStoredToken();
        if (!currentToken) {
            setUser(null);
            setToken(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const response = await authApi.me();
            setUser(response.data);
            setToken(currentToken);
        } catch {
            clearStoredToken();
            setUser(null);
            setToken(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        verifySession();
    }, [verifySession]);

    useEffect(() => {
        const handleUnauthorized = () => {
            clearStoredToken();
            setUser(null);
            setToken(null);
            setLoading(false);
        };

        window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
        return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    }, []);

    const login = useCallback(async ({ email, password }) => {
        const response = await authApi.login({ email, password });
        const { token: newToken, usuario } = response.data;
        setStoredToken(newToken);
        setToken(newToken);
        setUser(usuario);
        return usuario;
    }, []);

    const register = useCallback(async ({ nombre, email, password }) => {
        const response = await authApi.register({ nombre, email, password });
        return response.data;
    }, []);

    const logout = useCallback(async () => {
        try {
            if (getStoredToken()) {
                await authApi.logout();
            }
        } catch {
            // El cierre de sesión JWT es stateless; siempre limpiamos el estado local
        } finally {
            clearStoredToken();
            setToken(null);
            setUser(null);
        }
    }, []);

    const value = useMemo(
        () => ({
            user,
            token,
            loading,
            login,
            register,
            logout,
            isAdmin: user?.rol === 'admin'
        }),
        [user, token, loading, login, register, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
    }
    return context;
}

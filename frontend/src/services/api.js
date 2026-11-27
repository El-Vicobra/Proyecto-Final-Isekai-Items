export const TOKEN_KEY = 'isekai_token';
export const UNAUTHORIZED_EVENT = 'isekai:unauthorized';

export const getStoredToken = () => {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
};

export const setStoredToken = (token) => {
    try {
        if (token) {
            localStorage.setItem(TOKEN_KEY, token);
        } else {
            localStorage.removeItem(TOKEN_KEY);
        }
    } catch {
        // Ignora errores de almacenamiento restringido
    }
};

export const clearStoredToken = () => {
    setStoredToken(null);
};

export class ApiError extends Error {
    constructor(message, status, errors = []) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

const PUBLIC_AUTH_ENDPOINTS = new Set(['/api/auth/login', '/api/auth/register']);

export const apiRequest = async (endpoint, options = {}) => {
    const { method = 'GET', body, headers = {}, signal } = options;
    const token = getStoredToken();

    const requestHeaders = {
        Accept: 'application/json',
        ...headers
    };

    if (body !== undefined) {
        requestHeaders['Content-Type'] = 'application/json';
    }

    if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(endpoint, {
        method,
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal
    });

    const payload = await response.json().catch(() => null);

    if (response.status === 401 && !PUBLIC_AUTH_ENDPOINTS.has(endpoint) && token) {
        clearStoredToken();
        window.dispatchEvent(
            new CustomEvent(UNAUTHORIZED_EVENT, {
                detail: {
                    message: payload?.message || 'Tu sesión ha expirado. Inicia sesión nuevamente.'
                }
            })
        );
    }

    if (!response.ok) {
        const message = payload?.message || `Error HTTP ${response.status} al comunicarse con el servidor.`;
        const errors = Array.isArray(payload?.errors) ? payload.errors : [];
        throw new ApiError(message, response.status, errors);
    }

    return payload;
};

export const authApi = {
    login: (credentials) =>
        apiRequest('/api/auth/login', {
            method: 'POST',
            body: credentials
        }),
    register: (userData) =>
        apiRequest('/api/auth/register', {
            method: 'POST',
            body: userData
        }),
    me: () => apiRequest('/api/auth/me'),
    logout: () =>
        apiRequest('/api/auth/logout', {
            method: 'POST'
        })
};

export const productsApi = {
    list: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.set(key, String(value));
            }
        });
        const qs = searchParams.toString();
        return apiRequest(`/api/productos${qs ? `?${qs}` : ''}`);
    },
    getById: (id) => apiRequest(`/api/productos/${encodeURIComponent(id)}`),
    create: (payload) =>
        apiRequest('/api/productos', {
            method: 'POST',
            body: payload
        }),
    update: (id, payload) =>
        apiRequest(`/api/productos/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: payload
        }),
    remove: (id) =>
        apiRequest(`/api/productos/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        })
};

export const exchangeApi = {
    getRates: () => apiRequest('/api/divisas')
};

export const adminApi = {
    getStats: () => apiRequest('/api/admin/stats')
};

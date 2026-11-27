import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_STYLES = {
    success: {
        container: 'border-emerald-500/40 bg-slate-900/95 text-emerald-100',
        icon: CheckCircle2,
        iconClass: 'text-emerald-400'
    },
    error: {
        container: 'border-rose-500/40 bg-slate-900/95 text-rose-100',
        icon: XCircle,
        iconClass: 'text-rose-400'
    },
    warning: {
        container: 'border-amber-500/40 bg-slate-900/95 text-amber-100',
        icon: AlertTriangle,
        iconClass: 'text-amber-400'
    },
    info: {
        container: 'border-indigo-500/40 bg-slate-900/95 text-indigo-100',
        icon: Info,
        iconClass: 'text-indigo-400'
    }
};

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const addToast = useCallback(
        ({ type = 'info', title, message, duration = 4000 }) => {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);

            if (duration > 0) {
                setTimeout(() => {
                    removeToast(id);
                }, duration);
            }
        },
        [removeToast]
    );

    const api = useMemo(
        () => ({
            showToast: addToast,
            success: (message, title = 'Operación exitosa') => addToast({ type: 'success', title, message }),
            error: (message, title = 'Error') => addToast({ type: 'error', title, message }),
            warning: (message, title = 'Aviso') => addToast({ type: 'warning', title, message }),
            info: (message, title = 'Información') => addToast({ type: 'info', title, message })
        }),
        [addToast]
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div
                aria-live="polite"
                className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
            >
                {toasts.map((toast) => {
                    const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
                    const Icon = style.icon;
                    return (
                        <div
                            key={toast.id}
                            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-2xl shadow-slate-950/80 backdrop-blur-md transition-all ${style.container}`}
                        >
                            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconClass}`} />
                            <div className="min-w-0 flex-1">
                                {toast.title && <p className="text-sm font-semibold">{toast.title}</p>}
                                {toast.message && <p className="mt-0.5 text-xs text-slate-300">{toast.message}</p>}
                            </div>
                            <button
                                type="button"
                                onClick={() => removeToast(toast.id)}
                                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
                                aria-label="Cerrar notificación"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast debe utilizarse dentro de ToastProvider.');
    }
    return context;
}

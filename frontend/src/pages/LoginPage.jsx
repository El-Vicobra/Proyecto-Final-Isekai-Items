import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from '../components/BrandLogo';

export default function LoginPage() {
    const { user, token, loading, login } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const redirectTo = location.state?.from?.pathname || '/';

    if (!loading && token && user) {
        return <Navigate to={redirectTo} replace />;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMsg('');

        if (!email.trim() || !password) {
            setErrorMsg('Ingresa tu correo electrónico y contraseña.');
            return;
        }

        setSubmitting(true);
        try {
            const usuario = await login({ email: email.trim(), password });
            toast.success(`Bienvenido de vuelta, ${usuario.nombre}.`, 'Sesión iniciada');
            navigate(redirectTo, { replace: true });
        } catch (error) {
            setErrorMsg(error.message || 'No se pudo iniciar sesión. Verifica tus credenciales.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10">
            {/* Fondo radial */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.22),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(139,92,246,0.16),_transparent_45%)]"
            />

            <div className="relative z-10 w-full max-w-md">
                <div className="mb-8 text-center">
                    <BrandLogo size="lg" className="mx-auto" />
                    <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        The Isekai Items
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-400">
                        Inicia sesión para explorar el catálogo y gestionar reliquias
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/90 backdrop-blur-xl sm:p-8">
                    <h2 className="text-lg font-bold text-slate-100">Iniciar sesión</h2>
                    <p className="mt-1 text-xs text-slate-400">
                        Accede con tu cuenta de cliente o administrador.
                    </p>

                    {errorMsg && (
                        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <div>
                            <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Correo electrónico
                            </label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <input
                                    id="login-email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="aventurero@isekai.com"
                                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Contraseña
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-11 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-200"
                                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            {submitting ? 'Verificando credenciales...' : 'Entrar al bazar'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        ¿Aún no tienes cuenta?{' '}
                        <Link
                            to="/register"
                            className="font-semibold text-indigo-400 transition hover:text-indigo-300"
                        >
                            Regístrate como cliente
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

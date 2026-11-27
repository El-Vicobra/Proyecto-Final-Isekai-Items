import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from '../components/BrandLogo';

export default function RegisterPage() {
    const { user, token, loading, register } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        nombre: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [serverError, setServerError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    if (!loading && token && user) {
        return <Navigate to="/" replace />;
    }

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const validate = () => {
        const errors = {};
        if (form.nombre.trim().length < 2 || form.nombre.trim().length > 80) {
            errors.nombre = 'El nombre debe tener entre 2 y 80 caracteres.';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            errors.email = 'Ingresa un correo electrónico válido.';
        }
        if (form.password.length < 6) {
            errors.password = 'La contraseña debe tener al menos 6 caracteres.';
        }
        if (form.password !== form.confirmPassword) {
            errors.confirmPassword = 'Las contraseñas no coinciden.';
        }
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setServerError(null);

        if (!validate()) return;

        setSubmitting(true);
        try {
            await register({
                nombre: form.nombre.trim(),
                email: form.email.trim(),
                password: form.password
            });
            toast.success(
                'Tu cuenta de cliente fue creada. Ahora puedes iniciar sesión.',
                'Registro completado'
            );
            navigate('/login', { replace: true });
        } catch (error) {
            setServerError({
                message: error.message || 'No fue posible completar el registro.',
                errors: error.errors || []
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.22),_transparent_55%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.14),_transparent_45%)]"
            />

            <div className="relative z-10 w-full max-w-md">
                <div className="mb-8 text-center">
                    <BrandLogo size="lg" className="mx-auto" />
                    <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        Únete a The Isekai Items
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-400">
                        Crea tu cuenta de cliente para consultar precios en MXN, USD y JPY
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/90 backdrop-blur-xl sm:p-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-100">Crear cuenta</h2>
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                            ROL CLIENTE
                        </span>
                    </div>

                    {serverError && (
                        <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                            <div className="flex items-start gap-2">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                                <span className="font-semibold">{serverError.message}</span>
                            </div>
                            {serverError.errors.length > 0 && (
                                <ul className="mt-1.5 list-disc space-y-0.5 pl-6 text-rose-300">
                                    {serverError.errors.map((item, idx) => (
                                        <li key={`${item.campo}-${idx}`}>{item.mensaje}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <div>
                            <label htmlFor="reg-nombre" className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Nombre completo
                            </label>
                            <div className="relative">
                                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <input
                                    id="reg-nombre"
                                    name="nombre"
                                    type="text"
                                    value={form.nombre}
                                    onChange={handleChange}
                                    placeholder="Ej. Kazuma Satou"
                                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                />
                            </div>
                            {fieldErrors.nombre && (
                                <p className="mt-1 text-xs text-rose-400">{fieldErrors.nombre}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Correo electrónico
                            </label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <input
                                    id="reg-email"
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="aventurero@isekai.com"
                                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                />
                            </div>
                            {fieldErrors.email && (
                                <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Contraseña
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <input
                                    id="reg-password"
                                    name="password"
                                    type="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Mínimo 6 caracteres"
                                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                />
                            </div>
                            {fieldErrors.password && (
                                <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="reg-confirm"
                                className="mb-1.5 block text-xs font-semibold text-slate-300"
                            >
                                Confirmar contraseña
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <input
                                    id="reg-confirm"
                                    name="confirmPassword"
                                    type="password"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Repite tu contraseña"
                                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                />
                            </div>
                            {fieldErrors.confirmPassword && (
                                <p className="mt-1 text-xs text-rose-400">{fieldErrors.confirmPassword}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
                        >
                            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            {submitting ? 'Registrando cuenta...' : 'Crear cuenta de cliente'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        ¿Ya tienes una cuenta?{' '}
                        <Link
                            to="/login"
                            className="font-semibold text-indigo-400 transition hover:text-indigo-300"
                        >
                            Inicia sesión aquí
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

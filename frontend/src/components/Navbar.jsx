import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    Coins,
    LayoutDashboard,
    LogOut,
    Menu,
    Shield,
    Store,
    User,
    X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from './BrandLogo';

export default function Navbar() {
    const { user, isAdmin, logout } = useAuth();
    const { currency, setCurrency, supportedCurrencies } = useCurrency();
    const toast = useToast();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        setMobileOpen(false);
        toast.info('Has cerrado sesión correctamente.', 'Hasta pronto');
        navigate('/login', { replace: true });
    };

    const navLinkClasses = ({ isActive }) =>
        `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
            isActive
                ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-inset ring-indigo-500/40'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
        }`;

    return (
        <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                {/* Brand */}
                <Link
                    to="/"
                    className="flex items-center gap-2.5 text-slate-100 transition hover:opacity-90"
                    onClick={() => setMobileOpen(false)}
                >
                    <BrandLogo size="md" />
                    <div className="leading-tight">
                        <span className="block text-sm font-bold tracking-tight sm:text-base">
                            The Isekai Items
                        </span>
                        <span className="hidden text-[11px] font-medium text-slate-400 sm:block">
                            Bazar Arcano & Inventario
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-1.5 md:flex">
                    <NavLink to="/" end className={navLinkClasses}>
                        <Store className="h-4 w-4" />
                        Catálogo
                    </NavLink>
                    {isAdmin && (
                        <NavLink to="/admin" className={navLinkClasses}>
                            <LayoutDashboard className="h-4 w-4" />
                            Panel Admin
                        </NavLink>
                    )}
                </nav>

                {/* Desktop Right Controls */}
                <div className="hidden items-center gap-3 md:flex">
                    {/* Quick Currency Toggle */}
                    <div
                        className="flex items-center rounded-lg border border-slate-800 bg-slate-900/90 p-0.5"
                        title="Moneda activa"
                    >
                        <Coins className="mr-1 ml-2 h-3.5 w-3.5 text-amber-400" />
                        {supportedCurrencies.map((code) => (
                            <button
                                key={code}
                                type="button"
                                onClick={() => setCurrency(code)}
                                className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                                    currency === code
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'text-slate-400 hover:text-slate-200'
                                }`}
                            >
                                {code}
                            </button>
                        ))}
                    </div>

                    {/* User & Role Badge */}
                    <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5">
                        <div className="text-right leading-tight">
                            <p className="max-w-[140px] truncate text-xs font-semibold text-slate-100">
                                {user?.nombre}
                            </p>
                            <p className="max-w-[140px] truncate text-[11px] text-slate-400">
                                {user?.email}
                            </p>
                        </div>
                        {isAdmin ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-amber-300">
                                <Shield className="h-3 w-3" />
                                ADMIN
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-emerald-300">
                                <User className="h-3 w-3" />
                                CLIENTE
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
                    >
                        <LogOut className="h-4 w-4" />
                        Salir
                    </button>
                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white md:hidden"
                    aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
                >
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="border-t border-slate-800/80 bg-slate-950 px-4 py-4 md:hidden">
                    <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-100">{user?.nombre}</p>
                            <p className="truncate text-xs text-slate-400">{user?.email}</p>
                        </div>
                        {isAdmin ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                                <Shield className="h-3 w-3" />
                                ADMIN
                            </span>
                        ) : (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                                <User className="h-3 w-3" />
                                CLIENTE
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <NavLink
                            to="/"
                            end
                            className={navLinkClasses}
                            onClick={() => setMobileOpen(false)}
                        >
                            <Store className="h-4 w-4" />
                            Catálogo
                        </NavLink>
                        {isAdmin && (
                            <NavLink
                                to="/admin"
                                className={navLinkClasses}
                                onClick={() => setMobileOpen(false)}
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                Panel Admin
                            </NavLink>
                        )}
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                            <Coins className="h-4 w-4 text-amber-400" />
                            Moneda
                        </span>
                        <div className="flex gap-1">
                            {supportedCurrencies.map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => setCurrency(code)}
                                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                        currency === code
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-slate-800 text-slate-400 hover:text-white'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
                    >
                        <LogOut className="h-4 w-4" />
                        Cerrar sesión
                    </button>
                </div>
            )}
        </header>
    );
}

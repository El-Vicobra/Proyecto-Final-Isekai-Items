import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    Coins,
    Eye,
    Package,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Shield,
    Trash2,
    Users
} from 'lucide-react';
import { adminApi, productsApi } from '../services/api';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import ProductFormModal from '../components/ProductFormModal';

const ADMIN_PAGE_LIMIT = 8;

export default function AdminPage() {
    const { currency, formatPrice } = useCurrency();
    const toast = useToast();

    const [stats, setStats] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);

    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: ADMIN_PAGE_LIMIT,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false
    });

    const [formModalOpen, setFormModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState(null);

    const [deletingProduct, setDeletingProduct] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadStats = useCallback(async () => {
        setLoadingStats(true);
        try {
            const response = await adminApi.getStats();
            setStats(response.data);
        } catch (error) {
            toast.error(error.message || 'No se pudieron cargar las métricas administrativas.');
        } finally {
            setLoadingStats(false);
        }
    }, [toast]);

    const loadProducts = useCallback(async () => {
        setLoadingProducts(true);
        try {
            const response = await productsApi.list({
                page,
                limit: ADMIN_PAGE_LIMIT,
                search: search || undefined,
                sort: 'newest'
            });
            setProducts(response.data || []);
            if (response.pagination) {
                setPagination(response.pagination);
            }
        } catch (error) {
            toast.error(error.message || 'No se pudo cargar el inventario.');
        } finally {
            setLoadingProducts(false);
        }
    }, [page, search, toast]);

    useEffect(() => {
        loadStats();
    }, [loadStats]);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    const handleOpenCreate = () => {
        setEditingProduct(null);
        setFormError(null);
        setFormModalOpen(true);
    };

    const handleOpenEdit = (product) => {
        setEditingProduct(product);
        setFormError(null);
        setFormModalOpen(true);
    };

    const handleSubmitForm = async (payload) => {
        setSubmitting(true);
        setFormError(null);
        try {
            if (editingProduct?._id) {
                await productsApi.update(editingProduct._id, payload);
                toast.success(`"${payload.nombre}" actualizado correctamente.`, 'Artículo actualizado');
            } else {
                await productsApi.create(payload);
                toast.success(`"${payload.nombre}" agregado al catálogo.`, 'Artículo creado');
            }
            setFormModalOpen(false);
            setEditingProduct(null);
            await Promise.all([loadProducts(), loadStats()]);
        } catch (error) {
            setFormError({
                message: error.message || 'Error al guardar el artículo.',
                errors: error.errors || []
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingProduct) return;
        setDeleting(true);
        try {
            await productsApi.remove(deletingProduct._id);
            toast.success(`"${deletingProduct.nombre}" eliminado del inventario.`, 'Artículo eliminado');
            setDeletingProduct(null);
            // Si borramos el último elemento de una página > 1, retrocedemos una página
            if (products.length === 1 && page > 1) {
                setPage((prev) => prev - 1);
            } else {
                await loadProducts();
            }
            await loadStats();
        } catch (error) {
            toast.error(error.message || 'No se pudo eliminar el artículo.');
        } finally {
            setDeleting(false);
        }
    };

    const kpiCards = [
        {
            label: 'Total de artículos',
            value: stats ? stats.totalProductos : '—',
            subtext: stats ? `${stats.totalUnidadesStock} unidades en stock` : 'Cargando...',
            icon: Package,
            accent: 'text-indigo-400 bg-indigo-500/15 ring-indigo-500/30'
        },
        {
            label: `Valor inventario (${currency})`,
            value: stats ? formatPrice(stats.valorInventarioMXN, currency) : '—',
            subtext: stats && currency !== 'MXN' ? `Base: ${formatPrice(stats.valorInventarioMXN, 'MXN')}` : 'Suma precio × stock',
            icon: Coins,
            accent: 'text-amber-400 bg-amber-500/15 ring-amber-500/30'
        },
        {
            label: 'Stock bajo (≤ 3 u.)',
            value: stats ? stats.productosBajoStock : '—',
            subtext: 'Artículos por reabastecer',
            icon: AlertTriangle,
            accent: 'text-rose-400 bg-rose-500/15 ring-rose-500/30'
        },
        {
            label: 'Usuarios registrados',
            value: stats ? stats.totalUsuarios : '—',
            subtext: 'Cuentas activas en Atlas',
            icon: Users,
            accent: 'text-emerald-400 bg-emerald-500/15 ring-emerald-500/30'
        }
    ];

    return (
        <div className="space-y-6">
            {/* Header Administrativo */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/40 p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                        <Shield className="h-3.5 w-3.5" />
                        ZONA ADMINISTRATIVA (RBAC)
                    </div>
                    <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        Panel de Gestión & Métricas
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Administra el inventario de The Isekai Items y monitorea indicadores en vivo.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => Promise.all([loadStats(), loadProducts()])}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-indigo-500/50 hover:text-white"
                    >
                        <RefreshCw className={`h-4 w-4 ${loadingStats || loadingProducts ? 'animate-spin' : ''}`} />
                        Sincronizar
                    </button>
                    <button
                        type="button"
                        onClick={handleOpenCreate}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500"
                    >
                        <Plus className="h-4 w-4" />
                        Nuevo artículo
                    </button>
                </div>
            </section>

            {/* Tarjetas KPI */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpiCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 shadow-lg shadow-slate-950/30"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold text-slate-400">{card.label}</p>
                                    {loadingStats ? (
                                        <div className="mt-2 h-8 w-24 animate-pulse rounded-lg bg-slate-800" />
                                    ) : (
                                        <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-white">
                                            {card.value}
                                        </p>
                                    )}
                                </div>
                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${card.accent}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-2.5 text-xs text-slate-500">{card.subtext}</p>
                        </div>
                    );
                })}
            </section>

            {/* Tabla CRUD */}
            <section className="rounded-2xl border border-slate-800/90 bg-slate-900/75 shadow-xl">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center sm:p-5">
                    <div>
                        <h2 className="text-base font-bold text-white">Inventario de artículos</h2>
                        <p className="text-xs text-slate-400">
                            Crea, edita o elimina registros directamente en MongoDB Atlas.
                        </p>
                    </div>
                    <div className="relative w-full sm:w-72">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                            type="search"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Filtrar inventario..."
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pr-3.5 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        />
                    </div>
                </div>

                {loadingProducts ? (
                    <div className="space-y-3 p-5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                            <div key={idx} className="h-14 animate-pulse rounded-xl bg-slate-800/60" />
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="px-6 py-14 text-center">
                        <p className="text-sm font-semibold text-slate-300">No hay artículos para mostrar.</p>
                        <p className="mt-1 text-xs text-slate-500">
                            Agrega un nuevo artículo o limpia el filtro de búsqueda.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Vista de tabla en pantallas medianas/grandes */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-800 bg-slate-950/60 text-xs tracking-wider text-slate-400 uppercase">
                                        <th className="px-5 py-3.5 font-semibold">Artículo</th>
                                        <th className="px-4 py-3.5 font-semibold">Precio ({currency})</th>
                                        <th className="px-4 py-3.5 font-semibold">Stock</th>
                                        <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/70">
                                    {products.map((item) => (
                                        <tr key={item._id} className="transition hover:bg-slate-800/35">
                                            <td className="max-w-md px-5 py-3.5">
                                                <p className="font-semibold text-slate-100">{item.nombre}</p>
                                                <p className="line-clamp-1 text-xs text-slate-400">{item.descripcion}</p>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <p className="font-bold text-amber-300">
                                                    {formatPrice(item.precio, currency)}
                                                </p>
                                                {currency !== 'MXN' && (
                                                    <p className="text-[11px] text-slate-500">
                                                        {formatPrice(item.precio, 'MXN')}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                        item.stock <= 0
                                                            ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                                                            : item.stock <= 3
                                                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                                                              : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                                    }`}
                                                >
                                                    {item.stock} u.
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <Link
                                                        to={`/producto/${item._id}`}
                                                        className="rounded-lg border border-slate-700 bg-slate-950 p-2 text-slate-300 transition hover:border-indigo-500/50 hover:text-indigo-300"
                                                        title="Ver ficha"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenEdit(item)}
                                                        className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-2 text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
                                                        title="Editar artículo"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingProduct(item)}
                                                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 transition hover:bg-rose-600 hover:text-white"
                                                        title="Eliminar artículo"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Vista de tarjetas en móvil */}
                        <div className="divide-y divide-slate-800 md:hidden">
                            {products.map((item) => (
                                <div key={item._id} className="space-y-3 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-100">{item.nombre}</p>
                                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">
                                                {item.descripcion}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                item.stock <= 0
                                                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                                                    : item.stock <= 3
                                                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                                                      : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                            }`}
                                        >
                                            {item.stock} u.
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-base font-extrabold text-amber-300">
                                            {formatPrice(item.precio, currency)}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <Link
                                                to={`/producto/${item._id}`}
                                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200"
                                            >
                                                Ver
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => handleOpenEdit(item)}
                                                className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-xs font-semibold text-indigo-200"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeletingProduct(item)}
                                                className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-200"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* Paginación del panel */}
                {!loadingProducts && pagination.total > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800 px-5 py-3.5 sm:flex-row">
                        <p className="text-xs text-slate-400">
                            Página <span className="font-bold text-slate-100">{pagination.page}</span> de{' '}
                            <span className="font-bold text-slate-100">{Math.max(1, pagination.totalPages)}</span> ·{' '}
                            {pagination.total} registros
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={!pagination.hasPrevPage}
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-40"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Anterior
                            </button>
                            <button
                                type="button"
                                disabled={!pagination.hasNextPage}
                                onClick={() => setPage((prev) => prev + 1)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-40"
                            >
                                Siguiente
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </section>

            <ProductFormModal
                open={formModalOpen}
                product={editingProduct}
                submitting={submitting}
                serverError={formError}
                onClose={() => {
                    setFormModalOpen(false);
                    setEditingProduct(null);
                }}
                onSubmit={handleSubmitForm}
            />

            <ConfirmModal
                open={Boolean(deletingProduct)}
                title="Eliminar artículo"
                description={
                    deletingProduct
                        ? `¿Confirmas eliminar "${deletingProduct.nombre}"? Esta operación actualizará las métricas del inventario de forma permanente.`
                        : ''
                }
                confirmLabel="Sí, eliminar"
                loading={deleting}
                onCancel={() => setDeletingProduct(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}

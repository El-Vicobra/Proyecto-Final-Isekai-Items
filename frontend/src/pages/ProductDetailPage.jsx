import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    Coins,
    Hash,
    Package,
    Pencil,
    RefreshCw,
    Trash2
} from 'lucide-react';
import { productsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import ProductFormModal from '../components/ProductFormModal';

const CURRENCY_META = [
    { code: 'MXN', name: 'Peso Mexicano (Base)', flag: '🇲🇽' },
    { code: 'USD', name: 'Dólar Estadounidense', flag: '🇺🇸' },
    { code: 'JPY', name: 'Yen Japonés', flag: '🇯🇵' }
];

export default function ProductDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAdmin } = useAuth();
    const { rates, source, updatedAt, loadingRates, refreshRates, formatPrice } = useCurrency();
    const toast = useToast();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    const [editOpen, setEditOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const fetchDetail = useCallback(async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            const response = await productsApi.getById(id);
            setProduct(response.data);
        } catch (error) {
            setErrorMsg(error.message || 'No se pudo cargar el detalle del artículo.');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchDetail();
    }, [fetchDetail]);

    const handleUpdate = async (payload) => {
        setSaving(true);
        setFormError(null);
        try {
            const response = await productsApi.update(product._id, payload);
            setProduct(response.data);
            setEditOpen(false);
            toast.success('Los cambios del artículo se guardaron correctamente.', 'Artículo actualizado');
        } catch (error) {
            setFormError({
                message: error.message || 'No se pudo actualizar el artículo.',
                errors: error.errors || []
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await productsApi.remove(product._id);
            toast.success(`"${product.nombre}" fue eliminado del inventario.`, 'Artículo eliminado');
            navigate('/', { replace: true });
        } catch (error) {
            toast.error(error.message || 'No se pudo eliminar el artículo.');
        } finally {
            setDeleting(false);
            setDeleteOpen(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-4xl space-y-6">
                <div className="h-9 w-40 animate-pulse rounded-xl bg-slate-800" />
                <div className="h-80 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/70" />
                <div className="h-56 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/70" />
            </div>
        );
    }

    if (errorMsg || !product) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl border border-rose-500/30 bg-slate-900/80 p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
                    <AlertCircle className="h-6 w-6" />
                </div>
                <h1 className="mt-4 text-xl font-bold text-white">Artículo no disponible</h1>
                <p className="mt-2 text-sm text-slate-400">{errorMsg || 'El artículo solicitado no existe.'}</p>
                <Link
                    to="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Volver al catálogo
                </Link>
            </div>
        );
    }

    const stockStatus =
        product.stock <= 0
            ? { label: 'Agotado', classes: 'border-rose-500/40 bg-rose-500/15 text-rose-300' }
            : product.stock <= 3
              ? { label: `Stock bajo (${product.stock} u.)`, classes: 'border-amber-500/40 bg-amber-500/15 text-amber-300' }
              : { label: `En stock (${product.stock} u.)`, classes: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            {/* Barra superior */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-indigo-500/50 hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Volver al catálogo
                </Link>

                {isAdmin && (
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                setFormError(null);
                                setEditOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-600 hover:text-white"
                        >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-600 hover:text-white"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Eliminar
                        </button>
                    </div>
                )}
            </div>

            {/* Ficha principal del producto */}
            <section className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-6 shadow-xl sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${stockStatus.classes}`}>
                        {stockStatus.label}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-400">
                        <Hash className="h-3.5 w-3.5 text-indigo-400" />
                        {product._id}
                    </span>
                </div>

                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {product.nombre}
                </h1>

                <p className="mt-3 text-base leading-relaxed text-slate-300">{product.descripcion}</p>

                {/* Metadatos */}
                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-800 pt-5 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5">
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Package className="h-3.5 w-3.5 text-emerald-400" />
                            Unidades en inventario
                        </p>
                        <p className="mt-1 text-lg font-bold text-slate-100">{product.stock} unidades</p>
                    </div>
                    <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5">
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                            Registrado el
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-200">
                            {product.createdAt
                                ? new Date(product.createdAt).toLocaleString('es-MX', {
                                      dateStyle: 'medium',
                                      timeStyle: 'short'
                                  })
                                : '—'}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5">
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Calendar className="h-3.5 w-3.5 text-violet-400" />
                            Última actualización
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-200">
                            {product.updatedAt
                                ? new Date(product.updatedAt).toLocaleString('es-MX', {
                                      dateStyle: 'medium',
                                      timeStyle: 'short'
                                  })
                                : '—'}
                        </p>
                    </div>
                </div>
            </section>

            {/* Tabla simultánea de conversión MXN / USD / JPY */}
            <section className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-6 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                            <Coins className="h-5 w-5 text-amber-400" />
                            Conversión simultánea de divisas
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-400">
                            Equivalencias calculadas en vivo a partir del precio base en MXN · Fuente:{' '}
                            <span className="font-semibold text-indigo-300 uppercase">{source || 'live'}</span>
                            {updatedAt && (
                                <>
                                    {' '}
                                    · {new Date(updatedAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
                                </>
                            )}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refreshRates}
                        disabled={loadingRates}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-indigo-500/50 hover:text-white disabled:opacity-50"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${loadingRates ? 'animate-spin' : ''}`} />
                        Recargar tasas
                    </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[480px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-800 text-xs tracking-wider text-slate-400 uppercase">
                                <th className="py-3 pr-4 font-semibold">Moneda</th>
                                <th className="py-3 px-4 font-semibold">Tasa (base 1 MXN)</th>
                                <th className="py-3 pl-4 text-right font-semibold">Precio convertido</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                            {CURRENCY_META.map((row) => (
                                <tr key={row.code} className="transition hover:bg-slate-800/40">
                                    <td className="py-3.5 pr-4">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-lg">{row.flag}</span>
                                            <div>
                                                <p className="font-bold text-slate-100">{row.code}</p>
                                                <p className="text-xs text-slate-400">{row.name}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                                        {row.code === 'MXN' ? '1.000000 MXN' : `${rates[row.code]} ${row.code}`}
                                    </td>
                                    <td className="py-3.5 pl-4 text-right text-base font-extrabold text-amber-300">
                                        {formatPrice(product.precio, row.code)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Modales solo para administradores */}
            <ProductFormModal
                open={editOpen}
                product={product}
                submitting={saving}
                serverError={formError}
                onClose={() => setEditOpen(false)}
                onSubmit={handleUpdate}
            />

            <ConfirmModal
                open={deleteOpen}
                title="Eliminar artículo del catálogo"
                description={`¿Seguro que deseas eliminar "${product.nombre}"? Esta acción es permanente y no se puede deshacer.`}
                confirmLabel="Sí, eliminar"
                loading={deleting}
                onCancel={() => setDeleteOpen(false)}
                onConfirm={handleDelete}
            />
        </div>
    );
}

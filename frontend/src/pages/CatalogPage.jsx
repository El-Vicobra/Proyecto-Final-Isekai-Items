import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Coins,
    Filter,
    Package,
    RefreshCw,
    RotateCcw,
    Search,
    Swords
} from 'lucide-react';
import { productsApi } from '../services/api';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';

const PAGE_LIMIT = 6;

const SOURCE_LABELS = {
    live: { label: 'En vivo (Frankfurter)', style: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
    cache: { label: 'Caché 30m (Frankfurter)', style: 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300' },
    fallback: { label: 'Tasas de respaldo', style: 'border-amber-500/40 bg-amber-500/15 text-amber-300' }
};

function getStockBadge(stock) {
    if (stock <= 0) {
        return {
            label: 'Agotado',
            classes: 'border-rose-500/40 bg-rose-500/15 text-rose-300'
        };
    }
    if (stock <= 3) {
        return {
            label: `Últimas ${stock} u.`,
            classes: 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        };
    }
    return {
        label: `${stock} disponibles`,
        classes: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
    };
}

export default function CatalogPage() {
    const {
        currency,
        setCurrency,
        supportedCurrencies,
        rates,
        source,
        updatedAt,
        loadingRates,
        refreshRates,
        formatPrice
    } = useCurrency();
    const toast = useToast();

    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [inStock, setInStock] = useState(false);
    const [sort, setSort] = useState('newest');
    const [page, setPage] = useState(1);

    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: PAGE_LIMIT,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false
    });
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    // Debounce de búsqueda para evitar ráfagas innecesarias al servidor
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            const response = await productsApi.list({
                page,
                limit: PAGE_LIMIT,
                search: search || undefined,
                minPrice: minPrice !== '' ? minPrice : undefined,
                maxPrice: maxPrice !== '' ? maxPrice : undefined,
                inStock: inStock ? 'true' : undefined,
                sort
            });
            setProducts(response.data || []);
            if (response.pagination) {
                setPagination(response.pagination);
            }
        } catch (error) {
            setErrorMsg(error.message || 'No se pudieron cargar los productos.');
            toast.error(error.message || 'Error al cargar catálogo.');
        } finally {
            setLoading(false);
        }
    }, [page, search, minPrice, maxPrice, inStock, sort, toast]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const hasActiveFilters = Boolean(search || minPrice !== '' || maxPrice !== '' || inStock || sort !== 'newest');

    const handleResetFilters = () => {
        setSearchInput('');
        setSearch('');
        setMinPrice('');
        setMaxPrice('');
        setInStock(false);
        setSort('newest');
        setPage(1);
    };

    const sourceBadge = SOURCE_LABELS[source] || SOURCE_LABELS.fallback;
    const formattedDate = updatedAt
        ? new Date(updatedAt).toLocaleString('es-MX', {
              dateStyle: 'short',
              timeStyle: 'short'
          })
        : '—';

    return (
        <div className="space-y-6">
            {/* Encabezado + Barra de Divisas en Vivo */}
            <section className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900 via-slate-900/95 to-indigo-950/40 p-5 shadow-xl sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                            <Swords className="h-3.5 w-3.5" />
                            Catálogo Interactivo
                        </div>
                        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            Reliquias & Artículos Isekai
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Filtra el inventario en tiempo real y convierte precios al instante entre MXN, USD y JPY.
                        </p>
                    </div>

                    {/* Panel de Divisas */}
                    <div className="flex flex-col gap-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 sm:min-w-[330px]">
                        <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                                <Coins className="h-4 w-4 text-amber-400" />
                                Moneda de visualización
                            </span>
                            <button
                                type="button"
                                onClick={refreshRates}
                                disabled={loadingRates}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-indigo-300 transition hover:bg-slate-800 disabled:opacity-50"
                                title="Actualizar tipos de cambio"
                            >
                                <RefreshCw className={`h-3 w-3 ${loadingRates ? 'animate-spin' : ''}`} />
                                Actualizar
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                            {supportedCurrencies.map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => setCurrency(code)}
                                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                                        currency === code
                                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30'
                                            : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-400">
                            <span className={`rounded-full border px-2 py-0.5 font-semibold ${sourceBadge.style}`}>
                                {sourceBadge.label}
                            </span>
                            <span>
                                1 MXN = {currency === 'MXN' ? '1.00 MXN' : `${rates[currency]} ${currency}`} · {formattedDate}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Panel de Filtros y Ordenamiento */}
            <section className="rounded-2xl border border-slate-800/80 bg-slate-900/75 p-4 backdrop-blur-sm sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                        <Filter className="h-3.5 w-3.5 text-indigo-400" />
                        Filtros y ordenamiento
                    </div>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Limpiar filtros
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    {/* Búsqueda */}
                    <div className="relative sm:col-span-2 lg:col-span-4">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                            type="search"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Buscar por nombre o descripción..."
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        />
                    </div>

                    {/* Precio mínimo */}
                    <div className="lg:col-span-2">
                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={minPrice}
                            onChange={(e) => {
                                setMinPrice(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Mín. MXN"
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        />
                    </div>

                    {/* Precio máximo */}
                    <div className="lg:col-span-2">
                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={maxPrice}
                            onChange={(e) => {
                                setMaxPrice(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Máx. MXN"
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        />
                    </div>

                    {/* Ordenamiento */}
                    <div className="lg:col-span-2">
                        <select
                            value={sort}
                            onChange={(e) => {
                                setSort(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Ordenar productos"
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        >
                            <option value="newest">Más recientes</option>
                            <option value="price_asc">Precio: menor a mayor</option>
                            <option value="price_desc">Precio: mayor a menor</option>
                            <option value="name_asc">Nombre: A - Z</option>
                        </select>
                    </div>

                    {/* Solo disponibles */}
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:border-indigo-500/50 lg:col-span-2">
                        <input
                            type="checkbox"
                            checked={inStock}
                            onChange={(e) => {
                                setInStock(e.target.checked);
                                setPage(1);
                            }}
                            className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-indigo-500"
                        />
                        <span className="truncate text-xs font-semibold">Solo disponibles</span>
                    </label>
                </div>
            </section>

            {/* Mensaje de error si falla la consulta */}
            {errorMsg && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                    {errorMsg}
                </div>
            )}

            {/* Grid de Productos o Skeletons */}
            {loading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: PAGE_LIMIT }).map((_, idx) => (
                        <div
                            key={idx}
                            className="flex h-64 animate-pulse flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
                        >
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <div className="h-5 w-24 rounded-full bg-slate-800" />
                                    <div className="h-5 w-16 rounded-md bg-slate-800" />
                                </div>
                                <div className="h-6 w-3/4 rounded-lg bg-slate-800" />
                                <div className="h-4 w-full rounded bg-slate-800/80" />
                                <div className="h-4 w-5/6 rounded bg-slate-800/80" />
                            </div>
                            <div className="flex items-end justify-between border-t border-slate-800/80 pt-4">
                                <div className="h-7 w-28 rounded-lg bg-slate-800" />
                                <div className="h-8 w-24 rounded-lg bg-slate-800" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-400">
                        <Package className="h-7 w-7" />
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-slate-200">No se encontraron artículos</h2>
                    <p className="mt-1 max-w-md text-sm text-slate-400">
                        {hasActiveFilters
                            ? 'Ningún artículo coincide con los filtros actuales. Prueba ajustando la búsqueda o el rango de precios.'
                            : 'Aún no hay artículos registrados en el catálogo.'}
                    </p>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Restablecer filtros
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {products.map((item) => {
                        const stockBadge = getStockBadge(item.stock);
                        return (
                            <article
                                key={item._id}
                                className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 shadow-lg shadow-slate-950/40 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-500/50 hover:shadow-indigo-950/40"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stockBadge.classes}`}
                                        >
                                            {stockBadge.label}
                                        </span>
                                        <span className="font-mono text-[11px] text-slate-500">
                                            #{item._id.slice(-6).toUpperCase()}
                                        </span>
                                    </div>

                                    <Link
                                        to={`/producto/${item._id}`}
                                        className="mt-3 block text-lg font-bold text-slate-100 transition group-hover:text-indigo-300"
                                    >
                                        {item.nombre}
                                    </Link>

                                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
                                        {item.descripcion}
                                    </p>
                                </div>

                                <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-800/90 pt-4">
                                    <div>
                                        <p className="text-[11px] font-medium text-slate-500">Precio ({currency})</p>
                                        <p className="text-xl font-extrabold tracking-tight text-amber-300">
                                            {formatPrice(item.precio, currency)}
                                        </p>
                                        {currency !== 'MXN' && (
                                            <p className="text-[11px] text-slate-500">
                                                Base: {formatPrice(item.precio, 'MXN')}
                                            </p>
                                        )}
                                    </div>

                                    <Link
                                        to={`/producto/${item._id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-600 hover:text-white"
                                    >
                                        Ver detalle
                                        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Controles de Paginación */}
            {!loading && pagination.total > 0 && (
                <nav
                    aria-label="Paginación del catálogo"
                    className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/70 px-5 py-3.5 sm:flex-row"
                >
                    <p className="text-xs text-slate-400">
                        Mostrando página{' '}
                        <span className="font-bold text-slate-100">{pagination.page}</span> de{' '}
                        <span className="font-bold text-slate-100">{Math.max(1, pagination.totalPages)}</span>{' '}
                        · Total: <span className="font-bold text-indigo-300">{pagination.total}</span> artículos
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={!pagination.hasPrevPage}
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-500/50 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Anterior
                        </button>

                        <span className="rounded-lg bg-indigo-500/20 px-3 py-1.5 text-xs font-bold text-indigo-300 ring-1 ring-inset ring-indigo-500/30">
                            {pagination.page} / {Math.max(1, pagination.totalPages)}
                        </span>

                        <button
                            type="button"
                            disabled={!pagination.hasNextPage}
                            onClick={() => setPage((prev) => prev + 1)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-500/50 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Siguiente
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </nav>
            )}
        </div>
    );
}

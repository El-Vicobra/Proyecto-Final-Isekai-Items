import { useEffect, useState } from 'react';
import { Loader2, PackagePlus, Pencil, X } from 'lucide-react';

const INITIAL_FORM = {
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '0'
};

export default function ProductFormModal({
    open,
    product = null,
    submitting = false,
    serverError = null,
    onClose,
    onSubmit
}) {
    const isEditing = Boolean(product?._id);
    const [form, setForm] = useState(INITIAL_FORM);
    const [clientErrors, setClientErrors] = useState({});

    useEffect(() => {
        if (open) {
            if (product) {
                setForm({
                    nombre: product.nombre ?? '',
                    descripcion: product.descripcion ?? '',
                    precio: product.precio !== undefined ? String(product.precio) : '',
                    stock: product.stock !== undefined ? String(product.stock) : '0'
                });
            } else {
                setForm(INITIAL_FORM);
            }
            setClientErrors({});
        }
    }, [open, product]);

    if (!open) return null;

    const validate = () => {
        const errors = {};
        const nombreTrim = form.nombre.trim();
        const descTrim = form.descripcion.trim();
        const precioNum = Number(form.precio);
        const stockNum = Number(form.stock);

        if (nombreTrim.length < 2 || nombreTrim.length > 120) {
            errors.nombre = 'El nombre debe tener entre 2 y 120 caracteres.';
        }
        if (descTrim.length < 3 || descTrim.length > 500) {
            errors.descripcion = 'La descripción debe tener entre 3 y 500 caracteres.';
        }
        if (form.precio === '' || Number.isNaN(precioNum) || precioNum < 0) {
            errors.precio = 'Ingresa un precio válido mayor o igual a 0.';
        }
        if (form.stock === '' || !Number.isInteger(stockNum) || stockNum < 0) {
            errors.stock = 'El stock debe ser un número entero mayor o igual a 0.';
        }

        setClientErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (clientErrors[name]) {
            setClientErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!validate()) return;

        onSubmit({
            nombre: form.nombre.trim(),
            descripcion: form.descripcion.trim(),
            precio: Number(form.precio),
            stock: Number.parseInt(form.stock, 10)
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
        >
            <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-slate-950">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/30">
                            {isEditing ? <Pencil className="h-4 w-4" /> : <PackagePlus className="h-4 w-4" />}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-100">
                                {isEditing ? 'Editar artículo' : 'Nuevo artículo arcano'}
                            </h3>
                            <p className="text-xs text-slate-400">
                                Los precios se almacenan en MXN y se convierten en vivo.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        aria-label="Cerrar formulario"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {serverError && (
                    <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                        <p className="font-semibold">{serverError.message}</p>
                        {serverError.errors?.length > 0 && (
                            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-rose-300">
                                {serverError.errors.map((err, idx) => (
                                    <li key={`${err.campo}-${idx}`}>{err.mensaje}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <div>
                        <label htmlFor="prod-nombre" className="mb-1.5 block text-xs font-semibold text-slate-300">
                            Nombre del artículo
                        </label>
                        <input
                            id="prod-nombre"
                            name="nombre"
                            type="text"
                            value={form.nombre}
                            onChange={handleChange}
                            placeholder="Ej. Espada Sagrada Excalibur"
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        />
                        {clientErrors.nombre && (
                            <p className="mt-1 text-xs text-rose-400">{clientErrors.nombre}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="prod-descripcion" className="mb-1.5 block text-xs font-semibold text-slate-300">
                            Descripción
                        </label>
                        <textarea
                            id="prod-descripcion"
                            name="descripcion"
                            rows={3}
                            value={form.descripcion}
                            onChange={handleChange}
                            placeholder="Describe los atributos, rareza o efectos del artículo..."
                            className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        />
                        {clientErrors.descripcion && (
                            <p className="mt-1 text-xs text-rose-400">{clientErrors.descripcion}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="prod-precio" className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Precio base (MXN)
                            </label>
                            <input
                                id="prod-precio"
                                name="precio"
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.precio}
                                onChange={handleChange}
                                placeholder="0.00"
                                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                            />
                            {clientErrors.precio && (
                                <p className="mt-1 text-xs text-rose-400">{clientErrors.precio}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="prod-stock" className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Stock disponible
                            </label>
                            <input
                                id="prod-stock"
                                name="stock"
                                type="number"
                                step="1"
                                min="0"
                                value={form.stock}
                                onChange={handleChange}
                                placeholder="0"
                                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                            />
                            {clientErrors.stock && (
                                <p className="mt-1 text-xs text-rose-400">{clientErrors.stock}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 border-t border-slate-800 pt-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
                        >
                            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isEditing ? 'Guardar cambios' : 'Crear artículo'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

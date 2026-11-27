import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-4 text-center text-slate-100">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(99,102,241,0.18),_transparent_55%)]"
            />
            <div className="relative z-10 max-w-md">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300 shadow-lg shadow-indigo-500/20">
                    <Compass className="h-8 w-8" />
                </div>
                <p className="mt-5 font-mono text-sm font-bold tracking-widest text-indigo-400">ERROR 404</p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                    Dimensión no encontrada
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    El portal al que intentas acceder no existe dentro de The Isekai Items o fue movido a otro plano.
                </p>
                <Link
                    to="/"
                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Regresar al inicio
                </Link>
            </div>
        </div>
    );
}

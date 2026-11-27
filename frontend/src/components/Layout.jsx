import Navbar from './Navbar';

export default function Layout({ children }) {
    return (
        <div className="relative flex min-h-screen flex-col bg-slate-950 text-slate-100">
            {/* Resplandor ambiental sutil */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-96 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.16),_transparent_65%)]"
            />
            <Navbar />
            <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                {children}
            </main>
            <footer className="relative z-10 border-t border-slate-900 bg-slate-950/90 py-5 text-center text-xs text-slate-500">
                <p>The Isekai Items — Plataforma Full Stack con Express, MongoDB Atlas & React</p>
            </footer>
        </div>
    );
}

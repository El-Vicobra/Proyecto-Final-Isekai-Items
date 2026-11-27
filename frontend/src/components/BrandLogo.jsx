export default function BrandLogo({ size = 'md', className = '' }) {
    const dimensions = {
        sm: 'h-8 w-8 rounded-lg',
        md: 'h-9 w-9 rounded-xl',
        lg: 'h-14 w-14 rounded-2xl'
    };

    const boxClass = dimensions[size] || dimensions.md;

    return (
        <div
            className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-indigo-400/40 bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 shadow-lg shadow-indigo-500/30 ${boxClass} ${className}`}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-[82%] w-[82%]"
            >
                <defs>
                    <linearGradient id="isekaiRing" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="50%" stopColor="#818CF8" />
                        <stop offset="100%" stopColor="#C084FC" />
                    </linearGradient>
                    <linearGradient id="isekaiBlade" x1="18" y1="10" x2="46" y2="52" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#F8FAFC" />
                        <stop offset="55%" stopColor="#BAE6FD" />
                        <stop offset="100%" stopColor="#818CF8" />
                    </linearGradient>
                    <linearGradient id="isekaiGold" x1="18" y1="36" x2="46" y2="54" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FDE68A" />
                        <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                </defs>

                {/* Círculo mágico de invocación Isekai */}
                <circle
                    cx="32"
                    cy="32"
                    r="23"
                    stroke="url(#isekaiRing)"
                    strokeWidth="2.4"
                    strokeDasharray="6 3.5"
                    opacity="0.9"
                />
                <circle
                    cx="32"
                    cy="32"
                    r="17"
                    stroke="#A78BFA"
                    strokeWidth="1.2"
                    opacity="0.55"
                />

                {/* Nodos rúnicos cardinales */}
                <circle cx="32" cy="9" r="2.2" fill="#38BDF8" />
                <circle cx="55" cy="32" r="2.2" fill="#C084FC" />
                <circle cx="32" cy="55" r="2.2" fill="#FBBF24" />
                <circle cx="9" cy="32" r="2.2" fill="#818CF8" />

                {/* Espada anime / katana fantástica en diagonal */}
                <path
                    d="M47 11L43 24L27 40L24 37L40 21L47 11Z"
                    fill="url(#isekaiBlade)"
                />
                {/* Filo brillante */}
                <path
                    d="M47 11L39 20.5L26 33.5"
                    stroke="#FFFFFF"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                />

                {/* Guarda dorada estilo RPG anime */}
                <path
                    d="M21 31L33 43L30.5 45.5L18.5 33.5L21 31Z"
                    fill="url(#isekaiGold)"
                />
                {/* Empuñadura */}
                <path
                    d="M23 41L16.5 47.5"
                    stroke="#6366F1"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                />
                {/* Gema del pomo */}
                <path
                    d="M15 49L12.5 51.5L15 54L17.5 51.5L15 49Z"
                    fill="#FBBF24"
                />
            </svg>
        </div>
    );
}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// Evita cargar .env local durante pruebas unitarias aisladas
if (process.env.NODE_ENV !== 'test') {
    require('dotenv').config({ quiet: true });
}

const connectDB = require('./config/db');
const sanitizeNoSQL = require('./middlewares/sanitizeNoSQL');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const adminRoutes = require('./routes/adminRoutes');
const exchangeRoutes = require('./routes/exchangeRoutes');

const app = express();

// Cabeceras de seguridad HTTP compatibles con los recursos estáticos del frontend SPA
app.use(
    helmet({
        contentSecurityPolicy: false,
        crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
);

// Configuración explícita de CORS: orígenes locales, FRONTEND_URL y mismo origen en Vercel
const buildAllowedOrigins = () => {
    const origins = new Set([
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000'
    ]);

    if (process.env.FRONTEND_URL) {
        for (const item of process.env.FRONTEND_URL.split(',')) {
            const trimmed = item.trim().replace(/\/+$/, '');
            if (trimmed) {
                origins.add(trimmed);
            }
        }
    }

    if (process.env.VERCEL_URL) {
        origins.add(`https://${process.env.VERCEL_URL}`);
    }

    return origins;
};

const corsOptionsDelegate = (req, callback) => {
    const origin = req.header('Origin');
    const allowedOrigins = buildAllowedOrigins();
    const requestHost = req.header('Host');
    const sameOriginHttp = requestHost ? `http://${requestHost}` : null;
    const sameOriginHttps = requestHost ? `https://${requestHost}` : null;

    const isAllowed =
        !origin ||
        allowedOrigins.has(origin) ||
        origin === sameOriginHttp ||
        origin === sameOriginHttps;

    if (isAllowed) {
        return callback(null, {
            origin: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization'],
            credentials: true,
            optionsSuccessStatus: 204
        });
    }

    const corsError = new Error('Origen no permitido por la política CORS.');
    corsError.statusCode = 403;
    return callback(corsError, { origin: false });
};

app.use(cors(corsOptionsDelegate));
app.use(express.json({ limit: '100kb' }));
app.use(sanitizeNoSQL);

app.get('/api/health', (req, res) => {
    res.status(200).json({
        ok: true,
        message: 'API de The Isekai Items operativa.'
    });
});

// Garantiza conexión activa a MongoDB Atlas en despliegues serverless (Vercel)
app.use('/api', async (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
        return next();
    }

    try {
        await connectDB();
        return next();
    } catch (error) {
        return next(error);
    }
});

app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/divisas', exchangeRoutes);

// Fallback JSON controlado para endpoints /api/* no registrados
app.use('/api', notFoundHandler);

app.use(errorHandler);

module.exports = app;

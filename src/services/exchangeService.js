const DEFAULT_EXCHANGE_API_URL = 'https://api.frankfurter.dev/v1/latest?base=MXN&symbols=USD,JPY';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos
const REQUEST_TIMEOUT_MS = 5000;

// Tasas de respaldo seguras en caso de caída o timeout de la API externa
const FALLBACK_RATES = Object.freeze({
    MXN: 1,
    USD: 0.058,
    JPY: 8.95
});

let cachedEntry = null;

const isValidRate = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0;

const isValidExchangePayload = (payload) => {
    if (!payload || typeof payload !== 'object' || !payload.rates || typeof payload.rates !== 'object') {
        return false;
    }

    return isValidRate(payload.rates.USD) && isValidRate(payload.rates.JPY);
};

const clearExchangeCache = () => {
    cachedEntry = null;
};

// Consulta tasas MXN -> USD/JPY con timeout de 5s, caché en memoria de 30 min y fallback seguro
const getExchangeRates = async () => {
    const now = Date.now();

    if (cachedEntry && now - cachedEntry.fetchedAt < CACHE_TTL_MS) {
        return {
            base: cachedEntry.base,
            rates: { ...cachedEntry.rates },
            updatedAt: cachedEntry.updatedAt,
            source: 'cache'
        };
    }

    const apiUrl = process.env.EXCHANGE_API_URL || DEFAULT_EXCHANGE_API_URL;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`La API de divisas respondió con estado HTTP ${response.status}.`);
        }

        const payload = await response.json();

        if (!isValidExchangePayload(payload)) {
            throw new Error('La respuesta de la API de divisas no tiene una estructura válida.');
        }

        const rates = {
            MXN: 1,
            USD: Number(payload.rates.USD.toFixed(6)),
            JPY: Number(payload.rates.JPY.toFixed(6))
        };

        const updatedAt = new Date().toISOString();

        cachedEntry = {
            base: 'MXN',
            rates,
            updatedAt,
            fetchedAt: Date.now()
        };

        return {
            base: 'MXN',
            rates: { ...rates },
            updatedAt,
            source: 'live'
        };
    } catch (error) {
        if (process.env.NODE_ENV !== 'test') {
            console.warn('[ExchangeService] Usando tasas de respaldo:', error.message);
        }

        return {
            base: 'MXN',
            rates: { ...FALLBACK_RATES },
            updatedAt: new Date().toISOString(),
            source: 'fallback'
        };
    } finally {
        clearTimeout(timeoutId);
    }
};

module.exports = {
    getExchangeRates,
    clearExchangeCache,
    FALLBACK_RATES,
    CACHE_TTL_MS,
    REQUEST_TIMEOUT_MS
};

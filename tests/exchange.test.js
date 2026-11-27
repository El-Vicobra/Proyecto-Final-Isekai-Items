process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_isekai_2026';

const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const {
    getExchangeRates,
    clearExchangeCache,
    FALLBACK_RATES
} = require('../src/services/exchangeService');

const clientToken = jwt.sign(
    { id: '65f000000000000000000020', nombre: 'Cliente Isekai', email: 'cliente@isekai.com', rol: 'cliente' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
);

describe('Exchange Service & API externa (/api/divisas)', () => {
    const originalFetch = global.fetch;

    beforeEach(() => {
        clearExchangeCache();
        global.fetch = jest.fn();
    });

    afterAll(() => {
        global.fetch = originalFetch;
    });

    describe('Pruebas unitarias de exchangeService', () => {
        test('retorna tasas en vivo (source: live) cuando Frankfurter responde correctamente', async () => {
            global.fetch.mockResolvedValue({
                ok: true,
                status: 200,
                json: async () => ({
                    amount: 1,
                    base: 'MXN',
                    date: '2026-11-26',
                    rates: { USD: 0.051234, JPY: 8.145 }
                })
            });

            const result = await getExchangeRates();

            expect(global.fetch).toHaveBeenCalledTimes(1);
            expect(result.base).toBe('MXN');
            expect(result.source).toBe('live');
            expect(result.rates).toEqual({ MXN: 1, USD: 0.051234, JPY: 8.145 });
            expect(result.updatedAt).toBeDefined();
        });

        test('retorna tasas desde caché (source: cache) en llamadas consecutivas dentro del TTL de 30 min', async () => {
            global.fetch.mockResolvedValue({
                ok: true,
                status: 200,
                json: async () => ({
                    base: 'MXN',
                    rates: { USD: 0.052, JPY: 8.2 }
                })
            });

            const first = await getExchangeRates();
            const second = await getExchangeRates();

            expect(first.source).toBe('live');
            expect(second.source).toBe('cache');
            expect(second.rates).toEqual(first.rates);
            expect(global.fetch).toHaveBeenCalledTimes(1);
        });

        test('retorna tasas de respaldo (source: fallback) cuando la API externa devuelve HTTP 500', async () => {
            global.fetch.mockResolvedValue({
                ok: false,
                status: 500,
                json: async () => ({ message: 'Internal Server Error' })
            });

            const result = await getExchangeRates();

            expect(result.source).toBe('fallback');
            expect(result.base).toBe('MXN');
            expect(result.rates).toEqual(FALLBACK_RATES);
        });

        test('retorna tasas de respaldo (source: fallback) ante timeout o fallo de red', async () => {
            const abortError = new Error('The operation was aborted.');
            abortError.name = 'AbortError';
            global.fetch.mockRejectedValue(abortError);

            const result = await getExchangeRates();

            expect(result.source).toBe('fallback');
            expect(result.rates).toEqual(FALLBACK_RATES);
        });

        test('retorna tasas de respaldo (source: fallback) si el JSON recibido tiene estructura inválida', async () => {
            global.fetch.mockResolvedValue({
                ok: true,
                status: 200,
                json: async () => ({
                    base: 'MXN',
                    rates: { USD: -1, JPY: null }
                })
            });

            const result = await getExchangeRates();

            expect(result.source).toBe('fallback');
            expect(result.rates).toEqual(FALLBACK_RATES);
        });
    });

    describe('Pruebas funcionales de GET /api/divisas', () => {
        test('retorna 401 si no se envía token Bearer', async () => {
            const res = await request(app).get('/api/divisas');

            expect(res.status).toBe(401);
            expect(res.body.ok).toBe(false);
        });

        test('entrega live en primera consulta y cache en segunda consulta con token válido', async () => {
            global.fetch.mockResolvedValue({
                ok: true,
                status: 200,
                json: async () => ({
                    base: 'MXN',
                    rates: { USD: 0.055, JPY: 8.5 }
                })
            });

            const res1 = await request(app)
                .get('/api/divisas')
                .set('Authorization', `Bearer ${clientToken}`);

            expect(res1.status).toBe(200);
            expect(res1.body.ok).toBe(true);
            expect(res1.body.data.source).toBe('live');
            expect(res1.body.data.rates).toEqual({ MXN: 1, USD: 0.055, JPY: 8.5 });

            const res2 = await request(app)
                .get('/api/divisas')
                .set('Authorization', `Bearer ${clientToken}`);

            expect(res2.status).toBe(200);
            expect(res2.body.data.source).toBe('cache');
            expect(global.fetch).toHaveBeenCalledTimes(1);
        });

        test('entrega 200 con fallback controlado si Frankfurter falla con HTTP 500', async () => {
            global.fetch.mockResolvedValue({
                ok: false,
                status: 500,
                json: async () => ({ error: 'upstream error' })
            });

            const res = await request(app)
                .get('/api/divisas')
                .set('Authorization', `Bearer ${clientToken}`);

            expect(res.status).toBe(200);
            expect(res.body.ok).toBe(true);
            expect(res.body.data.source).toBe('fallback');
            expect(res.body.data.rates).toEqual(FALLBACK_RATES);
        });
    });
});

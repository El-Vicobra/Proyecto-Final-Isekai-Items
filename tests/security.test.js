process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_isekai_2026';

const request = require('supertest');
const bcrypt = require('bcryptjs');

jest.mock('../src/models/User');
jest.mock('bcryptjs');

const User = require('../src/models/User');
const sanitizeNoSQL = require('../src/middlewares/sanitizeNoSQL');
const app = require('../src/app');

describe('Pruebas de Seguridad (NoSQL Injection, Escalación, Helmet, CORS y 404)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Mitigación de NoSQL Injection', () => {
        test('rechaza intento de NoSQL Injection con $ne en POST /api/auth/login', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: { $ne: null },
                    password: { $ne: null }
                });

            expect([400, 401]).toContain(res.status);
            expect(res.body.ok).toBe(false);
            expect(User.findOne).not.toHaveBeenCalled();
        });

        test('elimina recursivamente claves con $ y . en req.body y req.params sin mutar req.query', () => {
            const req = {
                body: {
                    email: { $ne: null },
                    nested: { 'role.admin': true, safe: 'ok' },
                    items: [{ $gt: 0, label: 'espada' }]
                },
                params: {
                    id: '65f000000000000000000099',
                    '$badParam': 'evil'
                }
            };
            Object.defineProperty(req, 'query', {
                get: () => ({ page: '1' }),
                configurable: true
            });

            const next = jest.fn();
            sanitizeNoSQL(req, {}, next);

            expect(next).toHaveBeenCalledTimes(1);
            expect(req.body.email).toEqual({});
            expect(req.body.nested).toEqual({ safe: 'ok' });
            expect(req.body.items).toEqual([{ label: 'espada' }]);
            expect(req.params).toEqual({ id: '65f000000000000000000099' });
        });
    });

    describe('Prevención de escalación de privilegios', () => {
        test('ignora rol "admin" enviado en POST /api/auth/register y persiste estrictamente rol "cliente"', async () => {
            User.findOne.mockResolvedValue(null);
            bcrypt.hash.mockResolvedValue('$2a$10$hashedMock');
            User.create.mockImplementation(async (doc) => ({
                _id: '65f000000000000000000077',
                ...doc
            }));

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    nombre: 'Intento Escalación',
                    email: 'attacker@isekai.com',
                    password: 'Password123',
                    rol: 'admin'
                });

            expect(res.status).toBe(201);
            expect(res.body.ok).toBe(true);
            expect(res.body.data.rol).toBe('cliente');
            expect(User.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    email: 'attacker@isekai.com',
                    rol: 'cliente'
                })
            );
        });
    });

    describe('Cabeceras de seguridad HTTP (Helmet) y CORS', () => {
        test('incluye cabeceras de endurecimiento inyectadas por helmet y oculta x-powered-by', async () => {
            const res = await request(app).get('/api/health');

            expect(res.status).toBe(200);
            expect(res.headers['x-content-type-options']).toBe('nosniff');
            expect(res.headers['x-frame-options']).toBeDefined();
            expect(res.headers['referrer-policy']).toBeDefined();
            expect(res.headers['x-powered-by']).toBeUndefined();
        });

        test('responde correctamente a preflight OPTIONS desde origen permitido y rechaza orígenes externos', async () => {
            const preflightRes = await request(app)
                .options('/api/productos')
                .set('Origin', 'http://localhost:5173')
                .set('Access-Control-Request-Method', 'GET');

            expect(preflightRes.status).toBe(204);
            expect(preflightRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');

            const blockedRes = await request(app)
                .get('/api/health')
                .set('Origin', 'https://malicious-origin.example');

            expect(blockedRes.status).toBe(403);
            expect(blockedRes.body.ok).toBe(false);
        });
    });

    describe('Rutas inexistentes y errores de parseo controlados', () => {
        test('retorna 404 JSON controlado en /api/no-existe', async () => {
            const res = await request(app).get('/api/no-existe');

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                ok: false,
                message: 'Ruta de API no encontrada.'
            });
        });

        test('retorna 400 JSON controlado ante cuerpo JSON malformado', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .set('Content-Type', 'application/json')
                .send('{"email": "roto@isekai.com",');

            expect(res.status).toBe(400);
            expect(res.body.ok).toBe(false);
        });
    });
});

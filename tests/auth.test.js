process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_isekai_2026';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mocks de modelos Mongoose y bcryptjs para pruebas deterministas sin conexión a Atlas
jest.mock('../src/models/User');
jest.mock('../src/models/Product');
jest.mock('bcryptjs');

const User = require('../src/models/User');
const Product = require('../src/models/Product');
const app = require('../src/app');

const ADMIN_PAYLOAD = {
    id: '65f000000000000000000010',
    nombre: 'Admin Isekai',
    email: 'admin@isekai.com',
    rol: 'admin'
};

const CLIENT_PAYLOAD = {
    id: '65f000000000000000000020',
    nombre: 'Cliente Isekai',
    email: 'cliente@isekai.com',
    rol: 'cliente'
};

const signToken = (payload, expiresIn = '1h', secret = process.env.JWT_SECRET) =>
    jwt.sign(payload, secret, { expiresIn });

describe('Auth & RBAC API (/api/auth y /api/admin)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/auth/register', () => {
        test('registra un usuario válido y fuerza rol cliente aunque se envíe admin en el body', async () => {
            User.findOne.mockResolvedValue(null);
            bcrypt.hash.mockResolvedValue('$2a$10$hashedPasswordMock');
            User.create.mockResolvedValue({
                _id: '65f000000000000000000001',
                nombre: 'Kazuma Satou',
                email: 'kazuma@isekai.com',
                password: '$2a$10$hashedPasswordMock',
                rol: 'cliente'
            });

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    nombre: 'Kazuma Satou',
                    email: 'Kazuma@Isekai.com',
                    password: 'Password123',
                    rol: 'admin'
                });

            expect(res.status).toBe(201);
            expect(res.body.ok).toBe(true);
            expect(res.body.data.rol).toBe('cliente');
            expect(res.body.data.password).toBeUndefined();
            expect(bcrypt.hash).toHaveBeenCalledWith('Password123', 10);
            expect(User.create).toHaveBeenCalledWith({
                nombre: 'Kazuma Satou',
                email: 'kazuma@isekai.com',
                password: '$2a$10$hashedPasswordMock',
                rol: 'cliente'
            });
        });

        test('retorna 400 cuando el correo ya está registrado', async () => {
            User.findOne.mockResolvedValue({
                _id: '65f000000000000000000002',
                email: 'duplicado@isekai.com'
            });

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    nombre: 'Megumin',
                    email: 'duplicado@isekai.com',
                    password: 'Password123'
                });

            expect(res.status).toBe(400);
            expect(res.body.ok).toBe(false);
            expect(User.create).not.toHaveBeenCalled();
        });

        test('retorna 409 cuando MongoDB reporta violación de índice único (código 11000)', async () => {
            User.findOne.mockResolvedValue(null);
            bcrypt.hash.mockResolvedValue('$2a$10$hashedPasswordMock');
            const duplicateError = new Error('E11000 duplicate key error');
            duplicateError.code = 11000;
            User.create.mockRejectedValue(duplicateError);

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    nombre: 'Darkness',
                    email: 'darkness@isekai.com',
                    password: 'Password123'
                });

            expect(res.status).toBe(409);
            expect(res.body.ok).toBe(false);
        });

        test('retorna 400 con detalle de errores ante payload inválido', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    nombre: 'A',
                    email: 'correo-invalido',
                    password: '123'
                });

            expect(res.status).toBe(400);
            expect(res.body.ok).toBe(false);
            expect(Array.isArray(res.body.errors)).toBe(true);
            expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
        });

        test('retorna 500 controlado cuando ocurre un error inesperado en la base de datos', async () => {
            User.findOne.mockRejectedValue(new Error('DB connection lost'));

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    nombre: 'Aqua',
                    email: 'aqua@isekai.com',
                    password: 'Password123'
                });

            expect(res.status).toBe(500);
            expect(res.body.ok).toBe(false);
        });
    });

    describe('POST /api/auth/login', () => {
        test('autentica credenciales válidas y emite JWT firmado con el rol del usuario', async () => {
            User.findOne.mockResolvedValue({
                _id: ADMIN_PAYLOAD.id,
                nombre: ADMIN_PAYLOAD.nombre,
                email: ADMIN_PAYLOAD.email,
                password: '$2a$10$hashedPasswordMock',
                rol: 'admin'
            });
            bcrypt.compare.mockResolvedValue(true);

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'admin@isekai.com',
                    password: 'Admin1234!'
                });

            expect(res.status).toBe(200);
            expect(res.body.ok).toBe(true);
            expect(res.body.data.token).toBeDefined();
            expect(res.body.data.usuario.rol).toBe('admin');

            const decoded = jwt.verify(res.body.data.token, process.env.JWT_SECRET);
            expect(decoded.rol).toBe('admin');
            expect(decoded.email).toBe('admin@isekai.com');
        });

        test('retorna 401 si el usuario no existe', async () => {
            User.findOne.mockResolvedValue(null);

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'noexiste@isekai.com',
                    password: 'Password123'
                });

            expect(res.status).toBe(401);
            expect(res.body.ok).toBe(false);
        });

        test('retorna 401 si la contraseña no coincide', async () => {
            User.findOne.mockResolvedValue({
                _id: ADMIN_PAYLOAD.id,
                nombre: ADMIN_PAYLOAD.nombre,
                email: ADMIN_PAYLOAD.email,
                password: '$2a$10$hashedPasswordMock',
                rol: 'admin'
            });
            bcrypt.compare.mockResolvedValue(false);

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'admin@isekai.com',
                    password: 'WrongPassword'
                });

            expect(res.status).toBe(401);
            expect(res.body.ok).toBe(false);
        });

        test('retorna 400 cuando faltan campos obligatorios', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ email: 'correo-invalido' });

            expect(res.status).toBe(400);
            expect(res.body.ok).toBe(false);
        });
    });

    describe('Sesión protegida (/api/auth/me y /api/auth/logout)', () => {
        test('retorna 401 en /api/auth/me sin token Bearer', async () => {
            const res = await request(app).get('/api/auth/me');

            expect(res.status).toBe(401);
            expect(res.body.ok).toBe(false);
        });

        test('retorna 401 en /api/auth/me con token manipulado o firma inválida', async () => {
            const tamperedToken = signToken(CLIENT_PAYLOAD, '1h', 'otro_secreto_invalido');

            const res = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${tamperedToken}`);

            expect(res.status).toBe(401);
            expect(res.body.ok).toBe(false);
        });

        test('retorna 401 en /api/auth/me con token expirado', async () => {
            const expiredToken = signToken(CLIENT_PAYLOAD, '-15s');

            const res = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${expiredToken}`);

            expect(res.status).toBe(401);
            expect(res.body.ok).toBe(false);
        });

        test('retorna 200 en /api/auth/me y /api/auth/logout con token válido', async () => {
            const token = signToken(ADMIN_PAYLOAD);

            const meRes = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`);
            expect(meRes.status).toBe(200);
            expect(meRes.body.data.rol).toBe('admin');

            const logoutRes = await request(app)
                .post('/api/auth/logout')
                .set('Authorization', `Bearer ${token}`);
            expect(logoutRes.status).toBe(200);
            expect(logoutRes.body.ok).toBe(true);
        });
    });

    describe('RBAC en GET /api/admin/stats', () => {
        test('retorna 401 si no se proporciona token', async () => {
            const res = await request(app).get('/api/admin/stats');

            expect(res.status).toBe(401);
            expect(res.body.ok).toBe(false);
        });

        test('retorna 403 si un usuario con rol cliente intenta consultar /api/admin/stats', async () => {
            const clientToken = signToken(CLIENT_PAYLOAD);

            const res = await request(app)
                .get('/api/admin/stats')
                .set('Authorization', `Bearer ${clientToken}`);

            expect(res.status).toBe(403);
            expect(res.body.ok).toBe(false);
            expect(Product.countDocuments).not.toHaveBeenCalled();
        });

        test('retorna 200 con métricas reales consolidadas cuando accede un administrador', async () => {
            const adminToken = signToken(ADMIN_PAYLOAD);

            Product.countDocuments
                .mockResolvedValueOnce(12)
                .mockResolvedValueOnce(3);
            Product.aggregate.mockResolvedValue([
                {
                    _id: null,
                    totalUnidadesStock: 85,
                    valorInventarioMXN: 45230.756
                }
            ]);
            User.countDocuments.mockResolvedValue(7);

            const res = await request(app)
                .get('/api/admin/stats')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.status).toBe(200);
            expect(res.body.ok).toBe(true);
            expect(res.body.data).toEqual({
                totalProductos: 12,
                totalUnidadesStock: 85,
                valorInventarioMXN: 45230.76,
                productosBajoStock: 3,
                totalUsuarios: 7
            });
        });
    });
});

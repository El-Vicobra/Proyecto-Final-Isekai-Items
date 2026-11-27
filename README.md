# The Isekai Items — Plataforma Full Stack (Proyecto Final)

Aplicación web Full Stack para la gestión y consulta de inventario de artículos *isekai* y anime construida en un **monorepo ligero** con **Node.js**, **Express 5**, **MongoDB Atlas (Mongoose 9)**, **React 19 + Vite + Tailwind CSS + React Router**, **JWT**, **bcryptjs**, **Helmet**, **express-validator**, conversión de divisas en tiempo real (**Frankfurter API**), **Jest + Supertest**, **GitHub Actions** y despliegue serverless/SPA en **Vercel**.

---

## Stack tecnológico

- **Backend:** Node.js, Express 5, Mongoose 9, `helmet`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `express-validator`
- **Base de datos:** MongoDB Atlas (colecciones `usuarios` y `productos` con relación `1:N` vía `creadoPor`)
- **API Externa:** Frankfurter (`MXN -> USD, JPY`) con `fetch` nativo, timeout de 5000 ms (`AbortController`), caché en memoria TTL 30 min y fallback controlado
- **Frontend SPA:** React 19, Vite 6, Tailwind CSS 4, React Router DOM 7, Lucide React
- **Calidad y DevOps:** Jest 30, Supertest 7, Nodemon, GitHub Actions (CI/CD), Vercel

---

## Arquitectura del repositorio

```text
├── .github/workflows/ci.yml        # CI/CD: tests Jest + build de React en push/PR a main
├── api/index.js                    # Entrypoint serverless de Vercel (exporta src/app.js)
├── frontend/                       # SPA React + Vite + Tailwind CSS + React Router
│   ├── src/
│   │   ├── components/             # Navbar, BrandLogo, Layout, ProtectedRoute, AdminRoute, Modales
│   │   ├── context/                # AuthContext, CurrencyContext, ToastContext
│   │   ├── pages/                  # Login, Register, Catalog, ProductDetail, Admin, NotFound
│   │   ├── services/api.js         # Cliente Fetch (/api/...), Bearer JWT y manejo 401
│   │   ├── App.jsx                 # Definición de rutas (/, /login, /register, /producto/:id, /admin, *)
│   │   └── main.jsx
│   ├── vite.config.js              # Proxy /api -> http://localhost:3000 en desarrollo
│   └── package.json
├── scripts/crearAdmin.js           # CLI para provisionar cuentas admin en MongoDB Atlas
├── src/
│   ├── config/db.js                # Conexión Mongoose cacheada para entornos serverless
│   ├── controllers/                # authController, productController, adminController, exchangeController
│   ├── middlewares/                # authMiddleware, sanitizeNoSQL, validateRequest, errorHandler
│   ├── models/                     # User.js, Product.js
│   ├── routes/                     # authRoutes, productRoutes, adminRoutes, exchangeRoutes
│   ├── services/exchangeService.js # Integración Frankfurter (timeout, caché TTL 30m, fallback)
│   ├── app.js                      # Instancia Express desacoplada (pruebas y Vercel)
│   └── server.js                   # Arranque local del servidor HTTP
├── tests/                          # auth.test.js, products.test.js, exchange.test.js, security.test.js
├── .env.example
├── .gitignore
├── vercel.json                     # Build de frontend/dist, /api/* -> api/index.js y fallback SPA
├── package.json
└── RESUMEN_TECNICO_ENTREGA.md
```

---

## Variables de entorno

Copia `.env.example` como `.env` en la raíz del proyecto y configura tus valores:

```env
PORT=3000
MONGO_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/<nombre_bd>?retryWrites=true&w=majority
JWT_SECRET=cambia_esto_por_un_secreto_seguro_de_al_menos_32_caracteres
JWT_EXPIRES_IN=2h
FRONTEND_URL=http://localhost:5173
EXCHANGE_API_URL=https://api.frankfurter.dev/v1/latest?base=MXN&symbols=USD,JPY
```

> En MongoDB Atlas → **Network Access**, habilita `0.0.0.0/0` para permitir conexiones desde Vercel.

---

## Instalación y ejecución local

### 1. Instalar dependencias (Backend y Frontend)

```bash
npm install
npm --prefix frontend install
```

### 2. Crear una cuenta administradora en Atlas (opcional)

El registro público (`POST /api/auth/register`) fuerza siempre el rol `cliente`. Para crear una cuenta `admin`:

```bash
node scripts/crearAdmin.js "Admin Isekai" "admin@isekai.com" "Admin1234!"
```

### 3. Levantar Backend y Frontend en desarrollo

Abre dos terminales en la raíz del proyecto:

```bash
# Terminal 1 — Backend Express (http://localhost:3000)
npm run dev

# Terminal 2 — Frontend React + Vite (http://localhost:5173)
npm run dev:frontend
```

### 4. Compilar build de producción y depuración

```bash
# Build completo del frontend (genera frontend/dist)
npm run build

# Sesión de depuración del backend con V8 Inspector (chrome://inspect)
node --inspect src/server.js
```

---

## Endpoints de la API

Todas las respuestas siguen el contrato JSON `{ ok, message, data, errors? }` (y `pagination` en `GET /api/productos`).

| Método | Ruta | Permisos | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Público | Verificación de estado de la API. | `200` |
| `POST` | `/api/auth/register` | Público | Registra cuenta forzando `rol: 'cliente'`. | `201`, `400`, `409`, `500` |
| `POST` | `/api/auth/login` | Público | Autentica credenciales y firma JWT Bearer. | `200`, `400`, `401`, `500` |
| `GET` | `/api/auth/me` | Token válido | Retorna el perfil del usuario autenticado. | `200`, `401` |
| `POST` | `/api/auth/logout` | Token válido | Confirma cierre de sesión stateless. | `200`, `401` |
| `GET` | `/api/productos` | `cliente` / `admin` | Lista paginada con `page`, `limit`, `search`, `minPrice`, `maxPrice`, `inStock`, `sort`. | `200`, `400`, `401`, `500` |
| `GET` | `/api/productos/:id` | `cliente` / `admin` | Obtiene detalle de un producto por ObjectId. | `200`, `400`, `401`, `404`, `500` |
| `POST` | `/api/productos` | Solo `admin` | Crea un nuevo producto vinculando `creadoPor`. | `201`, `400`, `401`, `403`, `500` |
| `PUT` | `/api/productos/:id` | Solo `admin` | Actualiza campos permitidos de un producto. | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/productos/:id` | Solo `admin` | Elimina un producto por ObjectId. | `200`, `400`, `401`, `403`, `404`, `500` |
| `GET` | `/api/admin/stats` | Solo `admin` | Métricas reales del inventario y usuarios. | `200`, `401`, `403`, `500` |
| `GET` | `/api/divisas` | `cliente` / `admin` | Tasas MXN → USD/JPY (`live`, `cache` o `fallback`). | `200`, `401`, `500` |

---

## Pruebas automatizadas (Jest + Supertest)

Las 4 suites usan mocks deterministas y se ejecutan sin conexión activa a Atlas:

```bash
npm test
```

- `tests/auth.test.js`: Autenticación, tokens expirados/manipulados y RBAC en `/api/admin/stats`.
- `tests/products.test.js`: Paginación, filtros, ordenamiento, validaciones `400` y CRUD por rol.
- `tests/exchange.test.js`: Servicio de divisas (`live`, `cache` y `fallback` ante HTTP 500/timeout).
- `tests/security.test.js`: Mitigación de NoSQL Injection, escalación de privilegios, cabeceras `helmet`, CORS y `404` JSON.

---

## Despliegue en Vercel y CI/CD

1. Sube el código a tu repositorio en GitHub (`main`). Automáticamente **GitHub Actions** ejecutará `npm test` y `npm --prefix frontend run build`.
2. Importa el repositorio en **Vercel** y configura las variables de entorno en *Settings → Environment Variables*:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN` (ej. `2h`)
   - `FRONTEND_URL` (ej. `https://tu-proyecto.vercel.app`)
   - `EXCHANGE_API_URL` (opcional, por defecto apunta a Frankfurter)
3. `vercel.json` compila `frontend/dist`, enruta `/api/*` a `api/index.js` y aplica fallback a `/index.html` para que recargar `/producto/:id` o `/admin` con F5 funcione sin errores 404 ni CORS.

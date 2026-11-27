# Resumen Técnico de Entrega — The Isekai Items (Proyecto Final)

Documento técnico de respaldo con los datos reales verificados de la arquitectura, endpoints, decisiones de implementación, resultados de pruebas automatizadas, comandos operativos y matriz de evidencias del proyecto **The Isekai Items**.

---

## 1. Árbol Final de Directorios

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                          # Pipeline CI/CD (Jest backend + build React + deploy Vercel)
├── api/
│   └── index.js                            # Entrypoint serverless para Vercel (exporta src/app.js)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminRoute.jsx              # Guarda de ruta exclusiva para rol admin (redirige cliente con toast)
│   │   │   ├── BrandLogo.jsx               # Emblema SVG personalizado estilo anime/RPG Isekai
│   │   │   ├── ConfirmModal.jsx            # Modal de confirmación de borrado
│   │   │   ├── Layout.jsx                  # Contenedor principal con Navbar y footer
│   │   │   ├── Navbar.jsx                  # Navegación responsiva, badges ADMIN/CLIENTE y selector de moneda
│   │   │   ├── ProductFormModal.jsx        # Formulario modal reutilizable para crear/editar artículos
│   │   │   └── ProtectedRoute.jsx          # Guarda de ruta para usuarios autenticados
│   │   ├── context/
│   │   │   ├── AuthContext.jsx             # Sesión JWT validada con GET /api/auth/me y manejo 401
│   │   │   ├── CurrencyContext.jsx         # Estado global de moneda (MXN/USD/JPY) y tasas de /api/divisas
│   │   │   └── ToastContext.jsx            # Sistema de notificaciones toast no intrusivas
│   │   ├── pages/
│   │   │   ├── AdminPage.jsx               # Panel /admin con 4 KPIs y CRUD completo
│   │   │   ├── CatalogPage.jsx             # Catálogo / con filtros, ordenamiento, divisas y paginación
│   │   │   ├── LoginPage.jsx               # Vista /login con redirección si hay sesión activa
│   │   │   ├── NotFoundPage.jsx            # Vista 404 personalizada (*)
│   │   │   ├── ProductDetailPage.jsx       # Ruta dinámica /producto/:id con tabla MXN/USD/JPY
│   │   │   └── RegisterPage.jsx            # Vista /register con validación cliente y rol cliente forzado
│   │   ├── services/
│   │   │   └── api.js                      # Cliente Fetch (/api/...), inyección Bearer y logout limpio en 401
│   │   ├── App.jsx                         # Configuración de rutas React Router (BrowserRouter)
│   │   ├── index.css                       # Entrada Tailwind CSS v4 y estilos base oscuros
│   │   └── main.jsx                        # Montaje de BrowserRouter y providers
│   ├── index.html                          # HTML principal con favicon SVG personalizado
│   ├── package.json                        # Dependencias React 19, Vite 6, Tailwind 4, React Router 7
│   ├── package-lock.json
│   └── vite.config.js                      # Proxy local /api -> http://localhost:3000
├── scripts/
│   └── crearAdmin.js                       # Script CLI para provisionar cuentas admin en MongoDB Atlas
├── src/
│   ├── config/
│   │   └── db.js                           # Conexión Mongoose cacheada para entornos locales y serverless
│   ├── controllers/
│   │   ├── adminController.js              # Métricas consolidadas del inventario (GET /api/admin/stats)
│   │   ├── authController.js               # register (rol cliente forzado), login (JWT), logout y perfil
│   │   ├── exchangeController.js           # Controlador de GET /api/divisas
│   │   └── productController.js            # CRUD completo + paginación, filtros y ordenamiento Mongoose
│   ├── middlewares/
│   │   ├── authMiddleware.js               # verificarToken (401) y soloAdmin (403)
│   │   ├── errorHandler.js                 # notFoundHandler (404) y errorHandler global (400/401/403/409/500)
│   │   ├── sanitizeNoSQL.js                # Limpieza recursiva in-place de claves $ y . (Express 5 safe)
│   │   └── validateRequest.js              # Consolidación de errores de express-validator (400)
│   ├── models/
│   │   ├── Product.js                      # Colección productos (nombre, descripcion, precio, stock, creadoPor)
│   │   └── User.js                         # Colección usuarios (nombre, email único, password hash, rol)
│   ├── routes/
│   │   ├── adminRoutes.js                  # /api/admin/*
│   │   ├── authRoutes.js                   # /api/auth/*
│   │   ├── exchangeRoutes.js               # /api/divisas/*
│   │   └── productRoutes.js                # /api/productos/*
│   ├── services/
│   │   └── exchangeService.js              # Consumo Frankfurter API con AbortController, caché 30m y fallback
│   ├── app.js                              # Instancia Express desacoplada (pruebas y Vercel)
│   └── server.js                           # Arranque HTTP local conectado a MongoDB Atlas
├── tests/
│   ├── auth.test.js                        # 16 pruebas (Auth, JWT, expiración y RBAC /api/admin/stats)
│   ├── exchange.test.js                    # 8 pruebas (unitarias y funcionales de live/cache/fallback)
│   ├── products.test.js                    # 21 pruebas (CRUD, paginación, filtros, sort, RBAC y validaciones)
│   └── security.test.js                    # 7 pruebas (NoSQL Injection, escalación, Helmet, CORS, 404 y JSON)
├── .env.example                            # Plantilla de variables de entorno
├── .gitignore                              # Excluye evidencias/, .env, node_modules/ y frontend/dist/
├── package.json                            # Dependencias backend y scripts monorepo
├── package-lock.json
├── README.md                               # Documentación operativa del proyecto
├── RESUMEN_TECNICO_ENTREGA.md              # Este documento de entrega técnica
└── vercel.json                             # Build SPA (frontend/dist), rewrite /api/* y fallback SPA
```

---

## 2. Tabla Real de Endpoints Implementados

Contrato JSON uniforme: `{ ok: boolean, message: string, data?: any, errors?: Array<{ campo, mensaje }>, pagination?: object }`.

| Método | Ruta | Middlewares / Permisos | Query Params o Body Esperado | Códigos HTTP |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Público (`helmet`, `cors`, `sanitizeNoSQL`) | Ninguno | `200` |
| `POST` | `/api/auth/register` | Público + `registerValidation`, `validateRequest` | Body JSON: `{ nombre (2-80), email, password (>=6) }` (ignora cualquier `rol` y fuerza `'cliente'`) | `201`, `400`, `409`, `500` |
| `POST` | `/api/auth/login` | Público + `loginValidation`, `validateRequest` | Body JSON: `{ email, password }` | `200`, `400`, `401`, `500` |
| `GET` | `/api/auth/me` | `verificarToken` (`cliente` / `admin`) | Header `Authorization: Bearer <token>` | `200`, `401` |
| `POST` | `/api/auth/logout` | `verificarToken` (`cliente` / `admin`) | Header `Authorization: Bearer <token>` | `200`, `401` |
| `GET` | `/api/productos` | `verificarToken` + `listProductsValidation`, `validateRequest` | Query: `page` (>=1, def. `1`), `limit` (1-50, def. `6`), `search`, `minPrice` (>=0), `maxPrice` (>=0), `inStock` (`true`\|`false`), `sort` (`newest`\|`price_asc`\|`price_desc`\|`name_asc`) | `200`, `400`, `401`, `500` |
| `GET` | `/api/productos/:id` | `verificarToken` + `idParamValidation` (`isMongoId`), `validateRequest` | Param `:id` (MongoDB ObjectId de 24 hex) | `200`, `400`, `401`, `404`, `500` |
| `POST` | `/api/productos` | `verificarToken`, `soloAdmin` + `createProductValidation`, `validateRequest` | Body JSON: `{ nombre (2-120), descripcion (3-500), precio (>=0), stock? (int >=0) }` | `201`, `400`, `401`, `403`, `500` |
| `PUT` | `/api/productos/:id` | `verificarToken`, `soloAdmin` + `updateProductValidation`, `validateRequest` | Param `:id` + Body JSON con al menos uno de `{ nombre, descripcion, precio, stock }` | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/productos/:id` | `verificarToken`, `soloAdmin` + `idParamValidation`, `validateRequest` | Param `:id` (MongoDB ObjectId) | `200`, `400`, `401`, `403`, `404`, `500` |
| `GET` | `/api/admin/stats` | `verificarToken`, `soloAdmin` (Solo `admin`) | Header `Authorization: Bearer <token>` | `200`, `401`, `403`, `500` |
| `GET` | `/api/divisas` | `verificarToken` (`cliente` / `admin`) | Header `Authorization: Bearer <token>` | `200`, `401`, `500` |
| `*` | `/api/*` (inexistente) | `notFoundHandler` | Cualquiera | `404` |

---

## 3. Implementación y Decisiones de Adaptación Técnica

### 3.1 Paginación, filtros y ordenamiento en servidor (`GET /api/productos`)
- **Validación previa:** `express-validator` valida tipos y rangos de `page`, `limit`, `search`, `minPrice`, `maxPrice` (incluyendo validación cruzada `maxPrice >= minPrice`), `inStock` y `sort` antes de tocar MongoDB.
- **Construcción segura de filtros en Mongoose:** `search` escapa metacaracteres de expresiones regulares (`/[.*+?^${}()|[\]\\]/g`) para prevenir *ReDoS* e inyección de regex, aplicándose con `$or` case-insensitive sobre `nombre` y `descripcion`. Los rangos de precio construyen `$gte` / `$lte` sobre `precio` y `inStock=true` aplica `stock: { $gt: 0 }`.
- **Rendimiento:** `Product.find(filter).sort(sortCriteria).skip(skip).limit(limit)` y `Product.countDocuments(filter)` se ejecutan en paralelo con `Promise.all`, devolviendo el bloque `pagination` (`total`, `page`, `limit`, `totalPages`, `hasNextPage`, `hasPrevPage`).

### 3.2 Integración de API externa Frankfurter (`src/services/exchangeService.js`)
- **Consumo nativo sin dependencias extra:** utiliza `fetch` nativo de Node.js apuntando a `https://api.frankfurter.dev/v1/latest?base=MXN&symbols=USD,JPY` (configurable vía `EXCHANGE_API_URL`).
- **Resiliencia y timeout:** cada llamada externa usa `AbortController` con timeout de `5000 ms` (limpiando el temporizador en `finally`) y validación estricta de estructura numérica positiva para `rates.USD` y `rates.JPY`.
- **Caché TTL y fallback:** las respuestas válidas se almacenan en memoria por `30 minutos` (`1800000 ms`), reportando `source: 'live'` en la primera consulta y `source: 'cache'` en las subsecuentes. Ante caídas HTTP, timeout o JSON corrupto, responde sin interrumpir el servicio con tasas de respaldo seguras (`MXN: 1, USD: 0.058, JPY: 8.95`) y `source: 'fallback'`.

### 3.3 Arquitectura React, `AuthContext`, React Router y fallback SPA en `vercel.json`
- **Desacoplamiento y cliente HTTP (`frontend/src/services/api.js`):** todas las peticiones usan rutas relativas (`/api/...`), funcionando igual con el proxy de Vite (`localhost:5173 -> localhost:3000`) y en producción bajo el mismo dominio en Vercel (evitando errores CORS). Adjunta `Authorization: Bearer <token>` automáticamente y emite el evento global `isekai:unauthorized` ante respuestas `401` para ejecutar un cierre de sesión limpio.
- **Estado global reactivo:** `AuthContext` verifica la validez del token al montar mediante `GET /api/auth/me` y expone `{ user, token, loading, login, register, logout, isAdmin }`. `CurrencyContext` sincroniza las tasas de `/api/divisas` entre el catálogo (`/`), la ficha dinámica (`/producto/:id`) y los KPIs del panel (`/admin`).
- **Rutas protegidas y dinámicas:** `BrowserRouter` define `/login`, `/register`, `/` (`ProtectedRoute`), `/producto/:id` (`ProtectedRoute`), `/admin` (`AdminRoute`, que redirige a `/` con notificación toast si ingresa un `cliente`) y `*` (`NotFoundPage`).
- **Despliegue unificado (`vercel.json`):** compila `frontend/dist` mediante `buildCommand`, enruta `/api/(.*)` hacia la función serverless `/api/index.js` y aplica el rewrite `/((?!api/).*)` hacia `/index.html` después de resolver archivos estáticos, garantizando que recargar `/producto/:id` o `/admin` con F5 nunca devuelva `404`.

### 3.4 Medidas de seguridad aplicadas
- **Cabeceras HTTP (`helmet`):** habilitado con `contentSecurityPolicy: false` y `crossOriginResourcePolicy: { policy: 'cross-origin' }` para inyectar `x-content-type-options: nosniff`, `x-frame-options`, `referrer-policy`, `strict-transport-security` y ocultar `x-powered-by` sin bloquear recursos del SPA.
- **CORS explícito:** lista blanca construida dinámicamente desde `FRONTEND_URL`, `VERCEL_URL`, orígenes locales (`localhost:5173`, `localhost:3000`) y mismo origen; responde `204` a preflight `OPTIONS` y bloquea orígenes externos con `403`.
- **Anti NoSQL Injection (`sanitizeNoSQL.js`):** elimina recursivamente claves que inicien con `$`, contengan `.` o intenten contaminación de prototipo (`__proto__`, `constructor`, `prototype`) in-place sobre `req.body` y `req.params` (sin reasignar `req.query`, de solo lectura en Express 5), complementado con validación `.isString()` en `express-validator`.
- **RBAC y prevención de escalación:** `POST /api/auth/register` ignora cualquier campo `rol` enviado por el cliente y asigna `'cliente'`; las mutaciones CRUD y `/api/admin/stats` exigen `verificarToken` + `soloAdmin`; `PUT /api/productos/:id` aplica lista blanca de campos para prevenir *mass assignment*.
- **Manejo centralizado de errores (`errorHandler.js`):** incluye guarda `if (res.headersSent) return next(err);`, `notFoundHandler` (`404` JSON en `/api/*`), y mapeo explícito para JSON malformado (`400`), `CastError` (`400`), `ValidationError` (`400`), índice duplicado `11000` (`409`) y errores de JWT (`401`).

---

## 4. Resultados Reales de Pruebas Automatizadas

Ejecución verificada con `npm test` (`jest --detectOpenHandles --forceExit --verbose`), 100% determinista mediante mocks (sin dependencia de Atlas ni red externa):

- **Suites ejecutadas:** `4 passed, 4 total`
- **Casos aprobados:** `52 passed, 52 total`
- **Tiempo total de ejecución:** `3.669 s`
- **Build de producción Frontend (`npm --prefix frontend run build`):** `1658 modules transformed`, completado en `2.52 s` (`dist/index.html` 1.39 kB, CSS 46.97 kB / gzip 8.03 kB, JS 349.12 kB / gzip 102.08 kB).

| Archivo de Suite | Casos Aprobados | Cobertura Principal |
| :--- | :---: | :--- |
| `tests/auth.test.js` | **16** | Registro con rol `cliente` forzado, duplicado `400` y código Mongo `11000` (`409`), validaciones `400`, login válido/inválido (`200`/`401`), `/api/auth/me` sin token/manipulado/expirado (`401`), `/api/auth/logout`, y RBAC en `GET /api/admin/stats` (`401`, `403` cliente, `200` admin). |
| `tests/products.test.js` | **21** | Protección `401`/`403` por rol, paginación por defecto y personalizada (`page`, `limit`, `search` con escape regex, `minPrice`, `maxPrice`, `inStock`, `sort`), metadatos `pagination`, validaciones `400` de query/body/ObjectId, CRUD completo (`GET`, `POST`, `PUT` anti mass-assignment, `DELETE`) y manejo `404`/`500`. |
| `tests/exchange.test.js` | **8** | Unitarias de `exchangeService` y funcionales de `GET /api/divisas` con mock de `global.fetch`: respuesta en vivo (`source: 'live'`), lectura desde caché TTL (`source: 'cache'`), y respaldo controlado (`source: 'fallback'`) ante HTTP 500, timeout (`AbortError`) y JSON malformado. |
| `tests/security.test.js` | **7** | Mitigación de NoSQL Injection (`{ email: { $ne: null }, password: { $ne: null } }`) en `/api/auth/login`, sanitización recursiva in-place en `sanitizeNoSQL`, bloqueo de escalación de privilegios (`rol: 'admin'`), cabeceras de `helmet`, CORS preflight `204` / bloqueo origen externo `403`, ruta inexistente `/api/no-existe` (`404`) y JSON malformado (`400`). |

---

## 5. Comandos Exactos de Operación, Debugging y Variables de Entorno

### Variables de entorno requeridas (`.env` local y *Vercel Environment Variables*)

| Variable | Obligatoria | Ejemplo / Valor por defecto | Propósito |
| :--- | :---: | :--- | :--- |
| `MONGO_URI` | Sí | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>?retryWrites=true&w=majority` | Cadena de conexión a MongoDB Atlas |
| `JWT_SECRET` | Sí | Cadena aleatoria segura (>= 32 caracteres) | Firma y verificación de tokens JWT Bearer |
| `JWT_EXPIRES_IN` | No | `2h` | Tiempo de vigencia de los JWT emitidos |
| `PORT` | No | `3000` | Puerto HTTP local del backend Express |
| `FRONTEND_URL` | No | `http://localhost:5173` (o URL pública de Vercel) | Origen(es) permitidos por CORS (separables por coma) |
| `EXCHANGE_API_URL` | No | `https://api.frankfurter.dev/v1/latest?base=MXN&symbols=USD,JPY` | Endpoint de tasas de cambio MXN → USD/JPY |

### Comandos exactos

```bash
# 1. Instalar dependencias (raíz y frontend)
npm install
npm --prefix frontend install

# 2. Provisionar cuenta administradora en MongoDB Atlas
node scripts/crearAdmin.js "Admin Isekai" "admin@isekai.com" "Admin1234!"

# 3. Arranque local en desarrollo (dos terminales)
npm run dev                  # Backend Express en http://localhost:3000
npm run dev:frontend         # Frontend React + Vite en http://localhost:5173

# 4. Arranque local en producción (backend) y build del frontend
npm start
npm run build                # Instala y compila frontend/dist

# 5. Depuración con V8 Inspector (conectar desde chrome://inspect)
node --inspect src/server.js

# 6. Pruebas automatizadas (4 suites, 52 casos)
npm test
```

---

## 6. Tabla de Correspondencia de Evidencias (`evidencias/`)

| # | Archivo de Evidencia | Qué valida técnicamente |
| :---: | :--- | :--- |
| 01 | `01_servidor_atlas.png` | Arranque exitoso del backend Node.js/Express conectado a MongoDB Atlas en `http://localhost:3000`. |
| 02 | `02_postman_paginacion.png` | Respuesta `200 OK` de `GET /api/productos?page=1&limit=4&sort=price_asc` mostrando ordenamiento en servidor y objeto `pagination`. |
| 03 | `03_postman_validacion_400.png` | Rechazo controlado `400 Bad Request` mediante `express-validator` y `validateRequest` con arreglo `errors` ante datos inválidos. |
| 04 | `04_postman_rbac_403.png` | Control de acceso RBAC (`soloAdmin`) rechazando con `403 Forbidden` a un usuario con token `cliente` en ruta administrativa. |
| 05 | `05_postman_divisas_api.png` | Consumo real de la API externa Frankfurter vía `GET /api/divisas` devolviendo tasas `MXN/USD/JPY`, `updatedAt` y campo `source`. |
| 06 | `06_react_login.png` | Interfaz SPA de inicio de sesión / registro en React con tema *The Isekai Items* y manejo de formularios. |
| 07 | `07_react_catalogo_divisas.png` | Catálogo `/` paginado con filtros activos conectados al backend y conversión de precios en vivo a `USD` o `JPY`. |
| 08 | `08_react_detalle_dinamico.png` | Ruta dinámica `/producto/:id` consultando `GET /api/productos/:id` y mostrando tabla simultánea de conversión `MXN/USD/JPY`. |
| 09 | `09_react_panel_admin.png` | Panel exclusivo `/admin` con las 4 tarjetas KPI alimentadas por `GET /api/admin/stats` y controles CRUD completos. |
| 10 | `10_react_rol_cliente.png` | Sesión iniciada como `cliente` mostrando badge `CLIENTE`, ausencia de controles administrativos y protección de `/admin`. |
| 11 | `11_react_responsivo_movil.png` | Adaptación responsiva en viewport móvil desde Chrome DevTools con navegación colapsable y tarjetas adaptables. |
| 12 | `12_jest_pruebas_verde.png` | Ejecución de `npm test` aprobando las 4 suites (`auth`, `products`, `exchange`, `security`) con 52 pruebas en verde. |
| 13 | `13_debugging_inspect.png` | Sesión activa de depuración del backend mediante `node --inspect src/server.js` y conexión en `chrome://inspect`. |
| 14 | `14_github_actions_ci.png` | Pipeline de GitHub Actions (`.github/workflows/ci.yml`) en verde ejecutando `npm test` y `npm --prefix frontend run build`. |
| 15 | `15_produccion_vercel_spa.png` | Despliegue público en Vercel recargando `/producto/:id` con F5 (`200 OK` vía rewrite SPA) y pestaña Network sin errores 404 ni CORS. |

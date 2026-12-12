# Coro Patrimonial Inteligente · FalconnSync

Plataforma web del **Centro Histórico de Coro** (Patrimonio Mundial UNESCO) que combina un **mapa interactivo**, fichas de **casonas patrimoniales**, **recorridos turísticos**, **reportes ciudadanos** y un **guía turístico autónomo con inteligencia artificial** que responde a partir del conocimiento almacenado en MongoDB.

Proyecto académico **prj16** de la UNEFA. El paquete de entrega se genera como `prj16-coro-patrimonial-ia/` con `backend/` en la raíz del ZIP.

---

## 1. Problema y propuesta

El centro histórico de Coro concentra un patrimonio arquitectónico y documental que hoy se difunde de forma dispersa: folletos, redes sociales y guías informales. No existe una fuente única que explique qué visitar, por qué es valioso ni cómo cuidarlo.

**Coro Patrimonial Inteligente** resuelve tres necesidades:

1. **Interpretar** el patrimonio: cada lugar y casona tiene ficha histórica, ubicación y datos de valor patrimonial.
2. **Recorrer**: rutas temáticas con paradas ordenadas, duración y mapa.
3. **Cuidar**: la ciudadanía reporta daños, limpieza, alumbrado o inseguridad y el equipo gestor da seguimiento.

El **guía con IA** responde en español o inglés usando exclusivamente el catálogo publicado. Si se configura un proveedor externo (`GUIDE_LLM_API_KEY`) enriquece la redacción; si no, funciona con el motor local basado en MongoDB. Nunca inventa lugares: cita fuentes con enlaces a las fichas.

---

## 2. Funcionalidades

### Público
- **Inicio editorial**: búsqueda, recomendaciones automáticas por interés y tiempo disponible, destacados, casonas y rutas.
- **Mapa interactivo (Leaflet)**: capas de puntos de interés, casonas y reportes; filtros y ficha lateral.
- **Puntos de interés**: listado con filtros por categoría y detalle por `slug` o `id`.
- **Casonas patrimoniales**: código, valor patrimonial (nacional/regional/local), estilo arquitectónico, historia y propietarios.
- **Recorridos**: paradas ordenadas, duración, distancia, dificultad y mapa del itinerario.
- **Reportes ciudadanos**: formulario público, mapa de incidencias y seguimiento de estado.
- **Guía IA**: chat con sesión persistente, sugerencias de preguntas y fuentes citadas.

### Administración (JWT + roles)
- **Resumen**: métricas de catálogo, reportes pendientes y salud del contenido.
- **Contenido**: CRUD de lugares, casonas y recorridos con editor lateral, borradores, destacados y papelera lógica.
- **Reportes**: cambio de estado (`pending`, `reviewing`, `resolved`, `rejected`) y notas de resolución.
- **Usuarios**: alta de cuentas, cambio de rol y activación/desactivación (solo `admin`).

### Tiempo real
Socket.IO emite eventos al publicar contenido y al recibir reportes.

---

## 3. Stack

| Capa | Tecnología |
|---|---|
| Backend | Node.js **26** (ESM), Express **5**, Mongoose 8, Zod 4, JWT, bcryptjs, Socket.IO, express-rate-limit |
| Base de datos | MongoDB (`db_prj16_coro_patrimonial`) |
| Frontend | Angular **22** Standalone + Signals, Bootstrap 5.3, Bootstrap Icons, Leaflet 1.9, RxJS |
| Pruebas | `node:test` + `mongodb-memory-server` (backend), Vitest (frontend) |
| Despliegue | PM2 (`ecosystem.config.cjs`), Render (`render.yaml`), GitHub Actions |

Puerto local: **18516**.

---

## 4. Estructura

```text
prj16-coro-patrimonial-ia/
├── AGENTS.md                 # protocolo para agentes y desarrolladores
├── MEMORY.md                 # índice de memoria persistente
├── README.md                 # este documento
├── opencode.json             # configuración de OpenCode
├── .opencode/                # comandos y agentes locales
├── context/                  # contexto de negocio, reglas y contratos
├── infra-docs/               # documentación técnica numerada
├── memory/                   # decisiones y soluciones (backend/frontend)
├── docs/                     # documentación académica e insumos
├── backend/                  # API REST + Socket.IO + SPA compilada en public/
│   ├── api/                  # auth, users, points-of-interest, heritage-houses,
│   │                         # tour-routes, reports, guide, recommendations, uploads
│   ├── bin/server.js         # clase WebServer
│   ├── databases/            # conexión MongoDB
│   ├── helpers/              # crud, slug, imágenes, respuestas
│   ├── middlewares/          # auth, validación, errores, rate limit
│   ├── scripts/              # seeder y servidor de demostración en memoria
│   ├── tests/                # node:test
│   ├── validators/           # esquemas Zod
│   ├── uploads/              # imágenes y documentos
│   └── public/               # build de Angular
├── frontend/                 # SPA Angular (fuente)
└── mobile/                   # línea futura (sin código en esta entrega)
```

---

## 5. Puesta en marcha

### Requisitos
- Node.js **26+** (`engines.node >= 26`, `.nvmrc` = `26`).
- MongoDB 7+ local o Atlas.
- npm 11+.

Con `fnm` (recomendado en Windows):

```powershell
fnm use 26
node -v   # v26.x
```

### Backend

```bash
cd backend
cp .env.example .env
npm ci
npm run seed      # usuarios y contenido de demostración
npm run dev       # http://localhost:18516
```

Verificación: `GET http://localhost:18516/api/health`.

Sin MongoDB instalado se puede levantar una demo en memoria:

```bash
npm run dev:memory
```

### Frontend

```bash
cd frontend
npm ci
npm start         # http://localhost:4200 (proxy /api → 18516)
```

Para desarrollo sin backend se puede compilar y servir desde Express:

```bash
npm run build     # genera backend/public/
cd ../backend && npm start
```

---

## 6. Variables de entorno

| Variable | Uso |
|---|---|
| `APP_NAME` | Nombre del proceso en PM2 |
| `NODE_ENV` | `development` / `production` |
| `PORT` | Puerto HTTP (**18516**) |
| `MONGO_URI` | Cadena de MongoDB con base `db_prj16_coro_patrimonial` |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Secretos de firma |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | Vigencia (`15m` / `7d`) |
| `SEED_PASSWORD` | Contraseña de usuarios semilla |
| `COOKIE_NAME` / `COOKIE_SECURE` | Cookie httpOnly del refresh token |
| `CORS_ORIGINS` | Orígenes permitidos separados por coma |
| `UPLOAD_MAX_SIZE_MB` | Tamaño máximo de archivos |
| `GUIDE_LLM_API_KEY` | Opcional: clave del proveedor LLM |
| `GUIDE_LLM_BASE_URL` | Opcional: endpoint compatible con Chat Completions |
| `GUIDE_MODEL` | Opcional: modelo del proveedor |

Sin `GUIDE_LLM_API_KEY` el guía responde con el motor local sobre MongoDB.

---

## 7. Credenciales de demostración

Creadas por `npm run seed` (contraseña `Prj16Coro2026!`):

| Rol | Correo |
|---|---|
| Administrador | `admin@prj16.local` |
| Editor | `editor@prj16.local` |
| Visitante | `viewer@prj16.local` |

La pantalla de login incluye botones de acceso rápido para la evaluación académica.

---

## 8. Scripts

### Backend
| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor con recarga |
| `npm run dev:memory` | API de demostración con MongoDB en memoria |
| `npm start` | Producción |
| `npm run seed` | Datos iniciales |
| `npm test` | Suite `node:test` |
| `npm run test:coverage` | Cobertura experimental de Node |
| `npm run test:tap` | Salida TAP para evidencias |

### Frontend
| Comando | Descripción |
|---|---|
| `npm start` | Dev server en 4200 |
| `npm run build` | Build de producción en `../backend/public` |
| `npm test` | Pruebas Vitest |

### Raíz
| Comando | Descripción |
|---|---|
| `npm run package` | Genera `dist-entrega/prj16-coro-patrimonial-ia/` y el ZIP |

---

## 9. API

Base: `/api`. Envelope `{ ok, data }` y errores `{ ok: false, error: { code, message, details? } }`.

| Módulo | Endpoints |
|---|---|
| Salud | `GET /api/health` |
| Auth | `POST /api/auth/register|login|refresh|logout`, `GET /api/auth/me` |
| Usuarios | `GET/POST /api/users`, `GET/PUT/DELETE /api/users/:id` |
| Lugares | `GET/POST /api/points-of-interest`, `GET/PUT/DELETE /api/points-of-interest/:idOrSlug` |
| Casonas | `GET/POST /api/heritage-houses`, `GET/PUT/DELETE /api/heritage-houses/:idOrSlug` |
| Recorridos | `GET/POST /api/tour-routes`, `GET/PUT/DELETE /api/tour-routes/:idOrSlug` |
| Reportes | `GET/POST /api/reports`, `GET/PUT/DELETE /api/reports/:id` |
| Guía | `POST /api/guide/chat`, `GET /api/guide/sessions`, `GET/DELETE /api/guide/sessions/:sessionId` |
| Recomendaciones | `GET /api/recommendations?interests=&minutes=` |
| Subidas | `POST /api/uploads`, `GET /uploads/:folder/:file` |

El contrato completo está en [`context/api_contracts.md`](context/api_contracts.md).

---

## 10. Modelo de datos

Ocho modelos, todos con `status: Boolean` (borrado lógico) y `timestamps`:

`User`, `RefreshToken`, `Asset`, `PointOfInterest`, `HeritageHouse`, `TourRoute`, `CitizenReport`, `GuideConversation`.

- `status` indica si el registro está vigente.
- `publicationStatus` (`draft` | `published` | `archived`) controla la visibilidad pública de lugares, casonas y recorridos.
- `reportStatus` (`pending` | `reviewing` | `resolved` | `rejected`) controla el flujo de reportes.

Detalle en [`infra-docs/02-modelo-datos.md`](infra-docs/02-modelo-datos.md).

---

## 11. Pruebas y evidencias

```bash
cd backend
npm test
npm run test:coverage
```

Las evidencias de ejecución se guardan en `docs/evidencias/`. El flujo de CI está en `.github/workflows/backend-tests.yml`.

---

## 12. Despliegue

- **PM2**: `pm2 start ecosystem.config.cjs --env production`.
- **Render**: el blueprint `render.yaml` usa `rootDir: backend`, `npm ci`, `npm start` y health check `/api/health`.
- **Frontend**: `npm run build` copia los estáticos a `backend/public`, servidos por Express con fallback SPA.

Guía paso a paso en [`infra-docs/04-despliegue.md`](infra-docs/04-despliegue.md).

---

## 13. Correspondencia académica

| Elemento | Ubicación |
|---|---|
| Proyecto | `prj16` — Coro Patrimonial Inteligente / FalconnSync |
| Repositorio | `coro-patrimonial-unefa` |
| Backend en la entrega | raíz del ZIP (`backend/`), no `projects/backend` |
| Documento principal | `docs/documento_principal.md` |
| Requerimientos | `docs/requerimientos_casos_de_uso.md` |
| Planificación y riesgos | `docs/planificacion_riesgos.md` |
| Insumos del docente | `docs/insumos/doc-leer/` |

La revisión académica prevalece sobre el layout de `docs/insumos/doc-leer/ESTRUCTURA_PROYECTO.md`: por eso el código vive en `backend/` y `frontend/` en la raíz del proyecto.

---

## 14. Convenciones

- Identificadores de código, modelos, rutas y campos en **inglés**; documentación y UI en **español**.
- Commits y PR sobre `main` protegida.
- No se versionan `.env`, `node_modules`, logs ni `uploads/` (salvo placeholders y `version.json`).

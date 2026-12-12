# api_contracts.md — Contratos REST y Socket.IO (`prj16-coro-patrimonial-ia`)

- **Base URL local:** `http://localhost:18516/api`
- **Base de datos:** `db_prj16_coro_patrimonial`
- **Envelope estándar:**
  - Éxito: `{ "ok": true, "data": ... }`
  - Error: `{ "ok": false, "error": { "code": "...", "message": "...", "details": [...] } }`
- **Paginación:** `?page=1&limit=20` → `{ items, total, page, limit, pages }`

## Endpoints REST

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/health` | Estado del servidor | Público |
| GET | `/api/guide/summary` | Resumen consolidado para Guía Turístico y Agente IA | Público |
| POST | `/api/auth/register` | Registrar usuario | `admin` |
| POST | `/api/auth/login` | Iniciar sesión (Access JWT + Refresh cookie) | Público |
| POST | `/api/auth/refresh` | Rotar refresh token | Cookie |
| POST | `/api/auth/logout` | Cerrar sesión | Autenticado |
| GET | `/api/auth/me` | Perfil actual | Autenticado |
| GET/POST | `/api/users` | Listar / crear usuarios | `admin` |
| GET/PUT/DELETE | `/api/users/:id` | Detalle / editar / desactivar (`status: false`) | `admin` |
| GET/POST | `/api/monuments` | Casonas y monumentos (`multipart/form-data` en `images`) | GET público, POST `editor+` |
| GET/PUT/DELETE | `/api/monuments/:id` | Detalle / editar / borrado lógico (`status: false`) | GET público, PUT/DEL `editor+` |
| GET/POST | `/api/pois` | Puntos de interés, posadas y comercios | GET público, POST `editor+` |
| GET/PUT/DELETE | `/api/pois/:id` | Detalle / editar / borrado lógico | GET público, PUT/DEL `editor+` |
| GET/POST | `/api/tours` | Recorridos peatonales y waypoints | GET público, POST `editor+` |
| GET/PUT/DELETE | `/api/tours/:id` | Detalle / editar / borrado lógico | GET público, PUT/DEL `editor+` |
| GET/POST | `/api/incidents` | Reportes ciudadanos (`multipart/form-data` en `photo`) | Público |
| GET/PUT/DELETE | `/api/incidents/:id` | Detalle / actualizar estado (`guide+`) / borrado (`editor+`) | Mixto |
| GET/POST | `/api/events` | Visitas guiadas y agenda turística | GET público, POST `guide+` |
| GET/PUT/DELETE | `/api/events/:id` | Detalle / editar / borrado lógico | GET público, PUT `guide+`, DEL `editor+` |
| POST | `/api/uploads` | Subida de `images`, `documents`, `audios`, `apks` | `editor+` |

## Eventos Socket.IO (`/socket.io`)

| Evento | Payload | Disparador |
|---|---|---|
| `new_incident` | Documento completo de `Incident` | Al crear reporte ciudadano (`POST /api/incidents`) |
| `incident:updated` | `{ id, incidentStatus, severity }` | Al actualizar estado de incidencia (`PUT /api/incidents/:id`) |
| `content:published` | `{ entity, id, title }` | Al crear/publicar `Monument`, `PointOfInterest`, `TourRoute` o `Event` |

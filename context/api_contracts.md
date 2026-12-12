# api_contracts.md

Contrato de la API REST y eventos Socket.IO de **Coro Patrimonial Inteligente**.

- **Base URL local:** `http://localhost:18516/api`
- **Envelope de éxito:** `{ "ok": true, "data": ... }`
- **Envelope de error:** `{ "ok": false, "error": { "code", "message", "details?" } }`
- **Autenticación:** `Authorization: Bearer <accessToken>` + cookie httpOnly `refreshToken`.
- **Paginación:** `?page=1&limit=20` → `{ items, total, page, limit, pages }`.
- **Búsqueda/filtros:** `?search=&publicationStatus=&category=&theme=&reportStatus=&includeDeleted=1`.

## 1. Salud

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/api/health` | Estado del servicio, uptime y base de datos | público |

## 2. Autenticación

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| POST | `/api/auth/register` | Crear usuario | admin |
| POST | `/api/auth/login` | Iniciar sesión | público |
| POST | `/api/auth/refresh` | Rotar refresh token | cookie |
| POST | `/api/auth/logout` | Cerrar sesión | autenticado |
| GET | `/api/auth/me` | Usuario actual | autenticado |

Body de login: `{ "email": "...", "password": "..." }` → `{ user, accessToken }`.

## 3. Usuarios

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/api/users` | Listar usuarios | admin |
| POST | `/api/users` | Crear usuario | admin |
| GET | `/api/users/:id` | Detalle | admin |
| PUT | `/api/users/:id` | Editar rol, nombre, `status` (reactivar) | admin |
| DELETE | `/api/users/:id` | Baja lógica | admin |

## 4. Puntos de interés

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/api/points-of-interest` | Listado con filtros y paginación | público |
| GET | `/api/points-of-interest/:idOrSlug` | Detalle | público |
| POST | `/api/points-of-interest` | Crear (JSON o multipart `images`) | editor+ |
| PUT | `/api/points-of-interest/:id` | Editar | editor+ |
| DELETE | `/api/points-of-interest/:id` | Baja lógica | editor+ |
| POST | `/api/points-of-interest/:id/restore` | Restaurar | admin |

Categorías: `plaza`, `iglesia`, `museo`, `monumento`, `teatro`, `mercado`, `otro`.

## 5. Casonas patrimoniales

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/api/heritage-houses` | Listado | público |
| GET | `/api/heritage-houses/:idOrSlug` | Detalle | público |
| POST | `/api/heritage-houses` | Crear (JSON o multipart `images`) | editor+ |
| PUT | `/api/heritage-houses/:id` | Editar | editor+ |
| DELETE | `/api/heritage-houses/:id` | Baja lógica | editor+ |
| POST | `/api/heritage-houses/:id/restore` | Restaurar | admin |

`heritageLevel`: `national`, `regional`, `local`.

## 6. Recorridos

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/api/tour-routes` | Listado | público |
| GET | `/api/tour-routes/:idOrSlug` | Detalle con paradas | público |
| POST | `/api/tour-routes` | Crear | editor+ |
| PUT | `/api/tour-routes/:id` | Editar (valida mínimo de paradas al publicar) | editor+ |
| DELETE | `/api/tour-routes/:id` | Baja lógica | editor+ |
| POST | `/api/tour-routes/:id/restore` | Restaurar | admin |

`theme`: `casonas`, `religioso`, `republicano`, `general`.
`difficulty`: `easy`, `moderate`, `demanding`.

## 7. Reportes ciudadanos

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/api/reports` | Listado con filtros; proyección pública sin datos del reportero | público |
| POST | `/api/reports` | Crear reporte | público |
| GET | `/api/reports/:id` | Detalle; proyección pública sin datos del reportero | público |
| PUT | `/api/reports/:id` | Cambiar `reportStatus`, prioridad y notas | editor+ |
| DELETE | `/api/reports/:id` | Baja lógica | editor+ |
| POST | `/api/reports/:id/restore` | Restaurar | admin |

`reportStatus`: `pending`, `reviewing`, `resolved`, `rejected`.
`priority`: `low`, `medium`, `high`.

La proyección pública excluye `reporter`, `reporterId`, `resolvedBy` y `createdBy`; el equipo gestor autenticado recibe el documento completo.

## 8. Guía turístico

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| POST | `/api/guide/chat` | Enviar mensaje | público (opcional auth) |
| GET | `/api/guide/sessions` | Sesiones del usuario | autenticado |
| GET | `/api/guide/sessions/:sessionId` | Historial | público con id |
| DELETE | `/api/guide/sessions/:sessionId` | Baja lógica | autenticado |

Body: `{ "message": "...", "sessionId": "opcional", "language": "es" }`.
Respuesta: `{ sessionId, reply, sources: [{ entity, id, title, url }], provider, messageCount }`.

## 9. Recomendaciones

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/api/recommendations?interests=historia&minutes=90` | Sugerencias automáticas | público |

Respuesta: `{ criteria, points, houses, routes, summary }`.

## 10. Subidas

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| POST | `/api/uploads` | `multipart/form-data`, campo `file`, `folder` | editor+ |
| GET | `/uploads/:folder/:file` | Archivo estático | público |

Extensiones: `jpg`, `jpeg`, `png`, `webp`, `pdf`. Tamaño máximo configurable.

## 11. Eventos Socket.IO

| Evento | Payload | Descripción |
|---|---|---|
| `content:published` | `{ entity, id, title }` | Contenido publicado |
| `report:created` | `{ id, title, category, priority }` | Nuevo reporte ciudadano |
| `report:updated` | `{ id, title, reportStatus, priority }` | Cambio de seguimiento |

## 12. Códigos de error

| Código | HTTP | Significado |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Datos inválidos o regla de negocio |
| `UNAUTHORIZED` | 401 | Token ausente, inválido o expirado |
| `FORBIDDEN` | 403 | Rol insuficiente |
| `NOT_FOUND` | 404 | Recurso o endpoint inexistente |
| `CONFLICT` | 409 | Valor duplicado (email, código, slug) |
| `RATE_LIMITED` | 429 | Demasiadas peticiones |
| `SERVER_ERROR` | 500 | Error interno con mensaje legible |

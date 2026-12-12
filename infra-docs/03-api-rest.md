# 03 · API REST

Base: `/api`. Contrato detallado en [`context/api_contracts.md`](../context/api_contracts.md).

## Convenciones

- Envelope: `{ ok: true, data }` / `{ ok: false, error: { code, message, details? } }`.
- Autenticación: `Authorization: Bearer <accessToken>`; refresh en cookie httpOnly.
- Paginación: `page`, `limit` (máx. 100).
- Filtros: `search`, `publicationStatus`, `category`, `theme`, `reportStatus`, `includeDeleted`.
- Detalle público por ObjectId **o** slug; mutaciones solo por ObjectId.

## Mapa de rutas

```text
GET    /api/health
POST   /api/auth/register      (admin)
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/users              (admin)
POST   /api/users              (admin)
GET    /api/users/:id          (admin)
PUT    /api/users/:id          (admin)
DELETE /api/users/:id          (admin)

GET    /api/points-of-interest
GET    /api/points-of-interest/:idOrSlug
POST   /api/points-of-interest          (editor+)
PUT    /api/points-of-interest/:id      (editor+)
DELETE /api/points-of-interest/:id      (editor+)
POST   /api/points-of-interest/:id/restore (admin)

GET    /api/heritage-houses
GET    /api/heritage-houses/:idOrSlug
POST   /api/heritage-houses             (editor+)
PUT    /api/heritage-houses/:id         (editor+)
DELETE /api/heritage-houses/:id         (editor+)
POST   /api/heritage-houses/:id/restore (admin)

GET    /api/tour-routes
GET    /api/tour-routes/:idOrSlug
POST   /api/tour-routes                 (editor+)
PUT    /api/tour-routes/:id             (editor+)
DELETE /api/tour-routes/:id             (editor+)
POST   /api/tour-routes/:id/restore     (admin)

GET    /api/reports
GET    /api/reports/:id
POST   /api/reports
PUT    /api/reports/:id                 (editor+)
DELETE /api/reports/:id                 (editor+)
POST   /api/reports/:id/restore         (admin)

POST   /api/guide/chat
GET    /api/guide/sessions              (auth)
GET    /api/guide/sessions/:sessionId
DELETE /api/guide/sessions/:sessionId   (auth)

GET    /api/recommendations?interests=&minutes=

POST   /api/uploads                     (editor+)
GET    /uploads/:folder/:file
```

## Ejemplos

### Login

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@prj16.local", "password": "Prj16Coro2026!" }
```

### Crear un lugar

```http
POST /api/points-of-interest
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Casa de los Arcaya",
  "category": "monumento",
  "shortDescription": "Casona republicana de dos plantas.",
  "description": "Ejemplo de arquitectura civil...",
  "location": { "type": "Point", "coordinates": [-69.677, 11.4055] },
  "publicationStatus": "published",
  "tags": ["casona", "republicano"]
}
```

### Chat del guía

```http
POST /api/guide/chat

{ "message": "¿Qué casonas puedo visitar en una hora?", "language": "es" }
```

### Recomendaciones

```http
GET /api/recommendations?interests=historia%20y%20fotograf%C3%ADa&minutes=90
```

## Errores

| Código | HTTP |
|---|---|
| `VALIDATION_ERROR` | 400 |
| `UNAUTHORIZED` | 401 |
| `FORBIDDEN` | 403 |
| `NOT_FOUND` | 404 |
| `CONFLICT` | 409 |
| `RATE_LIMITED` | 429 |
| `SERVER_ERROR` | 500 |

## Socket.IO

| Evento | Dirección | Payload |
|---|---|---|
| `content:published` | servidor → clientes | `{ entity, id, title }` |
| `report:created` | servidor → clientes | `{ id, title, category, priority }` |
| `report:updated` | servidor → clientes | `{ id, title, reportStatus, priority }` |

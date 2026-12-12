# 02 — Modelo de Datos MongoDB (`db_prj16_coro_patrimonial`)

Todos los modelos cumplen cuatro reglas obligatorias:
1. Campo `status: { type: Boolean, default: true }` exclusivo para **borrado lógico**.
2. Separación explícita respecto a estados de negocio (`publicationStatus`, `conservationStatus`, `incidentStatus`, `eventStatus`).
3. Opción `{ timestamps: true }` (`createdAt`, `updatedAt`).
4. Índices declarados mediante `schema.index(...)`.

## Catálogo de los 8 Schemas

| Colección | Modelo | Índices principales | Campos de estado |
|---|---|---|---|
| `users` | `User` | `{ email: 1 }` (unique), `{ role: 1, status: 1 }` | `status` |
| `refreshtokens` | `RefreshToken` | `{ tokenHash: 1 }` (unique), `{ userId: 1, revokedAt: 1, status: 1 }`, `{ expiresAt: 1 }` | `status`, `revokedAt` |
| `assets` | `Asset` | `{ folder: 1, status: 1 }`, `{ ownerId: 1, createdAt: -1 }`, `{ url: 1 }` | `status` |
| `monuments` | `Monument` | `{ code: 1 }` (unique), `{ category: 1, publicationStatus: 1, status: 1 }`, índice de texto | `status`, `conservationStatus`, `publicationStatus` |
| `pointofinterests` | `PointOfInterest` | `{ code: 1 }` (unique), `{ category: 1, publicationStatus: 1, status: 1 }`, índice de texto | `status`, `publicationStatus` |
| `tourroutes` | `TourRoute` | `{ code: 1 }` (unique), `{ theme: 1, publicationStatus: 1, status: 1 }`, índice de texto | `status`, `publicationStatus` |
| `incidents` | `Incident` | `{ incidentStatus: 1, severity: 1, status: 1 }`, `{ monumentId: 1, status: 1 }`, `{ createdAt: -1 }` | `status`, `incidentStatus`, `severity` |
| `events` | `Event` | `{ startAt: 1, eventStatus: 1, status: 1 }`, `{ category: 1, status: 1 }`, índice de texto | `status`, `eventStatus` |

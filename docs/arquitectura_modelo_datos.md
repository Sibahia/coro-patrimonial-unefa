# Arquitectura y modelo de datos

**Proyecto:** prj16 · Coro Patrimonial Inteligente
**Versión:** 2.0 · **Fecha:** 2026-12-12

> Documento resumen. La referencia técnica completa está en
> [`infra-docs/01-arquitectura-general.md`](../infra-docs/01-arquitectura-general.md) y
> [`infra-docs/02-modelo-datos.md`](../infra-docs/02-modelo-datos.md).

## 1. Estilo arquitectónico

Monolito modular con separación por dominio:

```text
backend/
├── api/<módulo>/{model,controller,routes}.js
├── bin/server.js
├── databases/
├── helpers/
├── middlewares/
├── validators/
├── scripts/
├── tests/
├── uploads/
└── public/          # SPA compilada
```

Cada módulo declara su modelo Mongoose, valida con Zod y delega la lógica común en `helpers/crud.js`.

## 2. Capas

| Capa | Responsabilidad |
|---|---|
| Presentación | Angular 22 Standalone + Signals |
| API | Express 5 con rutas modulares |
| Dominio | Controladores, validadores y reglas de negocio |
| Persistencia | Mongoose con índices explícitos |
| Infraestructura | MongoDB, uploads, Socket.IO, guía IA |

## 3. Modelo de datos

| Colección | Rol | Estado de negocio |
|---|---|---|
| `User` | Cuentas y roles | `status` |
| `RefreshToken` | Sesiones renovables | `status` |
| `Asset` | Archivos subidos | `status` |
| `PointOfInterest` | Lugares patrimoniales | `publicationStatus` + `status` |
| `HeritageHouse` | Casonas | `publicationStatus` + `status` |
| `TourRoute` | Recorridos y paradas | `publicationStatus` + `status` |
| `CitizenReport` | Incidencias ciudadanas | `reportStatus` + `status` |
| `GuideConversation` | Sesiones del guía | `status` |

Todas incluyen `timestamps` y `deletedAt`.

## 4. Relaciones

```text
User 1──* RefreshToken
User 1──* Asset
TourRoute *──* PointOfInterest  (stops.placeId)
TourRoute *──* HeritageHouse    (stops.placeId)
CitizenReport *──1 PointOfInterest | HeritageHouse
User 1──* GuideConversation
```

## 5. Índices principales

- `slug` y `code` únicos.
- Texto compuesto en `name`, `description`, `history`, `tags`.
- `{ status, publicationStatus }` para listados públicos.
- `location` con índice `2dsphere`.
- `sessionId` único en conversaciones.
- `createdAt` descendente en reportes.

## 6. Decisiones de diseño

1. **Borrado lógico** para no perder patrimonio documental.
2. **Estados separados** para publicación y atención de reportes.
3. **CRUD genérico** para consistencia y menos duplicación.
4. **Zod** como única capa de validación.
5. **Guía híbrido** con MongoDB como fuente de verdad.
6. **SPA servida por Express** para simplificar el despliegue.

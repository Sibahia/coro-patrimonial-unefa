# memory/backend.md — Memoria Técnica del Backend

## Configuración Activa

- **Ubicación:** `prj16-coro-patrimonial-ia/backend/` (en la raíz del paquete).
- **Runtime:** Node.js `>= 26` ESM (`"type": "module"`).
- **Puerto oficial:** `18516` (configurado en `.env.example`, `bin/server.js` y `ecosystem.config.cjs`).
- **Base de datos:** `db_prj16_coro_patrimonial`.

## Arquitectura Implementada

1. **8 Modelos Mongoose con contrato uniforme:**
   - Todos tienen `status: { type: Boolean, default: true }`, `{ timestamps: true }` y `.index(...)` explícitos.
   - Modelos: `User`, `RefreshToken`, `Asset`, `Monument`, `PointOfInterest`, `TourRoute`, `Incident`, `Event`.
   - Los estados funcionales (`publicationStatus`, `conservationStatus`, `incidentStatus`, `eventStatus`) están separados de `status`.
2. **Validación y Seguridad:**
   - Validación centralizada con **Zod** en `backend/middlewares/validators.js` (`validateBody`, `validateParams`, `validateId`) con soporte para JSON y `multipart/form-data`.
   - Sanitización NoSQL (`backend/middlewares/sanitize.js`) contra operadores `$` y contaminación de prototipos.
   - `helmet`, `cors` por lista blanca (`CORS_ORIGINS`), `express-rate-limit` (`apiLimiter`, `authLimiter`) y rotación atómica de `RefreshToken`.
3. **Tiempo Real y MCP:**
   - Socket.IO emite `new_incident`, `incident:updated` y `content:published`.
   - `backend/microservices/notification.service.js` envía alertas por Bot de Telegram cuando una incidencia tiene `severity` igual a `Alta` o `Urgente`.
4. **Guía Turístico y Agente IA:**
   - `GET /api/guide/summary` expone un contexto consolidado de monumentos, puntos de interés, recorridos y eventos publicados.
5. **Seeders y Entorno Local:**
   - `npm run seed` carga usuarios por rol, los 5 monumentos principales de Coro, 3 POIs, 1 recorrido peatonal, 1 incidencia y 1 evento.
   - `npm run dev:memory` levanta `MongoMemoryServer` + seeds en `127.0.0.1:18516`.

# 01 — Arquitectura del Sistema (`prj16-coro-patrimonial-ia`)

## Visión General

**FalconnSync / Coro Patrimonial Inteligente (Coro 360)** sigue una arquitectura modular desacoplada orientada a preservación patrimonial, guía turística y alertas ciudadanas en el Casco Histórico de Santa Ana de Coro.

```text
Cliente Web (Angular 22 + Leaflet)  ──┐
App Móvil (Kotlin MVVM + GPS)       ──┼──▶  Backend API (Node 26 ESM + Express 5) :18516
Agente IA / MCP / OpenCode          ──┘        ├── MongoDB (db_prj16_coro_patrimonial)
                                               ├── Socket.IO (/socket.io)
                                               ├── Almacenamiento (/uploads)
                                               └── Conector Telegram MCP
```

## Capas del Backend (`backend/`)

1. **`bin/server.js` (`WebServer`):** Configura HTTP, Socket.IO, conexión MongoDB, middlewares de seguridad y enrutadores.
2. **`api/<modulo>/`:** 8 módulos de dominio (`auth`, `users`, `uploads`, `monuments`, `pois`, `tours`, `incidents`, `events`) más el agregador turístico `guide`.
3. **`middlewares/`:** `auth.middleware.js` (JWT + RBAC), `validators.js` (Zod), `sanitize.js` (anti-NoSQL injection), `rateLimit.js`, `errorHandler.js`.
4. **`microservices/notification.service.js`:** Conector MCP hacia Telegram para alertas `Alta` / `Urgente`.
5. **`scripts/seeders/`:** Carga idempotente de usuarios, 5 monumentos de Coro, POIs, rutas, incidencias y agenda.

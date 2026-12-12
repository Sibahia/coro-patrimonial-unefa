# Backend_Architecture_CRUD.md

Guía táctica del backend (`backend/`):
1. Node.js 26+ ESM (`"type": "module"`), Express 5, Mongoose 8, Socket.IO, puerto `18516`, base `db_prj16_coro_patrimonial`.
2. Punto de entrada en `backend/app.js` y clase `WebServer` en `backend/bin/server.js`.
3. Todos los 8 modelos (`User`, `RefreshToken`, `Asset`, `PointOfInterest`, `HeritageHouse`, `TourRoute`, `CitizenReport`, `GuideConversation`) declaran `status: Boolean` (`default: true`), `{ timestamps: true }` e índices explícitos.
4. `helpers/crud.js` separa `status` (borrado lógico) de `publicationStatus` y `reportStatus`, y resuelve detalle público por ObjectId o `slug`.

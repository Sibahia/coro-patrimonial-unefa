# Backend_Architecture_CRUD.md

Guía táctica para APIs en `backend/`:
1. Usar Node.js `>= 26` ESM (`import`/`export`), Express `5.x` y Mongoose `8.x`.
2. Todo modelo en `api/<modulo>/model.js` debe declarar `status: { type: Boolean, default: true }`, `{ timestamps: true }` e índices explícitos `schema.index(...)`.
3. Separar `status` (borrado lógico) de `publicationStatus`, `conservationStatus`, `incidentStatus` y `eventStatus`.
4. Reutilizar `helpers/crud.js` y `helpers/response.js` (`ok` / `fail`).
5. Puerto oficial `18516` y base `db_prj16_coro_patrimonial`.

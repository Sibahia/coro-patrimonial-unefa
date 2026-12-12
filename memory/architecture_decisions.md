# architecture_decisions.md — Decisiones de Arquitectura (`prj16-coro-patrimonial-ia`)

## AD-001 — Stack y versión de Node
Backend en Node.js `>= 26` ESM (`"type": "module"`), Express `5.x`, Mongoose `8.x`, Socket.IO `4.x`, JWT + bcryptjs, Zod, CORS con lista blanca, `helmet` y `express-rate-limit`.

## AD-002 — Reorientación total al proyecto asignado (`prj16-coro-patrimonial-ia`)
**Decisión:** Reemplazar los modelos de coro musical (`Member`, `Work`, `HeritageItem`) por el dominio real de **FalconnSync / Coro Patrimonial Inteligente**: `Monument`, `PointOfInterest`, `TourRoute`, `Incident`, `Event`, `User`, `RefreshToken`, `Asset`, más el endpoint agregador `/api/guide/summary`.
**Motivo:** Alinear 100% la entrega con la evaluación de cátedra para la guía turística e inteligente del Centro Histórico de Santa Ana de Coro.

## AD-003 — Estructura raíz con `backend/` en raíz, puerto `18516` y BD `db_prj16_coro_patrimonial`
**Decisión:** Ubicar el proyecto bajo `prj16-coro-patrimonial-ia/` dejando `backend/` directamente en la raíz, usando el puerto por defecto `18516` y la base `db_prj16_coro_patrimonial`.
**Motivo:** Cumplir las convenciones de empaquetado, puertos asignados y evaluación automatizada del curso.

## AD-004 — Estandarización de `status: Boolean` separado de estados funcionales
**Decisión:** Todos los 8 modelos implementan `status: { type: Boolean, default: true }` exclusivamente para borrado lógico (`status: false` en `DELETE`), junto con `timestamps: true` e índices explícitos. Los estados de flujo se separan en `publicationStatus`, `conservationStatus`, `incidentStatus` y `eventStatus`.
**Motivo:** Evitar colisiones semánticas entre eliminación lógica y ciclo de vida editorial o de mantenimiento.

## AD-005 — Migración de `express-validator` a Zod
**Decisión:** Sustituir `express-validator` por esquemas **Zod** (`backend/middlewares/validators.js`) con preprocesamiento de campos JSON/anidados en `multipart/form-data` y sanitización NoSQL previa (`sanitizeNoSql`).
**Motivo:** Validación tipada, composable y homogénea para JSON y formularios con archivos.

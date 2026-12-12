# error_solutions.md — Registro de Errores y Soluciones (`prj16-coro-patrimonial-ia`)

## ES-001 — Desfase de dominio y estructura en la primera entrega
**Síntoma:** La entrega inicial abría en `coro-patrimonial-unefa-main/projects/backend`, usaba puerto `3500`, base `coro_patrimonial_unefa` y modelos de coro musical.
**Causa:** Se reutilizó una plantilla previa sin reorientar entidades ni estructura de carpetas.
**Solución:** Reestructuración en `prj16-coro-patrimonial-ia/backend/`, migración a puerto `18516` y BD `db_prj16_coro_patrimonial`, y redefinición de los 8 modelos al dominio turístico-patrimonial de Coro.

## ES-002 — Colisión entre borrado lógico y estados de negocio
**Síntoma:** Algunos modelos usaban `isActive` (`User`) y otros `status` String (`Monument`, `Event`), además de `deletedAt`.
**Causa:** Falta de convención uniforme entre módulos.
**Solución:** Estandarizar `status: Boolean` (`default: true`) en los 8 schemas y separar `publicationStatus`, `conservationStatus`, `incidentStatus` y `eventStatus`.

## ES-003 — Faltaban índices explícitos y validación Zod
**Síntoma:** `Asset` y `User` carecían de `.index()` explícitos y la validación usaba `express-validator`.
**Causa:** Implementación parcial inicial.
**Solución:** Se declararon `.index()` y `timestamps: true` en los 8 modelos (verificado en `tests/smoke.test.js`) y se migraron todas las validaciones a **Zod** con normalización `multipart/form-data`.

## ES-004 — `EXDEV` al mover archivos temporales de `express-fileupload`
**Síntoma:** `fs.rename()` falla entre `/tmp` y almacenamiento del proyecto en contenedores/cloud.
**Causa:** Dispositivos de archivos distintos (`EXDEV`).
**Solución:** Usar `fs.copyFile()` + `fs.unlink()` en `api/uploads/controller.js`, `api/monuments/controller.js` y `api/incidents/controller.js`.

## ES-005 — `PORT=0` en pruebas automatizadas
**Síntoma:** `Number(process.env.PORT) || 18516` resolvía `0` como falsy.
**Solución:** Evaluar `process.env.PORT === undefined ? 18516 : Number(process.env.PORT)` en `bin/server.js`.

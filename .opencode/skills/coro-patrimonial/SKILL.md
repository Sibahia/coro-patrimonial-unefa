---
name: coro-patrimonial
description: Reglas de ejecución, modelos y memoria para prj16-coro-patrimonial-ia (puerto 18516, db_prj16_coro_patrimonial).
---

# Skill · Coro Patrimonial Inteligente (`prj16`)

1. Mantener puerto `18516` y base `db_prj16_coro_patrimonial` sin modificaciones.
2. Verificar que los 8 modelos (`User`, `RefreshToken`, `Asset`, `PointOfInterest`, `HeritageHouse`, `TourRoute`, `CitizenReport`, `GuideConversation`) mantengan `status: Boolean` (`default: true`), `{ timestamps: true }` e índices explícitos.
3. Validar entradas con Zod en `backend/validators/*.js` y `backend/middlewares/validate.js`.
4. Registrar todo cambio en `memory/backend.md`, `memory/frontend.md` o `memory/mobile.md` bajo `## Bitácora`.
5. Verificar con `npm run verify` y empaquetar con `npm run package`.

# Error_Handling_Human_UX_Skill.md

Guía de manejo legible de errores:
1. `backend/middlewares/errorHandler.js` traduce `ZodError`, `CastError`, `ValidationError`, código `11000` (HTTP `409`), errores JWT (`401`) y payload malformado (`400`) al envelope `{ ok: false, error: { code, message, details? } }`.
2. `frontend/src/app/core/error.ts` y `ToastService` muestran mensajes accionables en español.

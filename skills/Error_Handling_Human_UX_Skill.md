# Error_Handling_Human_UX_Skill.md

Guía táctica para manejo legible de errores:
1. Centralizar errores en `backend/middlewares/errorHandler.js` devolviendo `{ ok: false, error: { code, message, details? } }`.
2. Traducir `CastError`, `ValidationError`, código `11000` (HTTP `409`), `JsonWebTokenError` / `TokenExpiredError` (HTTP `401`) y `entity.parse.failed` (HTTP `400`).
3. En producción ocultar trazas internas en `500 SERVER_ERROR` y registrar mensajes claros para mostrar en Toast (Angular) o Snackbar (Android).

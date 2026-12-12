# Validations_Security.md

Guía táctica de validaciones y seguridad:
1. Validación única con **Zod** (`backend/validators/*.js`) y middleware `backend/middlewares/validate.js` (`validateBody`, `validateParams`, `validateQuery`).
2. `helmet`, CORS restringido por `CORS_ORIGINS` y `express-rate-limit` (`apiLimiter`, `authLimiter`).
3. Validación estricta de extensiones, MIME types y tamaño en `helpers/images.js` y `api/uploads/controller.js`.
4. Nunca versionar `.env` ni exponer stack traces o claves en respuestas `500`.

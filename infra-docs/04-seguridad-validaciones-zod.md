# 04 — Seguridad y Validaciones con Zod

## Capas de Protección

1. **Validación tipada con Zod (`backend/middlewares/validators.js`):**
   - Sustituye a `express-validator`.
   - `validateBody(schema)` y `validateParams(schema)` devuelven HTTP `400 VALIDATION_ERROR` con el detalle por campo.
   - Incluye soporte para campos JSON serializados o anidados dentro de `multipart/form-data` (`location`, `gpsLocation`, `venue`).
   - Valida teléfonos venezolanos en incidencias mediante regex `^(\+58|0)4\d{2}-?\d{7}$`.
2. **Sanitización NoSQL (`backend/middlewares/sanitize.js`):**
   - Elimina recursivamente claves iniciadas con `$`, puntos `.` y claves de prototipo (`__proto__`, `constructor`, `prototype`) en `req.body` y `req.query`.
3. **Autenticación JWT y RBAC (`backend/middlewares/auth.middleware.js`):**
   - Access token JWT corto (`15m`) + Refresh token en cookie `HttpOnly`, `SameSite=Strict`, con rotación atómica y revocación en cadena ante reuso.
   - Comprueba `user.status === true` en cada verificación.
   - Roles: `admin`, `editor`, `guide`, `citizen`.
4. **Cabeceras y Límites:**
   - `helmet`, `cors` restringido por `CORS_ORIGINS` y `express-rate-limit` (`300` req / 15 min en `/api`, `20` req / 15 min en `/api/auth/login`).

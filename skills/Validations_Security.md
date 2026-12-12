# Validations_Security.md

Guía táctica de seguridad y validación:
1. Validar `req.body` y `req.params` exclusivamente con **Zod** (`middlewares/validators.js`).
2. Aplicar `sanitizeNoSql` antes de los enrutadores para eliminar operadores `$` y claves de prototipo.
3. Validar teléfonos venezolanos en incidencias (`^(\+58|0)4\d{2}-?\d{7}$`).
4. Activar `helmet`, CORS por lista blanca (`CORS_ORIGINS`) y `express-rate-limit`.
5. Validar extensiones y MIME types en subidas (`jpg`, `jpeg`, `png`, `webp`, `mp3`, `pdf`, `apk`).

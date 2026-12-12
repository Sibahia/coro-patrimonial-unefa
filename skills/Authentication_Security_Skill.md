# Authentication_Security_Skill.md

Guía táctica de autenticación JWT y RBAC:
1. Hash de contraseñas con `bcryptjs` (coste `12`).
2. Access token corto (`15m`) con `{ sub, role, name, type: 'access' }`.
3. Refresh token con `jti` único, persistido como SHA-256 en `RefreshToken`, enviado en cookie `HttpOnly` + `SameSite=Strict`, con rotación atómica y revocación en cadena ante reuso.
4. `requireAuth` verifica `user.status === true`; `optionalAuth` permite acceso anónimo en rutas públicas si no hay token.
5. `requireRole(...roles)` protege rutas por rol (`admin`, `editor`, `guide`, `citizen`).

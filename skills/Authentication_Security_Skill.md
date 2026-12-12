# Authentication_Security_Skill.md

Guía táctica de autenticación JWT y RBAC:
1. Contraseñas con `bcryptjs`; nunca exponer `passwordHash`.
2. Access token JWT corto + Refresh token rotativo en cookie `httpOnly` (`RefreshToken` con `jti` y detección de reuso).
3. `requireAuth` y `optionalAuth` verifican `user.status === true` y `deletedAt === null`.
4. Roles: `admin`, `editor`, `viewer`.

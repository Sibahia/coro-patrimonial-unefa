# Frontend_Angular22_Skills.md

Guía táctica para `frontend/` (Angular 22+):
1. Componentes `standalone: true`, `inject()`, Signals (`signal`, `computed`, `effect`) y control flow `@if` / `@for`.
2. Rutas lazy con `loadComponent` y guards funcionales (`authGuard`, `editorGuard`, `adminGuard`).
3. Servicios centralizados (`CatalogService`, `AuthService`, `GuideService`, `ToastService`) e interceptor con refresh token.
4. Build de producción hacia `backend/public/` (`npm run build`) y pruebas Vitest (`npm test`).

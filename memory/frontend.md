# Memoria · Frontend

Decisiones y estado de la SPA (`frontend/`). Angular 22 Standalone + Signals, Bootstrap 5.3, Leaflet.

## FD-001 · Identidad visual patrimonial (2026-12-12)

**Decisión:** paleta terracota (`#a8432f`), ocre (`#c78a2d`), crema (`#f8f3ea`) y tinta (`#241a16`); tipografía display **Fraunces** para títulos e **Inter** para texto; tarjetas editoriales con bordes suaves y sombras cálidas.

**Motivo:** diferenciarse de una plantilla Bootstrap genérica y comunicar patrimonio colonial sin caer en lo museístico.

**Consecuencia:** variables CSS en `src/styles.css`; clases reutilizables (`display`, `eyebrow`, `card-grid`, `catalog-card`, `hero-map-card`, etc.).

## FD-002 · Rutas lazy y guards funcionales (2026-12-12)

**Decisión:** `app.routes.ts` usa `loadComponent` por página y `authGuard`/`adminGuard` funcionales.

**Rutas públicas:** `/`, `/mapa`, `/puntos-de-interes`, `/puntos-de-interes/:slug`, `/casonas`, `/casonas/:slug`, `/recorridos`, `/recorridos/:slug`, `/reportes`, `/guia`.
**Rutas privadas:** `/login`, `/admin` (admin/editor), `/admin/usuarios` (solo admin).

**Motivo:** carga inicial liviana y protección coherente con el backend.

## FD-003 · Servicios centralizados (2026-12-12)

**Decisión:**
- `CatalogService`: CRUD tipado de POI, casonas, rutas, reportes, usuarios y recomendaciones.
- `AuthService`: signals `user`, `accessToken`, `isAdmin`, `isEditor`; login/logout/refresh.
- `GuideService`: chat con `sessionId` persistido en `sessionStorage` (`prj16_guide_session`).
- `ToastService`: notificaciones legibles.
- `auth.interceptor.ts`: agrega Bearer, reintenta una vez tras refresh y desloguea si falla.

**Motivo:** evitar lógica HTTP duplicada y mantener el estado de sesión consistente.

## FD-004 · Mapa Leaflet con pines propios (2026-12-12)

**Decisión:** `shared/map-view.component.ts` encapsula Leaflet, usa `divIcon` con la paleta del sitio y acepta marcadores de tipo `poi`, `house`, `report`, `stop`. Los cambios de entrada se reflejan con `effect()` y se limpian en `ngOnDestroy`.

**Motivo:** los pines por defecto de Leaflet rompen la identidad visual y no distinguen capas.

**Consecuencia:** mapas reutilizados en inicio, mapa, detalle, recorrido y reportes.

## FD-005 · Editor administrativo en drawer (2026-12-12)

**Decisión:** el panel admin usa pestañas (`overview`, `content`, `reports`, `users`) y un drawer lateral para crear/editar fichas. El constructor de recorridos permite seleccionar y reordenar paradas del catálogo.

**Motivo:** mantener el contexto de la tabla sin navegar a otra página.

**Consecuencia:** `admin-content.component.ts` maneja un formulario único adaptado por entidad; `admin-reports` gestiona estado y notas; `admin-users` crea cuentas y cambia roles.

## FD-006 · Estados vacíos y skeletons (2026-12-12)

**Decisión:** cada listado muestra skeleton durante la carga, estado vacío con acción sugerida y toasts para errores.

**Motivo:** la evaluación revisa UX y manejo de errores legibles.

## FD-007 · Build hacia `backend/public` (2026-12-12)

**Decisión:** `angular.json` define `outputPath: { base: "../backend/public", browser: "" }`, de modo que `npm run build` deja `index.html` y assets en la raíz de `backend/public`.

**Motivo:** Express sirve la SPA compilada con fallback `/*path`; un solo artefacto de despliegue.

**Consecuencia:** no se versiona el build; se regenera antes de empaquetar o desplegar.

## Bitácora

- 2026-12-12 frontend Deshabilitada la descarga/inlining de Google Fonts en producción en `angular.json` y actualizado `package-lock.json`; `npm run build` hacia `backend/public` y `npm test` (2/2) en verde.

# Matriz de entregables

**Proyecto:** prj16 · Coro Patrimonial Inteligente
**Fecha:** 2026-12-12

| # | Entregable | Ubicación | Estado |
|---|---|---|---|
| 1 | Código backend (API REST + Socket.IO) | `backend/` | Completo |
| 2 | Código frontend (Angular 22) | `frontend/` | Completo |
| 3 | App móvil Kotlin | `mobile/` | Línea futura (sin código) |
| 4 | Contexto de negocio y reglas | `context/` | Completo |
| 5 | Contrato de API | `context/api_contracts.md` | Completo |
| 6 | Documento principal | `docs/documento_principal.md` | Completo |
| 7 | Requerimientos y casos de uso | `docs/requerimientos_casos_de_uso.md` | Completo |
| 8 | Arquitectura y modelo de datos | `docs/arquitectura_modelo_datos.md`, `infra-docs/` | Completo |
| 9 | Manual de instalación | `docs/manual_instalacion.md` | Completo |
| 10 | Planificación y riesgos | `docs/planificacion_riesgos.md` | Completo |
| 11 | Estudio e investigación | `docs/estudio_investigacion.md` | Completo |
| 12 | Guía de despliegue | `docs/despliegue_render.md`, `infra-docs/04-despliegue.md` | Completo |
| 13 | Pruebas backend | `backend/tests/`, `docs/evidencias/` | 28/28 |
| 14 | Pruebas frontend | `frontend/src/app/app.spec.ts` | 2/2 |
| 15 | Build de producción | `backend/public/` | Generado |
| 16 | Colección Postman | `docs/postman/` | Actualizada |
| 17 | Colección Bruno local | `backend/bruno/` | Actualizada |
| 18 | CI | `.github/workflows/backend-tests.yml` | Activo |
| 19 | Blueprint de despliegue | `render.yaml` | Actualizado |
| 20 | Paquete de entrega | `dist-entrega/prj16-coro-patrimonial-ia.zip` | Generado |
| 21 | Protocolo de agentes | `AGENTS.md`, `MEMORY.md`, `opencode.json`, `.opencode/` | Completo |
| 22 | Infra documentación numerada | `infra-docs/01…07` | Completo |

## Verificación del paquete

- Raíz del ZIP: `prj16-coro-patrimonial-ia/`.
- `backend/` en el primer nivel.
- Sin `projects/`, `node_modules` ni `.env`.
- Incluye `backend/public/index.html` compilado.

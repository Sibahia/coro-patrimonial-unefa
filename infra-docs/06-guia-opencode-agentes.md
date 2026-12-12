# 06 — Guía de OpenCode y Agentes (`opencode.json` y `.opencode/`)

## Estructura OpenCode del Proyecto

- **`opencode.json`:** Declara la configuración raíz del proyecto `prj16-coro-patrimonial-ia`, las instrucciones cargadas automáticamente (`AGENTS.md`, `MEMORY.md`, `.opencode/instructions.md`, `context/*`) y los perfiles de agentes.
- **`.opencode/agents/`:**
  - `architect.md` (Modo `PLAN`, solo lectura)
  - `backend-dev.md` (Node 26 ESM + Express 5 + Mongoose + Zod)
  - `frontend-dev.md` (Angular 22 + Signals + Leaflet)
  - `qa-devops.md` (Tests `node --test`, seguridad y PM2)

## Flujo Recomendado

1. Iniciar con `@architect` en modo `PLAN` para validar alcance y modelos antes de tocar código.
2. Delegar cambios de API a `@backend-dev` y verificar cobertura con `@qa-devops` ejecutando `npm test` en `backend/`.
3. Registrar cualquier decisión o error resuelto en `memory/backend.md`, `memory/architecture_decisions.md` y `memory/error_solutions.md`.

# MEMORY.md — Memoria Persistente del Proyecto (`prj16-coro-patrimonial-ia`)

Este archivo centraliza la memoria viva del proyecto **FalconnSync / Coro Patrimonial Inteligente** para que OpenCode y cualquier agente de IA mantengan continuidad técnica entre sesiones.

## Mapa de Memoria Técnica

| Archivo | Propósito | Estado |
|---|---|---|
| [memory/backend.md](./memory/backend.md) | Arquitectura, modelos, puerto `18516`, BD `db_prj16_coro_patrimonial`, Zod, Socket.IO y Telegram MCP | Actualizado |
| [memory/frontend.md](./memory/frontend.md) | Especificación Angular 22 (Standalone + Signals), Leaflet.js, paleta Adobe/Teja y vistas Coro 360 | Actualizado |
| [memory/architecture_decisions.md](./memory/architecture_decisions.md) | Registro histórico de decisiones de diseño (AD-001 en adelante) | Actualizado |
| [memory/error_solutions.md](./memory/error_solutions.md) | Registro de incidentes, causas raíz y parches verificados | Actualizado |

## Reglas de Oro del Proyecto

1. **Puerto y Base de Datos:** Siempre `PORT=18516` y `db_prj16_coro_patrimonial`.
2. **Estructura:** `prj16-coro-patrimonial-ia/backend/` en la raíz (sin carpeta intermedia `projects/`).
3. **Borrado Lógico Uniforme:** Todos los 8 modelos usan `status: Boolean` (`default: true`), separado de `publicationStatus`, `conservationStatus`, `incidentStatus` y `eventStatus`.
4. **Validación:** Exclusivamente con **Zod** (`backend/middlewares/validators.js`).
5. **Runtime:** Node.js `>= 26` ESM (`"type": "module"`).

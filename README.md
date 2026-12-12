# FalconnSync / Coro Patrimonial Inteligente (`prj16-coro-patrimonial-ia`)

Plataforma Full Stack georreferenciada e inteligente para la preservación digital, guía turística interactiva y reporte ciudadano de incidencias en el **Centro Histórico de Santa Ana de Coro y Puerto de La Vela** (Patrimonio Mundial UNESCO, Estado Falcón, Venezuela).

## Correspondencia con el Proyecto Asignado

Este repositorio ha sido reorientado y estructurado específicamente para el proyecto **N° 16 — FalconnSync / Coro Patrimonial Inteligente (Coro 360)**:
- **Carpeta raíz / ZIP:** `prj16-coro-patrimonial-ia/` con `backend/` directamente en la raíz.
- **Puerto oficial:** `18516`
- **Base de datos MongoDB:** `db_prj16_coro_patrimonial`
- **Runtime:** Node.js `>= 26` (ESM `"type": "module"`), Express `5.1`, Mongoose `8.18`, **Zod** para validación de esquemas, Socket.IO `4.8` y conector MCP de alertas por Telegram.

## Los 8 Modelos del Dominio

| # | Modelo | Carpeta API | Propósito | Borrado lógico | Estado funcional separado |
|---|---|---|---|---|---|
| 1 | `User` | `backend/api/users` | Usuarios (`admin`, `editor`, `guide`, `citizen`) | `status: Boolean` | — |
| 2 | `RefreshToken` | `backend/api/auth` | Sesiones JWT y rotación segura | `status: Boolean` | `revokedAt` |
| 3 | `Asset` | `backend/api/uploads` | Imágenes, audioguías, documentos y APKs | `status: Boolean` | — |
| 4 | `Monument` | `backend/api/monuments` | Casonas coloniales y monumentos | `status: Boolean` | `conservationStatus`, `publicationStatus` |
| 5 | `PointOfInterest` | `backend/api/pois` | Puntos de interés, plazas, posadas y comercios | `status: Boolean` | `publicationStatus` |
| 6 | `TourRoute` | `backend/api/tours` | Recorridos peatonales con waypoints GPS | `status: Boolean` | `publicationStatus` |
| 7 | `Incident` | `backend/api/incidents` | Reportes ciudadanos de deterioro + Socket.IO + Telegram | `status: Boolean` | `incidentStatus`, `severity` |
| 8 | `Event` | `backend/api/events` | Agenda de visitas guiadas y actividades | `status: Boolean` | `eventStatus` |

Además, el endpoint `/api/guide/summary` consolida monumentos, puntos de interés, recorridos y eventos publicados para la vista de Guía Turístico y el Agente de IA.

## Requisitos y Ejecución del Backend

- **Node.js `>= 26`** (ver `.nvmrc`) y **npm `>= 11`**.
- **MongoDB** local o Atlas (o modo en memoria sin instalación previa).

```bash
cd backend
cp .env.example .env      # PORT=18516 y MONGO_URI=mongodb://127.0.0.1:27017/db_prj16_coro_patrimonial
npm install
npm run seed              # Siembra usuarios, 5 monumentos de Coro, POIs, recorrido, incidencia y evento
npm run dev               # Servidor en http://localhost:18516
```

### Modo rápido sin MongoDB instalado

```bash
cd backend
npm run dev:memory        # Levanta MongoDB en memoria + semillas en http://127.0.0.1:18516
```

### Pruebas automatizadas

```bash
cd backend
npm test
npm run test:coverage
```

## Estructura de Documentación e OpenCode

- [AGENTS.md](./AGENTS.md) — Reglas maestras multi-agente.
- [MEMORY.md](./MEMORY.md) — Índice de memoria persistente (`memory/backend.md`, `memory/frontend.md`, `memory/architecture_decisions.md`, `memory/error_solutions.md`).
- [opencode.json](./opencode.json) y [.opencode/](./.opencode) — Configuración de OpenCode y agentes especializados.
- [context/](./context) — Contexto del sistema, reglas de negocio y contratos de API.
- [skills/](./skills) — Guías metodológicas por especialidad.
- [infra-docs/](./infra-docs) — Documentación técnica numerada (`01` a `06`).

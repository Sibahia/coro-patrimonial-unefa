# AGENTS.md — Protocolo Estándar y Arquitectura Multi-Agente (`prj16-coro-patrimonial-ia`)

Este documento es la **Guía Maestra** para agentes de IA (OpenCode en modos `PLAN` y `BUILD`, Claude, Antigravity) y desarrolladores del proyecto **FalconnSync / Coro Patrimonial Inteligente (Coro 360)** — Código de proyecto **`prj16-coro-patrimonial-ia`**.

---

## 1. Correspondencia con el Proyecto Asignado

- **Nombre oficial:** FalconnSync / Coro Patrimonial Inteligente (Coro 360)
- **Propósito:** Plataforma turística, patrimonial y de preservación ciudadana para el **Centro Histórico de Santa Ana de Coro y Puerto de La Vela** (Patrimonio Mundial UNESCO desde 1993), orientada a:
  1. **Mapa interactivo de casonas y monumentos** (`Monument`).
  2. **Puntos de interés turístico y comercios/posadas aliados** (`PointOfInterest`).
  3. **Recorridos peatonales y rutas guiadas** (`TourRoute`).
  4. **Reportes ciudadanos de deterioro con GPS, foto y alertas en tiempo real** (`Incident` + Socket.IO + Telegram MCP).
  5. **Guía turístico, agenda cultural y contexto para Agente IA** (`Event` + `/api/guide/summary`).
- **Parámetros obligatorios de infraestructura:**
  - **Carpeta raíz del proyecto / ZIP:** `prj16-coro-patrimonial-ia/` (con `backend/` directamente en la raíz).
  - **Puerto del Backend:** `18516`
  - **Base de datos MongoDB:** `db_prj16_coro_patrimonial`
  - **Runtime:** Node.js `>= 26` ESM (`"type": "module"`), Express `5.x`, Mongoose `8.x`, **Zod** para validaciones, Socket.IO `4.x`.

---

## 2. Estructura de Carpetas

```text
prj16-coro-patrimonial-ia/
├── AGENTS.md                   # Guía maestra y protocolo multi-agente
├── README.md                   # Documentación general y ejecución
├── MEMORY.md                   # Índice maestro de memoria persistente
├── opencode.json               # Configuración de OpenCode (agentes, instrucciones, permisos)
├── .opencode/                  # Agentes especializados y reglas para OpenCode
│   ├── agents/
│   │   ├── architect.md
│   │   ├── backend-dev.md
│   │   ├── frontend-dev.md
│   │   └── qa-devops.md
│   └── instructions.md
├── context/                    # Contexto de negocio, reglas RBAC y contratos REST/WS
│   ├── system_context.md
│   ├── business_rules.md
│   └── api_contracts.md
├── skills/                     # Manuales metodológicos ("Saber Hacer")
├── memory/                     # Memoria técnica viva por capa
│   ├── backend.md
│   ├── frontend.md
│   ├── architecture_decisions.md
│   └── error_solutions.md
├── infra-docs/                 # Documentación técnica de infraestructura numerada
│   ├── 01-arquitectura-sistema.md
│   ├── 02-modelo-datos-mongodb.md
│   ├── 03-api-rest-websockets.md
│   ├── 04-seguridad-validaciones-zod.md
│   ├── 05-despliegue-entornos.md
│   └── 06-guia-opencode-agentes.md
├── backend/                    # API REST + Socket.IO + MCP Telegram (en raíz)
├── frontend/                   # (Siguiente sprint) SPA Angular 22 + Leaflet.js
└── mobile/                     # (Siguiente sprint) App Kotlin Nativo Android
```

---

## 3. Reglas Obligatorias de Modelado y Validación (Backend)

1. **Los 8 modelos oficiales** (`User`, `RefreshToken`, `Asset`, `Monument`, `PointOfInterest`, `TourRoute`, `Incident`, `Event`):
   - Todos deben incluir **`status: { type: Boolean, default: true }`** como campo único de **borrado lógico**. Las consultas activas filtran `{ status: true }` y `DELETE` asigna `{ status: false }`.
   - **Separación estricta de estados de negocio:**
     - `Monument`, `PointOfInterest`, `TourRoute` → `publicationStatus` (`draft` | `published` | `archived`)
     - `Monument` → `conservationStatus` (`Excelente` | `Regular` | `Deteriorado` | `Critico`)
     - `Incident` → `incidentStatus` (`Registrada` | `En Inspección` | `En Restauración` | `Resuelta`)
     - `Event` → `eventStatus` (`draft` | `published` | `finished` | `cancelled`)
   - Todos los schemas deben declarar **`{ timestamps: true }`** e **índices explícitos** (`schema.index(...)`).
2. **Validación con Zod:** Toda entrada HTTP (`req.body`, `req.params`) se valida con esquemas Zod en `backend/middlewares/validators.js` y sanitización NoSQL previa (`sanitizeNoSql`).
3. **Contrato estándar de respuestas:**
   - Éxito: `{ ok: true, data }`
   - Error: `{ ok: false, error: { code, message, details? } }`

---

## 4. Protocolo OpenCode (`PLAN` y `BUILD`)

1. **Antes de escribir código (`PLAN`):** Leer `MEMORY.md`, `/context/*`, `/memory/backend.md` (o `frontend.md`) y la skill correspondiente en `/skills/`.
2. **Durante ejecución (`BUILD`):** Aplicar validaciones Zod, borrado lógico con `status: Boolean`, tests automatizados (`npm test`) y actualizar `/memory/` ante cualquier decisión o bug resuelto.

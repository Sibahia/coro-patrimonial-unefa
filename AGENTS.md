# AGENTS.md · Protocolo de trabajo del proyecto Coro Patrimonial Inteligente

Este documento es la guía maestra para agentes de IA y desarrolladores que trabajen en **prj16 · Coro Patrimonial Inteligente (FalconnSync)**. Define arquitectura, convenciones, flujo de trabajo, memoria persistente y empaquetado de entrega.

---

## 1. Contexto del proyecto

- **Dominio**: patrimonio cultural del Centro Histórico de Coro (UNESCO), Venezuela.
- **Producto**: plataforma web con mapa, casonas, recorridos, reportes ciudadanos y guía turístico con IA.
- **Entrega**: `prj16-coro-patrimonial-ia/` con `backend/` en la raíz del paquete (no `projects/backend`).
- **Puerto**: `18516`. **Base de datos**: `db_prj16_coro_patrimonial`.

La revisión académica y este protocolo prevalecen sobre cualquier layout heredado de `docs/insumos/`.

---

## 2. Estructura obligatoria

```text
/
├── AGENTS.md
├── MEMORY.md
├── README.md
├── opencode.json
├── .opencode/
├── context/            # system_context, business_rules, api_contracts
├── infra-docs/         # documentación técnica numerada
├── memory/             # architecture, backend, frontend, error_solutions
├── docs/               # documento académico, requerimientos, insumos, evidencias
├── backend/
│   ├── api/<módulo>/{model,controller,routes}.js
│   ├── bin/server.js
│   ├── databases/
│   ├── helpers/
│   ├── middlewares/
│   ├── scripts/{seeders,local-api-server.js}
│   ├── validators/
│   ├── tests/
│   ├── uploads/
│   └── public/         # build de Angular
├── frontend/           # Angular 22 Standalone + Signals
└── mobile/             # Kotlin
```

---

## 3. Reglas de arquitectura

### Backend
- Node.js **26+** con `"type": "module"` y `engines.node >= 26`.
- Express **5**, rutas modulares montadas en `/api/<módulo>`.
- **Zod** es el único validador de entrada (`middlewares/validate.js`). No usar `express-validator`.
- Mongoose: cada esquema declara `timestamps: true` e índices explícitos.
- Todo modelo incluye `status: Boolean` (default `true`) para borrado lógico.
  - `publicationStatus` solo en `PointOfInterest`, `HeritageHouse`, `TourRoute`.
  - `reportStatus` solo en `CitizenReport`.
- CRUD genérico en `helpers/crud.js`: lectura pública solo de `status: true` y `publicationStatus: 'published'`; las mutaciones exigen JWT y rol.
- Los endpoints públicos de detalle aceptan **ObjectId o slug**; las mutaciones exigen ObjectId.
- Respuestas con envelope `{ ok, data }` y errores legibles `{ ok: false, error: { code, message, details? } }`.
- El guía funciona sin proveedor externo; `GUIDE_LLM_API_KEY` es opcional y nunca obligatorio.

### Frontend
- Angular **22** Standalone, `inject()`, Signals (`signal`, `computed`), control flow `@if/@for`.
- Rutas lazy con `loadComponent`; guards funcionales.
- `AuthService` con signals; interceptor con refresh de token y encolado de reintentos.
- `CatalogService` centraliza el CRUD tipado; los componentes no llaman `HttpClient` directo salvo servicios.
- Errores siempre traducidos a mensajes legibles en toasts.
- Diseño: paleta terracota/ocre/crema, tipografía display serif (Fraunces) + Inter, tarjetas editoriales, mapa Leaflet con pines `divIcon`.

---

## 4. Flujo PLAN → BUILD

1. **PLAN**: leer `context/` y la skill correspondiente en `skills/` antes de proponer código.
2. **BUILD**: aplicar patrones del proyecto, sin introducir dependencias nuevas sin justificar.
3. **VERIFY**: ejecutar pruebas backend, build frontend y health check.
4. **MEMORY**: registrar decisiones en `memory/` y errores/soluciones en `memory/error_solutions.md`.

Skills relevantes: `Backend_Architecture_CRUD.md`, `Frontend_Angular22_Skills.md`, `Authentication_Security_Skill.md`, `Error_Handling_Human_UX_Skill.md`, `Testing_Deployment_Skills.md`, `UI_UX_Design_System.md`.

---

## 5. Comandos de verificación

```powershell
# Backend
cd backend
npm test
npm run test:coverage

# Frontend
cd frontend
npm run build
npm test

# Entrega
npm run package
```

Con `fnm` en Windows:

```powershell
fnm exec --using=26 -- node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" test
```

---

## 6. Memoria persistente

Es obligatorio actualizar:

- `MEMORY.md` — índice y estado actual.
- `memory/backend.md` — decisiones de modelos, CRUD, guía, seguridad.
- `memory/frontend.md` — decisiones de UI, rutas, servicios, estilos.
- `memory/error_solutions.md` — cada bug relevante con síntoma, causa y solución.

Una decisión sin registro se considera incompleta.

---

## 7. Seguridad

- JWT de acceso corto + refresh token rotativo en cookie httpOnly.
- Contraseñas con bcryptjs; nunca se devuelve `passwordHash`.
- `helmet`, CORS con lista blanca y rate limit en `/api`.
- Validación Zod en body y params.
- Uploads con extensión y tamaño controlados; nombres aleatorios.
- `.env` jamás se versiona; `.env.example` documenta las variables.

---

## 8. Empaquetado de entrega

`npm run package` en la raíz:

1. Limpia `dist-entrega/`.
2. Copia el proyecto a `dist-entrega/prj16-coro-patrimonial-ia/`.
3. Excluye `node_modules`, `.env`, `.git`, `dist`, `coverage`, logs y uploads dinámicos.
4. Genera `prj16-coro-patrimonial-ia.zip`.
5. Verifica que `backend/` esté en la raíz del paquete.

Nunca se debe entregar `projects/backend` ni un ZIP con una carpeta intermedia adicional.

---

## 9. Convenciones

- Código e identificadores en inglés; UI y documentación en español.
- Nombres de archivos backend en `kebab-case` para módulos y `camelCase` para helpers.
- Componentes Angular con sufijo `.component.ts`; servicios `.service.ts`.
- Commits claros en español, en imperativo.

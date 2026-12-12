# Guía del Estudiante: Estructura, Stack y Evaluación (`suite-unefa-2027`)

- **Institución:** UNEFA - Núcleo Falcón, Sede Coro (Ingeniería de Sistemas)
- **Asignatura:** Inteligencia Artificial (`ESI-31153`)
- **Docente:** Ing. Leonel Antonio Córdova
- **Secciones:** IA-1 (`08S-2612-D1`), IA-2 (`08S-2612-D2`)
- **Stack Tecnológico:** Node 26 (ESM), Express 5, Zod, Mongoose, Socket.IO, Angular 22, Kotlin (MVVM)
- **Ecosistema:** 20 proyectos independientes (Puertos `18501` - `18520`)
- **Entrega Proyecto 1:** Sábado 12/12/2026 11:59 pm

> **Principio fundamental:** Tu proyecto no vive solo; vive dentro de una suite de 20 proyectos con puerto, base de datos y subdominio propios. *"La raíz gobierna; el proyecto ejecuta. Y tu proyecto se defiende solo."*

---

## 1. Filosofía y Forma de Trabajo

### La Regla que Ordena Todo
1. **El modelo propone:** Predice texto, no calcula y no conoce tu base de datos.
2. **Zod valida:** Entrada y salida mediante contrato explícito.
3. **El código decide:** Calcula, guarda, responde y registra el error.

### Uso de OpenCode e IA
* **No es "pedirle código a la IA":** Usas OpenCode como compañero de ingeniería dándole contexto, reglas y memoria, y revisando lo que produce.
* **No entregas la suite:** Entregas únicamente tu carpeta `prjNN-slug-ia`. La suite completa es del docente.
* **No eliges puerto:** El puerto, la base de datos y el subdominio ya están reservados en `MEMORY.md`. Cambiarlos es falta de arquitectura.
* **Uso responsable:** Debes entender y poder explicar cada línea de código entregada (por qué existe cada carpeta, qué hace cada endpoint/esquema Zod, por qué usas ese puerto, qué pasa si la IA falla, y por qué las API keys no están en Angular).

---

## 2. Arquitectura del Ecosistema (`suite-unefa-2027`)

El sistema opera bajo dos niveles estrictamente separados:

1. **Nivel Raíz / Gobernanza (`suite-unefa-2027/`):**
   * Contiene `AGENTS.md` (constitución), `MEMORY.md` (índice de puertos y bases), `opencode.json` (configuración global), `projects.json`, `infra-docs/`, `.opencode/` (agentes supervisores) y `scripts/` (`build-index.mjs`, `validar-puertos.mjs`).
   * **Prohibido:** Escribir código de aplicación, modelos, componentes o `node_modules` en la raíz.
2. **Nivel Proyecto / Ejecución (`prjNN-slug-ia/`):**
   * Es **autocontenido**: tiene su propio Git, base de datos `db_prjNN_slug`, puerto `185NN`, subdominio `<slug>.atd-latam.com`, `memory/`, `.opencode/` e `infra-docs/`.
   * **Regla de Aislamiento:** Ningún proyecto importa código de otro ni comparte base de datos o `node_modules`. Si dos proyectos comparten base, puerto o código, ambos quedan fuera de la arquitectura.

---

## 3. Tabla Maestra de Puertos y Bases Reservados

* **Subdominio:** `<slug>.atd-latam.com`
* **Paquete Kotlin:** `ve.edu.unefa.<slugsin-guiones>`

| N.° | Carpeta (`prjNN-slug-ia`) | Puerto | Base de Datos | Dominio Funcional |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `prj01-unefa-ia` | `18501` | `db_prj01_unefa_ia` | Control de estudios, prelaciones y biblioteca académica |
| **02** | `prj02-unefa2-ia` | `18502` | `db_prj02_unefa2_ia` | Auditoría metodológica TEG, pasantías y 120 horas comunitarias |
| **03** | `prj03-falcon-water-ia` | `18503` | `db_prj03_falcon_water` | Ciclos de bombeo hídrico, embalses y reporte de fugas GPS |
| **04** | `prj04-coro-salud-ia` | `18504` | `db_prj04_coro_salud` | Red ambulatoria de Coro, insumos y radar epidemiológico |
| **05** | `prj05-telemed-falcon-ia` | `18505` | `db_prj05_telemed_falcon` | Telemedicina rural y triaje clínico preventivo asistido |
| **06** | `prj06-logistica-isp-ia` | `18506` | `db_prj06_logistica_isp` | Suministros de fibra óptica (OLT/ONU), almacén y cuadrillas |
| **07** | `prj07-solar-paraguana-ia` | `18507` | `db_prj07_solar_paraguana` | Dimensionamiento fotovoltaico y consumo energético en Paraguaná |
| **08** | `prj08-control-inventario-ia` | `18508` | `db_prj08_control_inventario` | Gestión inteligente de stock, reposición y alertas críticas |
| **09** | `prj09-seguridad-falcon-ia` | `18509` | `db_prj09_seguridad_falcon` | Alertas vecinales georreferenciadas y cuadrantes preventivos |
| **10** | `prj10-educoro-ia` | `18510` | `db_prj10_educoro` | Tutoría pedagógica adaptativa y evaluación estudiantil |
| **11** | `prj11-pymeplus-ia` | `18511` | `db_prj11_pymeplus` | Facturación, cierre de caja y analítica comercial para PyMEs |
| **12** | `prj12-investiga-falcon-ia` | `18512` | `db_prj12_investiga_falcon` | Repositorio semántico de investigación científica regional |
| **13** | `prj13-agro-falcon-ia` | `18513` | `db_prj13_agro_falcon` | Diagnóstico de plagas y optimización de riego en la sierra |
| **14** | `prj14-playas-falcon-ia` | `18514` | `db_prj14_playas_falcon` | Guía turística inteligente y disponibilidad en Adícora/Morrocoy |
| **15** | `prj15-energia-falcon-ia` | `18515` | `db_prj15_energia_falcon` | Monitoreo de circuitos eléctricos y reporte georreferenciado |
| **16** | `prj16-coro-patrimonial-ia` | `18516` | `db_prj16_coro_patrimonial` | Conservación arquitectónica y catálogo del casco histórico |
| **17** | `prj17-coro-360-ia` | `18517` | `db_prj17_coro_360` | Rutas culturales interactivas y guía ciudadana geolocalizada |
| **18** | `prj18-flotas-coro-ia` | `18518` | `db_prj18_flotas_coro` | Transporte urbano Coro-La Vela y telemetría GPS de unidades |
| **19** | `prj19-ambiente-falcon-ia` | `18519` | `db_prj19_ambiente_falcon` | Vigilancia ecológica y zonas protegidas (Médanos de Coro) |
| **20** | `prj20-salar-sync-ia` | `18520` | `db_prj20_salar_sync` | Logística y cadena de producción de sal en Las Cujíes y Las Cumaraguas |

---

## 4. Estructura Obligatoria de Carpetas

Todos los proyectos deben respetar exactamente este árbol de directorios. El archivo `.zip` de entrega debe abrir directamente en `prjNN-slug-ia/` sin archivos sueltos en la raíz.

```text
prjNN-slug-ia/
├── README.md
├── AGENTS.md
├── MEMORY.md
├── opencode.json
├── .gitignore
├── memory/
│   ├── backend.md
│   ├── frontend.md
│   └── mobile.md
├── .opencode/
│   ├── agents/
│   ├── commands/
│   ├── plugins/
│   └── skills/
├── infra-docs/
│   ├── README.md
│   ├── 00-global/           # Arquitectura, modelo de datos, diagramas
│   ├── 01-servidor/nginx-pm2/ # nginx.conf, ecosystem, deploy.sh
│   ├── 02-deploy-local/     # build, verify-public
│   ├── 03-manuales-usuario/
│   ├── 04-operacion/
│   ├── assets/
│   ├── _backups/
│   ├── _patches/
│   └── otros/
├── backend/
│   ├── .env                 # SOLO LOCAL (No incluir en ZIP ni Git)
│   ├── .env.example
│   ├── .env.prod
│   ├── .env.test
│   ├── app.js
│   ├── bin/
│   │   └── server.js
│   ├── api/
│   │   ├── index.js
│   │   ├── auth/
│   │   ├── users/
│   │   ├── health/
│   │   ├── uploads/
│   │   ├── projects/
│   │   └── <dominio>/       # Modelos, controladores, rutas y esquemas Zod del proyecto
│   ├── config/
│   │   └── env.js
│   ├── databases/
│   │   └── mongoDb/
│   │       └── connection.js
│   ├── helpers/
│   ├── middlewares/
│   ├── microservices/
│   ├── uploads/
│   │   └── .keep
│   ├── seed/
│   ├── tests/
│   ├── cronjobs/
│   ├── backups/
│   ├── public/
│   │   └── assets/
│   ├── ecosystem.config.cjs
│   ├── package.json
│   └── README.md
├── frontend/
└── mobile/
```

### Reglas de Empaquetado (ZIP) y Correcciones Comunes
* **Excluidos del ZIP:** `node_modules/`, `.env` (real), `dist/`, `build/`, `.angular/`, `.git/`, `.apk`, `.jks`, videos o bases de datos locales pesadas.
* **Migración si tienes otra estructura:**
  * Código en `backend/src/` $\rightarrow$ Mover a `backend/api/<dominio>/`.
  * `index.js` suelto en raíz $\rightarrow$ Mover a `backend/app.js`.
  * Sin modelos $\rightarrow$ Crear `api/<dominio>/<entidad>.model.js`.

---

## 5. Artefactos de Gobernanza, OpenCode y Protocolo de Memoria

### Artefactos Obligatorios
* **`AGENTS.md`:** Propósito, dominio, puerto, base, subdominio, stack, estructura, comandos, reglas y definición de terminado. Se escribe antes de pedir código.
* **`MEMORY.md`:** Estado actual, decisiones fechadas, endpoints, pendientes y próximo paso.
* **`memory/` (`backend.md`, `frontend.md`, `mobile.md`):** Bitácoras por capa.
* **`.opencode/`:**
  * `agents/`: Subagentes (`backend`, `frontend`, `móvil`, `auditor`). Ejemplo: restringir al agente backend a editar solo su capa y registrar en `memory/backend.md`.
  * `commands/`: `test-api`, `check-zod`, `auditar`, `build-public`, `pre-deploy`.
  * `plugins/`: Extensiones locales (ej. `project-guard.ts`).
  * `skills/`: Reglas de negocio y flujo por capa (`SKILL.md`).

### Plantilla de `opencode.json` Local
```json
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": [
    "AGENTS.md",
    "MEMORY.md",
    "memory/backend.md",
    "memory/frontend.md",
    "memory/mobile.md",
    "infra-docs/00-global/ARQUITECTURA.md"
  ],
  "plugins": ["./.opencode/plugins/project-guard.ts"],
  "mcp": {
    "context7": {
      "type": "local",
      "command": ["npx", "-y", "@upstash/context7-mcp"],
      "enabled": true
    },
    "mongodb-local": {
      "type": "local",
      "command": [
        "npx", "-y", "mongodb-mcp-server",
        "--connectionString",
        "mongodb://localhost:27017/db_prjNN_slug"
      ],
      "enabled": false
    }
  },
  "permission": {
    "bash": {
      "rm -rf*": "ask",
      "git commit*": "ask",
      "git push*": "ask"
    },
    "edit": {
      ".env": "deny",
      "**/.env": "deny"
    }
  }
}
```

### Protocolo Estricto de Memoria
* **Antes de tocar código:** Leer `AGENTS.md`, leer el archivo `memory/<capa>.md` correspondiente, y verificar puerto y base en `MEMORY.md`.
* **Después del cambio:** Agregar una viñeta en `## Bitácora` dentro de `memory/<capa>.md`. Sin entrada en `memory/`, **la tarea no se considera terminada**.
* **Formato requerido:** `AAAA-MM-DD <capa> <Qué cambió en una frase verificable + qué falta o qué riesgo queda>`.
  * *Ejemplo:* `2027-01-13 backend Se agregó POST /api/panels con validación Zod, status booleano e índice en code.`

---

## 6. Políticas de Programación y Estándares de Código

1. **Stack Inmutable:**
   * Backend: Node 26 ESM (`"type": "module"` obligatorio; prohibido `require()` y prohibido Python), Express 5, Zod, Mongoose, Socket.IO.
   * Frontend: Angular 22 (Componentes Standalone, sin `NgModules`, estado con `Signals`; prohibido React).
   * Móvil: Kotlin con arquitectura MVVM.
2. **Convenciones de Nombres:**
   * Variables y campos: **Inglés `camelCase`** (Ej. `firstName`, `documentId`, `createdAt`). Prohibido español (`nombre`, `cedula`, `fecha_creacion`).
   * Colecciones MongoDB y rutas API: **Inglés en plural** (Ej. `users`, `/api/orders`).
   * Archivos: **`kebab-case`** (Ej. `chat.service.ts`, `user.model.js`).
3. **Base de Datos (MongoDB / Mongoose):**
   * Todo schema lleva `status: { type: Boolean, default: true, index: true }` y `{ timestamps: true }` (no declarar `createdAt`/`updatedAt` manualmente).
   * **Borrado lógico obligatorio:** Prohibido usar `deleteOne`, `findByIdAndDelete` o `deleteMany` para borrado de negocio. Todas las consultas deben filtrar por `status: true`.
   * Declarar índices en campos de búsqueda (`email`, `code`, `status`), índices `2dsphere` para geolocalización y relaciones explícitas con `ref`.
4. **API, Zod y Manejo de Errores:**
   * Todo endpoint `POST` y `PUT` debe validar entrada con **Zod** antes de interactuar con la base de datos.
   * Códigos HTTP estándar: `400` (validación), `401` (sin sesión), `403` (prohibido), `404` (no existe), `409` (conflicto), `500` (error controlado).
   * Formato de error estándar: `{ "message": "Texto para el usuario", "code": "ERROR_CODE" }`. Nunca exponer stack traces ni cadenas de conexión.
5. **Integración con IA:**
   * API keys exclusivamente en el backend (`.env`).
   * Configurar timeout y máximo **2 reintentos**.
   * Validar entrada y salida de la IA con **Zod**.
   * Registrar prompts/envíos y costos.
   * Si se usa RAG y el score es menor a `0.75`, responder `"sin datos verificados"`.
   * **Privacidad:** Nunca enviar cédulas, notas ni datos médicos sin anonimizar.
6. **Seguridad y Git:**
   * Contraseñas hasheadas con `bcrypt`; sesiones con `JWT` con expiración.
   * Configurar CORS restringido, `Helmet` y `rate-limit`. Validar tipo y tamaño máximo de archivos subidos.
   * Commits atómicos con prefijos convencionales: `feat:`, `fix:`, `docs:`, `refactor:`.
7. **Pruebas Mínimas:**
   * Endpoint principal responde `200` y `400`.
   * Esquema Zod rechaza datos inválidos.
   * El servidor falla al arrancar si falta una variable de entorno crítica.

---

## 7. Schemas Canónicos de Referencia

### `backend/api/users/user.model.js`
```javascript
const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    documentId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'teacher', 'student'], default: 'student' },
    sectionId: { type: ObjectId, ref: 'Section', required: true, index: true },
    status: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'users' }
);

userSchema.index({ documentId: 1, status: 1 });
```

### `backend/api/projects/project.model.js`
> *Nota:* `status` (Boolean) controla el borrado lógico; `projectState` controla el estado académico.

```javascript
const projectSchema = new mongoose.Schema(
  {
    teacherId: { type: ObjectId, ref: 'User', required: true, index: true },
    sectionId: { type: ObjectId, ref: 'Section', required: true, index: true },
    number: { type: Number, required: true, min: 1, max: 8 },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dueDate: { type: Date, default: null },
    weight: { type: Number, default: 20, min: 0, max: 100 },
    projectState: { type: String, enum: ['draft', 'active', 'closed'], default: 'active' },
    status: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'projects' }
);

projectSchema.index({ teacherId: 1, sectionId: 1, number: 1 }, { unique: true });
```

---

## 8. Políticas de Diseño de Interfaz (Web y Móvil)

### Frontend Web (Angular 22 + Bootstrap 5.3)
* **Arquitectura:** Componentes Standalone, sin `NgModules`. Reactividad mediante `signal()`, `computed()` y `effect()`. Consumo de API vía `HttpClient` tomando la URL base de `environment`.
* **Tema:** Modo oscuro de alto contraste por defecto (contraste mínimo **WCAG AA 4.5:1** en texto normal).
* **Paleta de Tokens:**
  * Fondo principal: `#0b0f14`
  * Superficies / Cards: `#161d26`
  * Acento primario: `#2f81f7`
  * Error / Alerta: `#f85149`
  * Texto principal: `#e8eef5`
* **Estados de UI Obligatorios:**
  * *Cargando:* Spinner o skeleton.
  * *Vacío:* Mensaje explicativo + acción (CTA).
  * *Error:* Qué ocurrió + cómo resolverlo.
  * *Éxito:* Confirmación visible.
  * *Deshabilitado:* Indicación clara de por qué no se puede usar.
* **Accesibilidad y UX:** Diseño responsive (móvil, tablet, escritorio), formularios con `<label>` y foco visible, botones con texto descriptivo (no solo iconos) y prevención de doble envío.

### Aplicación Móvil (Kotlin)
* **Arquitectura:** Patrón MVVM estricto (la Vista/UI nunca invoca directamente a Retrofit).
* **Almacenamiento seguro:** Tokens guardados en `EncryptedSharedPreferences`.
* **Asincronía:** Corrutinas manejadas con `viewModelScope`.
* **Permisos:** Justificados por el dominio (GPS, QR, cámara).
* *Nota para P1:* En el Proyecto 1 la carpeta `mobile/` debe existir con su `README.md` y `memory/mobile.md`; el APK compilado se evalúa en cortes posteriores según el alcance.

---

## 9. Evaluación, Cronograma y Proceso de Entrega

### Cronograma de Entregas (20% c/u)
* **Proyecto 1 (Backend + persistencia):** Sábado 12/12/2026
* **Proyecto 2 (Full Stack):** Miércoles 27/01/2027
* **Proyecto 3 (Streaming + automatización):** Miércoles 17/02/2027
* **Proyecto 4 (Final desplegado):** Miércoles 10/03/2027
* *Nota:* Entregas tardías quedan fuera del corte salvo justificación documentada y aprobada por el docente.

### Rúbrica de Evaluación por Corte
| Criterio | P1 Backend | P2 Full Stack | P3 Streaming | P4 Final |
| :--- | :---: | :---: | :---: | :---: |
| **Backend** | 25% | 20% | 20% | 15% |
| **Base de datos** | 25% | 20% | 15% | 10% |
| **Frontend / vistas** | — | 15% | 20% | 10% |
| **Colores y diseño** | — | 10% | — | 5% |
| **Ejecución** | 15% | 15% | 15% | 10% |
| **Fallas** | 10% | 5% | 10% | 10% |
| **Seguridad** | 10% | 5% | 10% | 20% |
| **Validaciones** | 10% | 5% | 5% | 5% |
| **OpenCode** | 5% | 5% | 5% | 10% |
| **Despliegue** | — | — | — | 5% |

* **Revisión automática vs. Docente:** Un script analiza el ZIP (ponderando especialmente schemas 25%, nombres 15%, ejecución 10% y estructura) y propone una nota; el docente revisa, ajusta y publica la nota oficial.
* **Criterio de Ejecución:** Debe instalar dependencias desde cero sin errores, arrancar en el puerto asignado, conectar a su base de datos y compilar frontend/móvil según el alcance. Si no arranca en entorno limpio, no está terminado.
* **Penalizaciones inmediatas:** API keys hardcodeadas, `.env` dentro del ZIP, borrado físico en BD, campos en español, ausencia de `status`, ausencia de `memory/` o puerto incorrecto.

### Pasos para Entregar
1. Verificar el checklist (y ejecutar `node scripts/validar-puertos.mjs` si se tiene la suite local).
2. Comprimir únicamente la carpeta `prjNN-slug-ia/` (sin `node_modules` ni `.env`).
3. Ingresar a `testing.atd-latam.com/unefa-academic`.
4. Subir el archivo en **"Mis Entregas y Tareas"** como **Proyecto Final (Grupal)**.
5. Esperar confirmación, verificar el historial del grupo y guardar el comprobante.
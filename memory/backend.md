# Memoria · Backend

Decisiones y estado del backend (`backend/`). Stack: Node.js 26 ESM, Express 5, Mongoose 8, Zod 4, Socket.IO.

## BD-001 · Reorientación del dominio (2026-12-12)

**Decisión:** sustituir los módulos del coro (`members`, `works`, `events`, `heritage`, `monuments`) por el dominio patrimonial: `points-of-interest`, `heritage-houses`, `tour-routes`, `reports`, `guide`, `recommendations`.

**Motivo:** el proyecto prj16 evalúa interpretación patrimonial, no gestión coral.

**Consecuencia:** los ocho modelos vigentes son `User`, `RefreshToken`, `Asset`, `PointOfInterest`, `HeritageHouse`, `TourRoute`, `CitizenReport`, `GuideConversation`.

## BD-002 · `status` lógico separado de estados de negocio (2026-12-12)

**Decisión:**
- Todos los modelos tienen `status: Boolean` (default `true`).
- `publicationStatus` (`draft` | `published` | `archived`) solo en POI, casonas y rutas.
- `reportStatus` (`pending` | `reviewing` | `resolved` | `rejected`) solo en reportes.

**Motivo:** la corrección académica exige distinguir borrado lógico de publicación y de flujo de atención.

**Consecuencia:** los GET públicos filtran `status: true` + `publicationStatus: 'published'`. El panel admin con JWT puede ver borradores y, con `includeDeleted=1`, la papelera.

## BD-003 · Zod como validador único (2026-12-12)

**Decisión:** eliminar `express-validator` e implementar `validators/*.js` con Zod y `middlewares/validate.js` (`validateBody`, `validateParams`, `validateQuery`).

**Motivo:** una sola fuente de verdad, mensajes claros y coerción de tipos.

**Consecuencia:** los errores de validación devuelven `VALIDATION_ERROR` con `details` por campo.

## BD-004 · CRUD genérico con slug (2026-12-12)

**Decisión:** `helpers/crud.js` implementa listado, detalle, alta, edición, borrado y restauración. El detalle público acepta ObjectId o `slug`; las mutaciones exigen ObjectId.

**Motivo:** URLs legibles (`/api/points-of-interest/casa-de-los-arcos`) sin romper el panel admin.

**Consecuencia:** `lookupParamsSchema` valida el parámetro y el controlador resuelve por `_id` o `slug`.

## BD-005 · Guía turístico híbrido (2026-12-12)

**Decisión:** `api/guide` busca en MongoDB por términos normalizados (sin tildes, stopwords en español), arma contexto con POI, casonas y rutas publicadas y responde con:
1. Proveedor externo si existe `GUIDE_LLM_API_KEY` (endpoint compatible con Chat Completions).
2. Motor local determinista si no hay clave o si el proveedor falla.

**Motivo:** el guía debe funcionar en la evaluación sin credenciales externas y sin inventar datos.

**Consecuencia:** la respuesta incluye `sources` con `entity`, `id`, `title` y `url`; la conversación se persiste en `GuideConversation` con `sessionId`.

## BD-006 · Regla de publicación de recorridos (2026-12-12)

**Decisión:** un recorrido no puede publicarse con menos de dos paradas. La validación se aplica al crear y al actualizar (incluido el cambio de estado).

**Motivo:** un recorrido de una parada no es un itinerario.

**Consecuencia:** los intentos devuelven `VALIDATION_ERROR` con mensaje legible.

## BD-007 · Imágenes de contenido (2026-12-12)

**Decisión:** los endpoints de POI y casonas aceptan `multipart/form-data` con el campo `images` (jpg, jpeg, png, webp). Se guardan en `/uploads/images/` con nombre aleatorio y se agregan al array `images`.

**Motivo:** evitar pérdida de imágenes al editar y mantener nombres no predecibles.

## BD-008 · Pruebas con MongoDB en memoria (2026-12-12)

**Decisión:** `tests/` usa `node:test` + `mongodb-memory-server`; cada archivo levanta su propia base y siembra datos mínimos.

**Motivo:** pruebas reproducibles en CI sin servicios externos.

**Consecuencia:** `npm test` no requiere MongoDB local. Los tests cubren modelos, auth, CRUD, guía, recomendaciones, uploads y sockets.

## Bitácora

- 2026-12-12 backend Corregidos `backend/package.json` (`app.js`, `seed/seed.js`), `backend/ecosystem.config.cjs` (`./app.js`) y el import de conexión en `backend/seed/seed.js`; `npm test` 28/28 en verde.

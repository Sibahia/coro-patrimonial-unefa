# business_rules.md

Reglas de negocio y flujos funcionales de **Coro Patrimonial Inteligente**.

## 1. Entidades y estados

| Entidad | Descripción | Campos clave | Estado de negocio |
|---|---|---|---|
| `User` | Cuenta de acceso | `name`, `email`, `passwordHash`, `role` (`admin`\|`editor`\|`viewer`) | `status` |
| `RefreshToken` | Sesión renovable y revocable | `tokenHash`, `userId`, `expiresAt`, `revokedAt` | `status` |
| `Asset` | Archivo subido | `originalName`, `url`, `mimeType`, `size`, `folder`, `ownerId` | `status` |
| `PointOfInterest` | Lugar de interés | `name`, `slug`, `category`, `location` (GeoJSON), `history`, `visitInfo`, `isFeatured` | `publicationStatus` + `status` |
| `HeritageHouse` | Casona patrimonial | `name`, `slug`, `code`, `heritageLevel`, `architecturalStyle`, `history`, `ownersHistory` | `publicationStatus` + `status` |
| `TourRoute` | Recorrido temático | `name`, `slug`, `theme`, `durationMinutes`, `difficulty`, `stops[]` | `publicationStatus` + `status` |
| `CitizenReport` | Reporte ciudadano | `title`, `description`, `category`, `location`, `reporter`, `priority`, `resolutionNotes` | `reportStatus` + `status` |
| `GuideConversation` | Sesión de chat del guía | `sessionId`, `language`, `messages[]`, `provider` | `status` |

Regla transversal: **`status` es borrado lógico** (default `true`). Nunca se elimina físicamente contenido patrimonial.

## 2. Roles

| Rol | Permisos |
|---|---|
| `admin` | Todo: contenido, reportes, usuarios y publicación |
| `editor` | CRUD de lugares, casonas, rutas y reportes; no gestiona usuarios |
| `viewer` | Lectura autenticada; sin mutaciones |
| Público | Solo contenido `published` y activo; puede crear reportes y usar el guía |

## 3. Reglas de visibilidad

1. Un registro es visible públicamente si `status === true` **y**:
   - `publicationStatus === 'published'` para POI, casonas y rutas.
   - No aplica para reportes (su lectura pública es acotada).
2. El panel admin con JWT puede listar borradores y archivados.
3. Con `includeDeleted=1` (solo admin) se lista la papelera lógica.
4. Las fichas inactivas no se pueden consultar por slug ni por id en endpoints públicos.

## 4. Flujos funcionales

### F1 · Autenticación
1. El admin crea usuarios con `POST /api/auth/register` o mediante el seeder.
2. `POST /api/auth/login` devuelve access token JWT y guarda el refresh token en cookie httpOnly.
3. `POST /api/auth/refresh` rota el refresh token y emite un nuevo access token.
4. `POST /api/auth/logout` revoca el token y limpia la cookie.
5. `GET /api/auth/me` devuelve el perfil sin `passwordHash`.

### F2 · Publicación de un lugar
1. Editor crea un `PointOfInterest` en `publicationStatus=draft`.
2. Completa categoría, descripción, historia, ubicación y etiquetas.
3. Al pasar a `published` aparece en mapa, listado y guía.
4. La baja es lógica: `status=false`, `deletedAt` y deja de ser visible.

### F3 · Casona patrimonial
1. El `code` es único y obligatorio (ej. `CAS-001`).
2. `heritageLevel` solo admite `national`, `regional` o `local`.
3. Se publica con ficha histórica y, opcionalmente, historia de propietarios.
4. El slug se genera automáticamente desde el nombre si no se envía.

### F4 · Recorrido
1. Se compone de paradas (`stops[]`) con `order`, `placeType` (`pointOfInterest`\|`heritageHouse`), `placeId` y `title`.
2. **Regla dura:** un recorrido con `publicationStatus=published` debe tener **al menos 2 paradas**.
3. La validación se aplica al crear y al actualizar, incluido el cambio de estado.
4. El orden de las paradas define el itinerario y el trazado del mapa.

### F5 · Reporte ciudadano
1. Cualquier visitante puede crear un reporte con título, descripción y categoría (`damage`, `cleaning`, `lighting`, `insecurity`, `accessibility`, `other`).
2. Nace en `reportStatus=pending` y `priority=medium`.
3. Editor/admin cambia a `reviewing`, `resolved` o `rejected` y agrega `resolutionNotes`.
4. Al resolverse se registra `resolvedAt` y `resolvedBy`.
5. Los datos personales del reportero no se exponen en listados públicos.

### F6 · Guía turístico
1. `POST /api/guide/chat` recibe `message`, `sessionId?` y `language` (`es`\|`en`).
2. Busca coincidencias en POI, casonas y rutas publicadas.
3. Si `GUIDE_LLM_API_KEY` está configurada, consulta al proveedor externo con el contexto; si falla o no existe, responde con el motor local.
4. Devuelve `reply`, `sources[]`, `provider` y `sessionId`; persiste la conversación.
5. **Nunca** inventa lugares fuera del catálogo.

### F7 · Recomendaciones
1. `GET /api/recommendations?interests=&minutes=` interpreta intereses libres y tiempo disponible.
2. Devuelve lugares, casonas y rutas ordenados por afinidad, con una razón legible.
3. Si no hay coincidencias, usa destacados publicados.

### F8 · Tiempo real
1. Al publicar contenido se emite `content:published` a los clientes conectados.
2. Al crear un reporte se emite `report:created`; al actualizarlo, `report:updated`.

## 5. Validaciones

- **Zod** valida body, params y query en todos los endpoints.
- Emails con formato válido y únicos.
- Contraseñas de mínimo 8 caracteres.
- Coordenadas GeoJSON `[longitud, latitud]` dentro de rango; si son inválidas se descartan.
- Imágenes: `jpg`, `jpeg`, `png`, `webp`; tamaño máximo `UPLOAD_MAX_SIZE_MB`.
- Tags normalizados a minúsculas.

## 6. Errores esperados

| Código | HTTP | Cuándo |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Datos inválidos o regla de negocio incumplida |
| `UNAUTHORIZED` | 401 | Token ausente, inválido o expirado |
| `FORBIDDEN` | 403 | Rol insuficiente |
| `NOT_FOUND` | 404 | Recurso inexistente o inactivo |
| `CONFLICT` | 409 | Email, código o slug duplicado |
| `RATE_LIMITED` | 429 | Demasiadas solicitudes |
| `SERVER_ERROR` | 500 | Fallo interno con mensaje legible |

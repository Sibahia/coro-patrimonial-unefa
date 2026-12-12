# 02 · Modelo de datos

Ocho colecciones MongoDB. Todas incluyen `status: Boolean` (default `true`), `deletedAt`, `createdAt` y `updatedAt`.

## 1. `User`

| Campo | Tipo | Notas |
|---|---|---|
| `name` | String | requerido, máx. 120 |
| `email` | String | único, minúsculas |
| `passwordHash` | String | `select: false`, bcrypt |
| `role` | Enum | `admin` \| `editor` \| `viewer` |
| `status` | Boolean | activo/inactivo |
| `lastLoginAt` | Date | opcional |

Índices: `email` único, `{ status, role }`.

## 2. `RefreshToken`

| Campo | Tipo | Notas |
|---|---|---|
| `tokenHash` | String | hash del token, índice único |
| `userId` | ObjectId | ref `User` |
| `expiresAt` | Date | vencimiento |
| `revokedAt` | Date | revocación |

Índices: `tokenHash` único, `{ userId, revokedAt }`, TTL sobre `expiresAt`.

## 3. `Asset`

| Campo | Tipo | Notas |
|---|---|---|
| `originalName` | String | nombre original |
| `url` | String | ruta pública |
| `mimeType` | String | tipo MIME |
| `size` | Number | bytes |
| `folder` | String | `images`, `documents` |
| `ownerId` | ObjectId | ref `User` |

Índices: `{ folder, createdAt }`, `ownerId`, `url`, `status`.

## 4. `PointOfInterest`

| Campo | Tipo | Notas |
|---|---|---|
| `name` | String | requerido |
| `slug` | String | único, autogenerado |
| `category` | Enum | `plaza`, `iglesia`, `museo`, `monumento`, `teatro`, `mercado`, `otro` |
| `shortDescription` | String | máx. 280 |
| `description` / `history` | String | texto largo |
| `location` | GeoJSON Point | `[longitud, latitud]` |
| `images` | [String] | rutas |
| `visitInfo` | Objeto | horarios, precio, contacto |
| `tags` | [String] | minúsculas |
| `publicationStatus` | Enum | `draft` \| `published` \| `archived` |
| `isFeatured` | Boolean | portada |
| `status` | Boolean | borrado lógico |

Índices: `slug` único, texto (`name`, `description`, `history`, `tags`), `{ status, publicationStatus }`, `{ category, status }`, `location` 2dsphere.

## 5. `HeritageHouse`

| Campo | Tipo | Notas |
|---|---|---|
| `name` | String | requerido |
| `slug` | String | único |
| `code` | String | único, mayúsculas (`CAS-001`) |
| `address` | String | |
| `constructionPeriod` | String | |
| `architecturalStyle` | String | |
| `heritageLevel` | Enum | `national` \| `regional` \| `local` |
| `shortDescription`, `history`, `ownersHistory` | String | |
| `facadeImageUrl`, `images` | String / [String] | |
| `location`, `visitInfo`, `tags` | | |
| `publicationStatus`, `isFeatured`, `status` | | |

Índices: `code` único, `slug` único, texto, `{ status, publicationStatus }`, `{ heritageLevel, status }`, `location` 2dsphere.

## 6. `TourRoute`

| Campo | Tipo | Notas |
|---|---|---|
| `name`, `slug`, `description` | | |
| `theme` | Enum | `casonas` \| `religioso` \| `republicano` \| `general` |
| `durationMinutes` | Number | 1–1440 |
| `distanceMeters` | Number | ≥ 0 |
| `difficulty` | Enum | `easy` \| `moderate` \| `demanding` |
| `stops[]` | Subdocumento | `order`, `placeType`, `placeId`, `title`, `notes`, `estimatedMinutes` |
| `images`, `publicationStatus`, `isFeatured`, `status` | | |

**Regla:** `publicationStatus=published` exige al menos **2 paradas**.

Índices: `slug` único, texto, `{ status, publicationStatus }`, `stops.placeId`, `{ theme, status }`.

## 7. `CitizenReport`

| Campo | Tipo | Notas |
|---|---|---|
| `title`, `description` | String | descripción máx. 2000 |
| `category` | Enum | `damage`, `cleaning`, `lighting`, `insecurity`, `accessibility`, `other` |
| `placeType` | Enum | `pointOfInterest`, `heritageHouse`, `other` |
| `placeId` | ObjectId | opcional |
| `location` | GeoJSON Point | |
| `images` | [String] | |
| `reporter` | Objeto | nombre/email/phone; **no se expone en público** |
| `reporterId` | ObjectId | si está autenticado |
| `reportStatus` | Enum | `pending` \| `reviewing` \| `resolved` \| `rejected` |
| `priority` | Enum | `low` \| `medium` \| `high` |
| `resolutionNotes`, `resolvedAt`, `resolvedBy` | | seguimiento |
| `status` | Boolean | borrado lógico |

Índices: `{ status, reportStatus }`, `{ placeType, placeId }`, `createdAt`, `{ category, status }`, `location` 2dsphere.

## 8. `GuideConversation`

| Campo | Tipo | Notas |
|---|---|---|
| `sessionId` | String | único |
| `userId` | ObjectId | opcional |
| `language` | Enum | `es` \| `en` |
| `messages[]` | Subdocumento | `role`, `content`, `sources`, `createdAt` |
| `context` | Objeto | ids de POI, casonas y rutas citadas |
| `provider` | Enum | `local` \| `external` |
| `status` | Boolean | borrado lógico |

Índices: `sessionId` único, `{ userId, createdAt }`, `status`.

## Diagrama de relaciones

```text
User 1──* RefreshToken
User 1──* Asset
User 1──* GuideConversation (opcional)
TourRoute *──* PointOfInterest   (stops.placeId)
TourRoute *──* HeritageHouse     (stops.placeId)
CitizenReport *──1 PointOfInterest | HeritageHouse (placeType + placeId)
```

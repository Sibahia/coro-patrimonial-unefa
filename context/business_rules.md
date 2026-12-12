# business_rules.md — Reglas de Negocio (`prj16-coro-patrimonial-ia`)

## 1. Los 8 Modelos del Dominio

Todos los modelos implementan **`status: Boolean`** (`default: true`) para borrado lógico (`status: false` al eliminar), **`timestamps: true`** e índices explícitos.

| Modelo | Rol en el dominio | Estados funcionales separados |
|---|---|---|
| `User` | Cuentas de acceso (`admin`, `editor`, `guide`, `citizen`) | `status: Boolean` |
| `RefreshToken` | Sesiones renovables con detección de reuso | `status: Boolean`, `revokedAt` |
| `Asset` | Archivos multimedia (`images`, `documents`, `audios`, `apks`) | `status: Boolean` |
| `Monument` | Casonas coloniales y monumentos | `conservationStatus` (`Excelente`\|`Regular`\|`Deteriorado`\|`Critico`), `publicationStatus` (`draft`\|`published`\|`archived`) |
| `PointOfInterest` | Puntos de interés, plazas, museos, posadas, comercios | `publicationStatus` (`draft`\|`published`\|`archived`) |
| `TourRoute` | Recorridos peatonales con paradas y waypoints GPS | `publicationStatus` (`draft`\|`published`\|`archived`) |
| `Incident` | Reportes ciudadanos de deterioro patrimonial | `incidentStatus` (`Registrada`\|`En Inspección`\|`En Restauración`\|`Resuelta`), `severity` (`Baja`\|`Media`\|`Alta`\|`Urgente`) |
| `Event` | Agenda cultural, visitas guiadas y recorridos nocturnos | `eventStatus` (`draft`\|`published`\|`finished`\|`cancelled`) |

## 2. Matriz RBAC

- `admin`: Acceso total, gestión de usuarios (`/api/users`, `/api/auth/register`) y borrado lógico.
- `editor`: CRUD y publicación de `Monument`, `PointOfInterest`, `TourRoute`, `Event`, subida de `Asset` y gestión de `Incident`.
- `guide`: Gestión de `Event`, actualización de estado de `Incident` (inspecciones) y consulta completa.
- `citizen` / anónimo: Consulta de contenido publicado, creación de `Incident` ciudadano (`POST /api/incidents`) y lectura de guía turístico (`/api/guide/summary`).

## 3. Flujo de Estados de Incidencias Patrimoniales

`[Registrada]` → `[En Inspección]` → `[En Restauración]` → `[Resuelta]`

- Al crearse un `Incident` con `severity` en `['Alta', 'Urgente']`, se emite el evento WebSocket `new_incident` y se dispara la alerta automática por Telegram mediante `microservices/notification.service.js`.
- Teléfono venezolano obligatorio en reportes: formato `04XX-XXXXXXX` o `+584XXXXXXXXX` validado con **Zod**.

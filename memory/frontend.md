# memory/frontend.md — Memoria Técnica del Frontend (Coro 360)

## Stack y Estándares Definidos

- **Framework:** Angular `22+` con componentes `standalone: true`, inyección mediante `inject()`, reactividad con Signals (`signal`, `computed`, `effect`) y control flow `@if` / `@for`.
- **UI & Estilos:** Bootstrap `5.3+` + Bootstrap Icons, tipografía `Inter` / `Roboto`.
- **Paleta oficial Coro Patrimonial:**
  - Primario (Adobe / Tapia Colonial): `#7C2D12` / `#A0522D`
  - Secundario (Teja Coriana): `#EA580C`
  - Interacción (Azul Colonial): `#1E3A8A`
  - Alerta (Terracota): `#D97706`
  - Fondo Claro (Caliza): `#F8FAFC`
- **Mapas:** `Leaflet.js` + `OpenStreetMap`, centrado en `(11.4045, -69.6736)` zoom `16`.

## Vistas Planificadas y Contratos de Consumo

1. **`MapViewComponent` (`/mapa`):** Consume `/api/monuments`, `/api/pois`, `/api/tours`, `/api/incidents` y escucha Socket.IO (`new_incident`, `incident:updated`).
2. **`MonumentListComponent` (`/monumentos`):** Catálogo con filtros reactivos en `computed()` y audioguías.
3. **`MonumentDetailComponent` (`/monumentos/:id`):** Ficha histórica, galería, reproductor HTML5 y ubicación en mapa.
4. **`IncidentReportComponent` (`/incidencias`):** Formulario reactivo + captura GPS (`navigator.geolocation`) + envío `multipart/form-data` a `POST /api/incidents`.
5. **`SponsorCardComponent` (`/comercio`):** Puntos de interés aliados (`GET /api/pois?isPartner=true`) con enlace a WhatsApp.
6. **`AdminDashboardComponent` (`/admin`):** Gestión protegida con JWT de monumentos, rutas, eventos e incidencias.

*Nota de integración:* Las peticiones apuntan a `http://localhost:18516/api` en desarrollo y se compilan hacia `backend/public/` en producción.

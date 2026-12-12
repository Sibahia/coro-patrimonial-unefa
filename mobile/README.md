# Mobile · línea futura

La aplicación móvil Kotlin (MVVM + Retrofit) forma parte de la visión del proyecto, pero **no está implementada en esta entrega**. El alcance evaluado se concentra en la plataforma web (backend + frontend) descrita en el `README.md` raíz.

## Alcance previsto

- Consulta del catálogo de lugares, casonas y recorridos.
- Mapa con los mismos datos publicados por la API.
- Notificaciones de nuevos recorridos y reportes.
- Autenticación con los mismos roles del backend.

## Contrato disponible

La API REST ya expone todo lo necesario (`context/api_contracts.md`). La futura app solo consumiría:

- `GET /api/points-of-interest`
- `GET /api/heritage-houses`
- `GET /api/tour-routes`
- `POST /api/reports`
- `POST /api/guide/chat`

## Estado

No hay código fuente Android en esta entrega. Cualquier carpeta de proyecto Android debe crearse aquí cuando se retome la línea móvil.

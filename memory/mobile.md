# Memoria · Mobile (Kotlin MVVM)

Registro técnico de la aplicación móvil planificada en `mobile/` (`ve.edu.unefa.coropatrimonialia`), alineada con la Guía del Estudiante UNEFA 2027.

## Alcance P1 / P2

- En la entrega actual (P1 / Web), `mobile/` incluye únicamente su especificación en [mobile/README.md](../mobile/README.md) y esta memoria técnica, sin APK compilado.
- Arquitectura prevista: **Kotlin Nativo** con patrón **MVVM** estricto, Retrofit2 + OkHttp3, Corrutinas con `viewModelScope`, `EncryptedSharedPreferences` para tokens JWT y Room para caché offline.
- Consumo planificado de la API en puerto `18516`:
  - `GET /api/points-of-interest`
  - `GET /api/heritage-houses`
  - `GET /api/tour-routes`
  - `POST /api/reports` (multipart/form-data + GPS)
  - `POST /api/guide/chat`

## Bitácora

- 2026-12-12 mobile Creado `memory/mobile.md` alineado con la guía UNEFA 2027 y `mobile/README.md`; implementación Kotlin queda reservada para el corte correspondiente.

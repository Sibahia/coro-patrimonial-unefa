# MEMORY.md · Memoria del proyecto Coro Patrimonial Inteligente

Índice de la memoria persistente. Cada decisión relevante debe quedar registrada aquí y en el archivo temático correspondiente.

## Archivos

| Archivo | Contenido |
|---|---|
| [`memory/architecture_decisions.md`](memory/architecture_decisions.md) | Decisiones transversales (stack, seguridad, borrado lógico) |
| [`memory/backend.md`](memory/backend.md) | Modelos, CRUD, guía IA, validación y pruebas |
| [`memory/frontend.md`](memory/frontend.md) | Rutas, servicios, diseño, mapa y experiencia |
| [`memory/mobile.md`](memory/mobile.md) | Alcance futuro Kotlin MVVM y contrato de API |
| [`memory/error_solutions.md`](memory/error_solutions.md) | Errores encontrados, causa y solución |

## Estado actual (2026-12-12)

- Reorientación de dominio completada: se retiraron `members`, `works`, `events`, `heritage` y `monuments`.
- Ocho modelos activos: `User`, `RefreshToken`, `Asset`, `PointOfInterest`, `HeritageHouse`, `TourRoute`, `CitizenReport`, `GuideConversation`.
- Backend con Zod, `status` lógico y endpoints por slug/ObjectId.
- Guía turístico operativo con motor local y proveedor externo opcional.
- Frontend Angular 22 con mapa Leaflet, catálogo, reportes, chat y panel admin.
- Backend: suite `node:test` en verde.
- Frontend: build de producción en verde, salida a `backend/public`.
- Evidencias finales: 28/28 pruebas backend, 2/2 pruebas frontend, health check `200`.
- Paquete generado: `dist-entrega/prj16-coro-patrimonial-ia.zip` con `backend/` en la raíz.
- Documentación reorientada: `context/`, `docs/`, `infra-docs/`, `README.md`, `AGENTS.md`.
- Colecciones Postman y Bruno actualizadas al dominio patrimonial.
- Pendiente operativo: desplegar en Render/Atlas y verificar en producción antes de la entrega final.

## Reglas

1. Registrar toda decisión de arquitectura el mismo día en que se toma.
2. Registrar todo bug relevante con síntoma, causa, solución y verificación.
3. No duplicar contenido: `MEMORY.md` indexa; los archivos temáticos desarrollan.
4. Mantener fechas ISO (`YYYY-MM-DD`) y numeración consecutiva (`AD-00X`, `ES-00X`).

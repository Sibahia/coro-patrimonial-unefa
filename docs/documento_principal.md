# Documento principal del proyecto

**Proyecto:** prj16 · Coro Patrimonial Inteligente (FalconnSync)
**Versión:** 2.0 · **Fecha:** 2026-12-12
**Entrega:** `prj16-coro-patrimonial-ia/` con `backend/` en la raíz

## Resumen ejecutivo

Se desarrolla una plataforma web para interpretar, recorrer y cuidar el patrimonio del Centro Histórico de Coro, declarado Patrimonio Mundial por la UNESCO en 1993. La solución integra un mapa interactivo, fichas de lugares y casonas, recorridos temáticos, reportes ciudadanos y un guía turístico autónomo con inteligencia artificial que responde a partir del conocimiento almacenado en MongoDB.

El backend expone una API REST segura con autenticación JWT y roles, validación con Zod, borrado lógico y comunicación en tiempo real con Socket.IO. El frontend es una SPA Angular 22 con componentes Standalone y Signals, mapa Leaflet y un panel administrativo completo. El guía funciona sin dependencias externas obligatorias: si existe una clave de proveedor LLM, la usa para redactar; si no, responde con el motor local.

## 1. Problema

La información patrimonial de Coro está dispersa en folletos, redes sociales y conocimientos locales no sistematizados. El visitante no sabe qué mirar ni por qué es valioso; el equipo gestor no tiene un canal ordenado para recibir alertas de deterioro; y el material histórico no se reutiliza para generar experiencias guiadas.

## 2. Solución

| Componente | Aporte |
|---|---|
| Mapa interactivo | Ubica lugares, casonas y reportes con capas y filtros |
| Fichas patrimoniales | Historia, estilo, valor patrimonial y datos de visita |
| Recorridos | Itinerarios con paradas ordenadas, duración y dificultad |
| Reportes ciudadanos | Canal público con seguimiento institucional |
| Guía IA | Responde en español o inglés citando fuentes del catálogo |
| Panel admin | Publica contenido, atiende reportes y gestiona usuarios |

## 3. Objetivos

### General
Diseñar e implementar una plataforma web que facilite la interpretación, el recorrido y el cuidado del patrimonio del Centro Histórico de Coro mediante datos estructurados y un guía turístico inteligente.

### Específicos
1. Modelar el dominio patrimonial en MongoDB con ocho colecciones y borrado lógico.
2. Exponer una API REST segura, validada y documentada.
3. Construir una SPA accesible con mapa, catálogo, reportes y chat.
4. Implementar un guía que use MongoDB como fuente de verdad.
5. Automatizar pruebas, build y despliegue.
6. Entregar documentación técnica y académica reproducible.

## 4. Alcance

**Incluye:** mapa, catálogo de lugares y casonas, recorridos, reportes, guía IA, recomendaciones, autenticación con roles, panel administrativo, uploads, sockets y despliegue.

**No incluye:** venta de entradas, realidad aumentada, inventario museístico ni reemplazo de sistemas oficiales.

## 5. Arquitectura

```text
Angular 22 (SPA) ──HTTP/JSON──► Express 5 (Node 26)
        │                            │
        └──Socket.IO─────────────────┤
                                     ├── MongoDB (Mongoose)
                                     ├── Guía IA (local / LLM opcional)
                                     └── /uploads
```

- **Backend:** `backend/`, monolito modular por dominio (`api/<módulo>`).
- **Frontend:** `frontend/`, rutas lazy, servicios centralizados y signals.
- **Base de datos:** `db_prj16_coro_patrimonial`.
- **Puerto local:** `18516`.

Detalle en [`infra-docs/01-arquitectura-general.md`](../infra-docs/01-arquitectura-general.md).

## 6. Modelo de datos

Ocho colecciones con `status`, `deletedAt` y timestamps:

`User`, `RefreshToken`, `Asset`, `PointOfInterest`, `HeritageHouse`, `TourRoute`, `CitizenReport`, `GuideConversation`.

La publicación se controla con `publicationStatus` en contenido y con `reportStatus` en reportes. Detalle en [`infra-docs/02-modelo-datos.md`](../infra-docs/02-modelo-datos.md).

## 7. Guía turístico inteligente

1. Normaliza la pregunta (minúsculas, sin tildes, stopwords).
2. Busca coincidencias en lugares, casonas y rutas publicadas.
3. Construye un contexto acotado con nombres, categorías, descripciones y direcciones.
4. Si `GUIDE_LLM_API_KEY` está configurada, solicita redacción al proveedor; si falla, usa el motor local.
5. Devuelve `reply`, `sources[]`, `provider` y `sessionId`.
6. Persiste la conversación en `GuideConversation`.

El guía nunca inventa lugares: todas las fuentes pertenecen al catálogo publicado.

## 8. Seguridad

- Access token JWT corto + refresh token rotativo en cookie httpOnly.
- Contraseñas con bcryptjs; `passwordHash` nunca se devuelve.
- `helmet`, CORS con lista blanca y rate limit.
- Validación Zod de body, params y query.
- Roles `admin`, `editor`, `viewer`.
- Uploads con extensión y tamaño controlados.

## 9. Pruebas

- Backend: `node:test` + `mongodb-memory-server`, 4 archivos de prueba.
- Frontend: Vitest sobre utilidades y build de producción.
- CI: GitHub Actions con Node 26.
- Evidencias en `docs/evidencias/`.

## 10. Despliegue

- `npm run build` del frontend escribe en `backend/public`.
- PM2 o Render ejecutan `backend/` con health check `/api/health`.
- Blueprint en `render.yaml` con `rootDir: backend`.

## 11. Conclusiones

La plataforma demuestra que un catálogo patrimonial bien modelado puede sostener experiencias de interpretación, recorrido y cuidado, y que un guía con IA puede operar de forma responsable cuando su conocimiento se limita a datos verificados. La separación entre borrado lógico, publicación y flujo de reportes facilita la operación institucional sin pérdida de información.

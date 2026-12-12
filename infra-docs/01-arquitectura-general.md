# 01 · Arquitectura general

## 1. Vista de contexto

```text
Turista / Ciudadano ──┐
                      ├──► SPA Angular (frontend/) ──► API REST /api (backend/)
Editor / Admin ───────┘            │                        │
                                   │                        ├── MongoDB
                                   └── Socket.IO ◄──────────┤
                                                            ├── Guía IA (local u opcional)
                                                            └── /uploads (estáticos)
```

## 2. Componentes

| Componente | Responsabilidad |
|---|---|
| `frontend/` | SPA Angular 22 con mapa Leaflet, catálogo, reportes, guía y panel admin |
| `backend/bin/server.js` | Clase `WebServer`: Express, Socket.IO, CORS, Helmet, estáticos, rutas y errores |
| `backend/api/*` | Módulos de dominio (modelo + controlador + rutas) |
| `backend/helpers/crud.js` | CRUD reutilizable con visibilidad pública y borrado lógico |
| `backend/validators/` | Esquemas Zod por módulo |
| `backend/middlewares/` | JWT, roles, validación, rate limit y errores |
| `backend/databases/` | Conexión Mongoose |
| `backend/scripts/` | Seeder y servidor demo con MongoDB en memoria |
| `backend/public/` | Build de Angular servido por Express |

## 3. Capas del backend

```text
Request
  │
  ├─ rate limit / helmet / cors / body parser / cookies / fileUpload
  ├─ router del módulo
  ├─ requireAuth + requireRole (si aplica)
  ├─ validateBody / validateParams (Zod)
  ├─ controller
  ├─ helper crud / imágenes / slug
  ├─ Mongoose model
  └─ response { ok, data } | errorHandler
```

## 4. Decisiones clave

- **Monolito modular**: un solo proceso Node sirve API, sockets y SPA.
- **Ocho modelos** con `status` lógico y timestamps.
- **Visibilidad pública** derivada de `status` + `publicationStatus`.
- **Guía híbrido**: MongoDB como fuente de verdad; LLM externo solo como redacción opcional.
- **Sin dependencia de servicios externos** para pruebas: MongoDB en memoria.

## 5. Flujo de datos del guía

```text
Pregunta ──► normalización (minúsculas, sin tildes, stopwords)
        ──► búsqueda regex en POI / casonas / rutas publicadas
        ──► contexto acotado + fuentes
        ──► proveedor externo (si hay clave) o respuesta local
        ──► persistencia en GuideConversation
        ──► { reply, sources, provider, sessionId }
```

## 6. Diagrama de despliegue

```text
[Navegador] ──HTTPS──► [Render / PM2: Node 26]
                             ├── /api/*      Express
                             ├── /uploads/*  archivos
                             └── /*          SPA (fallback index.html)
                                    │
                                    └── MongoDB Atlas / local
```

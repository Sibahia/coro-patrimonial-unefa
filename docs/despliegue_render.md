# Despliegue en Render

**Proyecto:** prj16 · Coro Patrimonial Inteligente
**Versión:** 2.0 · **Fecha:** 2026-12-12

## 1. Requisitos

- Repositorio en GitHub con el proyecto.
- Cuenta en Render.
- Cluster MongoDB Atlas (M0 suficiente para evaluación) o MongoDB accesible por URI.
- `render.yaml` en la raíz con `rootDir: backend`.

## 2. Blueprint

El archivo `render.yaml` define:

```yaml
services:
  - type: web
    name: prj16-coro-patrimonial-ia
    runtime: node
    rootDir: backend
    buildCommand: npm ci
    startCommand: npm start
    healthCheckPath: /api/health
```

Variables relevantes:

| Variable | Origen |
|---|---|
| `NODE_VERSION` | `26` |
| `NODE_ENV` | `production` |
| `MONGO_URI` | Atlas (manual) |
| `JWT_ACCESS_SECRET` | Generado por Render |
| `JWT_REFRESH_SECRET` | Generado por Render |
| `CORS_ORIGINS` | Dominio del servicio (manual) |
| `SEED_PASSWORD` | Manual |
| `COOKIE_SECURE` | `true` |
| `GUIDE_LLM_API_KEY` | Opcional |

## 3. Pasos

1. Render Dashboard → **New** → **Blueprint**.
2. Seleccionar el repositorio y la rama principal.
3. Completar `MONGO_URI`, `CORS_ORIGINS` y `SEED_PASSWORD`.
4. Crear el servicio y esperar el despliegue.
5. Verificar `https://<servicio>.onrender.com/api/health`.
6. Ejecutar el seed una vez desde la consola del servicio:

```bash
npm run seed
```

7. Abrir la URL raíz y comprobar que la SPA carga.

## 4. Atlas

1. Crear un cluster M0 en la región más cercana.
2. Crear un usuario de base de datos con permisos de lectura/escritura.
3. Permitir la IP de Render (o `0.0.0.0/0` con precaución).
4. Copiar la URI `mongodb+srv://...` y ajustar el nombre de base a `db_prj16_coro_patrimonial`.

## 5. Alternativa con PM2

```bash
cd backend
npm ci --omit=dev
npm run seed
pm2 start ecosystem.config.cjs --env production
pm2 save
```

## 6. Verificación posterior

- [ ] `/api/health` responde `200`.
- [ ] Login con `admin@prj16.local` funciona.
- [ ] El catálogo muestra contenido publicado.
- [ ] El mapa carga marcadores.
- [ ] El guía responde con fuentes.
- [ ] Un reporte nuevo aparece en el panel admin.
- [ ] La SPA recarga correctamente en rutas profundas.

## 7. Limitaciones del plan gratuito

- El servicio se suspende por inactividad y tarda en despertar.
- El sistema de archivos es efímero: las imágenes subidas se pierden al redeploy.
- Para producción real se recomienda disco persistente o almacenamiento externo (S3 compatible).

## 8. Rollback

1. En Render, seleccionar el deploy anterior → **Redeploy**.
2. Si hubo cambios de datos, restaurar `mongodump`.
3. Verificar health check y login.
4. Registrar el incidente en `memory/error_solutions.md`.

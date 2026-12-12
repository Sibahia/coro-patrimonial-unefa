# 04 · Despliegue

## 1. Entornos

| Entorno | Puerto | Base de datos | Uso |
|---|---|---|---|
| Local | 18516 | `mongodb://127.0.0.1:27017/db_prj16_coro_patrimonial` | Desarrollo |
| Demo | 18516 | MongoDB en memoria | Evaluación sin MongoDB instalado |
| Producción | `$PORT` | Atlas o MongoDB administrado | Render / VPS con PM2 |

## 2. Preparación local

```powershell
fnm use 26
node -v

cd backend
Copy-Item .env.example .env
npm ci
npm run seed
npm run dev
```

Verificar: `Invoke-RestMethod http://localhost:18516/api/health`.

## 3. Build del frontend

```powershell
cd frontend
npm ci
npm run build
```

Salida: `backend/public/` (`index.html`, `main-*.js`, `styles-*.css`, `favicon.ico`).

Express sirve esa carpeta y aplica fallback SPA para rutas profundas (`/casonas/:slug`).

## 4. Producción con PM2

```bash
cd backend
npm ci --omit=dev
npm run seed        # solo la primera vez
pm2 start ecosystem.config.cjs --env production
pm2 save
pm2 startup
```

`ecosystem.config.cjs` define `name`, `script: ./index.js`, `max_memory_restart: 1000M`, logs en `logs/` y `PORT=18516` por defecto.

Recarga sin downtime:

```bash
pm2 reload ecosystem.config.cjs --env production
```

## 5. Render

`render.yaml` declara:

- `rootDir: backend`
- `buildCommand: npm ci`
- `startCommand: npm start`
- `healthCheckPath: /api/health`
- Variables: `NODE_VERSION=26`, `NODE_ENV=production`, `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGINS`, `SEED_PASSWORD`, `COOKIE_SECURE=true`.

Pasos:

1. Conectar el repositorio en Render → **New → Blueprint**.
2. Completar `MONGO_URI`, `CORS_ORIGINS` y `SEED_PASSWORD`.
3. Desplegar y comprobar `/api/health`.
4. Ejecutar el seeder una vez desde la consola del servicio: `npm run seed`.

## 6. Variables críticas

| Variable | Producción |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | asignado por la plataforma |
| `MONGO_URI` | URI con credenciales y base `db_prj16_coro_patrimonial` |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | secretos largos y distintos |
| `COOKIE_SECURE` | `true` con HTTPS |
| `CORS_ORIGINS` | dominio(s) reales, sin comodines |
| `GUIDE_LLM_API_KEY` | opcional; el guía funciona sin ella |

## 7. Checklist previo a desplegar

- [ ] `npm test` en verde.
- [ ] `npm run build` del frontend sin errores.
- [ ] `backend/public/index.html` actualizado.
- [ ] `.env` no versionado.
- [ ] Respaldo de base de datos y `uploads/` (ver `05-operacion-respaldos.md`).
- [ ] Health check responde `200`.
- [ ] Login y CRUD probados contra el entorno desplegado.

## 8. Rollback

1. Conservar el release anterior en `releases/<fecha>/`.
2. `pm2 reload` con el release previo.
3. Restaurar `mongodump` si hubo migración de datos.
4. Verificar health check y login.

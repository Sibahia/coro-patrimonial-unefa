# 05 — Despliegue y Entornos

## Variables de Entorno (`backend/.env`)

Basarse en `backend/.env.example`:
- `PORT=18516`
- `MONGO_URI=mongodb://127.0.0.1:27017/db_prj16_coro_patrimonial`
- `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` (obligatorios cuando `NODE_ENV=production`)
- `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID` (opcional para alertas MCP)

## Ejecución en Desarrollo

```bash
cd backend
npm install
npm run seed
npm run dev          # http://localhost:18516
```

Sin MongoDB local:

```bash
cd backend
npm run dev:memory   # MongoMemoryServer + datos iniciales en 127.0.0.1:18516
```

## Despliegue en Producción (Ubuntu + PM2)

- Archivo PM2: `backend/ecosystem.config.cjs` (`max_memory_restart: '1000M'`, `PORT: 18516`).
- Script automatizado con backup preventivo y `mongodump`: `backend/scripts/deploy.sh`.

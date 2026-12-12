# Frontend · Coro Patrimonial Inteligente

SPA en Angular 22 (Standalone + Signals) para el Centro Histórico de Coro.

## Desarrollo

```bash
npm ci
npm start
```

- App: `http://localhost:4200`
- API: `http://127.0.0.1:18516` (proxy en `proxy.conf.json` para `/api`, `/uploads` y `/socket.io`)

Levanta primero el backend:

```bash
cd ../backend
npm run dev        # o npm run dev:memory
```

## Build

```bash
npm run build
```

La salida se escribe directamente en `backend/public` (`outputPath` en `angular.json`). Express sirve esa carpeta con fallback SPA.

## Pruebas

```bash
npm test
```

## Estructura

```text
src/app/
├── core/        # servicios, modelos, guards, interceptor
├── layout/      # header y footer
├── shared/      # mapa Leaflet, tarjetas, utilidades visuales
├── features/    # home, mapa, catálogo, reportes, guía, login, admin
├── app.routes.ts
└── app.config.ts
```

## Identidad visual

Paleta terracota/ocre/crema, tipografía Fraunces + Inter y tarjetas editoriales. El sistema completo vive en `src/styles.css`.

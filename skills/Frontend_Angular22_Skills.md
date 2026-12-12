# Frontend_Angular22_Skills.md

Guía táctica para SPA en `frontend/` (Angular 22+):
1. Usar componentes `standalone: true`, `inject()` y Signals (`signal`, `computed`, `effect`).
2. Usar sintaxis de control de flujo `@if` y `@for (...; track item._id)`.
3. Integrar `Leaflet.js` + `OpenStreetMap` centrado en `(11.4045, -69.6736)` y cliente `socket.io-client` escuchando `new_incident`.
4. Consumir API en `http://localhost:18516/api` y compilar producción hacia `backend/public/`.

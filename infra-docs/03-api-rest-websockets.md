# 03 — API REST y Eventos WebSocket

- **Puerto de escucha:** `18516`
- **Prefijo API:** `/api`
- **WebSocket:** `/socket.io`

## Contrato de Respuestas

- **Éxito:** `{ "ok": true, "data": <objeto|lista> }`
- **Error:** `{ "ok": false, "error": { "code": "<CODIGO>", "message": "<mensaje>", "details": [...] } }`

## Eventos en Tiempo Real (Socket.IO)

| Evento | Dirección | Disparador |
|---|---|---|
| `new_incident` | Servidor → Clientes | Al registrar reporte ciudadano en `POST /api/incidents` |
| `incident:updated` | Servidor → Clientes | Al cambiar `incidentStatus` o `severity` en `PUT /api/incidents/:id` |
| `content:published` | Servidor → Clientes | Al publicar un `Monument`, `PointOfInterest`, `TourRoute` o `Event` |

## Endpoint del Guía Turístico y Agente IA

`GET /api/guide/summary` devuelve el paquete contextual de Santa Ana de Coro (coordenadas centrales `11.4045, -69.6736`, conteos activos, monumentos publicados, puntos de interés, recorridos y próximos eventos) para consumo directo de la interfaz y agentes IA.

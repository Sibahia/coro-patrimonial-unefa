# MCP_External_Connectors.md

Guía táctica para conectores externos MCP:
1. Implementar notificaciones en `backend/microservices/notification.service.js`.
2. Disparar alerta automática por Bot de Telegram (`https://api.telegram.org/bot<TOKEN>/sendMessage`) mediante `fetch` nativo de Node 26 cuando una incidencia tenga `severity` `Alta` o `Urgente`.
3. Incluir monumento/lugar, tipo de daño, descripción, coordenadas GPS, contacto del reportante y enlace a la fotografía.
4. No bloquear ni fallar la respuesta HTTP si `TELEGRAM_BOT_TOKEN` no está configurado en desarrollo/pruebas.

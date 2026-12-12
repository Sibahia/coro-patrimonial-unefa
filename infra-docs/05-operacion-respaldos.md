# 05 · Operación, respaldos y seguridad

## 1. Respaldos

Antes de cada despliegue o cambio de esquema:

```bash
FECHA=$(date +%Y%m%d_%H%M%S)
DIR_BACKUP="/var/backups/prj16/${FECHA}"
mkdir -p "${DIR_BACKUP}"

# Código
cp -r /var/www/prj16 "${DIR_BACKUP}/source"

# Base de datos
mongodump --uri="${MONGO_URI}" --out="${DIR_BACKUP}/mongodb_dump"

# Archivos subidos
tar -czf "${DIR_BACKUP}/uploads.tar.gz" /var/www/prj16/backend/uploads
```

Retención sugerida: diarios 7 días, semanales 4 semanas, mensuales 6 meses.

## 2. Restauración

```bash
mongorestore --uri="${MONGO_URI}" --drop "${DIR_BACKUP}/mongodb_dump"
tar -xzf "${DIR_BACKUP}/uploads.tar.gz" -C /
pm2 reload ecosystem.config.cjs --env production
```

Verificar después: `/api/health`, login, listado de lugares y apertura de una imagen.

## 3. Monitoreo

| Señal | Herramienta | Umbral |
|---|---|---|
| Disponibilidad | Render health check / UptimeRobot | 1 min |
| Errores 5xx | `logs/err.log` | > 5 en 10 min |
| Memoria | `pm2 monit` | > 800 MB sostenido |
| Latencia API | logs / APM | p95 > 800 ms |
| Espacio en disco | `df -h` | < 15 % libre |

## 4. Logs

- PM2: `logs/out.log`, `logs/err.log` con fecha.
- Rotación: `pm2 install pm2-logrotate` con `max_size 10M`, `retain 14`.
- Nunca registrar tokens, contraseñas ni datos personales de reporteros.

## 5. Seguridad operativa

- Secretos solo en variables de entorno; `.env` fuera del repositorio.
- HTTPS obligatorio en producción; `COOKIE_SECURE=true`.
- `helmet` activo; CSP deshabilitada porque la SPA usa estilos y fuentes externas.
- Rate limit en `/api`; revisar límites si hay picos legítimos.
- Refresh tokens hasheados y revocables.
- Roles mínimos: `viewer` para consulta, `editor` para contenido, `admin` para usuarios.
- Uploads: validar extensión y tamaño; servir desde `/uploads` sin ejecución.
- Revisar dependencias: `npm audit --omit=dev`.

## 6. Tareas periódicas

| Frecuencia | Tarea |
|---|---|
| Diaria | Revisar health check y errores 5xx |
| Semanal | Respaldo completo y prueba de restauración |
| Mensual | `npm audit`, actualización de parches, revisión de índices |
| Por release | Pruebas, build, respaldo y checklist de despliegue |

## 7. Incidentes

1. **Detectar**: alerta de health check o error reportado.
2. **Contener**: si es un release, volver al anterior; si es datos, restaurar respaldo.
3. **Diagnosticar**: revisar `err.log`, métricas y últimos commits.
4. **Corregir**: aplicar parche mínimo y registrar en `memory/error_solutions.md`.
5. **Verificar**: health check, login, CRUD y guía.
6. **Comunicar**: estado a los responsables del proyecto.

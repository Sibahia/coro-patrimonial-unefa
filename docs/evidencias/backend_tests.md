# Evidencias · Backend

**Fecha:** 2026-12-12
**Comando:** `npm run test:tap`
**Entorno:** Node.js 26 + `mongodb-memory-server`

## Resultado

```text
# tests 28
# suites 0
# pass 28
# fail 0
# cancelled 0
# skipped 0
# duration_ms ~5600
```

## Suites

| Archivo | Pruebas | Cobertura funcional |
|---|---|---|
| `tests/models.test.js` | 3 | `status` Boolean, timestamps e índices en los 8 modelos; separación de estados; enums |
| `tests/api.test.js` | 13 | Auth, POI, casonas, rutas, reportes, guía, recomendaciones, uploads, sockets |
| `tests/auth.test.js` | 6 | Registro, login, refresh rotativo, logout, roles, usuarios inactivos |
| `tests/smoke.test.js` | 6 | Health, CORS, 404, JSON malformado, validación Zod, visibilidad pública |

## Archivos de evidencia

- `backend-test-results.tap` — salida TAP completa.
- `backend-coverage.txt` — cobertura experimental de Node.

## Reproducir

```powershell
cd backend
fnm exec --using=26 -- node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run test:tap |
  Out-File -FilePath ../docs/evidencias/backend-test-results.tap -Encoding utf8
```

## Notas

- Cada suite levanta su propio `mongodb-memory-server`, siembra datos y cierra conexiones.
- No se requiere MongoDB instalado ni credenciales externas.
- La cobertura incluye modelos, controladores, middlewares y helpers.

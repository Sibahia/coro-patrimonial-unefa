# 06 · Pruebas y evidencias

## 1. Backend

```powershell
cd backend
fnm exec --using=26 -- node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" test
fnm exec --using=26 -- node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run test:coverage
fnm exec --using=26 -- node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run test:tap
```

Archivos:

| Archivo | Cobertura funcional |
|---|---|
| `tests/models.test.js` | Esquemas, defaults, índices, reglas de publicación |
| `tests/api.test.js` | CRUD, visibilidad, reportes, guía, recomendaciones, uploads, sockets |
| `tests/auth.test.js` | Registro, login, refresh, roles, usuarios inactivos |
| `tests/smoke.test.js` | Health, CORS, 404, JSON malformado |

Cada suite levanta `mongodb-memory-server`, siembra datos y cierra la conexión al finalizar.

### Evidencias

- `docs/evidencias/backend-test-results.tap`
- `docs/evidencias/backend-coverage.txt`
- `docs/evidencias/backend_tests.md`

Para regenerarlas:

```powershell
npm run test:tap | Tee-Object -FilePath ../docs/evidencias/backend-test-results.tap
npm run test:coverage | Tee-Object -FilePath ../docs/evidencias/backend-coverage.txt
```

## 2. Frontend

```powershell
cd frontend
npm test
npm run build
```

- `npm test` ejecuta Vitest sobre utilidades (`visuals.ts`).
- `npm run build` valida TypeScript, plantillas y presupuestos de bundle.
- Resultado esperado: `backend/public/index.html` y assets con hash.

## 3. Verificación manual mínima

1. Abrir `http://localhost:18516`.
2. Navegar a `/mapa` y alternar capas.
3. Abrir una ficha de casona por slug.
4. Abrir un recorrido y revisar paradas.
5. Enviar un reporte desde `/reportes`.
6. Preguntar al guía en `/guia`.
7. Iniciar sesión como admin y crear/editar una ficha.
8. Cerrar sesión y confirmar que `/admin` redirige.

## 4. CI

`.github/workflows/backend-tests.yml` ejecuta:

1. `actions/setup-node@v4` con Node 26.
2. `npm ci` en `backend/`.
3. `npm test`.
4. `npm run test:coverage`.

## 5. Criterios de aceptación

- Suite backend sin fallos.
- Cobertura de los módulos de dominio.
- Build de producción sin errores ni advertencias críticas.
- Health check `200`.
- Guía responde con fuentes del catálogo.
- Borrado lógico verificable (`status=false` y restauración).

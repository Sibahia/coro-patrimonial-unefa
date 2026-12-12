# Manual de instalación

**Proyecto:** prj16 · Coro Patrimonial Inteligente
**Versión:** 2.0 · **Fecha:** 2026-12-12

## 1. Requisitos

| Herramienta | Versión |
|---|---|
| Node.js | 26 o superior |
| npm | 11 o superior |
| MongoDB | 7 o superior (local o Atlas) |
| Git | 2.40+ |
| Navegador | Chrome, Edge o Firefox actualizado |

## 2. Obtener el código

```bash
git clone <repositorio> coro-patrimonial-unefa
cd coro-patrimonial-unefa
```

Si se recibe el ZIP de entrega, descomprimir `prj16-coro-patrimonial-ia.zip` y entrar a `prj16-coro-patrimonial-ia/`.

## 3. Node 26 con fnm (Windows)

```powershell
fnm install 26
fnm use 26
node -v
```

El proyecto incluye `.nvmrc` con `26`. Sin `fnm`, instalar Node 26 desde el sitio oficial.

## 4. Backend

```powershell
cd backend
Copy-Item .env.example .env
npm ci
npm run seed
npm run dev
```

Editar `.env` antes del seed:

```env
PORT=18516
MONGO_URI=mongodb://127.0.0.1:27017/db_prj16_coro_patrimonial
JWT_ACCESS_SECRET=<secreto-largo>
JWT_REFRESH_SECRET=<otro-secreto-largo>
SEED_PASSWORD=Prj16Coro2026!
CORS_ORIGINS=http://localhost:4200,http://localhost:18516
```

Verificar:

```powershell
Invoke-RestMethod http://localhost:18516/api/health
```

### Sin MongoDB instalado

```powershell
npm run dev:memory
```

Levanta MongoDB en memoria y crea los usuarios de demostración. Los datos se pierden al detener el proceso.

## 5. Frontend

```powershell
cd frontend
npm ci
npm start
```

Abrir `http://localhost:4200`. El proxy de desarrollo envía `/api` y `/uploads` a `http://localhost:18516`.

### Build integrado

```powershell
cd frontend
npm run build
cd ../backend
npm start
```

Abrir `http://localhost:18516`. Express sirve la SPA compilada desde `backend/public`.

## 6. Credenciales

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@prj16.local` | `Prj16Coro2026!` |
| Editor | `editor@prj16.local` | `Prj16Coro2026!` |
| Visitante | `viewer@prj16.local` | `Prj16Coro2026!` |

La contraseña se toma de `SEED_PASSWORD`.

## 7. Pruebas

```powershell
cd backend
npm test
npm run test:coverage

cd ../frontend
npm test
npm run build
```

## 8. Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `ERR_REQUIRE_ESM` | Node antiguo | Usar Node 26 |
| `MongooseServerSelectionError` | MongoDB apagado o URI inválida | Revisar `MONGO_URI` o usar `npm run dev:memory` |
| CORS bloqueado | Origen no listado | Agregar el origen a `CORS_ORIGINS` |
| 401 al administrar | Token vencido | Volver a iniciar sesión |
| SPA muestra 404 al recargar | Build ausente | Ejecutar `npm run build` en `frontend` |
| Puerto ocupado | Otro proceso en 18516 | Cambiar `PORT` o detener el proceso |
| Imágenes no visibles | Uploads fuera de ruta | Verificar `backend/uploads` y `/uploads` |

## 9. Desinstalación

Detener el proceso, eliminar `node_modules` y, si se desea, la base `db_prj16_coro_patrimonial`. No borrar `uploads/` si contiene material patrimonial.

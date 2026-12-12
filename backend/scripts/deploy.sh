#!/usr/bin/env bash
set -euo pipefail

PROJECT_NAME="prj16-coro-patrimonial-ia"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ROOT_DIR="$(cd "${BACKEND_DIR}/.." && pwd)"
PATH_BACKUPS="${PATH_BACKUPS:-/var/backups/${PROJECT_NAME}}"
FECHA="$(date +%Y%m%d_%H%M%S)"
DIR_BACKUP="${PATH_BACKUPS}/${PROJECT_NAME}_${FECHA}"

echo "[deploy] 1. Creando respaldo preventivo en ${DIR_BACKUP}..."
mkdir -p "${DIR_BACKUP}"
cp -r "${BACKEND_DIR}" "${DIR_BACKUP}/backend_source"

if [[ -n "${MONGO_URI:-}" ]] && command -v mongodump >/dev/null 2>&1; then
  mongodump --uri="${MONGO_URI}" --out="${DIR_BACKUP}/mongodb_dump"
else
  echo "[deploy] Aviso: MONGO_URI o mongodump no disponible; omitiendo volcado."
fi

if [[ -d "${ROOT_DIR}/frontend" ]]; then
  echo "[deploy] 2. Compilando frontend Angular..."
  cd "${ROOT_DIR}/frontend"
  npm ci
  npx ng build --configuration production
  rm -rf "${BACKEND_DIR}/public"/*
  cp -r "${ROOT_DIR}/frontend/dist/"* "${BACKEND_DIR}/public/" || true
fi

echo "[deploy] 3. Instalando dependencias de producción en backend..."
cd "${BACKEND_DIR}"
npm ci --omit=dev

if command -v pm2 >/dev/null 2>&1; then
  echo "[deploy] 4. Recargando proceso PM2 en puerto 18516..."
  pm2 reload ecosystem.config.cjs --env production || pm2 start ecosystem.config.cjs --env production
else
  echo "[deploy] PM2 no instalado. Ejecuta: npm start"
fi
